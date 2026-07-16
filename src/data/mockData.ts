import type { LayerConfig, SamplePrompt, PointOfInterest } from '@/types';
import type { DistrictProfile } from '@/sim/types';

// Bangalore's approximate center
export const BANGALORE_CENTER: [number, number] = [77.5946, 12.9716];

/**
 * Static geography + character of each district. These are the "given"
 * inputs to the simulation (population baseline, how commercial the area
 * is, flood vulnerability, pollution tendency) — the simulation engine
 * turns these into live, interdependent traffic/AQI/power/flood numbers
 * every tick. This is intentionally NOT simulated output.
 */
export const DISTRICT_PROFILES: DistrictProfile[] = [
  { id: 'mg-road', name: 'MG Road', center: [77.6074, 12.9757], type: 'commercial', basePopulation: 42000, trafficIntensity: 0.9, floodVulnerability: 0.35, pollutionTendency: 0.75 },
  { id: 'koramangala', name: 'Koramangala', center: [77.6271, 12.9352], type: 'tech', basePopulation: 185000, trafficIntensity: 0.85, floodVulnerability: 0.55, pollutionTendency: 0.55 },
  { id: 'indiranagar', name: 'Indiranagar', center: [77.6408, 12.9719], type: 'commercial', basePopulation: 132000, trafficIntensity: 0.8, floodVulnerability: 0.3, pollutionTendency: 0.6 },
  { id: 'whitefield', name: 'Whitefield', center: [77.75, 12.9698], type: 'tech', basePopulation: 210000, trafficIntensity: 0.75, floodVulnerability: 0.65, pollutionTendency: 0.4 },
  { id: 'electronic-city', name: 'Electronic City', center: [77.6648, 12.8452], type: 'tech', basePopulation: 260000, trafficIntensity: 0.8, floodVulnerability: 0.4, pollutionTendency: 0.45 },
  { id: 'jayanagar', name: 'Jayanagar', center: [77.5833, 12.9308], type: 'residential', basePopulation: 176000, trafficIntensity: 0.55, floodVulnerability: 0.3, pollutionTendency: 0.35 },
  { id: 'malleswaram', name: 'Malleswaram', center: [77.5722, 13.0035], type: 'residential', basePopulation: 98000, trafficIntensity: 0.5, floodVulnerability: 0.25, pollutionTendency: 0.4 },
  { id: 'hebbal', name: 'Hebbal', center: [77.5959, 13.0359], type: 'mixed', basePopulation: 145000, trafficIntensity: 0.7, floodVulnerability: 0.7, pollutionTendency: 0.65 },
  { id: 'btm-layout', name: 'BTM Layout', center: [77.6101, 12.9166], type: 'mixed', basePopulation: 158000, trafficIntensity: 0.75, floodVulnerability: 0.6, pollutionTendency: 0.55 },
  { id: 'yeshwanthpur', name: 'Yeshwanthpur', center: [77.5547, 13.0284], type: 'mixed', basePopulation: 121000, trafficIntensity: 0.65, floodVulnerability: 0.45, pollutionTendency: 0.7 },
];

