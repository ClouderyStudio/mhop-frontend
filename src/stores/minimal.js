import { defineStore } from 'pinia'

const STORAGE_KEY = 'mhop_minimal'

// 极简模式：开启后仅保留论坛区域完整显示，隐藏导航/页脚/底栏等非必要页面元素。
// 状态持久化到 localStorage，刷新后保持。
export const useMinimalStore = defineStore('minimal', {
  state: () => ({
    enabled: localStorage.getItem(STORAGE_KEY) === '1',
  }),
  actions: {
    toggle() {
      this.enabled = !this.enabled
      localStorage.setItem(STORAGE_KEY, this.enabled ? '1' : '0')
    },
    disable() {
      if (!this.enabled) return
      this.enabled = false
      localStorage.setItem(STORAGE_KEY, '0')
    },
  },
})
