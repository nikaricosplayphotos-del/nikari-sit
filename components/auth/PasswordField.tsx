"use client";

import { useMemo } from "react";
import {
  evaluatePassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_RULES,
  PASSWORD_STRENGTH_COLOR,
  PASSWORD_STRENGTH_LABELS,
  PASSWORD_STRENGTH_WIDTH
} from "@/lib/auth/passwordPolicy";
import { authInputClass, authLabelClass } from "@/components/auth/authFormStyles";

type PasswordFieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  name?: string;
  label?: string;
};

export function PasswordField({
  value,
  onChange,
  disabled = false,
  name = "password",
  label = "Senha"
}: PasswordFieldProps) {
  const validation = useMemo(() => evaluatePassword(value), [value]);
  const strength = validation.strength === "empty" ? null : validation.strength;

  return (
    <div className="space-y-3">
      <label className={authLabelClass}>
        {label}
        <input
          type="password"
          name={name}
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={authInputClass}
        />
      </label>

      <p className="text-[11px] leading-relaxed text-foreground/45">
        {PASSWORD_MIN_LENGTH}–{PASSWORD_MAX_LENGTH} caracteres · pelo menos uma maiúscula
      </p>

      {value ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-foreground/10">
              {strength ? (
                <div
                  className={`h-full rounded-full transition-all duration-300 ${PASSWORD_STRENGTH_WIDTH[strength]} ${PASSWORD_STRENGTH_COLOR[strength]}`}
                />
              ) : null}
            </div>
            {strength ? (
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/50 sm:tracking-[0.14em]">
                {PASSWORD_STRENGTH_LABELS[strength]}
              </span>
            ) : null}
          </div>

          <ul className="space-y-1.5">
            {PASSWORD_RULES.map((rule) => {
              const passed = rule.test(value);

              return (
                <li
                  key={rule.id}
                  className={`flex items-start gap-2 text-xs leading-snug ${passed ? "text-success/90" : "text-foreground/45"}`}
                >
                  <span aria-hidden className="mt-0.5 shrink-0">
                    {passed ? "✓" : "○"}
                  </span>
                  <span>{rule.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