export const POINTS_OF_INTEREST: PointOfInterest[] = [
  { id: 'kia', name: 'Kempegowda International Airport', category: 'airport', coordinates: [77.7066, 13.1986] },
  { id: 'city-railway', name: 'Bengaluru City Railway Station', category: 'railway', coordinates: [77.5688, 12.9784] },
  { id: 'cantt-railway', name: 'Bengaluru Cantonment Station', category: 'railway', coordinates: [77.6031, 12.9868] },
  { id: 'vidhana-soudha', name: 'Vidhana Soudha', category: 'landmark', coordinates: [77.5905, 12.9794] },
  { id: 'lalbagh', name: 'Lalbagh Botanical Garden', category: 'landmark', coordinates: [77.5848, 12.9507] },
  { id: 'cubbon-park', name: 'Cubbon Park', category: 'landmark', coordinates: [77.5931, 12.9763] },
  { id: 'bangalore-palace', name: 'Bangalore Palace', category: 'landmark', coordinates: [77.5921, 12.9987] },
  { id: 'isro', name: 'ISRO Headquarters', category: 'landmark', coordinates: [77.5619, 12.9698] },
  { id: 'nimhans', name: 'NIMHANS Hospital', category: 'hospital', coordinates: [77.5958, 12.9432], meta: 'koramangala' },
  { id: 'manipal-hospital', name: 'Manipal Hospital', category: 'hospital', coordinates: [77.6387, 12.9581], meta: 'indiranagar' },
  { id: 'fortis-hospital', name: 'Fortis Hospital Bannerghatta', category: 'hospital', coordinates: [77.6006, 12.8845], meta: 'electronic-city' },
  { id: 'victoria-hospital', name: 'Victoria Hospital', category: 'hospital', coordinates: [77.5764, 12.9634], meta: 'mg-road' },
  { id: 'nps-koramangala', name: 'National Public School, Koramangala', category: 'school', coordinates: [77.625, 12.9345] },
  { id: 'bishop-cotton', name: 'Bishop Cotton Boys School', category: 'school', coordinates: [77.6041, 12.9779] },
  { id: 'delhi-public', name: 'Delhi Public School, Whitefield', category: 'school', coordinates: [77.7501, 12.9698] },
  { id: 'mg-metro', name: 'MG Road Metro Station', category: 'metro', coordinates: [77.6062, 12.9757] },
  { id: 'byappanahalli-metro', name: 'Baiyappanahalli Metro Station', category: 'metro', coordinates: [77.6455, 12.9908] },
  { id: 'majestic-metro', name: 'Majestic (Kempegowda) Metro Station', category: 'metro', coordinates: [77.5722, 12.9767] },
  { id: 'indiranagar-metro', name: 'Indiranagar Metro Station', category: 'metro', coordinates: [77.6408, 12.9784] },
  { id: 'silk-board-construction', name: 'Silk Board Flyover Extension', category: 'construction', coordinates: [77.6229, 12.9172], meta: 'btm-layout' },
  { id: 'orr-construction', name: 'Outer Ring Road Widening — Phase 2', category: 'construction', coordinates: [77.7011, 12.9352], meta: 'koramangala' },
  { id: 'metro-purple-ext', name: 'Purple Line Extension Works', category: 'construction', coordinates: [77.4989, 12.9634], meta: 'yeshwanthpur' },
];

// Namma Metro simplified line geometries (approximate, for visualization only)
export const METRO_LINES = {
  purple: {
    name: 'Purple Line',
    color: '#8B5CF6',
    path: [
      [77.4989, 12.9634],
      [77.5303, 12.9634],
      [77.5722, 12.9767],
      [77.5905, 12.9794],
      [77.6062, 12.9757],
      [77.6271, 12.9772],
      [77.6455, 12.9908],
    ] as [number, number][],
  },
  green: {
    name: 'Green Line',
    color: '#22F0D8',
    path: [
      [77.5547, 13.0284],
      [77.5722, 13.0035],
      [77.573, 12.9868],
      [77.5722, 12.9767],
      [77.5764, 12.9634],
      [77.5807, 12.9432],
      [77.5833, 12.9308],
      [77.6101, 12.9166],
    ] as [number, number][],
  },
};

// Major road corridors used to render the traffic layer. Each links two
// district centers; congestion for the segment is interpolated from the
// simulated congestion of its endpoints.
export const ROAD_CORRIDORS: { id: string; from: string; to: string; path: [number, number][] }[] = [
  { id: 'btm-koramangala', from: 'btm-layout', to: 'koramangala', path: [[77.6229, 12.9172], [77.6271, 12.9352], [77.6408, 12.9719]] },
  { id: 'majestic-mgroad', from: 'mg-road', to: 'mg-road', path: [[77.5722, 12.9767], [77.5905, 12.9794], [77.6062, 12.9757]] },
  { id: 'yeshwanthpur-hebbal', from: 'yeshwanthpur', to: 'hebbal', path: [[77.5547, 13.0284], [77.5722, 13.0035], [77.5959, 13.0359]] },
  { id: 'indiranagar-electroniccity', from: 'indiranagar', to: 'electronic-city', path: [[77.6408, 12.9719], [77.6648, 12.8452], [77.7011, 12.9352]] },
  { id: 'mgroad-jayanagar', from: 'mg-road', to: 'jayanagar', path: [[77.5722, 12.9767], [77.5833, 12.9308], [77.6101, 12.9166]] },
];

