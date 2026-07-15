import { create } from 'zustand';
import type { LayerId, TimeOfDay, ChatMessage } from '@/types';
import { DEFAULT_LAYERS, BANGALORE_CENTER } from '@/data/mockData';

export interface FlyToTarget {
  center: [number, number];
  zoom: number;
  pitch?: number;
  bearing?: number;
}

interface TwinState {
  // Layers
  layers: Record<LayerId, boolean>;
  toggleLayer: (id: LayerId) => void;
  setLayer: (id: LayerId, value: boolean) => void;

  // Timeline
  timeOfDay: TimeOfDay;
  setTimeOfDay: (t: TimeOfDay) => void;
  timelineIndex: number; // 0-3
  setTimelineIndex: (i: number) => void;

  // Camera / map
  flyToTarget: FlyToTarget | null;
  flyTo: (target: FlyToTarget) => void;
  is3D: boolean;
  toggle3D: () => void;

  // Panels
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  analyticsOpen: boolean;
  toggleAnalytics: () => void;
  aiPanelOpen: boolean;
  toggleAIPanel: () => void;

  // Selection
  selectedDistrictId: string | null;
  setSelectedDistrict: (id: string | null) => void;
  highlightMetro: boolean;
  setHighlightMetro: (v: boolean) => void;

  // Chat
  chatMessages: ChatMessage[];
  addChatMessage: (m: ChatMessage) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Loading
  isBooting: boolean;
  setBooting: (v: boolean) => void;
}

const TIME_SEQUENCE: TimeOfDay[] = ['morning', 'afternoon', 'evening', 'night'];

export const useTwinStore = create<TwinState>((set, get) => ({
  layers: DEFAULT_LAYERS.reduce((acc, l) => {
    acc[l.id] = l.enabled;
    return acc;
  }, {} as Record<LayerId, boolean>),
  toggleLayer: (id) =>
    set((state) => ({ layers: { ...state.layers, [id]: !state.layers[id] } })),
  setLayer: (id, value) =>
    set((state) => ({ layers: { ...state.layers, [id]: value } })),

  timeOfDay: 'afternoon',
  setTimeOfDay: (t) => set({ timeOfDay: t, timelineIndex: TIME_SEQUENCE.indexOf(t) }),
  timelineIndex: 1,
  setTimelineIndex: (i) => set({ timelineIndex: i, timeOfDay: TIME_SEQUENCE[i] }),

  flyToTarget: { center: BANGALORE_CENTER, zoom: 11.5, pitch: 45, bearing: 0 },
  flyTo: (target) => set({ flyToTarget: target }),
  is3D: true,
  toggle3D: () => set((state) => ({ is3D: !state.is3D })),

  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  analyticsOpen: true,
  toggleAnalytics: () => set((state) => ({ analyticsOpen: !state.analyticsOpen })),
  aiPanelOpen: true,
  toggleAIPanel: () => set((state) => ({ aiPanelOpen: !state.aiPanelOpen })),

  selectedDistrictId: null,
  setSelectedDistrict: (id) => set({ selectedDistrictId: id }),
  highlightMetro: false,
  setHighlightMetro: (v) => set({ highlightMetro: v }),

  chatMessages: [],
  addChatMessage: (m) => set((state) => ({ chatMessages: [...state.chatMessages, m] })),

  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  isBooting: true,
  setBooting: (v) => set({ isBooting: v }),
}));

export { TIME_SEQUENCE };
