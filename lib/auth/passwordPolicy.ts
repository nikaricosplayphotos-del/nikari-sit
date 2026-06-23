export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

export type PasswordRuleId = "length" | "uppercase";

export type PasswordRule = {
  id: PasswordRuleId;
  label: string;
  test: (password: string) => boolean;
};

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: "length",
    label: `Entre ${PASSWORD_MIN_LENGTH} e ${PASSWORD_MAX_LENGTH} caracteres`,
    test: (password) => password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH
  },
  {
    id: "uppercase",
    label: "Pelo menos uma letra maiúscula",
    test: (password) => /[A-Z]/.test(password)
  }
];

export type PasswordStrength = "empty" | "weak" | "fair" | "good" | "strong";

export type PasswordValidation = {
  isValid: boolean;
  strength: PasswordStrength;
  failedRules: PasswordRule[];
  passedRuleCount: number;
};

export function evaluatePassword(password: string): PasswordValidation {
  const passedRules = PASSWORD_RULES.filter((rule) => rule.test(password));
  const failedRules = PASSWORD_RULES.filter((rule) => !rule.test(password));
  const passedRuleCount = passedRules.length;

  if (!password) {
    return { isValid: false, strength: "empty", failedRules: PASSWORD_RULES, passedRuleCount: 0 };
  }

  let strength: PasswordStrength = "weak";

  if (passedRuleCount >= 2 && password.length >= 12) {
    strength = "strong";
  } else if (passedRuleCount >= 2) {
    strength = "good";
  } else if (passedRuleCount >= 1) {
    strength = "fair";
  }

  return {
    isValid: failedRules.length === 0,
    strength,
    failedRules,
    passedRuleCount
  };
}

export function validatePasswordForSignup(password: string): string | null {
  if (!password) {
    return "Informe uma senha.";
  }

  if (password.length > PASSWORD_MAX_LENGTH) {
    return `A senha pode ter no máximo ${PASSWORD_MAX_LENGTH} caracteres.`;
  }

  const validation = evaluatePassword(password);

  if (validation.isValid) {
    return null;
  }

  return validation.failedRules[0]?.label ?? "Senha não atende aos requisitos de segurança.";
}

export const PASSWORD_STRENGTH_LABELS: Record<Exclude<PasswordStrength, "empty">, string> = {
  weak: "Fraca",
  fair: "Razoável",
  good: "Boa",
  strong: "Forte"
};

export const PASSWORD_STRENGTH_WIDTH: Record<Exclude<PasswordStrength, "empty">, string> = {
  weak: "w-1/4",
  fair: "w-2/4",
  good: "w-3/4",
  strong: "w-full"
};

export const PASSWORD_STRENGTH_COLOR: Record<Exclude<PasswordStrength, "empty">, string> = {
  weak: "bg-red-400",
  fair: "bg-amber-400",
  good: "bg-accent",
  strong: "bg-emerald-400"
};