export const DEFAULT_LAYERS: LayerConfig[] = [
  { id: 'buildings', label: 'Buildings', description: '3D building extrusions', icon: 'Building2', category: 'infrastructure', enabled: true, accent: 'signal-blue' },
  { id: 'roads', label: 'Roads', description: 'Street network', icon: 'Route', category: 'infrastructure', enabled: true, accent: 'ink-muted' },
  { id: 'metro', label: 'Metro', description: 'Namma Metro lines & stations', icon: 'TrainFront', category: 'infrastructure', enabled: true, accent: 'signal-blue' },
  { id: 'traffic', label: 'Traffic', description: 'Simulated live congestion', icon: 'Car', category: 'infrastructure', enabled: false, accent: 'alert-amber' },
  { id: 'weather', label: 'Weather', description: 'Cloud & rain overlay', icon: 'CloudRain', category: 'environment', enabled: false, accent: 'signal-blue' },
  { id: 'greenCover', label: 'Green Cover', description: 'Parks & vegetation', icon: 'Trees', category: 'environment', enabled: false, accent: 'alert-green' },
  { id: 'construction', label: 'Construction', description: 'Active project sites', icon: 'HardHat', category: 'infrastructure', enabled: false, accent: 'alert-amber' },
  { id: 'hospitals', label: 'Hospitals', description: 'Medical facilities', icon: 'Cross', category: 'safety', enabled: false, accent: 'alert-red' },
  { id: 'schools', label: 'Schools', description: 'Educational institutions', icon: 'GraduationCap', category: 'safety', enabled: false, accent: 'pulse-cyan' },
  { id: 'waterBodies', label: 'Water Bodies', description: 'Lakes & reservoirs', icon: 'Droplets', category: 'environment', enabled: true, accent: 'signal-blue' },
  { id: 'pollution', label: 'Pollution Heatmap', description: 'Simulated air quality density', icon: 'Wind', category: 'environment', enabled: false, accent: 'alert-red' },
  { id: 'population', label: 'Population Density', description: 'Residents per zone', icon: 'Users', category: 'intelligence', enabled: false, accent: 'signal-blue' },
  { id: 'energy', label: 'Energy Usage', description: 'Simulated grid load', icon: 'Zap', category: 'infrastructure', enabled: false, accent: 'alert-amber' },
  { id: 'floodRisk', label: 'Flood Risk', description: 'Simulated waterlogging risk', icon: 'Waves', category: 'safety', enabled: false, accent: 'signal-blue' },
  { id: 'aiInsights', label: 'AI Insights', description: 'Model-generated overlays', icon: 'Sparkles', category: 'intelligence', enabled: true, accent: 'pulse-cyan' },
];

export const SAMPLE_PROMPTS: SamplePrompt[] = [
  { id: 'p1', label: 'Show traffic near MG Road', prompt: 'Show traffic near MG Road' },
  { id: 'p2', label: 'Fly to Electronic City', prompt: 'Fly to Electronic City' },
  { id: 'p3', label: 'Highlight metro stations', prompt: 'Highlight metro stations' },
  { id: 'p4', label: 'Show flood-prone areas', prompt: 'Show flood-prone areas' },
  { id: 'p5', label: 'Display hospitals nearby', prompt: 'Display hospitals nearby' },
  { id: 'p6', label: "What's driving AQI right now?", prompt: "What's driving AQI right now?" },
];
