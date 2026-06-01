import Image from 'next/image';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import type { EventItem } from '@/types/event';
import type { StationType } from '@/types/route';

interface EventCardProps {
  event: EventItem;
  stationName: string;
  stationType: StationType;
  position?: { left: string; top: string };
  side?: 'left' | 'right';
  docked?: boolean;
}

export default function EventCard({ event, stationName, stationType, position, side, docked }: EventCardProps) {
  const sideClass = side === 'left'
    ? 'md:-translate-x-[calc(100%+1.5rem)]'
    : 'md:translate-x-6';

  return (
    <div
      className={clsx(
        docked ? 'relative mt-6' : 'md:absolute',
        !docked && sideClass
      )}
      style={position && !docked ? { left: position.left, top: position.top } : undefined}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -24 }}
        transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
        className="pointer-events-auto w-full max-w-[360px] rounded-3xl border border-black/10 bg-white p-6 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.35)]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/50">
            {stationType === 'major' ? 'Major Station' : 'Minor Station'}
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-black/60">
            {stationName}
          </span>
        </div>

        <h3 className="mt-4 text-2xl font-semibold text-black">{event.title}</h3>
        <p className="mt-2 text-sm text-black/60">{event.date}</p>
        <p className="mt-4 text-sm leading-relaxed text-black/70">{event.description}</p>

        <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
          {event.images.map((image, index) => (
            <div key={`${event.id}-img-${index}`} className="relative h-24 w-36 shrink-0 overflow-hidden rounded-2xl">
              <Image src={image} alt={`${event.title} photo ${index + 1}`} fill className="object-cover" sizes="144px" />
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          {event.stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-black/10 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.25em] text-black/40">{stat.label}</p>
              <p className="mt-1 text-lg font-semibold text-black">{stat.value}</p>
            </div>
          ))}
        </div>

        <a
          href={event.ctaUrl ?? '#'}
          className="mt-6 inline-flex items-center justify-center rounded-full border border-black/20 px-6 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-black transition hover:bg-black hover:text-white"
        >
          {event.ctaLabel}
        </a>
      </motion.div>
    </div>
  );
}
