import { useId, useState } from 'react';
import styles from './NumberField.module.css';

interface NumberFieldProps {
  label: string;
  unit: string;
  /** null 이면 비어 있는 칸 */
  value: number | null;
  minimum: number;
  maximum: number;
  placeholder?: string;
  isLabelHidden?: boolean;
  /** 칸을 비울 수 있는 경우에만 null 이 전달된다. */
  isOptional?: boolean;
  onValueChange: (value: number | null) => void;
}

/**
 * 입력 중에는 범위를 벗어난 숫자도 그대로 두고, 범위 안의 값만 바깥에 알린다.
 * 칸을 벗어나면 가장 가까운 허용값으로 맞춘다.
 */
export function NumberField({
  label,
  unit,
  value,
  minimum,
  maximum,
  placeholder,
  isLabelHidden = false,
  isOptional = false,
  onValueChange,
}: NumberFieldProps) {
  const inputId = useId();
  const [draftText, setDraftText] = useState<string | null>(null);
  const draftNumber = draftText ? Number(draftText) : null;
  const isOutOfRange = draftNumber !== null && (draftNumber < minimum || draftNumber > maximum);

  const handleChange = (nextText: string) => {
    if (!/^\d*$/.test(nextText)) return;
    setDraftText(nextText);
    if (nextText === '') {
      if (isOptional) onValueChange(null);
      return;
    }
    const nextNumber = Number(nextText);
    if (nextNumber >= minimum && nextNumber <= maximum) onValueChange(nextNumber);
  };

  const handleBlur = () => {
    if (draftNumber !== null && isOutOfRange) {
      onValueChange(Math.min(maximum, Math.max(minimum, draftNumber)));
    }
    setDraftText(null);
  };

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={isLabelHidden ? styles.hiddenLabel : styles.label}>
        {label}
      </label>
      <span className={styles.box} data-invalid={isOutOfRange || undefined}>
        <input
          id={inputId}
          className={styles.input}
          type="text"
          inputMode="numeric"
          maxLength={3}
          autoComplete="off"
          placeholder={placeholder}
          value={draftText ?? value?.toString() ?? ''}
          aria-invalid={isOutOfRange}
          aria-describedby={isOutOfRange ? `${inputId}-hint` : undefined}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => handleChange(event.currentTarget.value)}
          onBlur={handleBlur}
        />
        <span className={styles.unit}>{unit}</span>
      </span>
      {isOutOfRange && (
        <span id={`${inputId}-hint`} className={styles.hint} role="status">
          {minimum}~{maximum}
          {unit}
        </span>
      )}
    </div>
  );
}
