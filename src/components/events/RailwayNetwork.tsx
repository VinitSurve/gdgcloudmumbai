import { useLayoutEffect, useState } from 'react';
import type { MutableRefObject, ReactNode, RefObject } from 'react';
import Station from './Station';
import type { Route, RouteId } from '@/types/route';

export const NETWORK_VIEWBOX = { width: 800, height: 600 };

export type StationPosition = {
  stationId: string;
  routeId: RouteId;
  x: number;
  y: number;
  index: number;
};

export type StationPositionMap = Record<RouteId, StationPosition[]>;

const PATHS: Record<RouteId, string> = {
  upcoming: 'M 400 90 C 340 150 280 180 220 210 L 220 560',
  featured: 'M 400 90 L 400 560',
  past: 'M 400 90 C 460 150 520 180 580 210 L 580 560',
};

const BASE_TRACK = '#c5c5c5';
const BASE_TEXT = '#666666';

interface RailwayNetworkProps {
  routes: Route[];
  activeRouteId: RouteId | null;
  activeStationId: string | null;

  // FIXED HERE
  svgRef: RefObject<SVGSVGElement | null>;

  pathRefs: MutableRefObject<Record<RouteId, SVGPathElement | null>>;
  onStationsReady: (positions: StationPositionMap) => void;
  children?: ReactNode;
}

export default function RailwayNetwork({
  routes,
  activeRouteId,
  activeStationId,
  svgRef,
  pathRefs,
  onStationsReady,
  children,
}: RailwayNetworkProps) {
  const [positions, setPositions] = useState<StationPositionMap>({
    upcoming: [],
    featured: [],
    past: [],
  });

  useLayoutEffect(() => {
    const nextPositions: StationPositionMap = {
      upcoming: [],
      featured: [],
      past: [],
    };

    routes.forEach((route) => {
      const path = pathRefs.current[route.id];
      if (!path) return;

      const length = path.getTotalLength();

      nextPositions[route.id] = route.stations.map((station, index) => {
        const point = path.getPointAtLength(length * station.progress);

        return {
          stationId: station.id,
          routeId: route.id,
          x: point.x,
          y: point.y,
          index,
        };
      });
    });

    setPositions(nextPositions);
    onStationsReady(nextPositions);
  }, [routes, onStationsReady, pathRefs]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${NETWORK_VIEWBOX.width} ${NETWORK_VIEWBOX.height}`}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <path
        d="M 220 210 L 580 210"
        stroke={BASE_TRACK}
        strokeWidth={3}
        fill="none"
      />

      <path
        d="M 400 90 L 400 210"
        stroke={BASE_TRACK}
        strokeWidth={3}
        fill="none"
      />

      {routes.map((route) => (
        <path
          key={route.id}
          ref={(node) => {
            pathRefs.current[route.id] = node;
          }}
          d={PATHS[route.id]}
          stroke={BASE_TRACK}
          strokeWidth={3}
          fill="none"
          opacity={activeRouteId && activeRouteId !== route.id ? 0.35 : 0.9}
        />
      ))}

      {activeRouteId && (
        <path
          d={PATHS[activeRouteId]}
          stroke={
            routes.find((route) => route.id === activeRouteId)?.color ||
            '#111111'
          }
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
      )}

      <circle
        cx={400}
        cy={90}
        r={12}
        fill="#111111"
        stroke="#c5c5c5"
        strokeWidth={3}
      />

      <text
        x={400}
        y={55}
        textAnchor="middle"
        fill="#111111"
        fontSize={16}
        fontWeight={700}
      >
        CSMT
      </text>

      <text
        x={400}
        y={75}
        textAnchor="middle"
        fill={BASE_TEXT}
        fontSize={11}
        fontWeight={500}
      >
        Mumbai Event Junction
      </text>

      <text
        x={220}
        y={250}
        textAnchor="middle"
        fill={activeRouteId === 'upcoming' ? '#111111' : BASE_TEXT}
        fontSize={12}
        fontWeight={600}
        letterSpacing="0.12em"
      >
        UPCOMING
      </text>

      <text
        x={400}
        y={250}
        textAnchor="middle"
        fill={activeRouteId === 'featured' ? '#111111' : BASE_TEXT}
        fontSize={12}
        fontWeight={600}
        letterSpacing="0.12em"
      >
        FEATURED
      </text>

      <text
        x={580}
        y={250}
        textAnchor="middle"
        fill={activeRouteId === 'past' ? '#111111' : BASE_TEXT}
        fontSize={12}
        fontWeight={600}
        letterSpacing="0.12em"
      >
        PAST
      </text>

      {routes.map((route) =>
        positions[route.id]?.map((position) => {
          const station = route.stations[position.index];

          return (
            <Station
              key={station.id}
              x={position.x}
              y={position.y}
              name={station.name}
              type={station.type}
              isActive={activeStationId === station.id}
              color={route.color}
            />
          );
        })
      )}

      {children}
    </svg>
  );
}