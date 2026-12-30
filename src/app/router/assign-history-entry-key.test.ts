import { createBrowserRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { assignHistoryEntryKey } from './assign-history-entry-key';

function openPageAndGetLocationKey() {
  assignHistoryEntryKey();
  const router = createBrowserRouter([{ path: '*' }]);
  const { key } = router.state.location;
  router.dispose();
  return key;
}

describe('assignHistoryEntryKey', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'));

  it('주소를 직접 입력한 방문이 공용 key 인 default 를 쓰지 않는다', () => {
    expect(openPageAndGetLocationKey()).not.toBe('default');
  });

  it('새로고침하면 같은 key 를 유지한다', () => {
    const firstKey = openPageAndGetLocationKey();
    expect(openPageAndGetLocationKey()).toBe(firstKey);
  });

  it('사이트 안에서 이동하며 생긴 key 는 바꾸지 않는다', () => {
    window.history.replaceState({ key: 'in-app-entry', idx: 3 }, '');
    expect(openPageAndGetLocationKey()).toBe('in-app-entry');
    expect(window.history.state.idx).toBe(3);
  });
});
