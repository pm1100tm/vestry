import { useId, useState } from 'react';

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

  const rangeHint = `${minimum}~${maximum}${unit}`;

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
    <div className="relative grid gap-1.5">
      <label htmlFor={inputId} className={isLabelHidden ? 'sr-only' : 'text-small font-medium'}>
        {label}
      </label>
      <span
        className="flex min-h-11 items-center rounded-sm border-[1.5px] border-line bg-surface px-2.5 focus-within:border-ink focus-within:ring-2 focus-within:ring-tape data-invalid:border-basting"
        data-invalid={isOutOfRange || undefined}
      >
        <input
          id={inputId}
          // 범위를 벗어난 채로 Enter 를 눌러 이전 값이 저장되는 일을 막는다.
          ref={(input) => {
            input?.setCustomValidity(isOutOfRange ? rangeHint : '');
          }}
          required={!isOptional}
          className="w-full min-w-0 font-semibold tabular-nums shadow-none outline-none placeholder:text-small placeholder:font-normal placeholder:text-ink-muted"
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
        <span className="text-small text-ink-muted">{unit}</span>
      </span>
      {isOutOfRange && (
        <span
          id={`${inputId}-hint`}
          className="text-small leading-[1.3] text-basting"
          role="status"
        >
          {rangeHint}
        </span>
      )}
    </div>
  );
}
