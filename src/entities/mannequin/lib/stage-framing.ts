/** 줄자 눈금과 마네킹이 화면에서 같은 축척을 쓰도록, 카메라 구도를 한곳에서 정한다. */
export const STAGE_FIELD_OF_VIEW_DEGREES = 22;
/** 화면 세로 전체가 보여 주는 실제 높이(m) */
export const STAGE_VISIBLE_HEIGHT_METERS = 2.14;
/** 화면 아래쪽 끝에서 바닥까지의 여백(m) */
export const STAGE_FLOOR_MARGIN_METERS = 0.12;

export const STAGE_CAMERA_HEIGHT = STAGE_VISIBLE_HEIGHT_METERS / 2 - STAGE_FLOOR_MARGIN_METERS;
export const STAGE_CAMERA_DISTANCE =
  STAGE_VISIBLE_HEIGHT_METERS / 2 / Math.tan((STAGE_FIELD_OF_VIEW_DEGREES / 2) * (Math.PI / 180));

export const STAGE_VISIBLE_HEIGHT_CM = STAGE_VISIBLE_HEIGHT_METERS * 100;
export const STAGE_FLOOR_MARGIN_CM = STAGE_FLOOR_MARGIN_METERS * 100;
