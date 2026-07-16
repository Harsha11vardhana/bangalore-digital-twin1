// Core domain types for the Bangalore Digital Twin frontend.
// All data here is simulated — there is no backend in this project.

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export type LayerId =
  | 'buildings'
  | 'roads'
  | 'metro'
  | 'traffic'
  | 'weather'
  | 'greenCover'
  | 'construction'
  | 'hospitals'
  | 'schools'
  | 'waterBodies'
  | 'pollution'
  | 'population'
  | 'energy'
  | 'floodRisk'
  | 'aiInsights';

export interface LayerConfig {
  id: LayerId;
  label: string;
  description: string;
  icon: string; // lucide icon name, resolved in component
  category: 'infrastructure' | 'environment' | 'safety' | 'intelligence';
  enabled: boolean;
  accent: string; // tailwind color class fragment used for the layer swatch
}

export interface KPIData {
  id: string;
  label: string;
  value: number;
  unit: string;
  delta: number; // percentage change, signed
  trend: number[]; // sparkline points
  status: 'good' | 'warning' | 'critical';
  icon: string;
}

export interface District {
  id: string;
  name: string;
  center: [number, number];
  population: number;
  aqi: number;
}

export interface PointOfInterest {
  id: string;
  name: string;
  category: 'hospital' | 'school' | 'metro' | 'landmark' | 'construction' | 'airport' | 'railway';
  coordinates: [number, number];
  meta?: string;
}

export interface HeatmapPoint {
  coordinates: [number, number];
  weight: number;
}

export interface AICard {
  id: string;
  title: string;
  summary: string;
  icon: string;
  accent: 'blue' | 'cyan' | 'amber' | 'red' | 'green';
  metric: string;
  metricLabel: string;
  updatedAgo: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  flyTo?: { center: [number, number]; zoom: number };
  planSteps?: string[];
  layersActivated?: string[];
}

export interface SamplePrompt {
  id: string;
  label: string;
  prompt: string;
}

export interface TrafficSegment {
  id: string;
  path: [number, number][];
  speed: number; // km/h
  congestion: 'free' | 'moderate' | 'heavy' | 'jammed';
}

export interface WeatherState {
  condition: 'clear' | 'cloudy' | 'rain' | 'storm';
  temperatureC: number;
  humidity: number;
  windKmh: number;
  rainfallMm: number;
}

export interface EmergencyAlert {
  id: string;
  type: 'fire' | 'medical' | 'flood' | 'accident' | 'power';
  location: string;
  coordinates: [number, number];
  severity: 'low' | 'medium' | 'high';
  time: string;
}
