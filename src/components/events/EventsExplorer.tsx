'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import clsx from 'clsx';
import { routes } from '@/data/routes';
import { events } from '@/data/events';
import type { RouteId } from '@/types/route';
import RailwayNetwork, { NETWORK_VIEWBOX, type StationPositionMap } from './RailwayNetwork';
import RailwayLever from './RailwayLever';
import RailwaySignal from './RailwaySignal';
import Train from './Train';
import EventCard from './EventCard';
import Image from 'next/image';

const EMPTY_POSITIONS: StationPositionMap = {
  upcoming: [],
  featured: [],
  past: [],
};

const LOCK_THRESHOLD = 0.02;

type JourneySegment = {
  scrollStart: number;
  scrollEnd: number;
  trainStart: number;
  trainEnd: number;
  stationIndex: number | null;
  isDestination?: boolean;
};

function buildSegments(stopPoints: number[]) {
  const startHoldWeight = 0.4;
  const moveWeight = 1;
  const dwellWeight = 0.6;
  const finalMoveWeight = 0.7;
  const destinationHoldWeight = 0.5;

  const totalWeight =
    startHoldWeight +
    stopPoints.length * (moveWeight + dwellWeight) +
    finalMoveWeight +
    destinationHoldWeight;

  let cursor = 0;
  const segments: JourneySegment[] = [];

  if (startHoldWeight > 0) {
    segments.push({
      scrollStart: 0,
      scrollEnd: startHoldWeight / totalWeight,
      trainStart: 0,
      trainEnd: 0,
      stationIndex: null,
    });
    cursor += startHoldWeight;
  }

  let previous = 0;

  stopPoints.forEach((stop, index) => {
    const moveStart = cursor / totalWeight;
    cursor += moveWeight;
    const moveEnd = cursor / totalWeight;

    segments.push({
      scrollStart: moveStart,
      scrollEnd: moveEnd,
      trainStart: previous,
      trainEnd: stop,
      stationIndex: null,
    });

    const dwellStart = cursor / totalWeight;
    cursor += dwellWeight;
    const dwellEnd = cursor / totalWeight;

    segments.push({
      scrollStart: dwellStart,
      scrollEnd: dwellEnd,
      trainStart: stop,
      trainEnd: stop,
      stationIndex: index,
    });

    previous = stop;
  });

  const finalStart = cursor / totalWeight;
  cursor += finalMoveWeight;
  const finalEnd = cursor / totalWeight;

  segments.push({
    scrollStart: finalStart,
    scrollEnd: finalEnd,
    trainStart: previous,
    trainEnd: 1,
    stationIndex: null,
  });

  segments.push({
    scrollStart: finalEnd,
    scrollEnd: 1,
    trainStart: 1,
    trainEnd: 1,
    stationIndex: null,
    isDestination: true,
  });

  return segments;
}

