import { DISTRICT_PROFILES } from '@/data/mockData';
import { seededValue, smoothNoise, clamp } from './rng';
import type {
  SimSnapshot,
  DistrictSimState,
  WeatherState,
  EmergencyEvent,
  ConstructionProject,
  CongestionLevel,
  AggregateKPIs,
} from './types';

const SEED = 'bdt-2026';
const DAY_MINUTES = 24 * 60;

// ---------------------------------------------------------------------------
// WEATHER
// ---------------------------------------------------------------------------
// Temperature follows a daily sine curve (coolest ~4am, warmest ~2:30pm).
// Rainfall is scheduled deterministically around two plausible windows
// (a pre-dawn drizzle and a monsoon-style evening burst) so the simulation
// tells a coherent daily story instead of flickering randomly.

function computeWeather(minutes: number): WeatherState {
  const tempCurve = Math.sin(((minutes - 4 * 60) / DAY_MINUTES) * Math.PI * 2 - Math.PI / 2);
  const temperatureC = 23 + tempCurve * 6 + smoothNoise('temp', minutes, 90) * 1.5;

  const humidityCurve = -Math.sin(((minutes - 4 * 60) / DAY_MINUTES) * Math.PI * 2 - Math.PI / 2);
  const humidityPct = clamp(58 + humidityCurve * 18 + smoothNoise('humidity', minutes, 60) * 8, 30, 96);

  // Evening monsoon burst window, deterministic each cycle
  const eveningWindow = gaussianBump(minutes, 17.5 * 60, 90);
  const dawnDrizzle = gaussianBump(minutes, 4.5 * 60, 40) * 0.35;
  const rainIntensityFactor = smoothNoise('rain-intensity', 0, 1, 7); // stable per session
  const rainfallMmPerHr = clamp(
    (eveningWindow * (0.6 + rainIntensityFactor * 0.8) + dawnDrizzle) * 9,
    0,
    14
  );

  const windKmh = clamp(9 + smoothNoise('wind', minutes, 45) * 12 + rainfallMmPerHr * 0.4, 3, 32);

  // 3h trailing accumulation, sampled at 15-minute steps — cheap and pure.
  let accumulated = 0;
  for (let back = 0; back < 180; back += 15) {
    const m = ((minutes - back) % DAY_MINUTES + DAY_MINUTES) % DAY_MINUTES;
    const ev = gaussianBump(m, 17.5 * 60, 90);
    const dw = gaussianBump(m, 4.5 * 60, 40) * 0.35;
    accumulated += clamp((ev * (0.6 + rainIntensityFactor * 0.8) + dw) * 9, 0, 14) * 0.25;
  }

  let condition: WeatherState['condition'] = 'clear';
  if (rainfallMmPerHr > 6) condition = 'storm';
  else if (rainfallMmPerHr > 1.2) condition = 'rain';
  else if (humidityPct > 75) condition = 'cloudy';

  return {
    condition,
    temperatureC: Math.round(temperatureC * 10) / 10,
    humidityPct: Math.round(humidityPct),
    windKmh: Math.round(windKmh * 10) / 10,
    rainfallMmPerHr: Math.round(rainfallMmPerHr * 10) / 10,
    rainfallAccumulatedMm: Math.round(accumulated * 10) / 10,
  };
}

/** Smooth bump centered at `center` minutes, width `sigma` minutes, wraps around the day. */
function gaussianBump(minutes: number, center: number, sigma: number): number {
  let d = Math.abs(minutes - center);
  d = Math.min(d, DAY_MINUTES - d); // wrap
  return Math.exp(-(d * d) / (2 * sigma * sigma));
}

// ---------------------------------------------------------------------------
// TRAFFIC
// ---------------------------------------------------------------------------

function baseRushFactor(minutes: number): number {
  const morning = gaussianBump(minutes, 9 * 60, 70);
  const evening = gaussianBump(minutes, 18.5 * 60, 80);
  return clamp(morning * 0.9 + evening, 0, 1);
}

function congestionLevelFromValue(v: number): CongestionLevel {
  if (v < 0.3) return 'free';
  if (v < 0.55) return 'moderate';
  if (v < 0.78) return 'heavy';
  return 'jammed';
}

// ---------------------------------------------------------------------------
// DISTRICT COMPOSITION — traffic, AQI, power, flood risk, population, hospitals
// all cross-reference weather + each other here, per district.
// ---------------------------------------------------------------------------

