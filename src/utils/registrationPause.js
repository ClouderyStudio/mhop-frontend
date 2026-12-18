const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000
const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

/** 后端暂停注册 403 的统一识别方式：状态码 + 固定文案前缀。 */
export function isRegistrationPausedError(error) {
  const detail = String(error?.response?.data?.detail || '')
  return error?.response?.status === 403 && detail.includes('暂停新用户注册')
}

function pad(value) {
  return String(value).padStart(2, '0')
}

/** 把接口返回的 ISO 时间格式化为北京时间，避免浏览器所在时区不同造成日期偏差。 */
export function formatBeijingDateTime(value) {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  const beijing = new Date(parsed.getTime() + BEIJING_OFFSET_MS)
  return `${beijing.getUTCFullYear()}年${beijing.getUTCMonth() + 1}月${beijing.getUTCDate()}日（${WEEKDAYS[beijing.getUTCDay()]}）${pad(beijing.getUTCHours())}:${pad(beijing.getUTCMinutes())}`
}

/** 后台关闭开关时的默认恢复时间：下一个周一 00:00（北京时间），格式 YYYY-MM-DD HH:mm。 */
export function nextMondayMidnightBeijingInput(now = new Date()) {
  const beijing = new Date(now.getTime() + BEIJING_OFFSET_MS)
  let daysUntilMonday = (1 - beijing.getUTCDay() + 7) % 7
  if (daysUntilMonday === 0) daysUntilMonday = 7
  beijing.setUTCDate(beijing.getUTCDate() + daysUntilMonday)
  return `${beijing.getUTCFullYear()}-${pad(beijing.getUTCMonth() + 1)}-${pad(beijing.getUTCDate())} 00:00`
}

/** 把后台填写的北京时间（YYYY-MM-DD HH:mm）解析为 Date；格式或日期无效时返回 null。 */
export function parseBeijingDateTimeInput(value) {
  const matched = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(String(value || '').trim())
  if (!matched) return null
  const [, year, month, day, hour, minute] = matched.map(Number)
  const timestamp = Date.UTC(year, month - 1, day, hour - 8, minute)
  const parsed = new Date(timestamp)
  const beijing = new Date(timestamp + BEIJING_OFFSET_MS)
  if (
    beijing.getUTCFullYear() !== year ||
    beijing.getUTCMonth() + 1 !== month ||
    beijing.getUTCDate() !== day ||
    beijing.getUTCHours() !== hour ||
    beijing.getUTCMinutes() !== minute
  ) return null
  return parsed
}
