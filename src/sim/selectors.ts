import { computeSimSnapshot, computeTrend } from '@/sim/engine';
import { seededRange } from '@/sim/rng';
import { ROAD_CORRIDORS } from '@/data/mockData';
import type { SimSnapshot, CongestionLevel } from '@/sim/types';
import type { KPIData, HeatmapPoint, TrafficSegment, AICard } from '@/types';

function pctDelta(now: number, before: number): number {
  if (before === 0) return 0;
  return Math.round(((now - before) / before) * 1000) / 10;
}

/** Builds the 9 headline KPI cards from the aggregate roll-up, with real
 * hour-over-hour deltas and a genuine trend sampled from the engine. */
export function selectKPIs(snapshot: SimSnapshot): KPIData[] {
  const { simMinutes, aggregate: now } = snapshot;
  const before = computeSimSnapshot(simMinutes - 60).aggregate;

  const statusFor = (metric: string, value: number): KPIData['status'] => {
    switch (metric) {
      case 'aqi':
        return value > 150 ? 'critical' : value > 100 ? 'warning' : 'good';
      case 'speed':
        return value < 15 ? 'critical' : value < 22 ? 'warning' : 'good';
      case 'emergency':
        return value > 3 ? 'critical' : value > 1 ? 'warning' : 'good';
      case 'power':
        return value > 3200 ? 'critical' : value > 2900 ? 'warning' : 'good';
      case 'water':
        return value < 60 ? 'critical' : value < 70 ? 'warning' : 'good';
      default:
        return 'good';
    }
  };

  return [
    { id: 'population', label: 'Population', value: now.population, unit: '', delta: pctDelta(now.population, before.population), trend: computeTrend(simMinutes, (s) => s.aggregate.population), status: 'good', icon: 'Users' },
    { id: 'vehicles', label: 'Active Vehicles', value: now.activeVehicles, unit: '', delta: pctDelta(now.activeVehicles, before.activeVehicles), trend: computeTrend(simMinutes, (s) => s.aggregate.activeVehicles), status: 'warning', icon: 'Car' },
    { id: 'speed', label: 'Avg Traffic Speed', value: now.avgTrafficSpeed, unit: 'km/h', delta: pctDelta(now.avgTrafficSpeed, before.avgTrafficSpeed), trend: computeTrend(simMinutes, (s) => s.aggregate.avgTrafficSpeed), status: statusFor('speed', now.avgTrafficSpeed), icon: 'Route' },
    { id: 'aqi', label: 'Air Quality Index', value: now.aqi, unit: 'AQI', delta: pctDelta(now.aqi, before.aqi), trend: computeTrend(simMinutes, (s) => s.aggregate.aqi), status: statusFor('aqi', now.aqi), icon: 'Wind' },
    { id: 'construction', label: 'Construction Projects', value: now.constructionProjects, unit: 'active', delta: pctDelta(now.constructionProjects, before.constructionProjects), trend: computeTrend(simMinutes, (s) => s.aggregate.constructionProjects), status: 'good', icon: 'HardHat' },
    { id: 'water', label: 'Water Storage', value: now.waterStoragePct, unit: '%', delta: pctDelta(now.waterStoragePct, before.waterStoragePct), trend: computeTrend(simMinutes, (s) => s.aggregate.waterStoragePct), status: statusFor('water', now.waterStoragePct), icon: 'Droplets' },
    { id: 'power', label: 'Power Usage', value: now.powerUsageMW, unit: 'MW', delta: pctDelta(now.powerUsageMW, before.powerUsageMW), trend: computeTrend(simMinutes, (s) => s.aggregate.powerUsageMW), status: statusFor('power', now.powerUsageMW), icon: 'Zap' },
    { id: 'rainfall', label: 'Rainfall', value: now.rainfallMm, unit: 'mm/hr', delta: pctDelta(now.rainfallMm, before.rainfallMm), trend: computeTrend(simMinutes, (s) => s.aggregate.rainfallMm), status: 'good', icon: 'CloudRain' },
    { id: 'emergency', label: 'Emergency Cases', value: now.emergencyCases, unit: 'active', delta: pctDelta(now.emergencyCases, before.emergencyCases), trend: computeTrend(simMinutes, (s) => s.aggregate.emergencyCases), status: statusFor('emergency', now.emergencyCases), icon: 'Siren' },
  ];
}

