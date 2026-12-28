export function ChatInput({ value, isThinking, onChange, onSubmit }) {
  return (
    <form className="flex gap-2 border-t border-line-slate p-2.5" onSubmit={onSubmit}>
      <input
        type="text"
        className="flex-1 rounded-lg border border-line-input px-3 py-2.5 text-sm outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Hỏi AI hoặc tìm địa điểm..."
      />
      <button
        type="submit"
        className="cursor-pointer rounded-lg border-0 bg-primary px-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isThinking}
      >
        Gửi
      </button>
    </form>
  )
}
