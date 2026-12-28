import { useState } from 'react'
import { ChatInput } from './ChatInput.jsx'
import { ChatMessageList } from './ChatMessageList.jsx'

export function ChatPanel({
  messages,
  input,
  isThinking,
  onInputChange,
  onSubmit,
}) {
  const [isOpen, setIsOpen] = useState(true)

  if (!isOpen) {
    return (
      <button
        type="button"
        className="absolute right-4 bottom-4 z-10 inline-flex size-14 cursor-pointer items-center justify-center rounded-full border-0 bg-primary p-0 text-white shadow-panel transition-[transform,box-shadow] duration-150 hover:scale-[1.06] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:shadow-[0_0_0_5px_var(--color-primary)]"
        aria-label="Mở khung chat AI"
        title="Mở trợ lý bản đồ AI"
        onClick={() => setIsOpen(true)}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>
    )
  }

  return (
    <div className="absolute inset-y-4 right-4 z-10 flex w-[360px] flex-col overflow-hidden rounded-xl bg-surface shadow-panel">
      <div className="flex items-center justify-between bg-header px-4 py-3.5 font-semibold text-white">
        <span>Trợ lý Bản đồ AI</span>
        <button
          type="button"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-white hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label="Thu gọn khung chat AI"
          title="Thu gọn chat"
          onClick={() => setIsOpen(false)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
      <ChatMessageList messages={messages} isThinking={isThinking} />
      <ChatInput
        value={input}
        isThinking={isThinking}
        onChange={onInputChange}
        onSubmit={onSubmit}
      />
    </div>
  )
}