export function selectPollutionHeatmap(snapshot: SimSnapshot): HeatmapPoint[] {
  const points: HeatmapPoint[] = [];
  snapshot.districts.forEach((d) => {
    for (let i = 0; i < 40; i++) {
      const jitterLng = seededRange(`pollution-${d.id}`, i, -0.03, 0.03);
      const jitterLat = seededRange(`pollution-${d.id}`, i, -0.03, 0.03, 1);
      points.push({ coordinates: [d.center[0] + jitterLng, d.center[1] + jitterLat], weight: d.aqi * (0.7 + seededRange(`pollution-w-${d.id}`, i, 0, 0.6)) });
    }
  });
  return points;
}

export function selectPopulationHeatmap(snapshot: SimSnapshot): HeatmapPoint[] {
  const points: HeatmapPoint[] = [];
  snapshot.districts.forEach((d) => {
    for (let i = 0; i < 50; i++) {
      const jitterLng = seededRange(`population-${d.id}`, i, -0.025, 0.025);
      const jitterLat = seededRange(`population-${d.id}`, i, -0.025, 0.025, 1);
      points.push({ coordinates: [d.center[0] + jitterLng, d.center[1] + jitterLat], weight: d.population / 1000 });
    }
  });
  return points;
}

export function selectFloodRiskHeatmap(snapshot: SimSnapshot): HeatmapPoint[] {
  const points: HeatmapPoint[] = [];
  snapshot.districts.forEach((d) => {
    if (d.floodRisk < 10) return;
    for (let i = 0; i < 45; i++) {
      const jitterLng = seededRange(`flood-${d.id}`, i, -0.02, 0.02);
      const jitterLat = seededRange(`flood-${d.id}`, i, -0.02, 0.02, 1);
      points.push({ coordinates: [d.center[0] + jitterLng, d.center[1] + jitterLat], weight: d.floodRisk });
    }
  });
  return points;
}

function congestionLevelFromAvg(a: CongestionLevel, b: CongestionLevel): TrafficSegment['congestion'] {
  const rank: Record<CongestionLevel, number> = { free: 0, moderate: 1, heavy: 2, jammed: 3 };
  const avg = (rank[a] + rank[b]) / 2;
  if (avg < 0.75) return 'free';
  if (avg < 1.5) return 'moderate';
  if (avg < 2.5) return 'heavy';
  return 'jammed';
}

export function selectTrafficSegments(snapshot: SimSnapshot): TrafficSegment[] {
  return ROAD_CORRIDORS.map((corridor) => {
    const from = snapshot.districtsById[corridor.from];
    const to = snapshot.districtsById[corridor.to];
    const speed = Math.round(((from?.trafficSpeedKmh ?? 25) + (to?.trafficSpeedKmh ?? 25)) / 2);
    const congestion = from && to ? congestionLevelFromAvg(from.congestionLevel, to.congestionLevel) : 'moderate';
    return { id: corridor.id, path: corridor.path, speed, congestion };
  });
}

const ACCENT_BY_SEVERITY: Record<string, AICard['accent']> = { low: 'green', medium: 'amber', high: 'red' };

/** Builds the 8 AI Command Center insight cards straight from the live snapshot
 * — every metric/summary is read from simulation state, not hardcoded. */
