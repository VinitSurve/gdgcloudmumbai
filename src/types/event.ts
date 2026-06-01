import type { StaticImageData } from 'next/image';

export interface EventStat {
  label: string;
  value: string;
}

export interface EventItem {
  id: string;
  stationId: string;
  title: string;
  category: string;
  date: string;
  description: string;
  images: StaticImageData[];
  stats: EventStat[];
  ctaLabel: string;
  ctaUrl?: string;
}
