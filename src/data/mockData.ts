import type {
  District,
  PointOfInterest,
  HeatmapPoint,
  AICard,
  SamplePrompt,
  TrafficSegment,
  LayerConfig,
  EmergencyAlert,
  TimeOfDay,
} from '@/types';

// Bangalore's approximate center
export const BANGALORE_CENTER: [number, number] = [77.5946, 12.9716];

export const DISTRICTS: District[] = [
  { id: 'mg-road', name: 'MG Road', center: [77.6074, 12.9757], population: 42000, aqi: 118 },
  { id: 'koramangala', name: 'Koramangala', center: [77.6271, 12.9352], population: 185000, aqi: 96 },
  { id: 'indiranagar', name: 'Indiranagar', center: [77.6408, 12.9719], population: 132000, aqi: 104 },
  { id: 'whitefield', name: 'Whitefield', center: [77.75, 12.9698], population: 210000, aqi: 88 },
  { id: 'electronic-city', name: 'Electronic City', center: [77.6648, 12.8452], population: 260000, aqi: 92 },
  { id: 'jayanagar', name: 'Jayanagar', center: [77.5833, 12.9308], population: 176000, aqi: 84 },
  { id: 'malleswaram', name: 'Malleswaram', center: [77.5722, 13.0035], population: 98000, aqi: 90 },
  { id: 'hebbal', name: 'Hebbal', center: [77.5959, 13.0359], population: 145000, aqi: 112 },
  { id: 'btm-layout', name: 'BTM Layout', center: [77.6101, 12.9166], population: 158000, aqi: 108 },
  { id: 'yeshwanthpur', name: 'Yeshwanthpur', center: [77.5547, 13.0284], population: 121000, aqi: 121 },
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
  { id: 'nimhans', name: 'NIMHANS Hospital', category: 'hospital', coordinates: [77.5958, 12.9432] },
  { id: 'manipal-hospital', name: 'Manipal Hospital', category: 'hospital', coordinates: [77.6387, 12.9581] },
  { id: 'fortis-hospital', name: 'Fortis Hospital Bannerghatta', category: 'hospital', coordinates: [77.6006, 12.8845] },
  { id: 'victoria-hospital', name: 'Victoria Hospital', category: 'hospital', coordinates: [77.5764, 12.9634] },
  { id: 'nps-koramangala', name: 'National Public School, Koramangala', category: 'school', coordinates: [77.625, 12.9345] },
  { id: 'bishop-cotton', name: 'Bishop Cotton Boys School', category: 'school', coordinates: [77.6041, 12.9779] },
  { id: 'delhi-public', name: 'Delhi Public School, Whitefield', category: 'school', coordinates: [77.7501, 12.9698] },
  { id: 'mg-metro', name: 'MG Road Metro Station', category: 'metro', coordinates: [77.6062, 12.9757] },
  { id: 'byappanahalli-metro', name: 'Baiyappanahalli Metro Station', category: 'metro', coordinates: [77.6455, 12.9908] },
  { id: 'majestic-metro', name: 'Majestic (Kempegowda) Metro Station', category: 'metro', coordinates: [77.5722, 12.9767] },
  { id: 'indiranagar-metro', name: 'Indiranagar Metro Station', category: 'metro', coordinates: [77.6408, 12.9784] },
  { id: 'silk-board-construction', name: 'Silk Board Flyover Extension', category: 'construction', coordinates: [77.6229, 12.9172] },
  { id: 'orr-construction', name: 'Outer Ring Road Widening — Phase 2', category: 'construction', coordinates: [77.7011, 12.9352] },
  { id: 'metro-purple-ext', name: 'Purple Line Extension Works', category: 'construction', coordinates: [77.4989, 12.9634] },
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

// Deterministic pseudo-random so numbers feel "live" but stable within a session
function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}
const rand = seededRandom(42);

export function generateSparkline(base: number, points = 12, volatility = 0.08): number[] {
  const arr: number[] = [];
  let current = base;
  for (let i = 0; i < points; i++) {
    current = current * (1 + (rand() - 0.5) * volatility);
    arr.push(Math.round(current * 100) / 100);
  }
  return arr;
}

export function generatePollutionHeatmap(count = 400): HeatmapPoint[] {
  const points: HeatmapPoint[] = [];
  for (let i = 0; i < count; i++) {
    const district = DISTRICTS[Math.floor(rand() * DISTRICTS.length)];
    const jitterLng = (rand() - 0.5) * 0.06;
    const jitterLat = (rand() - 0.5) * 0.06;
    points.push({
      coordinates: [district.center[0] + jitterLng, district.center[1] + jitterLat],
      weight: Math.max(10, district.aqi * (0.6 + rand() * 0.8)),
    });
  }
  return points;
}

