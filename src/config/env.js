export const env = {
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY?.trim() || '',
}

export function hasGeminiApiKey() {
  return Boolean(env.geminiApiKey)
}
