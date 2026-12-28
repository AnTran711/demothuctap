import { Type } from '@google/genai'

export const MAP_TOOL_NAMES = {
  FLY_TO_LOCATION: 'fly_to_location',
}

export const mapTools = [
  {
    functionDeclarations: [
      {
        name: MAP_TOOL_NAMES.FLY_TO_LOCATION,
        description:
          'Tìm kiếm một địa điểm theo tên và di chuyển camera bản đồ đến vị trí đó kèm cắm ghim.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            locationName: {
              type: Type.STRING,
              description:
                'Tên địa điểm, địa chỉ hoặc khu vực cần tìm (ví dụ: "Bến Ninh Kiều, Cần Thơ")',
            },
            note: {
              type: Type.STRING,
              description:
                'Mô tả ngắn gọn về địa điểm để hiển thị trong popup trên bản đồ',
            },
          },
          required: ['locationName'],
        },
      },
    ],
  },
]
