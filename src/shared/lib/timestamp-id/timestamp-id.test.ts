import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTimestampId, getTimestampIdDate } from './timestamp-id';

describe('createTimestampId', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 9, 3, 7, 42));
  });
  afterEach(() => vi.useRealTimers());

  it('현지 날짜와 시각을 밀리초까지 이어 붙인다', () => {
    expect(createTimestampId(() => false)).toBe('20260105090307042');
  });

  it('이미 쓰는 값이면 겹치지 않는 다음 값을 쓴다', () => {
    const takenIds = ['20260105090307042', '20260105090307043'];
    expect(createTimestampId((id) => takenIds.includes(id))).toBe('20260105090307044');
  });
});

describe('getTimestampIdDate', () => {
  it('만든 날짜를 돌려준다', () => {
    expect(getTimestampIdDate('20260105090307042')).toBe('2026-01-05');
  });
});