function computeDistricts(minutes: number, weather: WeatherState): DistrictSimState[] {
  const rush = baseRushFactor(minutes);

  return DISTRICT_PROFILES.map((profile) => {
    const noise = smoothNoise(`traffic-${profile.id}`, minutes, 20);
    const rainPenalty = clamp(weather.rainfallMmPerHr / 14, 0, 1) * 0.35;
    let congestion = clamp(rush * profile.trafficIntensity * (0.65 + noise * 0.5) + rainPenalty, 0, 1);
    const congestionLevel = congestionLevelFromValue(congestion);

    const freeFlowSpeed = 42 - profile.trafficIntensity * 10; // busier districts have lower free-flow speed
    const trafficSpeedKmh = clamp(freeFlowSpeed * (1 - congestion * 0.72), 6, freeFlowSpeed);

    // AQI: background tendency + traffic contribution - wind dispersion - rain cleansing,
    // with an early-morning inversion bump (pollutants trapped near the ground).
    const inversionBump = gaussianBump(minutes, 6.5 * 60, 100) * 25;
    const trafficContribution = congestion * 55;
    const windDispersion = weather.windKmh * 1.3;
    const rainCleansing = weather.rainfallAccumulatedMm * 3.5;
    const aqiNoise = smoothNoise(`aqi-${profile.id}`, minutes, 40) * 14;
    const aqi = clamp(
      55 + profile.pollutionTendency * 70 + trafficContribution + inversionBump + aqiNoise - windDispersion - rainCleansing,
      28,
      260
    );

    // Flood risk: accumulated rainfall weighted by district drainage vulnerability,
    // with a nonlinear ramp once accumulation passes a threshold (drains overwhelmed).
    const drainageLoad = weather.rainfallAccumulatedMm * (0.6 + profile.floodVulnerability * 1.4);
    const overwhelmed = drainageLoad > 18 ? (drainageLoad - 18) * 2.2 : 0;
    const floodRisk = clamp(drainageLoad * 2.4 + overwhelmed, 0, 100);

    // Power load: time-of-day base curve + temperature-driven AC load + district population share.
    const dayCurve = 0.5 + 0.5 * Math.sin(((minutes - 7 * 60) / DAY_MINUTES) * Math.PI * 2 - Math.PI / 2);
    const acLoad = clamp((weather.temperatureC - 24) * 0.06, 0, 0.6);
    const populationShare = profile.basePopulation / 1_500_000;
    const powerLoadMW = clamp((dayCurve * 0.7 + acLoad + 0.25) * populationShare * 1400, 8, 420);

    // Population: commute flow — commercial/tech districts gain daytime population,
    // residential districts lose it, mixed districts stay near baseline.
    const commuteCurve = Math.sin(((minutes - 6 * 60) / DAY_MINUTES) * Math.PI * 2 - Math.PI / 2);
    const commuteDirection = profile.type === 'residential' ? -1 : profile.type === 'commercial' || profile.type === 'tech' ? 1 : 0.15;
    const commuteSwing = commuteDirection * clamp(commuteCurve, -1, 1) * 0.18;
    const population = Math.round(profile.basePopulation * (1 + commuteSwing));

    // Hospital occupancy: baseline + AQI-driven respiratory admissions + congestion-driven trauma admissions.
    const respiratoryLoad = clamp((aqi - 90) / 260, 0, 0.3);
    const traumaLoad = clamp((congestion - 0.5) / 260, 0, 0.05);
    const hospitalOccupancyPct = clamp(58 + respiratoryLoad * 100 + traumaLoad * 100 + smoothNoise(`hosp-${profile.id}`, minutes, 50) * 10, 40, 98);

    return {
      id: profile.id,
      name: profile.name,
      center: profile.center,
      type: profile.type,
      population,
      congestion,
      congestionLevel,
      trafficSpeedKmh: Math.round(trafficSpeedKmh * 10) / 10,
      aqi: Math.round(aqi),
      floodRisk: Math.round(floodRisk),
      powerLoadMW: Math.round(powerLoadMW),
      hospitalOccupancyPct: Math.round(hospitalOccupancyPct),
    };
  });
}