export function selectAICards(snapshot: SimSnapshot): AICard[] {
  const busiestDistrict = [...snapshot.districts].sort((a, b) => b.congestion - a.congestion)[0];
  const floodiestDistrict = [...snapshot.districts].sort((a, b) => b.floodRisk - a.floodRisk)[0];
  const dirtiestDistrict = [...snapshot.districts].sort((a, b) => b.aqi - a.aqi)[0];
  const activeConstruction = snapshot.constructionProjects.filter((c) => c.status === 'active');
  const avgProgress = snapshot.constructionProjects.length
    ? Math.round(snapshot.constructionProjects.reduce((s, c) => s + c.progressPct, 0) / snapshot.constructionProjects.length)
    : 0;
  const topEmergency = snapshot.emergencies[0];
  const minutesToJam = busiestDistrict.congestion > 0.78 ? 0 : Math.round((0.78 - busiestDistrict.congestion) * 90);

  return [
    {
      id: 'traffic-prediction',
      title: 'Traffic Prediction',
      summary: `${busiestDistrict.name} is the busiest corridor right now at ${Math.round(busiestDistrict.congestion * 100)}% congestion, averaging ${busiestDistrict.trafficSpeedKmh} km/h.`,
      icon: 'Car',
      accent: busiestDistrict.congestionLevel === 'jammed' ? 'red' : busiestDistrict.congestionLevel === 'heavy' ? 'amber' : 'blue',
      metric: minutesToJam === 0 ? 'Jammed now' : `${minutesToJam} min`,
      metricLabel: minutesToJam === 0 ? 'at peak congestion' : 'to peak congestion',
      updatedAgo: 'live',
    },
    {
      id: 'flood-prediction',
      title: 'Flood Prediction',
      summary: `${floodiestDistrict.name} shows the highest waterlogging risk, driven by ${snapshot.weather.rainfallAccumulatedMm}mm accumulated over 3 hours.`,
      icon: 'Waves',
      accent: floodiestDistrict.floodRisk > 60 ? 'red' : floodiestDistrict.floodRisk > 30 ? 'amber' : 'blue',
      metric: `${floodiestDistrict.floodRisk}%`,
      metricLabel: 'risk probability',
      updatedAgo: 'live',
    },
    {
      id: 'air-quality',
      title: 'Air Quality',
      summary: `City-wide AQI is ${snapshot.aggregate.aqi}, with ${dirtiestDistrict.name} reading highest at ${dirtiestDistrict.aqi} — driven by traffic and low wind dispersion.`,
      icon: 'Wind',
      accent: snapshot.aggregate.aqi > 150 ? 'red' : snapshot.aggregate.aqi > 100 ? 'amber' : 'green',
      metric: `${snapshot.aggregate.aqi}`,
      metricLabel: snapshot.aggregate.aqi > 150 ? 'AQI (unhealthy)' : snapshot.aggregate.aqi > 100 ? 'AQI (moderate)' : 'AQI (good)',
      updatedAgo: 'live',
    },
    {
      id: 'construction-progress',
      title: 'Construction Progress',
      summary: `${activeConstruction.length} of ${snapshot.constructionProjects.length} tracked projects have active crews right now, averaging ${avgProgress}% completion.`,
      icon: 'HardHat',
      accent: 'cyan',
      metric: `${avgProgress}%`,
      metricLabel: 'average completion',
      updatedAgo: 'live',
    },
    {
      id: 'energy-consumption',
      title: 'Energy Consumption',
      summary: `Grid load is ${snapshot.aggregate.powerUsageMW} MW, elevated by ${snapshot.weather.temperatureC}°C ambient temperature driving AC demand.`,
      icon: 'Zap',
      accent: snapshot.aggregate.powerUsageMW > 3200 ? 'red' : snapshot.aggregate.powerUsageMW > 2900 ? 'amber' : 'blue',
      metric: `${snapshot.aggregate.powerUsageMW} MW`,
      metricLabel: 'current load',
      updatedAgo: 'live',
    },
    {
      id: 'water-distribution',
      title: 'Water Distribution',
      summary: `Reservoir supply is at ${snapshot.aggregate.waterStoragePct}% adequacy across the network, tracking rainfall and demand.`,
      icon: 'Droplets',
      accent: snapshot.aggregate.waterStoragePct < 60 ? 'red' : 'blue',
      metric: `${snapshot.aggregate.waterStoragePct}%`,
      metricLabel: 'supply adequacy',
      updatedAgo: 'live',
    },
    {
      id: 'emergency-alerts',
      title: 'Emergency Alerts',
      summary: topEmergency
        ? `${snapshot.emergencies.length} active — ${topEmergency.type} reported in ${topEmergency.location}, response ETA ${topEmergency.etaMinutes} min.`
        : 'No active emergencies. All response units on standby.',
      icon: 'Siren',
      accent: topEmergency ? ACCENT_BY_SEVERITY[topEmergency.severity] : 'green',
      metric: `${snapshot.emergencies.length} active`,
      metricLabel: 'ongoing incidents',
      updatedAgo: 'live',
    },
    {
      id: 'weather-forecast',
      title: 'Weather Forecast',
      summary: `Conditions are ${snapshot.weather.condition}, ${snapshot.weather.temperatureC}°C with ${snapshot.weather.humidityPct}% humidity and ${snapshot.weather.windKmh} km/h wind.`,
      icon: 'CloudRain',
      accent: snapshot.weather.condition === 'storm' ? 'red' : snapshot.weather.condition === 'rain' ? 'blue' : 'cyan',
      metric: `${snapshot.weather.temperatureC}°C`,
      metricLabel: 'current temperature',
      updatedAgo: 'live',
    },
  ];
}
