import { useId } from 'react';
import type { ProductColor } from '@/entities/product';

interface ColorSwatchGroupProps {
  colors: ProductColor[];
  selectedColor: ProductColor;
  onSelectColor: (colorId: string) => void;
}

export function ColorSwatchGroup({ colors, selectedColor, onSelectColor }: ColorSwatchGroupProps) {
  const groupName = useId();
  return (
    <fieldset>
      <legend className="mb-2.5 font-semibold">
        색상 <span className="ml-1.5 font-normal text-ink-muted">{selectedColor.name}</span>
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {colors.map(({ colorId, name, hex }) => (
          <label
            key={colorId}
            className="relative size-11 rounded-full border border-ink/30 outline-offset-3 outline-ink has-checked:outline-[2.5px] has-focus-visible:ring-3 has-focus-visible:ring-tape has-focus-visible:outline-3"
            style={{ backgroundColor: hex }}
          >
            <input
              type="radio"
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              name={groupName}
              aria-label={name}
              checked={colorId === selectedColor.colorId}
              onChange={() => onSelectColor(colorId)}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
