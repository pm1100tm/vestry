import { useState } from 'react';
import {
  useBodyPresetStore,
  useBodyProfileStore,
  useCurrentMeasurements,
  type BodyPreset,
  type BodyPresetDraft,
} from '@/entities/body-profile';
import { BodyPresetForm } from '@/features/edit-body-preset';
import { Button, ConfirmDialog, Notice, SideDrawer } from '@/shared/ui';
import { BodyPresetCard } from './BodyPresetCard';

export function BodyPresetManager() {
  const { bodyPresets, addBodyPreset, changeBodyPreset, removeBodyPreset } = useBodyPresetStore();
  const gender = useBodyProfileStore((state) => state.gender);
  const measurements = useCurrentMeasurements();
  /** 'new' 는 새로 등록하는 중이라는 뜻이다. */
  const [editingPreset, setEditingPreset] = useState<BodyPreset | 'new' | null>(null);
  const [deletingPreset, setDeletingPreset] = useState<BodyPreset | null>(null);

  const savePreset = (draft: BodyPresetDraft) => {
    if (editingPreset === 'new') addBodyPreset(draft);
    else if (editingPreset) changeBodyPreset(editingPreset.presetKey, draft);
    setEditingPreset(null);
  };

  return (
    <section className="grid gap-5" aria-labelledby="body-presets-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="body-presets-title" className="text-lead font-bold">
          신체정보 프리셋
          <span className="ml-2 font-normal text-ink-muted">{bodyPresets.length}개</span>
        </h2>
        <Button onClick={() => setEditingPreset('new')}>신체정보 등록</Button>
      </div>
      {bodyPresets.length === 0 ? (
        <Notice
          title="저장한 신체정보가 없습니다"
          description="치수를 이름 붙여 저장해 두면 피팅룸에서 골라 바로 입어 볼 수 있습니다."
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {bodyPresets.map((preset) => (
            <li key={preset.presetKey}>
              <BodyPresetCard
                preset={preset}
                onEdit={() => setEditingPreset(preset)}
                onDelete={() => setDeletingPreset(preset)}
              />
            </li>
          ))}
        </ul>
      )}
      <SideDrawer
        title={editingPreset === 'new' ? '신체정보 등록' : '신체정보 수정'}
        isOpen={editingPreset !== null}
        onClose={() => setEditingPreset(null)}
      >
        {editingPreset === 'new' && (
          <p className="mb-5 text-small text-ink-muted">
            피팅룸에서 지금 쓰는 치수를 채워 두었습니다.
          </p>
        )}
        {editingPreset && (
          <BodyPresetForm
            initialDraft={
              editingPreset === 'new' ? { name: '', gender, measurements } : editingPreset
            }
            onSave={savePreset}
          />
        )}
      </SideDrawer>
      <ConfirmDialog
        title="신체정보 삭제"
        description={`'${deletingPreset?.name}' 신체정보를 삭제할까요? 되돌릴 수 없습니다.`}
        confirmLabel="삭제"
        isOpen={deletingPreset !== null}
        onConfirm={() => {
          if (deletingPreset) removeBodyPreset(deletingPreset.presetKey);
          setDeletingPreset(null);
        }}
        onCancel={() => setDeletingPreset(null)}
      />
    </section>
  );
}
