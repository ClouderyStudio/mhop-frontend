<template>
  <img
    :src="iconSrc"
    :width="size"
    :height="size"
    alt="心光 MHOP"
    class="brand-mark-image"
    draggable="false"
  />
</template>

<script setup>
defineProps({
  size: { type: [String, Number], default: 32 }
})

const iconSrc = '/site-icon.png'
</script>

<style scoped>
.brand-mark-image {
  display: block;
  object-fit: contain;
  border-radius: 22%;
}
</style>
