export type RouteId = 'upcoming' | 'featured' | 'past';

export type StationType = 'major' | 'minor';

export interface StationStop {
  id: string;
  name: string;
  type: StationType;
  progress: number;
  eventId: string;
}

export interface Route {
  id: RouteId;
  name: string;
  color: string;
  destination: string;
  pathId: string;
  stations: StationStop[];
}
