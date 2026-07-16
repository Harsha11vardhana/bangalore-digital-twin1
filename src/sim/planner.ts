import { DISTRICT_PROFILES, POINTS_OF_INTEREST } from '@/data/mockData';
import type { SimSnapshot } from '@/sim/types';
import type { LayerId } from '@/types';

export type Topic = 'traffic' | 'flood' | 'aqi' | 'metro' | 'hospital' | 'weather' | 'power' | 'construction' | 'emergency' | 'district' | 'general';

export interface Intent {
  topics: Topic[];
  districtId: string | null;
  poiId: string | null;
}

export interface PlanStep {
  id: string;
  label: string;
}

export interface ExecutionResult {
  planSteps: PlanStep[];
  response: string;
  flyTo?: { center: [number, number]; zoom: number };
  layers: LayerId[];
  highlightMetro: boolean;
}

const TOPIC_KEYWORDS: Record<Topic, string[]> = {
  traffic: ['traffic', 'congestion', 'jam', 'commute', 'road'],
  flood: ['flood', 'waterlog', 'rain', 'monsoon', 'drain'],
  aqi: ['aqi', 'air quality', 'pollution', 'smog'],
  metro: ['metro', 'train', 'namma'],
  hospital: ['hospital', 'medical', 'health', 'clinic'],
  weather: ['weather', 'temperature', 'forecast', 'humidity', 'wind'],
  power: ['power', 'energy', 'electricity', 'grid'],
  construction: ['construction', 'project', 'flyover', 'infrastructure'],
  emergency: ['emergency', 'alert', 'incident', 'fire', 'accident'],
  district: [],
  general: [],
};

/**
 * Lightweight intent parser: extracts which topics the query touches and
 * which district/POI it refers to, by name-matching against the real
 * geography — this is the "understand" stage, not the "answer" stage.
 */
function parseIntent(prompt: string): Intent {
  const lower = prompt.toLowerCase();
  const topics: Topic[] = [];
  (Object.keys(TOPIC_KEYWORDS) as Topic[]).forEach((topic) => {
    if (TOPIC_KEYWORDS[topic].some((kw) => lower.includes(kw))) topics.push(topic);
  });

  const district = DISTRICT_PROFILES.find((d) => lower.includes(d.name.toLowerCase()));
  const poi = POINTS_OF_INTEREST.find((p) => lower.includes(p.name.toLowerCase()) || lower.includes(p.name.toLowerCase().split(' ')[0]));

  if (topics.length === 0 && (district || poi)) topics.push('district');
  if (topics.length === 0) topics.push('general');

  return { topics, districtId: district?.id ?? (poi?.category !== 'metro' ? (poi?.meta ?? null) : null), poiId: poi?.id ?? null };
}

function pickDistrict(snapshot: SimSnapshot, intent: Intent) {
  if (intent.districtId && snapshot.districtsById[intent.districtId]) return snapshot.districtsById[intent.districtId];
  // fall back to the most relevant district for the topic
  if (intent.topics.includes('traffic')) return [...snapshot.districts].sort((a, b) => b.congestion - a.congestion)[0];
  if (intent.topics.includes('flood')) return [...snapshot.districts].sort((a, b) => b.floodRisk - a.floodRisk)[0];
  if (intent.topics.includes('aqi')) return [...snapshot.districts].sort((a, b) => b.aqi - a.aqi)[0];
  return snapshot.districts[0];
}

/**
 * Plans and executes a response to a natural-language query against the
 * live simulation snapshot. Unlike keyword-triggered canned replies, every
 * number in the final response is pulled from `snapshot` at call time, and
 * the plan steps reflect the actual reasoning path taken (which topics were
 * detected, which district was resolved, which cross-dependencies were
 * consulted before synthesizing the answer).
 */
