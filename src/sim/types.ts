// Types for the deterministic simulation engine. These describe the shape of
// a single "snapshot" — the full, internally-consistent state of the twin at
// one instant in simulated time. Every UI surface (KPIs, charts, heatmaps,
// map layers, the AI planner) reads from the same snapshot, so nothing can
// ever disagree about what the city is doing right now.

export type DistrictType = 'commercial' | 'residential' | 'tech' | 'mixed';

export interface DistrictProfile {
  id: string;
  name: string;
  center: [number, number];
  type: DistrictType;
  basePopulation: number;
  /** 0-1, how much this district's traffic spikes during rush hour */
  trafficIntensity: number;
  /** 0-1, how vulnerable this district is to waterlogging */
  floodVulnerability: number;
  /** 0-1, background pollution tendency (industrial corridors, traffic corridors) */
  pollutionTendency: number;
}

export type CongestionLevel = 'free' | 'moderate' | 'heavy' | 'jammed';

export interface DistrictSimState {
  id: string;
  name: string;
  center: [number, number];
  type: DistrictType;
  population: number;
  congestion: number; // 0-1
  congestionLevel: CongestionLevel;
  trafficSpeedKmh: number;
  aqi: number;
  floodRisk: number; // 0-100
  powerLoadMW: number;
  hospitalOccupancyPct: number;
}

export interface WeatherState {
  condition: 'clear' | 'cloudy' | 'rain' | 'storm';
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  rainfallMmPerHr: number;
  rainfallAccumulatedMm: number; // trailing 3h accumulation, drives flood risk
}

export type EmergencyType = 'fire' | 'medical' | 'flood' | 'accident' | 'power';
export type EmergencySeverity = 'low' | 'medium' | 'high';

export interface EmergencyEvent {
  id: string;
  type: EmergencyType;
  districtId: string;
  location: string;
  coordinates: [number, number];
  severity: EmergencySeverity;
  startMinutes: number; // minute-of-day this event begins (deterministic schedule)
  durationMinutes: number;
  etaMinutes: number; // response ETA, deterministic
}

export interface ConstructionProject {
  id: string;
  name: string;
  districtId: string;
  coordinates: [number, number];
  progressPct: number;
  status: 'active' | 'paused' | 'completing';
}

export interface AggregateKPIs {
  population: number;
  activeVehicles: number;
  avgTrafficSpeed: number;
  aqi: number;
  constructionProjects: number;
  waterStoragePct: number;
  powerUsageMW: number;
  rainfallMm: number;
  emergencyCases: number;
}

export interface SimSnapshot {
  simMinutes: number; // 0-1439, minute of the simulated day
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  weather: WeatherState;
  districts: DistrictSimState[];
  districtsById: Record<string, DistrictSimState>;
  emergencies: EmergencyEvent[];
  constructionProjects: ConstructionProject[];
  aggregate: AggregateKPIs;
}
