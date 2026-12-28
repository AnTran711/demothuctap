export function ChatInput({ value, isThinking, onChange, onSubmit }) {
  return (
    <form className="chat-input" onSubmit={onSubmit}>
      <input
        type="text"
        className="chat-input__field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Hỏi AI hoặc tìm địa điểm..."
      />
      <button
        type="submit"
        className="chat-input__submit"
        disabled={isThinking}
      >
        Gửi
      </button>
    </form>
  )
}