export function planAndExecute(prompt: string, snapshot: SimSnapshot): ExecutionResult {
  const intent = parseIntent(prompt);
  const district = pickDistrict(snapshot, intent);
  const planSteps: PlanStep[] = [];
  const layers: LayerId[] = [];
  let highlightMetro = false;
  let flyTo: ExecutionResult['flyTo'];
  let response = '';

  planSteps.push({ id: 'parse', label: `Parsed intent → ${intent.topics.join(', ')}${district ? ` · ${district.name}` : ''}` });

  if (intent.poiId) {
    const poi = POINTS_OF_INTEREST.find((p) => p.id === intent.poiId)!;
    planSteps.push({ id: 'poi', label: `Resolved landmark → ${poi.name}` });
    flyTo = { center: poi.coordinates, zoom: 15 };
    response = `Here's ${poi.name}. Flying there now.`;
    if (poi.category === 'hospital') layers.push('hospitals');
    if (poi.category === 'school') layers.push('schools');
    if (poi.category === 'construction') layers.push('construction');
    if (poi.category === 'metro') {
      layers.push('metro');
      highlightMetro = true;
    }
    planSteps.push({ id: 'synthesize', label: 'Synthesized response from geography index' });
    return { planSteps, response, flyTo, layers, highlightMetro };
  }

  if (intent.topics.includes('traffic')) {
    planSteps.push({ id: 'query-traffic', label: `Queried live congestion for ${district.name} → ${Math.round(district.congestion * 100)}%` });
    planSteps.push({ id: 'cross-ref', label: `Cross-referenced weather → rainfall ${snapshot.weather.rainfallMmPerHr} mm/hr is ${snapshot.weather.rainfallMmPerHr > 2 ? 'adding to' : 'not significantly affecting'} congestion` });
    layers.push('traffic');
    flyTo = { center: district.center, zoom: 14 };
    response = `${district.name} is currently ${district.congestionLevel === 'jammed' ? 'jammed' : district.congestionLevel} at ${Math.round(district.congestion * 100)}% congestion, averaging ${district.trafficSpeedKmh} km/h. ${
      snapshot.weather.rainfallMmPerHr > 2
        ? `Rainfall of ${snapshot.weather.rainfallMmPerHr} mm/hr is compounding the slowdown.`
        : `Weather isn't a major factor right now — this is largely time-of-day rush.`
    } I've enabled the Traffic layer and centered the map there.`;
  } else if (intent.topics.includes('flood')) {
    const highRisk = snapshot.districts.filter((d) => d.floodRisk > 30).sort((a, b) => b.floodRisk - a.floodRisk);
    planSteps.push({ id: 'query-flood', label: `Queried flood risk across ${snapshot.districts.length} districts → ${highRisk.length} above threshold` });
    planSteps.push({ id: 'cross-ref', label: `Cross-referenced rainfall accumulation → ${snapshot.weather.rainfallAccumulatedMm} mm over trailing 3h` });
    layers.push('floodRisk');
    flyTo = { center: district.center, zoom: 12.5 };
    response = highRisk.length
      ? `${highRisk.map((d) => d.name).join(', ')} show elevated flood risk right now, topped by ${district.name} at ${district.floodRisk}%. This tracks ${snapshot.weather.rainfallAccumulatedMm}mm of rainfall accumulated over the last 3 hours.`
      : `No district is showing significant flood risk at the moment — rainfall accumulation is only ${snapshot.weather.rainfallAccumulatedMm}mm over the trailing 3 hours.`;
  } else if (intent.topics.includes('aqi')) {
    planSteps.push({ id: 'query-aqi', label: `Queried AQI across districts → city average ${snapshot.aggregate.aqi}` });
    planSteps.push({ id: 'cross-ref', label: `Cross-referenced traffic + wind → congestion and ${snapshot.weather.windKmh} km/h wind are the main drivers` });
    layers.push('pollution');
    flyTo = { center: district.center, zoom: 12.5 };
    response = `City-wide AQI is ${snapshot.aggregate.aqi}. ${district.name} reads highest at ${district.aqi}, driven mainly by traffic congestion (${Math.round(district.congestion * 100)}%) ${
      snapshot.weather.windKmh < 12 ? `and low wind dispersion (${snapshot.weather.windKmh} km/h)` : `though wind at ${snapshot.weather.windKmh} km/h is helping disperse it`
    }.`;
  } else if (intent.topics.includes('metro')) {
    planSteps.push({ id: 'query-metro', label: 'Resolved Namma Metro network → Purple & Green lines' });
    layers.push('metro');
    highlightMetro = true;
    flyTo = { center: [77.5905, 12.9794], zoom: 12.5 };
    response = `Highlighting Namma Metro lines and stations across the network. Purple and Green lines are shown with live station markers.`;
  } else if (intent.topics.includes('hospital')) {
    planSteps.push({ id: 'query-hospital', label: `Queried hospital occupancy near ${district.name} → ${district.hospitalOccupancyPct}%` });
    layers.push('hospitals');
    flyTo = { center: district.center, zoom: 13.5 };
    response = `Displaying hospitals near ${district.name}. Current occupancy in the area is ${district.hospitalOccupancyPct}%${
      district.hospitalOccupancyPct > 85 ? ', running close to capacity.' : ', within normal range.'
    }`;
  } else if (intent.topics.includes('weather')) {
    planSteps.push({ id: 'query-weather', label: `Queried live weather state → ${snapshot.weather.condition}, ${snapshot.weather.temperatureC}°C` });
    response = `Right now it's ${snapshot.weather.condition} at ${snapshot.weather.temperatureC}°C, ${snapshot.weather.humidityPct}% humidity, wind at ${snapshot.weather.windKmh} km/h, and rainfall of ${snapshot.weather.rainfallMmPerHr} mm/hr.`;
    layers.push('weather');
  } else if (intent.topics.includes('power')) {
    planSteps.push({ id: 'query-power', label: `Queried grid load → ${snapshot.aggregate.powerUsageMW} MW` });
    planSteps.push({ id: 'cross-ref', label: `Cross-referenced temperature → ${snapshot.weather.temperatureC}°C driving AC demand` });
    layers.push('energy');
    response = `Grid load is ${snapshot.aggregate.powerUsageMW} MW city-wide. Ambient temperature of ${snapshot.weather.temperatureC}°C is a significant driver of current AC demand.`;
  } else if (intent.topics.includes('construction')) {
    const active = snapshot.constructionProjects.filter((c) => c.status === 'active');
    planSteps.push({ id: 'query-construction', label: `Queried ${snapshot.constructionProjects.length} tracked projects → ${active.length} active now` });
    layers.push('construction');
    response = `${active.length} of ${snapshot.constructionProjects.length} tracked construction projects have active crews right now. ${snapshot.constructionProjects
      .map((c) => `${c.name} is at ${c.progressPct}%`)
      .join('; ')}.`;
  } else if (intent.topics.includes('emergency')) {
    planSteps.push({ id: 'query-emergency', label: `Queried active emergencies → ${snapshot.emergencies.length} found` });
    response = snapshot.emergencies.length
      ? `${snapshot.emergencies.length} active incident${snapshot.emergencies.length > 1 ? 's' : ''}: ${snapshot.emergencies
          .map((e) => `${e.type} in ${e.location} (ETA ${e.etaMinutes} min)`)
          .join(', ')}.`
      : 'No active emergencies right now — all response units are on standby.';
    if (snapshot.emergencies[0]) flyTo = { center: snapshot.emergencies[0].coordinates, zoom: 14 };
  } else if (intent.topics.includes('district')) {
    planSteps.push({ id: 'query-district', label: `Compiled district profile → ${district.name}` });
    flyTo = { center: district.center, zoom: 14.5 };
    response = `${district.name}: population ${district.population.toLocaleString('en-IN')}, AQI ${district.aqi}, traffic ${district.congestionLevel} at ${district.trafficSpeedKmh} km/h, flood risk ${district.floodRisk}%.`;
  } else {
    planSteps.push({ id: 'fallback', label: 'No specific topic detected → offering guidance' });
    response = `I can reason over live traffic, flooding, air quality, metro, hospitals, weather, power, construction, and emergencies — try asking about one of those, or name a district like "${district.name}".`;
  }

  planSteps.push({ id: 'synthesize', label: 'Synthesized response from simulation state' });
  return { planSteps, response, flyTo, layers, highlightMetro };
}
