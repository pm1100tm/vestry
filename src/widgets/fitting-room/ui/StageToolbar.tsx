import type { ViewAngle } from '@/entities/mannequin';
import { Icon, Switch } from '@/shared/ui';

interface StageToolbarProps {
  isAutoRotating: boolean;
  isDressed: boolean;
  zoom: number;
  onToggleAutoRotation: (isOn: boolean) => void;
  onToggleDressed: (isDressed: boolean) => void;
  onSelectViewAngle: (angle: ViewAngle) => void;
  onChangeZoom: (zoom: number) => void;
}

const VIEW_ANGLES: Array<{ angle: ViewAngle; label: string; description: string }> = [
  { angle: 'front', label: '앞', description: '앞모습 보기' },
  { angle: 'side', label: '옆', description: '옆모습 보기' },
  { angle: 'back', label: '뒤', description: '뒷모습 보기' },
];

const TOOLBAR_BUTTON_CLASS_NAME =
  'grid size-11 place-items-center font-semibold not-first:border-l not-first:border-line enabled:hover:bg-tape disabled:cursor-not-allowed disabled:text-line';

const MINIMUM_ZOOM = 1;
const MAXIMUM_ZOOM = 2;
const ZOOM_STEP = 0.25;

export function StageToolbar({
  isAutoRotating,
  isDressed,
  zoom,
  onToggleAutoRotation,
  onToggleDressed,
  onSelectViewAngle,
  onChangeZoom,
}: StageToolbarProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1"
      role="toolbar"
      aria-label="마네킹 보기 조절"
    >
      <div className="flex rounded-sm border-[1.5px] border-ink bg-surface">
        {VIEW_ANGLES.map(({ angle, label, description }) => (
          <button
            key={angle}
            type="button"
            className={TOOLBAR_BUTTON_CLASS_NAME}
            aria-label={description}
            onClick={() => onSelectViewAngle(angle)}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className={TOOLBAR_BUTTON_CLASS_NAME}
          aria-label="멀리 보기"
          disabled={zoom <= MINIMUM_ZOOM}
          onClick={() => onChangeZoom(zoom - ZOOM_STEP)}
        >
          <Icon name="minus" size={20} />
        </button>
        <button
          type="button"
          className={TOOLBAR_BUTTON_CLASS_NAME}
          aria-label="가까이 보기"
          disabled={zoom >= MAXIMUM_ZOOM}
          onClick={() => onChangeZoom(zoom + ZOOM_STEP)}
        >
          <Icon name="plus" size={20} />
        </button>
      </div>
      <div className="flex gap-4">
        <Switch label="자동 회전" isOn={isAutoRotating} onToggle={onToggleAutoRotation} />
        <Switch label="옷 입히기" isOn={isDressed} onToggle={onToggleDressed} />
      </div>
    </div>
  );
}
