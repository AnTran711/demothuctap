export function ChatMessageList({ messages, isThinking }) {
  return (
    <div className="chat-messages">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`chat-message ${
            msg.role === 'user' ? 'chat-message--user' : 'chat-message--ai'
          }`}
        >
          {msg.text}
        </div>
      ))}
      {isThinking && (
        <div className="chat-messages__thinking">AI đang xử lý...</div>
      )}
    </div>
  )
}
