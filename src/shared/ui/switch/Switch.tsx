interface SwitchProps {
  label: string;
  isOn: boolean;
  onToggle: (isOn: boolean) => void;
}

export function Switch({ label, isOn, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      className="group inline-flex min-h-11 items-center gap-2 px-1 text-small font-medium whitespace-nowrap"
      onClick={() => onToggle(!isOn)}
    >
      <span
        className="flex h-5.5 w-9.5 items-center rounded-full border-[1.5px] border-ink bg-surface px-0.75 group-aria-checked:bg-tape"
        aria-hidden="true"
      >
        <span className="size-3.25 rounded-full bg-ink transition-transform group-aria-checked:translate-x-4" />
      </span>
      {label}
    </button>
  );
}
