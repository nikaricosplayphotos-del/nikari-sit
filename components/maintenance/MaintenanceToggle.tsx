"use client";

type MaintenanceToggleProps = {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
  colored?: boolean;
  className?: string;
};

export function MaintenanceToggle({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
  colored = false,
  className = "",
}: MaintenanceToggleProps) {
  const trackTone = colored
    ? checked
      ? "maintenance-toggle-track--on-colored"
      : "maintenance-toggle-track--off-colored"
    : checked
      ? "maintenance-toggle-track--on"
      : "maintenance-toggle-track--off";

  const knobTone = colored
    ? checked
      ? "maintenance-toggle-knob--on-colored"
      : "maintenance-toggle-knob--off-colored"
    : checked
      ? "maintenance-toggle-knob--on"
      : "maintenance-toggle-knob--off";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={`maintenance-toggle-track relative inline-flex h-7 w-11 shrink-0 rounded-full border p-0.5 ${trackTone} ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      } ${className}`}
    >
      <span
        aria-hidden
        className={`maintenance-toggle-knob absolute top-0.5 left-0.5 block h-5 w-5 rounded-full ${knobTone} ${
          checked ? "maintenance-toggle-knob--checked" : ""
        }`}
      />
    </button>
  );
}
