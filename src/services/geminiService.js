import { GoogleGenAI } from '@google/genai'
import { env, hasGeminiApiKey } from '../config/env.js'

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'

let geminiClient = null

function getGeminiClient() {
  if (!hasGeminiApiKey()) {
    throw new Error('MISSING_GEMINI_API_KEY')
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: env.geminiApiKey })
  }

  return geminiClient
}

export async function generateMapContent({
  contents,
  systemInstruction,
  tools,
  model = DEFAULT_GEMINI_MODEL,
}) {
  const ai = getGeminiClient()
  return ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
      tools,
    },
  })
}