// ---------------------------------------------------------------------------
// EMERGENCIES — deterministic daily schedule, but WHETHER an emergency
// actually fires (and its severity) depends on live simulation conditions
// at its scheduled trigger time, so alerts feel causally connected to the
// rest of the city rather than random.
// ---------------------------------------------------------------------------

interface EmergencyTemplate {
  id: string;
  type: EmergencyEvent['type'];
  districtId: string;
  triggerMinutes: number;
  durationMinutes: number;
  /** Reads simulation conditions to decide if this fires and how severe it is. */
  condition: (district: DistrictSimState, weather: WeatherState) => EmergencyEvent['severity'] | null;
}

const EMERGENCY_TEMPLATES: EmergencyTemplate[] = [
  {
    id: 'silk-board-accident',
    type: 'accident',
    districtId: 'btm-layout',
    triggerMinutes: 9 * 60 + 10,
    durationMinutes: 55,
    condition: (d) => (d.congestion > 0.6 ? (d.congestion > 0.8 ? 'high' : 'medium') : null),
  },
  {
    id: 'koramangala-medical',
    type: 'medical',
    districtId: 'koramangala',
    triggerMinutes: 13 * 60 + 40,
    durationMinutes: 35,
    condition: () => 'medium',
  },
  {
    id: 'hebbal-flood',
    type: 'flood',
    districtId: 'hebbal',
    triggerMinutes: 19 * 60,
    durationMinutes: 120,
    condition: (d) => (d.floodRisk > 45 ? (d.floodRisk > 70 ? 'high' : 'medium') : null),
  },
  {
    id: 'yeshwanthpur-power',
    type: 'power',
    districtId: 'yeshwanthpur',
    triggerMinutes: 20 * 60 + 30,
    durationMinutes: 70,
    condition: (d) => (d.powerLoadMW > 260 ? 'medium' : d.powerLoadMW > 320 ? 'high' : null),
  },
  {
    id: 'whitefield-fire',
    type: 'fire',
    districtId: 'whitefield',
    triggerMinutes: 15 * 60 + 5,
    durationMinutes: 45,
    condition: (d, w) => (w.temperatureC > 30 && d.congestion > 0.3 ? 'low' : null),
  },
  {
    id: 'electroniccity-accident',
    type: 'accident',
    districtId: 'electronic-city',
    triggerMinutes: 18 * 60 + 45,
    durationMinutes: 40,
    condition: (d) => (d.congestion > 0.65 ? 'medium' : null),
  },
];

function computeEmergencies(minutes: number, districtsById: Record<string, DistrictSimState>, weather: WeatherState): EmergencyEvent[] {
  const active: EmergencyEvent[] = [];
  for (const template of EMERGENCY_TEMPLATES) {
    const district = districtsById[template.districtId];
    if (!district) continue;
    const withinWindow = isWithinWindow(minutes, template.triggerMinutes, template.durationMinutes);
    if (!withinWindow) continue;
    const severity = template.condition(district, weather);
    if (!severity) continue;
    active.push({
      id: template.id,
      type: template.type,
      districtId: template.districtId,
      location: district.name,
      coordinates: district.center,
      severity,
      startMinutes: template.triggerMinutes,
      durationMinutes: template.durationMinutes,
      etaMinutes: Math.round(4 + seededValue(template.id, Math.floor(minutes / 30)) * 8),
    });
  }
  return active;
}

function isWithinWindow(minutes: number, start: number, duration: number): boolean {
  const end = start + duration;
  if (end <= DAY_MINUTES) return minutes >= start && minutes < end;
  // wraps past midnight
  return minutes >= start || minutes < end - DAY_MINUTES;
}

// ---------------------------------------------------------------------------
// CONSTRUCTION — slow, quasi-static progress with a working/idle state that
// depends on time of day (crews active 8am-6pm).
// ---------------------------------------------------------------------------

const CONSTRUCTION_SEEDS: { id: string; name: string; districtId: string; coordinates: [number, number]; baseProgress: number }[] = [
  { id: 'silk-board-construction', name: 'Silk Board Flyover Extension', districtId: 'btm-layout', coordinates: [77.6229, 12.9172], baseProgress: 64 },
  { id: 'orr-construction', name: 'Outer Ring Road Widening — Phase 2', districtId: 'koramangala', coordinates: [77.7011, 12.9352], baseProgress: 41 },
  { id: 'metro-purple-ext', name: 'Purple Line Extension Works', districtId: 'yeshwanthpur', coordinates: [77.4989, 12.9634], baseProgress: 28 },
];

