type ServerLogContext = Record<string, string | number | boolean | null | undefined>;

export function logServerError(scope: string, error: unknown, context?: ServerLogContext) {
  const message = error instanceof Error ? error.message : String(error);
  const payload = context ? { scope, message, ...context } : { scope, message };

  console.error("[nikari]", payload);
}