function mapScrollToJourney(scrollValue: number, segments: JourneySegment[]) {
  const clamped = Math.min(Math.max(scrollValue, 0), 1);

  for (const segment of segments) {
    if (clamped <= segment.scrollEnd || segment === segments[segments.length - 1]) {
      if (segment.trainStart === segment.trainEnd) {
        return {
          progress: segment.trainStart,
          stationIndex: segment.stationIndex,
          isDestination: segment.isDestination ?? false,
          isAtStart: segment.trainStart <= LOCK_THRESHOLD,
        };
      }

      const ratio = (clamped - segment.scrollStart) / (segment.scrollEnd - segment.scrollStart);
      const progress = segment.trainStart + (segment.trainEnd - segment.trainStart) * Math.max(0, ratio);

      return {
        progress,
        stationIndex: null,
        isDestination: false,
        isAtStart: progress <= LOCK_THRESHOLD,
      };
    }
  }

  return {
    progress: 0,
    stationIndex: null,
    isDestination: false,
    isAtStart: true,
  };
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export default function EventsExplorer() {
  const [selectedRoute, setSelectedRoute] = useState<RouteId | null>(null);
  const [stationPositions, setStationPositions] = useState<StationPositionMap>(EMPTY_POSITIONS);
  const [activeStationIndex, setActiveStationIndex] = useState<number | null>(null);
  const [isAtDestination, setIsAtDestination] = useState(false);
  const [leverLocked, setLeverLocked] = useState(false);
  const [lockMessage, setLockMessage] = useState('');
  const [isAtStart, setIsAtStart] = useState(true);

  const sectionRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRefs = useRef<Record<RouteId, SVGPathElement | null>>({
    upcoming: null,
    featured: null,
    past: null,
  });

  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.6,
  });

  const segments = useMemo(() => {
    if (!selectedRoute) return [];
    const route = routes.find((item) => item.id === selectedRoute);
    if (!route) return [];
    return buildSegments(route.stations.map((station) => station.progress));
  }, [selectedRoute]);

  const eventsById = useMemo(() => {
    return new Map(events.map((event) => [event.id, event]));
  }, []);

  const activeRoute = selectedRoute
    ? routes.find((route) => route.id === selectedRoute) || null
    : null;

  const activeStation = activeRoute && activeStationIndex !== null
    ? activeRoute.stations[activeStationIndex]
    : null;

  const activeEvent = activeStation ? eventsById.get(activeStation.eventId) || null : null;

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (!selectedRoute || segments.length === 0) {
      rawProgress.set(0);
      setActiveStationIndex(null);
      setIsAtDestination(false);
      setLeverLocked(false);
      setIsAtStart(true);
      return;
    }

    const mapping = mapScrollToJourney(value, segments);
    rawProgress.set(mapping.progress);
    setIsAtStart((current) => (current === mapping.isAtStart ? current : mapping.isAtStart));

    setActiveStationIndex((current) => (current === mapping.stationIndex ? current : mapping.stationIndex));
    setIsAtDestination((current) => (current === mapping.isDestination ? current : mapping.isDestination));

    const nextLocked = mapping.progress > LOCK_THRESHOLD;
    setLeverLocked((current) => (current === nextLocked ? current : nextLocked));
  });

  useEffect(() => {
    if (!selectedRoute) {
      rawProgress.set(0);
      setActiveStationIndex(null);
      setLeverLocked(false);
      setIsAtDestination(false);
      setIsAtStart(true);
    }
  }, [selectedRoute, rawProgress]);

  useEffect(() => {
    if (!leverLocked && lockMessage) {
      setLockMessage('');
    }
  }, [leverLocked, lockMessage]);

  const activeStationPoint = selectedRoute && activeStationIndex !== null
    ? stationPositions[selectedRoute]?.[activeStationIndex]
    : null;

  const cardPosition = activeStationPoint
    ? {
        left: `${(activeStationPoint.x / NETWORK_VIEWBOX.width) * 100}%`,
        top: `${(activeStationPoint.y / NETWORK_VIEWBOX.height) * 100}%`,
      }
    : null;

  const cardSide = activeStationPoint && activeStationPoint.x > NETWORK_VIEWBOX.width / 2 ? 'left' : 'right';

  const handleRouteChange = (nextRoute: RouteId) => {
    if (leverLocked && selectedRoute && nextRoute !== selectedRoute) {
      setLockMessage('Return to CSMT to change routes.');
      return;
    }
    setLockMessage('');
    setSelectedRoute(nextRoute);
  };

  const handleBlocked = () => {
    if (leverLocked && selectedRoute) {
      setLockMessage('Return to CSMT to change routes.');
    }
  };

  const trainRoute = selectedRoute ?? 'featured';

  return (
    <section id="events" className="relative w-full bg-[#fafaf8] text-[#111111]">
      <div className="mx-auto max-w-6xl px-6 pt-24">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#2563EB]">Events</p>
        <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-tight">
          Mumbai Local Events Explorer
        </h2>
        <p className="mt-4 max-w-2xl text-base text-black/60">
          Operate the junction, select a line, and scroll to guide the GDG Cloud Mumbai Express through every station.
        </p>
      </div>

      <div ref={sectionRef} className="relative min-h-[240vh]">
        <div className="sticky top-0 flex h-screen items-center">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="relative mx-auto w-full max-w-[920px]">
              <div className="relative aspect-[4/3] w-full">
                <RailwayNetwork
                  routes={routes}
                  activeRouteId={selectedRoute}
                  activeStationId={activeStation?.id ?? null}
                  svgRef={svgRef}
                  pathRefs={pathRefs}
                  onStationsReady={setStationPositions}
                >
                  <Train pathRefs={pathRefs} routeId={trainRoute} progress={smoothProgress} />
                </RailwayNetwork>

                <div className="absolute left-1/2 top-[12%] -translate-x-1/2">
                  <RailwaySignal status = { selectedRoute ? "green" : "red" } />
                </div>

                <div className="absolute left-1/2 top-[24%] -translate-x-1/2">
                  <RailwayLever
                    selectedRoute={selectedRoute}
                    locked={leverLocked}
                    onChange={handleRouteChange}
                    onBlocked={handleBlocked}
                  />
                </div>

                {!selectedRoute && (
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-black/10 bg-white/80 px-6 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-black/60">
                    Select a route to begin the journey
                  </div>
                )}

                {selectedRoute && isAtStart && (
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-black/10 bg-white/80 px-6 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-black/60">
                    GDG Cloud Mumbai Express is ready to depart
                  </div>
                )}

                {lockMessage && (
                  <div className="absolute top-[34%] left-1/2 -translate-x-1/2 rounded-full border border-black/10 bg-white/90 px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-black/70">
                    {lockMessage}
                  </div>
                )}

                {selectedRoute && isAtDestination && (
                  <div className="absolute bottom-[18%] left-1/2 -translate-x-1/2 rounded-full border border-black/20 bg-white px-6 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-black/70">
                    {activeRoute?.destination} Reached
                  </div>
                )}

                {isDesktop && (
                  <AnimatePresence mode="wait">
                    {activeEvent && activeStation && cardPosition && (
                      <EventCard
                        key={activeEvent.id}
                        event={activeEvent}
                        stationName={activeStation.name}
                        stationType={activeStation.type}
                        position={cardPosition}
                        side={cardSide}
                      />
                    )}
                  </AnimatePresence>
                )}
              </div>

              {!isDesktop && (
                <div className="mt-8">
                  <AnimatePresence mode="wait">
                    {activeEvent && activeStation && (
                      <EventCard
                        key={activeEvent.id}
                        event={activeEvent}
                        stationName={activeStation.name}
                        stationType={activeStation.type}
                        docked
                      />
                    )}
                  </AnimatePresence>
                </div>
              )}

              <div className="mt-8 flex items-center justify-center gap-6 text-[11px] uppercase tracking-[0.3em] text-black/40">
                <span className={clsx(selectedRoute === 'upcoming' && 'text-black')}>Upcoming</span>
                <span className={clsx(selectedRoute === 'featured' && 'text-black')}>Featured</span>
                <span className={clsx(selectedRoute === 'past' && 'text-black')}>Past</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