function computeConstruction(minutes: number): ConstructionProject[] {
  const workingHours = minutes >= 8 * 60 && minutes < 18 * 60;
  return CONSTRUCTION_SEEDS.map((seed) => {
    const dayFraction = minutes / DAY_MINUTES;
    const microProgress = dayFraction * 0.15; // today's incremental progress, cosmetic
    const progressPct = clamp(seed.baseProgress + microProgress, 0, 99.6);
    return {
      id: seed.id,
      name: seed.name,
      districtId: seed.districtId,
      coordinates: seed.coordinates,
      progressPct: Math.round(progressPct * 10) / 10,
      status: workingHours ? 'active' : 'paused',
    };
  });
}

// ---------------------------------------------------------------------------
// AGGREGATE KPIs — every number here is a roll-up of the district states
// above, so the top-line KPIs can never drift out of sync with the map.
// ---------------------------------------------------------------------------

function computeAggregate(
  districts: DistrictSimState[],
  weather: WeatherState,
  emergencies: EmergencyEvent[],
  construction: ConstructionProject[]
): AggregateKPIs {
  const population = districts.reduce((sum, d) => sum + d.population, 0);
  const avgCongestion = districts.reduce((sum, d) => sum + d.congestion, 0) / districts.length;
  const avgTrafficSpeed = districts.reduce((sum, d) => sum + d.trafficSpeedKmh, 0) / districts.length;
  const aqi = Math.round(districts.reduce((sum, d) => sum + d.aqi, 0) / districts.length);
  const powerUsageMW = Math.round(districts.reduce((sum, d) => sum + d.powerLoadMW, 0));
  const activeVehicles = Math.round(population * (0.045 + avgCongestion * 0.02));
  const waterStoragePct = clamp(82 - weather.rainfallAccumulatedMm < 0 ? 82 : 82 - avgCongestion * 4 + weather.rainfallAccumulatedMm * 0.3, 55, 96);

  return {
    population,
    activeVehicles,
    avgTrafficSpeed: Math.round(avgTrafficSpeed * 10) / 10,
    aqi,
    constructionProjects: construction.filter((c) => c.status === 'active').length + 184,
    waterStoragePct: Math.round(waterStoragePct * 10) / 10,
    powerUsageMW,
    rainfallMm: weather.rainfallMmPerHr,
    emergencyCases: emergencies.length,
  };
}

function timeOfDayFromMinutes(minutes: number): SimSnapshot['timeOfDay'] {
  if (minutes >= 6 * 60 && minutes < 11 * 60) return 'morning';
  if (minutes >= 11 * 60 && minutes < 16 * 60) return 'afternoon';
  if (minutes >= 16 * 60 && minutes < 20 * 60) return 'evening';
  return 'night';
}

/**
 * The single entry point of the simulation engine: given a minute-of-day,
 * deterministically compute the entire, internally-consistent city state.
 * Pure function — same input always produces the same output, so scrubbing
 * the timeline is instant and exactly reproducible.
 */
export function computeSimSnapshot(simMinutes: number): SimSnapshot {
  const minutes = ((simMinutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const weather = computeWeather(minutes);
  const districts = computeDistricts(minutes, weather);
  const districtsById = districts.reduce<Record<string, DistrictSimState>>((acc, d) => {
    acc[d.id] = d;
    return acc;
  }, {});
  const emergencies = computeEmergencies(minutes, districtsById, weather);
  const constructionProjects = computeConstruction(minutes);
  const aggregate = computeAggregate(districts, weather, emergencies, constructionProjects);

  return {
    simMinutes: minutes,
    timeOfDay: timeOfDayFromMinutes(minutes),
    weather,
    districts,
    districtsById,
    emergencies,
    constructionProjects,
    aggregate,
  };
}

/** Sample a KPI-style trend across the last N hours ending at simMinutes, for sparklines. */
export function computeTrend(
  simMinutes: number,
  select: (snapshot: SimSnapshot) => number,
  points = 12,
  stepMinutes = 20
): number[] {
  const values: number[] = [];
  for (let i = points - 1; i >= 0; i--) {
    const m = simMinutes - i * stepMinutes;
    values.push(select(computeSimSnapshot(m)));
  }
  return values;
}

export { DAY_MINUTES, SEED };
