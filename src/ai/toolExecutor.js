import { findFirstPlace } from '../services/photonService.js'
import { MAP_TOOL_NAMES } from './mapTools.js'

export async function executeMapToolCall(call, actions = {}) {
  if (!call?.name) {
    return {
      handled: false,
      success: false,
      replyText: 'Mình chưa rõ ý bạn, bạn nói lại nhé.',
    }
  }

  if (call.name === MAP_TOOL_NAMES.FLY_TO_LOCATION) {
    const { locationName = '', note = '' } = call.args ?? {}

    if (!locationName.trim()) {
      return {
        handled: true,
        success: false,
        replyText: 'Bạn muốn tìm địa điểm nào? Hãy cho mình biết tên địa điểm nhé.',
      }
    }

    try {
      const feature = await findFirstPlace(locationName)

      if (!feature) {
        return {
          handled: true,
          success: false,
          replyText: `Mình không tìm thấy vị trí "${locationName}" trên bản đồ (Không tìm thấy "${locationName}").`,
        }
      }

      const info = actions.onFocusFeature?.(feature, note)
      if (!info) {
        return {
          handled: true,
          success: false,
          replyText: 'Bản đồ chưa sẵn sàng để di chuyển. Bạn thử lại sau nhé.',
        }
      }

      actions.onPlaceSelected?.(info.placeName)

      return {
        handled: true,
        success: true,
        foundName: info.placeName,
        replyText: `Đã di chuyển bản đồ đến ${info.placeName}. ${note}`.trim(),
      }
    } catch (err) {
      return {
        handled: true,
        success: false,
        replyText: `Mình không tìm thấy vị trí "${locationName}" trên bản đồ (${err.message}).`,
      }
    }
  }

  return {
    handled: false,
    success: false,
    replyText: 'Mình chưa rõ ý bạn, bạn nói lại nhé.',
  }
}
