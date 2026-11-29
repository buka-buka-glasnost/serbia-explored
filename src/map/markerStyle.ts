import type { Place } from '../shared/types';
import { mapColors } from './mapTheme';

const RADIUS = { 1: 9, 2: 7, 3: 5, 4: 4 } as const;

export interface MarkerStyle { radius: number; fillColor: string; color: string; weight: number; dashArray?: string }

/** The fill always shows the tier; a ring shows visited (solid green) or on-trip (dashed, wins). */
export function markerStyle(p: Place, visited: boolean, inTrip: boolean, dark = false): MarkerStyle {
  const c = mapColors(dark);
  const base = { radius: RADIUS[p.tier], fillColor: c.tier[p.tier] };
  if (inTrip) return { ...base, radius: base.radius + 2, color: c.trip, weight: 2.5, dashArray: '3 2' };
  if (visited) return { ...base, radius: base.radius + 1, color: c.visited, weight: 3 };
  return { ...base, color: c.edge, weight: 2 };
}
