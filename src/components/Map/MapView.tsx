import { useMemo, useRef, useCallback, useEffect } from 'react';
import Map, { NavigationControl, type MapRef } from 'react-map-gl/maplibre';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { useControl } from 'react-map-gl/maplibre';
import { PathLayer, ScatterplotLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import 'maplibre-gl/dist/maplibre-gl.css';

import { useTwinStore } from '@/store/useStore';
import { useSimulationStore } from '@/store/useSimulationStore';
import { BANGALORE_CENTER, POINTS_OF_INTEREST, METRO_LINES } from '@/data/mockData';
import { selectPollutionHeatmap, selectPopulationHeatmap, selectFloodRiskHeatmap, selectTrafficSegments } from '@/sim/selectors';

// Free, no-API-key vector style with 3D building support
const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

const CATEGORY_COLOR: Record<string, [number, number, number]> = {
  hospital: [255, 84, 112],
  school: [34, 240, 216],
  metro: [76, 141, 255],
  landmark: [255, 180, 84],
  construction: [255, 180, 84],
  airport: [76, 141, 255],
  railway: [124, 138, 165],
};

const CONGESTION_COLOR: Record<string, [number, number, number]> = {
  free: [62, 224, 131],
  moderate: [255, 180, 84],
  heavy: [255, 106, 61],
  jammed: [255, 84, 112],
};

const EMERGENCY_COLOR: Record<string, [number, number, number]> = {
  low: [62, 224, 131],
  medium: [255, 180, 84],
  high: [255, 84, 112],
};

function DeckGLOverlay(props: ConstructorParameters<typeof MapboxOverlay>[0]) {
  const overlay = useControl<MapboxOverlay>(() => new MapboxOverlay(props));
  overlay.setProps(props);
  return null;
}

export default function MapView() {
  const mapRef = useRef<MapRef | null>(null);
  const { layers, flyToTarget, setSelectedDistrict, highlightMetro } = useTwinStore();
  const snapshot = useSimulationStore((s) => s.snapshot);

  const pollutionData = useMemo(() => selectPollutionHeatmap(snapshot), [snapshot]);
  const populationData = useMemo(() => selectPopulationHeatmap(snapshot), [snapshot]);
  const floodData = useMemo(() => selectFloodRiskHeatmap(snapshot), [snapshot]);
  const trafficData = useMemo(() => selectTrafficSegments(snapshot), [snapshot]);

  useEffect(() => {
    if (!flyToTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: flyToTarget.center,
      zoom: flyToTarget.zoom,
      pitch: flyToTarget.pitch ?? 45,
      bearing: flyToTarget.bearing ?? 0,
      duration: 2200,
      essential: true,
    });
  }, [flyToTarget]);

  const deckLayers = useMemo(() => {
    const result: any[] = [];

    if (layers.pollution) {
      result.push(
        new HeatmapLayer({
          id: 'pollution-heatmap',
          data: pollutionData,
          getPosition: (d: any) => d.coordinates,
          getWeight: (d: any) => d.weight,
          radiusPixels: 55,
          intensity: 1,
          threshold: 0.03,
          colorRange: [
            [76, 141, 255, 60],
            [34, 240, 216, 120],
            [255, 180, 84, 160],
            [255, 106, 61, 200],
            [255, 84, 112, 255],
          ],
        })
      );
    }

    if (layers.population) {
      result.push(
        new HeatmapLayer({
          id: 'population-heatmap',
          data: populationData,
          getPosition: (d: any) => d.coordinates,
          getWeight: (d: any) => d.weight,
          radiusPixels: 45,
          intensity: 1.2,
          colorRange: [
            [11, 18, 32, 0],
            [76, 141, 255, 100],
            [76, 141, 255, 180],
            [34, 240, 216, 220],
            [34, 240, 216, 255],
          ],
        })
      );
    }

    if (layers.floodRisk) {
      result.push(
        new HeatmapLayer({
          id: 'flood-risk-heatmap',
          data: floodData,
          getPosition: (d: any) => d.coordinates,
          getWeight: (d: any) => d.weight,
          radiusPixels: 60,
          colorRange: [
            [11, 18, 32, 0],
            [76, 141, 255, 120],
            [76, 141, 255, 200],
            [255, 84, 112, 240],
            [255, 84, 112, 255],
          ],
        })
      );
    }

    if (layers.metro) {
      Object.values(METRO_LINES).forEach((line) => {
        result.push(
          new PathLayer({
            id: `metro-${line.name}`,
            data: [{ path: line.path }],
            getPath: (d: any) => d.path,
            getColor: highlightMetro
              ? [34, 240, 216, 255]
              : [
                  parseInt(line.color.slice(1, 3), 16),
                  parseInt(line.color.slice(3, 5), 16),
                  parseInt(line.color.slice(5, 7), 16),
                  220,
                ],
            getWidth: highlightMetro ? 7 : 4,
            widthMinPixels: highlightMetro ? 5 : 3,
            capRounded: true,
            jointRounded: true,
          })
        );
      });

      result.push(
        new ScatterplotLayer({
          id: 'metro-stations',
          data: POINTS_OF_INTEREST.filter((p) => p.category === 'metro'),
          getPosition: (d: any) => d.coordinates,
          getFillColor: highlightMetro ? [34, 240, 216, 255] : [76, 141, 255, 230],
          getRadius: highlightMetro ? 90 : 60,
          radiusMinPixels: highlightMetro ? 8 : 5,
          stroked: true,
          getLineColor: [232, 240, 255, 255],
          lineWidthMinPixels: 1.5,
          pickable: true,
        })
      );
    }

    if (layers.traffic) {
      result.push(
        new PathLayer({
          id: 'traffic-segments',
          data: trafficData,
          getPath: (d: any) => d.path,
          getColor: (d: any) => CONGESTION_COLOR[d.congestion],
          getWidth: 6,
          widthMinPixels: 4,
          capRounded: true,
        })
      );
    }

    if (layers.hospitals) {
      result.push(
        new ScatterplotLayer({
          id: 'hospitals',
          data: POINTS_OF_INTEREST.filter((p) => p.category === 'hospital'),
          getPosition: (d: any) => d.coordinates,
          getFillColor: CATEGORY_COLOR.hospital,
          getRadius: 70,
          radiusMinPixels: 6,
          stroked: true,
          getLineColor: [5, 8, 13, 255],
          lineWidthMinPixels: 1.5,
          pickable: true,
        })
      );
    }

    if (layers.schools) {
      result.push(
        new ScatterplotLayer({
          id: 'schools',
          data: POINTS_OF_INTEREST.filter((p) => p.category === 'school'),
          getPosition: (d: any) => d.coordinates,
          getFillColor: CATEGORY_COLOR.school,
          getRadius: 65,
          radiusMinPixels: 6,
          stroked: true,
          getLineColor: [5, 8, 13, 255],
          lineWidthMinPixels: 1.5,
          pickable: true,
        })
      );
    }

    if (layers.construction) {
      result.push(
        new ScatterplotLayer({
          id: 'construction-points',
          data: snapshot.constructionProjects,
          getPosition: (d: any) => d.coordinates,
          getFillColor: CATEGORY_COLOR.construction,
          getRadius: 85,
          radiusMinPixels: 7,
          stroked: true,
          getLineColor: [5, 8, 13, 255],
          lineWidthMinPixels: 1.5,
          pickable: true,
        })
      );
    }

    // Live emergency markers — always visible as part of mission-control awareness,
    // pulsing via radius driven straight off the simulation snapshot.
    if (layers.aiInsights && snapshot.emergencies.length > 0) {
      result.push(
        new ScatterplotLayer({
          id: 'emergencies',
          data: snapshot.emergencies,
          getPosition: (d: any) => d.coordinates,
          getFillColor: (d: any) => EMERGENCY_COLOR[d.severity],
          getRadius: (d: any) => (d.severity === 'high' ? 160 : d.severity === 'medium' ? 120 : 90),
          radiusMinPixels: 8,
          stroked: true,
          getLineColor: [232, 240, 255, 255],
          lineWidthMinPixels: 2,
          pickable: true,
        })
      );
    }

    // Always show airport, railway, landmarks as subtle reference points
    result.push(
      new ScatterplotLayer({
        id: 'landmarks',
        data: POINTS_OF_INTEREST.filter((p) => ['landmark', 'airport', 'railway'].includes(p.category)),
        getPosition: (d: any) => d.coordinates,
        getFillColor: [124, 138, 165, 200],
        getRadius: 50,
        radiusMinPixels: 3,
        pickable: true,
      })
    );

    return result;
  }, [layers, pollutionData, populationData, floodData, trafficData, highlightMetro, snapshot]);

  const onMapClick = useCallback(() => {
    setSelectedDistrict(null);
  }, [setSelectedDistrict]);

  return (
    <div className="absolute inset-0">
      <Map
        ref={mapRef}
        mapLib={import('maplibre-gl')}
        initialViewState={{
          longitude: BANGALORE_CENTER[0],
          latitude: BANGALORE_CENTER[1],
          zoom: 11.5,
          pitch: 45,
          bearing: 0,
        }}
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAP_STYLE}
        onClick={onMapClick}
        attributionControl={true}
      >
        <NavigationControl position="bottom-right" visualizePitch showZoom />
        <DeckGLOverlay layers={deckLayers} interleaved />
      </Map>
    </div>
  );
}
