import { create } from 'zustand';
import { createTimestampId } from '@/shared/lib/timestamp-id';
import {
  createPresetKey,
  readBodyPresets,
  type BodyPreset,
  type BodyPresetDraft,
} from './body-preset';

interface BodyPresetState {
  bodyPresets: BodyPreset[];
  addBodyPreset: (draft: BodyPresetDraft) => void;
  changeBodyPreset: (presetKey: string, draft: BodyPresetDraft) => void;
  removeBodyPreset: (presetKey: string) => void;
}

const writeBodyPreset = (presetKey: string, draft: BodyPresetDraft) =>
  localStorage.setItem(presetKey, JSON.stringify(draft));

/** 프리셋마다 저장 키가 따로 있어 persist 를 쓰지 않고, 저장에 성공한 뒤 화면을 바꾼다. */
export const useBodyPresetStore = create<BodyPresetState>()((set) => ({
  bodyPresets: readBodyPresets(),
  addBodyPreset: (draft) => {
    const presetKey = createPresetKey(
      createTimestampId(
        (timestampId) => localStorage.getItem(createPresetKey(timestampId)) !== null,
      ),
    );
    writeBodyPreset(presetKey, draft);
    set(({ bodyPresets }) => ({ bodyPresets: [{ presetKey, ...draft }, ...bodyPresets] }));
  },
  changeBodyPreset: (presetKey, draft) => {
    writeBodyPreset(presetKey, draft);
    set(({ bodyPresets }) => ({
      bodyPresets: bodyPresets.map((preset) =>
        preset.presetKey === presetKey ? { presetKey, ...draft } : preset,
      ),
    }));
  },
  removeBodyPreset: (presetKey) => {
    localStorage.removeItem(presetKey);
    set(({ bodyPresets }) => ({
      bodyPresets: bodyPresets.filter((preset) => preset.presetKey !== presetKey),
    }));
  },
}));
