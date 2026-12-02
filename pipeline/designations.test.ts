import { describe, it, expect } from 'vitest';
import {
  DESIGNATION_BY_QID,
  NATURE_CLASS_BY_QID,
  NATURE_DESIGNATIONS,
  TIER_BY_DESIGNATION,
  kindFor,
  tierFor,
} from './designations';

describe('kindFor', () => {
  it('is nature when every designation is a nature one', () => {
    expect(kindFor(['national_park', 'ramsar'])).toBe('nature');
    expect(kindFor(['heritage_great', 'nature_other'])).toBe('culture');
    expect(kindFor(['heritage_great'])).toBe('culture');
  });

  it('lets the UNESCO Tentative List, which has both kinds, follow the other designations', () => {
    // Đerdap National Park, Deliblato Sands, Đavolja Varoš
    expect(kindFor(['unesco_tentative', 'ramsar', 'unesco_geopark', 'national_park'])).toBe('nature');
    expect(kindFor(['unesco_tentative', 'nature_other'])).toBe('nature');
    expect(kindFor(['unesco_tentative', 'heritage_exceptional'])).toBe('culture');
    expect(kindFor(['unesco_tentative'])).toBe('culture');
  });
});

describe('tierFor', () => {
  it('returns the minimum tier across designations', () => {
    expect(tierFor(['heritage_great', 'unesco_whs_part'])).toBe(1);
    expect(tierFor(['ramsar'])).toBe(3);
    expect(tierFor(['national_park', 'heritage_protected'])).toBe(2);
  });

  it('throws on an empty list', () => {
    expect(() => tierFor([])).toThrow();
  });
});

describe('designation tables', () => {
  it('maps every designation from DESIGNATION_BY_QID to a tier', () => {
    for (const designation of Object.values(DESIGNATION_BY_QID)) {
      expect(TIER_BY_DESIGNATION).toHaveProperty(designation);
    }
  });

  it('does not map Q6906963', () => {
    expect(Object.keys(DESIGNATION_BY_QID)).not.toContain('Q6906963');
    expect(Object.keys(NATURE_CLASS_BY_QID)).not.toContain('Q6906963');
  });

  it('maps every nature class to a nature designation', () => {
    expect(Object.keys(NATURE_CLASS_BY_QID).length).toBeGreaterThan(0);
    for (const designation of Object.values(NATURE_CLASS_BY_QID)) {
      expect(NATURE_DESIGNATIONS.has(designation)).toBe(true);
    }
  });
});
