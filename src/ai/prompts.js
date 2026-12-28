export const MAP_ASSISTANT_SYSTEM_INSTRUCTION =
  'Bạn là trợ lý bản đồ số thông minh. Hãy trả lời ngắn gọn, hữu ích bằng tiếng Việt. Khi người dùng muốn tìm, xem hoặc đi đến một địa điểm cụ thể, hãy gọi hàm fly_to_location.'

export const INITIAL_AI_MESSAGE = {
  id: 'welcome',
  role: 'ai',
  text: 'Chào bạn! Bạn có thể tự tìm ở ô bên trái hoặc nhắn cho mình như: "Đưa tôi đến Bến Ninh Kiều".',
}

export function buildUserPromptWithMapContext(userText, viewState) {
  if (!viewState) {
    return `Người dùng hỏi: ${userText}`
  }

  const mapContext = `[Ngữ cảnh bản đồ hiện tại: tâm tại vĩ độ ${viewState.lat.toFixed(4)}, kinh độ ${viewState.lng.toFixed(4)}, mức zoom ${viewState.zoom.toFixed(1)}]`
  return `${mapContext}\nNgười dùng hỏi: ${userText}`
}
