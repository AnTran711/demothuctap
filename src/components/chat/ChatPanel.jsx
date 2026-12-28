import { ChatInput } from './ChatInput.jsx'
import { ChatMessageList } from './ChatMessageList.jsx'
import './ChatPanel.css'

export function ChatPanel({
  messages,
  input,
  isThinking,
  onInputChange,
  onSubmit,
}) {
  return (
    <div className="chat-panel">
      <div className="chat-panel__header">Trợ lý Bản đồ AI</div>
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