export function generatePopulationHeatmap(count = 500): HeatmapPoint[] {
  const points: HeatmapPoint[] = [];
  for (let i = 0; i < count; i++) {
    const district = DISTRICTS[Math.floor(rand() * DISTRICTS.length)];
    const jitterLng = (rand() - 0.5) * 0.05;
    const jitterLat = (rand() - 0.5) * 0.05;
    points.push({
      coordinates: [district.center[0] + jitterLng, district.center[1] + jitterLat],
      weight: district.population / 1000,
    });
  }
  return points;
}

export function generateFloodRiskZones(): HeatmapPoint[] {
  // Areas historically prone to waterlogging in Bangalore (approximate, illustrative)
  const zones: [number, number][] = [
    [77.6229, 12.9172], // Silk Board
    [77.6455, 12.9908], // Baiyappanahalli
    [77.5959, 13.0359], // Hebbal
    [77.75, 12.9698], // Whitefield low-lying stretch
    [77.6101, 12.9166], // BTM layout
  ];
  const points: HeatmapPoint[] = [];
  zones.forEach(([lng, lat]) => {
    for (let i = 0; i < 60; i++) {
      points.push({
        coordinates: [lng + (rand() - 0.5) * 0.02, lat + (rand() - 0.5) * 0.02],
        weight: 40 + rand() * 60,
      });
    }
  });
  return points;
}

export function generateTrafficSegments(timeOfDay: TimeOfDay): TrafficSegment[] {
  const congestionByTime: Record<TimeOfDay, TrafficSegment['congestion'][]> = {
    morning: ['heavy', 'jammed', 'moderate'],
    afternoon: ['moderate', 'free', 'moderate'],
    evening: ['jammed', 'heavy', 'heavy'],
    night: ['free', 'free', 'moderate'],
  };
  const options = congestionByTime[timeOfDay];

  const roads: [number, number][][] = [
    [
      [77.6229, 12.9172],
      [77.6271, 12.9352],
      [77.6408, 12.9719],
    ],
    [
      [77.5722, 12.9767],
      [77.5905, 12.9794],
      [77.6062, 12.9757],
    ],
    [
      [77.5547, 13.0284],
      [77.5722, 13.0035],
      [77.5959, 13.0359],
    ],
    [
      [77.6408, 12.9719],
      [77.6648, 12.8452],
      [77.7011, 12.9352],
    ],
    [
      [77.5722, 12.9767],
      [77.5833, 12.9308],
      [77.6101, 12.9166],
    ],
  ];

  return roads.map((path, i) => ({
    id: `segment-${i}`,
    path,
    speed: Math.round(8 + rand() * 42),
    congestion: options[i % options.length],
  }));
}

export const DEFAULT_LAYERS: LayerConfig[] = [
  { id: 'buildings', label: 'Buildings', description: '3D building extrusions', icon: 'Building2', category: 'infrastructure', enabled: true, accent: 'signal-blue' },
  { id: 'roads', label: 'Roads', description: 'Street network', icon: 'Route', category: 'infrastructure', enabled: true, accent: 'ink-muted' },
  { id: 'metro', label: 'Metro', description: 'Namma Metro lines & stations', icon: 'TrainFront', category: 'infrastructure', enabled: true, accent: 'signal-blue' },
  { id: 'traffic', label: 'Traffic', description: 'Live congestion simulation', icon: 'Car', category: 'infrastructure', enabled: false, accent: 'alert-amber' },
  { id: 'weather', label: 'Weather', description: 'Cloud & rain overlay', icon: 'CloudRain', category: 'environment', enabled: false, accent: 'signal-blue' },
  { id: 'greenCover', label: 'Green Cover', description: 'Parks & vegetation', icon: 'Trees', category: 'environment', enabled: false, accent: 'alert-green' },
  { id: 'construction', label: 'Construction', description: 'Active project sites', icon: 'HardHat', category: 'infrastructure', enabled: false, accent: 'alert-amber' },
  { id: 'hospitals', label: 'Hospitals', description: 'Medical facilities', icon: 'Cross', category: 'safety', enabled: false, accent: 'alert-red' },
  { id: 'schools', label: 'Schools', description: 'Educational institutions', icon: 'GraduationCap', category: 'safety', enabled: false, accent: 'pulse-cyan' },
  { id: 'waterBodies', label: 'Water Bodies', description: 'Lakes & reservoirs', icon: 'Droplets', category: 'environment', enabled: true, accent: 'signal-blue' },
  { id: 'pollution', label: 'Pollution Heatmap', description: 'Air quality density', icon: 'Wind', category: 'environment', enabled: false, accent: 'alert-red' },
  { id: 'population', label: 'Population Density', description: 'Residents per zone', icon: 'Users', category: 'intelligence', enabled: false, accent: 'signal-blue' },
  { id: 'energy', label: 'Energy Usage', description: 'Grid load simulation', icon: 'Zap', category: 'infrastructure', enabled: false, accent: 'alert-amber' },
  { id: 'floodRisk', label: 'Flood Risk', description: 'Waterlogging-prone zones', icon: 'Waves', category: 'safety', enabled: false, accent: 'signal-blue' },
  { id: 'aiInsights', label: 'AI Insights', description: 'Model-generated overlays', icon: 'Sparkles', category: 'intelligence', enabled: true, accent: 'pulse-cyan' },
];

