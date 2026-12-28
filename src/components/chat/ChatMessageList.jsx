export function ChatMessageList({ messages, isThinking }) {
  return (
    <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-3.5">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`max-w-[85%] rounded-[10px] px-3 py-2.5 text-sm leading-[1.4] whitespace-pre-wrap ${
            msg.role === 'user'
              ? 'self-end bg-primary text-white'
              : 'self-start bg-subtle text-ink'
          }`}
        >
          {msg.text}
        </div>
      ))}
      {isThinking && (
        <div className="text-[13px] text-ink-subtle">AI đang xử lý...</div>
      )}
    </div>
  )
}
