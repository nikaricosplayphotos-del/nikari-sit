"use client";

type ToggleSwitchProps = {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  knobClassName?: string;
  trackClassName?: string;
  className?: string;
  disabled?: boolean;
};

export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
  knobClassName = "bg-white",
  trackClassName = "",
  className = "",
  disabled = false
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-7 w-11 shrink-0 rounded-full border p-0.5 transition-[background-color,border-color,box-shadow] duration-300 ease-out ${
        checked ? "justify-end" : "justify-start"
      } ${trackClassName} ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${className}`}
    >
      <span
        aria-hidden
        className={`block h-5 w-5 shrink-0 rounded-full shadow-sm transition-transform duration-300 ease-out ${knobClassName}`}
      />
    </button>
  );
}

type ToggleSwitchFieldProps = ToggleSwitchProps & {
  label: string;
  labelClassName?: string;
};

export function ToggleSwitchField({
  label,
  labelClassName = "",
  ...switchProps
}: ToggleSwitchFieldProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5">
      <span className={`whitespace-nowrap text-[10px] font-bold uppercase leading-none tracking-[0.12em] ${labelClassName}`}>
        {label}
      </span>
      <ToggleSwitch {...switchProps} />
    </label>
  );
}
