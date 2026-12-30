/**
 * 주소를 직접 입력해 들어온 방문 기록에 고유한 key 를 붙인다. 라우터를 만들기 전에 부른다.
 *
 * React Router 는 이런 방문의 key 를 모두 'default' 로 보고 스크롤 위치를 한곳에 저장한다.
 * 그대로 두면 앞서 보던 페이지의 스크롤 위치에서 새 페이지가 열린다.
 * key 는 방문 기록에 남으므로 새로고침하거나 뒤로 가면 원래 위치로 돌아간다.
 */
export function assignHistoryEntryKey(): void {
  if (window.history.state?.key) return;
  const entryKey = `direct-visit-${performance.timeOrigin}`;
  window.history.replaceState({ ...window.history.state, key: entryKey }, '');
}
