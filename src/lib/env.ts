function getEnv(key: string): string {
  const value = process.env[key];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required env: ${key}`);
  }
  return value ?? "";
}

export const env = {
  groqApiKey: () => getEnv("GROQ_API_KEY"),
  groqModel: () => getEnv("GROQ_MODEL") || "llama-3.3-70b-versatile",
  databaseUrl: () => getEnv("DATABASE_URL"),
} as const;
