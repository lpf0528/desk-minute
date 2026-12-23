<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { glyphLabels } from './glyph'
import { createPreview, type sproutActions } from './sprout'

const props = defineProps<{ action: typeof sproutActions[number], theme: NonNullable<Parameters<typeof createPreview>[2]> }>()
const canvas = ref<HTMLCanvasElement>()
let frame: number

onMounted(() => {
  const context = canvas.value?.getContext('2d')
  if (!context) return
  const draw = createPreview(context, props.action, props.theme)
  const start = performance.now()
  function animate(now: number) {
    draw(Math.max(0, now - start) / 1000)
    frame = requestAnimationFrame(animate)
  }
  animate(start)
})

onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <figure>
    <canvas ref="canvas" width="900" height="740" :aria-label="action.name + '动作示范'"></canvas>
    <figcaption>
      <span v-if="theme === 'glyph'" aria-hidden="true">{{ glyphLabels[action.mode] }}</span>
      {{ action.name }}
    </figcaption>
  </figure>
</template>
