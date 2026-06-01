import { useMemo } from 'react';
import type { KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { RouteId } from '@/types/route';

const LEVER_POSITIONS: Record<RouteId, number> = {
  upcoming: -28,
  featured: 0,
  past: 28,
};

const ROUTE_ORDER: RouteId[] = ['upcoming', 'featured', 'past'];

interface RailwayLeverProps {
  selectedRoute: RouteId | null;
  locked: boolean;
  onChange: (route: RouteId) => void;
  onBlocked: () => void;
}

function getNearestRoute(yOffset: number) {
  const entries = Object.entries(LEVER_POSITIONS) as [RouteId, number][];
  return entries.reduce((closest, [route, value]) => {
    if (!closest) return route;
    return Math.abs(value - yOffset) < Math.abs(LEVER_POSITIONS[closest] - yOffset)
      ? route
      : closest;
  }, null as RouteId | null);
}

export default function RailwayLever({ selectedRoute, locked, onChange, onBlocked }: RailwayLeverProps) {
  const currentRoute = selectedRoute ?? 'featured';

  const leverLabel = useMemo(() => {
    if (!selectedRoute) return 'Select Route';
    return selectedRoute === 'upcoming'
      ? 'Upcoming Line'
      : selectedRoute === 'featured'
        ? 'Featured Line'
        : 'Past Line';
  }, [selectedRoute]);

  const handleDragEnd = (_: unknown, info: { offset: { y: number } }) => {
    const nextY = LEVER_POSITIONS[currentRoute] + info.offset.y;
    const nextRoute = getNearestRoute(nextY);
    if (!nextRoute) return;

    if (locked && selectedRoute && nextRoute !== selectedRoute) {
      onBlocked();
      return;
    }

    onChange(nextRoute);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (locked && selectedRoute) {
      onBlocked();
      return;
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const index = Math.max(0, ROUTE_ORDER.indexOf(currentRoute) - 1);
      onChange(ROUTE_ORDER[index]);
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      const index = Math.min(ROUTE_ORDER.length - 1, ROUTE_ORDER.indexOf(currentRoute) + 1);
      onChange(ROUTE_ORDER[index]);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={clsx(
          'flex h-24 w-12 items-center justify-center rounded-full border border-black/15 bg-white/80 shadow-inner',
          locked && selectedRoute && 'opacity-60'
        )}
        role="slider"
        aria-label="Railway lever"
        aria-valuetext={leverLabel}
        aria-disabled={locked}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <div className="relative h-20 w-2 rounded-full bg-black/10">
          <motion.div
            drag={locked ? false : 'y'}
            dragConstraints={{ top: LEVER_POSITIONS.upcoming, bottom: LEVER_POSITIONS.past }}
            dragElastic={0.1}
            dragMomentum={false}
            onDragEnd={handleDragEnd}
            animate={{ y: LEVER_POSITIONS[currentRoute] }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/30 bg-gradient-to-b from-white to-black/10 shadow-md"
          />
        </div>
      </div>
      <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/60">
        Railway Lever
      </span>
    </div>
  );
}
