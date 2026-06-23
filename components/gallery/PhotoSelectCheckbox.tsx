"use client";

import { PHOTO_MARK_CHECKBOX_TOP_CLASS, PhotoMarkCheckbox } from "@/components/gallery/PhotoMarkCheckbox";

type PhotoSelectCheckboxProps = {
  checked: boolean;
  onChange: () => void;
  label: string;
  className?: string;
  alwaysVisible?: boolean;
};

export function PhotoSelectCheckbox({
  checked,
  onChange,
  label,
  className = "",
  alwaysVisible = false
}: PhotoSelectCheckboxProps) {
  return (
    <PhotoMarkCheckbox
      checked={checked}
      onChange={() => onChange()}
      label={label}
      size="sm"
      className={`${PHOTO_MARK_CHECKBOX_TOP_CLASS} ${
        alwaysVisible ? "opacity-100" : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
      } ${checked ? "!opacity-100" : ""} ${className}`}
    />
  );
}
