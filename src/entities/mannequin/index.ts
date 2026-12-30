export { STAGE_FLOOR_MARGIN_CM, STAGE_VISIBLE_HEIGHT_CM } from './lib/stage-framing';
export type { ViewAngle } from './lib/mannequin-turntable';
export type {
  GarmentSizeSpec,
  GirthName,
  GirthsCm,
  MannequinGender,
  MannequinMeasurements,
} from './model/types';
export { useDressedMannequin, type OutfitItem } from './model/use-dressed-mannequin';
export { useMannequinBody } from './model/use-mannequin-body';
export { MannequinStage } from './ui/MannequinStage';
export type { ViewAngleRequest } from './ui/TurntableControls';
