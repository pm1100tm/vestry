const padNumber = (value: number, length = 2) => String(value).padStart(length, '0');

const formatTimestampId = (moment: Date) =>
  [
    moment.getFullYear(),
    padNumber(moment.getMonth() + 1),
    padNumber(moment.getDate()),
    padNumber(moment.getHours()),
    padNumber(moment.getMinutes()),
    padNumber(moment.getSeconds()),
    padNumber(moment.getMilliseconds(), 3),
  ].join('');

/** 지금 날짜와 시각을 밀리초까지 이어 붙인 식별자. 예: 20261230150405006 */
export function createTimestampId(isTaken: (timestampId: string) => boolean): string {
  const moment = new Date();
  while (isTaken(formatTimestampId(moment))) moment.setTime(moment.getTime() + 1);
  return formatTimestampId(moment);
}

/** 식별자를 만든 날짜(YYYY-MM-DD) */
export const getTimestampIdDate = (timestampId: string) =>
  `${timestampId.slice(0, 4)}-${timestampId.slice(4, 6)}-${timestampId.slice(6, 8)}`;
