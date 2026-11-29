import { describe, expect, it } from 'vitest';
import type { Place } from '../shared/types';
import { markerStyle } from './markerStyle';

const mk = (tier: Place['tier']) => ({ tier }) as Place;

describe('markerStyle', () => {
  it('styles an unvisited tier 1 place', () => {
    expect(markerStyle(mk(1), false, false)).toEqual({ radius: 9, fillColor: '#9b2f2a', color: '#f6efdf', weight: 2 });
  });
  it('scales radius and colour by tier', () => {
    expect(markerStyle(mk(2), false, false)).toMatchObject({ radius: 7, fillColor: '#9c6e16' });
    expect(markerStyle(mk(3), false, false)).toMatchObject({ radius: 5, fillColor: '#3f5f8f' });
    expect(markerStyle(mk(4), false, false)).toMatchObject({ radius: 4, fillColor: '#7d7262' });
  });
  it('visited keeps the tier fill and adds a green ring', () => {
    expect(markerStyle(mk(3), true, false)).toMatchObject({ fillColor: '#3f5f8f', color: '#3d6a38', weight: 3, radius: 6 });
  });
  it('trip keeps the tier fill, adds a dark dashed ring and wins over visited', () => {
    expect(markerStyle(mk(1), true, true)).toMatchObject({ fillColor: '#9b2f2a', color: '#2a2118', dashArray: '3 2' });
  });
});

describe('markerStyle at night', () => {
  it('draws the same marks in lamplight colours', () => {
    const p = { tier: 1 } as Parameters<typeof markerStyle>[0];
    expect(markerStyle(p, false, false, true)).toMatchObject({ radius: 9, fillColor: '#cf5f50', color: '#1a120b' });
    expect(markerStyle(p, true, false, true)).toMatchObject({ color: '#9ac78d' });
    expect(markerStyle(p, false, true, true)).toMatchObject({ color: '#f0e2c0', dashArray: '3 2' });
  });
});
