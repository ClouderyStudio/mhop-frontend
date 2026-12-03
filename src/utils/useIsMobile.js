import { ref } from 'vue'

// 设备判断：基于浏览器 User-Agent 标识（而非屏幕尺寸）。
// 结果在同一页面生命周期内恒定，不随窗口大小变化；桌面浏览器缩放窄窗口也不会误判为手机端。
// 优先使用 Chromium 的 userAgentData.mobile，否则回退到移动端 UA 正则。

const MOBILE_UA_RE =
  /Android|iPhone|iPad|iPod|Mobile|Windows Phone|BlackBerry|Opera Mini|IEMobile|Mobile Safari/i

function detectByUa() {
  const nav = typeof navigator === 'undefined' ? null : navigator
  if (!nav) return false
  // Chromium 设备接口：直接给出设备形态
  if (nav.userAgentData && typeof nav.userAgentData.mobile === 'boolean')
    return nav.userAgentData.mobile
  const ua = nav.userAgent || ''
  if (MOBILE_UA_RE.test(ua)) return true
  // iPadOS 13+ 桌面式 UA（Macintosh）但支持触屏
  const isMacTouch =
    /Macintosh/i.test(ua) && typeof nav.maxTouchPoints === 'number' && nav.maxTouchPoints > 1
  return isMacTouch
}

// 模块级单例：全站共享同一判定结果
const isMobile = ref(detectByUa())

/** 当前访问设备是否为手机端（基于 User-Agent，只读）。 */
export function useIsMobile() {
  return isMobile
}

/** 非 Vue 场景（工具函数、守卫等）直接取布尔值。 */
export const isMobileDevice = () => isMobile.value
