import { useId } from 'react';
import type { ProductColor } from '@/entities/product';
import styles from './ProductOptions.module.css';

interface ColorSwatchGroupProps {
  colors: ProductColor[];
  selectedColor: ProductColor;
  onSelectColor: (colorId: string) => void;
}

export function ColorSwatchGroup({ colors, selectedColor, onSelectColor }: ColorSwatchGroupProps) {
  const groupName = useId();
  return (
    <fieldset>
      <legend className={styles.legend}>
        색상 <span className={styles.selectedName}>{selectedColor.name}</span>
      </legend>
      <div className={styles.options}>
        {colors.map(({ colorId, name, hex }) => (
          <label key={colorId} className={styles.swatch} style={{ backgroundColor: hex }}>
            <input
              type="radio"
              className={styles.radio}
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
