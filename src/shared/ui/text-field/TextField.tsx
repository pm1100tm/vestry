import { useId, type ComponentProps } from 'react';

interface TextFieldProps extends Omit<
  ComponentProps<'input'>,
  'id' | 'className' | 'value' | 'onChange'
> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
}

/** 필수 여부와 형식은 required, pattern 같은 기본 속성으로 정하고 검사는 브라우저에 맡긴다. */
export function TextField({ label, value, onValueChange, ...inputProps }: TextFieldProps) {
  const inputId = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className="text-small font-medium">
        {label}
      </label>
      <input
        id={inputId}
        className="min-h-11 w-full min-w-0 rounded-sm border-[1.5px] border-line bg-surface px-2.5 placeholder:text-ink-muted"
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value)}
        {...inputProps}
      />
    </div>
  );
}
