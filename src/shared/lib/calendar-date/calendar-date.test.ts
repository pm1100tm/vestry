import { describe, expect, it } from 'vitest';
import { formatCalendarDate, isCalendarDate } from './calendar-date';

describe('isCalendarDate', () => {
  it('달력에 있는 YYYY-MM-DD 만 날짜로 본다', () => {
    expect(isCalendarDate('2026-12-30')).toBe(true);
    expect(isCalendarDate('2026-02-30')).toBe(false);
    expect(isCalendarDate('2026-13-01')).toBe(false);
    expect(isCalendarDate('2026-1-5')).toBe(false);
    expect(isCalendarDate('어제')).toBe(false);
  });
});

describe('formatCalendarDate', () => {
  it('점으로 나눠 보여 준다', () => {
    expect(formatCalendarDate('2026-12-30')).toBe('2026.12.30');
  });
});
