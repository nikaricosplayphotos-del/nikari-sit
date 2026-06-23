"use client";



export const PHOTO_MARK_CHECKBOX_TOP_CLASS = "absolute right-1.5 top-1.5 z-30 sm:right-2 sm:top-2.5";



type PhotoMarkCheckboxProps = {

  checked: boolean;

  onChange: (shiftKey: boolean) => void;

  label: string;

  className?: string;

  size?: "sm" | "md";

};



export function PhotoMarkCheckbox({

  checked,

  onChange,

  label,

  className = "",

  size = "md"

}: PhotoMarkCheckboxProps) {

  const boxSize =

    size === "sm" ? "h-5 w-5 rounded-md sm:h-7 sm:w-7 sm:rounded-lg" : "h-6 w-6 rounded-lg sm:h-8 sm:w-8 sm:rounded-xl";

  const iconSize = size === "sm" ? "h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" : "h-3 w-3 sm:h-4 sm:w-4";



  return (

    <label

      className={`group/check flex cursor-pointer items-center justify-center ${className}`}

      onClick={(event) => {

        event.stopPropagation();

        event.preventDefault();

        onChange(event.shiftKey);

      }}

      onKeyDown={(event) => event.stopPropagation()}

    >

      <input

        type="checkbox"

        checked={checked}

        readOnly

        tabIndex={-1}

        className="peer sr-only"

        aria-label={label}

      />

      <span

        aria-hidden

        className={`flex ${boxSize} items-center justify-center border bg-black/70 transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 ${

          checked

            ? "border-accent bg-gradient-to-br from-accent-soft to-accent text-accent-ink shadow-accent-sm"

            : "border-foreground/35 bg-overlay-soft/55 text-transparent shadow-[0_4px_18px_rgba(0,0,0,0.5)] group-hover/check:border-accent/50 group-hover/check:bg-black/70"

        }`}

      >

        <svg viewBox="0 0 16 16" className={`${iconSize} transition ${checked ? "scale-100 opacity-100" : "scale-75 opacity-0"}`} fill="none" aria-hidden>

          <path d="M3.5 8.2 6.4 11.1 12.5 4.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        </svg>

      </span>

    </label>

  );

}

