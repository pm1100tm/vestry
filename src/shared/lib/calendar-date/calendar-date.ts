/** 시각과 시간대가 없는 날짜는 YYYY-MM-DD 문자열로 다룬다. 글자 순서가 곧 날짜 순서다. */
export function isCalendarDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  // 2월 30일을 3월 2일로 넘겨 읽는 브라우저가 있어 되돌려 비교한다.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

export const formatCalendarDate = (calendarDate: string) => calendarDate.replaceAll('-', '.');
