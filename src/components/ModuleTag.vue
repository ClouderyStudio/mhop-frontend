<template>
  <span class="module-tag" :class="[`variant-${variant}`, `size-${size}`]" :style="tagStyle" :title="tag">
    <span class="mt-dot" />
    <span class="mt-label">{{ label }}</span>
    <span v-if="showTag" class="mt-code">#{{ tag }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { getCategoryByTag, getModuleByTag } from '../config/features'

const props = defineProps({
  tag: { type: String, required: true },
  variant: { type: String, default: 'light' }, // light | solid
  size: { type: String, default: 'md' }, // sm | md
  showTag: { type: Boolean, default: false },
})

const category = computed(() => {
  // 传入的可能是模块 tag（含点）或业务域 tag
  const mod = getModuleByTag(props.tag)
  if (mod) return getCategoryByTag(mod.category)
  return getCategoryByTag(props.tag)
})
const label = computed(() => {
  const mod = getModuleByTag(props.tag)
  if (mod) return mod.label
  return category.value?.label || props.tag
})

const tagStyle = computed(() => {
  const color = category.value?.color || '#6b7585'
  if (props.variant === 'solid') {
    return { background: color, color: '#fff' }
  }
  return { background: `${color}1a`, color }
})
</script>

<style scoped>
.module-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.6;
  white-space: nowrap;
  vertical-align: middle;
}
.module-tag.size-sm {
  font-size: 11px;
  padding: 1px 8px;
}
.mt-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.85;
}
.mt-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  opacity: 0.7;
  font-weight: 500;
  margin-left: 2px;
}
</style>
