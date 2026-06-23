type PostgresErrorLike = {
  code?: string;
  message?: string;
} | null | undefined;

export function isPostgresUniqueViolation(error: PostgresErrorLike) {
  return error?.code === "23505";
}