export function generateAICards(): AICard[] {
  return [
    {
      id: 'traffic-prediction',
      title: 'Traffic Prediction',
      summary: 'Silk Board junction expected to reach jammed congestion in 22 minutes.',
      icon: 'Car',
      accent: 'amber',
      metric: '22 min',
      metricLabel: 'to peak congestion',
      updatedAgo: '30s ago',
    },
    {
      id: 'flood-prediction',
      title: 'Flood Prediction',
      summary: 'Moderate waterlogging risk near Bellandur and Silk Board if rainfall exceeds 40mm.',
      icon: 'Waves',
      accent: 'blue',
      metric: '38%',
      metricLabel: 'risk probability',
      updatedAgo: '2 min ago',
    },
    {
      id: 'air-quality',
      title: 'Air Quality',
      summary: 'City-wide AQI trending upward, Yeshwanthpur and MG Road show highest readings.',
      icon: 'Wind',
      accent: 'red',
      metric: '104',
      metricLabel: 'AQI (moderate)',
      updatedAgo: '1 min ago',
    },
    {
      id: 'construction-progress',
      title: 'Construction Progress',
      summary: 'Silk Board flyover extension at 64% completion, on track for Q1 handover.',
      icon: 'HardHat',
      accent: 'cyan',
      metric: '64%',
      metricLabel: 'project completion',
      updatedAgo: '4 hr ago',
    },
    {
      id: 'energy-consumption',
      title: 'Energy Consumption',
      summary: 'Grid load approaching evening peak, Electronic City drawing highest share.',
      icon: 'Zap',
      accent: 'amber',
      metric: '2,840 MW',
      metricLabel: 'current load',
      updatedAgo: '15s ago',
    },
    {
      id: 'water-distribution',
      title: 'Water Distribution',
      summary: 'Cauvery stage-5 supply nominal, two zones on tanker supplementation.',
      icon: 'Droplets',
      accent: 'blue',
      metric: '91%',
      metricLabel: 'supply adequacy',
      updatedAgo: '6 min ago',
    },
    {
      id: 'emergency-alerts',
      title: 'Emergency Alerts',
      summary: '1 active medical dispatch near Koramangala, response ETA 6 minutes.',
      icon: 'Siren',
      accent: 'red',
      metric: '1 active',
      metricLabel: 'ongoing incident',
      updatedAgo: 'just now',
    },
    {
      id: 'weather-forecast',
      title: 'Weather Forecast',
      summary: 'Light showers expected after 5 PM, clearing by night with mild winds.',
      icon: 'CloudRain',
      accent: 'cyan',
      metric: '24°C',
      metricLabel: 'current temperature',
      updatedAgo: '5 min ago',
    },
  ];
}

export const SAMPLE_PROMPTS: SamplePrompt[] = [
  { id: 'p1', label: 'Show traffic near MG Road', prompt: 'Show traffic near MG Road' },
  { id: 'p2', label: 'Fly to Electronic City', prompt: 'Fly to Electronic City' },
  { id: 'p3', label: 'Highlight metro stations', prompt: 'Highlight metro stations' },
  { id: 'p4', label: 'Show flood-prone areas', prompt: 'Show flood-prone areas' },
  { id: 'p5', label: 'Display hospitals nearby', prompt: 'Display hospitals nearby' },
];

export function generateEmergencyAlerts(): EmergencyAlert[] {
  return [
    { id: 'e1', type: 'medical', location: 'Koramangala 5th Block', coordinates: [77.6271, 12.9352], severity: 'medium', time: 'just now' },
    { id: 'e2', type: 'accident', location: 'Silk Board Junction', coordinates: [77.6229, 12.9172], severity: 'high', time: '4 min ago' },
    { id: 'e3', type: 'power', location: 'Yeshwanthpur Sector 3', coordinates: [77.5547, 13.0284], severity: 'low', time: '18 min ago' },
  ];
}

export function generateKPIBase() {
  return {
    population: 13_608_000,
    activeVehicles: 842_300,
    avgTrafficSpeed: 24.6,
    aqi: 104,
    constructionProjects: 187,
    waterStorage: 78.4,
    powerUsage: 2840,
    rainfall: 6.2,
    emergencyCases: 12,
  };
}
