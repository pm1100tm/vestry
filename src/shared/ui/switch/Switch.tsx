import styles from './Switch.module.css';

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
      className={styles.switch}
      onClick={() => onToggle(!isOn)}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} />
      </span>
      {label}
    </button>
  );
}
