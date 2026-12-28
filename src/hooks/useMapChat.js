import { useCallback, useRef, useState } from 'react'
import { mapTools } from '../ai/mapTools.js'
import {
  buildUserPromptWithMapContext,
  INITIAL_AI_MESSAGE,
  MAP_ASSISTANT_SYSTEM_INSTRUCTION,
} from '../ai/prompts.js'
import { executeMapToolCall } from '../ai/toolExecutor.js'
import { generateMapContent } from '../services/geminiService.js'

export function useMapChat({ getMapViewState, onFocusFeature, onPlaceSelected }) {
  const [messages, setMessages] = useState([INITIAL_AI_MESSAGE])
  const [input, setInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const nextIdRef = useRef(1)

  const appendMessage = useCallback((role, text) => {
    const id = `msg-${nextIdRef.current++}`
    setMessages((prev) => [...prev, { id, role, text }])
  }, [])

  const sendMessage = useCallback(
    async (e) => {
      e.preventDefault()
      const userText = input.trim()
      if (!userText || isThinking) return

      setInput('')
      appendMessage('user', userText)
      setIsThinking(true)

      try {
        const viewState = getMapViewState?.() ?? null
        const contents = buildUserPromptWithMapContext(userText, viewState)

        const response = await generateMapContent({
          contents,
          systemInstruction: MAP_ASSISTANT_SYSTEM_INSTRUCTION,
          tools: mapTools,
        })

        const call = response.functionCalls?.[0]
        if (call) {
          const result = await executeMapToolCall(call, {
            onFocusFeature,
            onPlaceSelected,
          })
          appendMessage('ai', result.replyText)
        } else {
          appendMessage(
            'ai',
            response.text || 'Mình chưa rõ ý bạn, bạn nói lại nhé.',
          )
        }
      } catch (err) {
        console.error('Lỗi AI:', err)
        const errorText =
          err.message === 'MISSING_GEMINI_API_KEY'
            ? 'Thiếu VITE_GEMINI_API_KEY. Hãy cấu hình biến môi trường trước khi chat với AI.'
            : 'Có lỗi xảy ra khi kết nối AI. Hãy kiểm tra lại API Key.'
        appendMessage('ai', errorText)
      } finally {
        setIsThinking(false)
      }
    },
    [
      appendMessage,
      getMapViewState,
      input,
      isThinking,
      onFocusFeature,
      onPlaceSelected,
    ],
  )

  return {
    messages,
    input,
    isThinking,
    setInput,
    sendMessage,
  }
}
