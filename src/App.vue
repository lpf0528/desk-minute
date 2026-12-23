<script setup lang="ts">
import { computed, ref } from 'vue'
import actions from './actions.json'

import ActionPreview from './ActionPreview.vue'
import { sproutActions } from './sprout'

const themes = [
  { id: 'sprout', name: '小芽', icon: '🌱', actions: sproutActions },
  { id: 'pig', name: '小猪', icon: '🐷', actions: sproutActions },
  { id: 'moon', name: '月白', icon: '☾', actions: sproutActions },
  { id: 'pixel', name: '像素猫', icon: '👾', actions: sproutActions },
  { id: 'glyph', name: '象形', icon: '人', actions: sproutActions },
  { id: 'boy', name: '线条男生', icon: '♂', actions: sproutActions },
  { id: 'girl', name: '线条女生', icon: '♀', actions: sproutActions },
  { id: 'stick', name: '极简人形', icon: '○', actions: sproutActions },
] as const
const theme = ref<typeof themes[number]>(themes.find(item => item.id === localStorage.getItem('desk-minute.style')) ?? themes[0])
function selectTheme(item: typeof themes[number]) {
  theme.value = item
  localStorage.setItem('desk-minute.style', item.id)
}
const page = ref<'theme' | 'scene'>('theme')
const scenes = [
  { id: 'all', name: '综合运动', sky: '#e4f4db', hill: '#86bd84', sun: '#ffbf55' },
  { id: 'quiet', name: '隐形运动', sky: '#e5efff', hill: '#83aaca', sun: '#fff' },
  { id: 'meeting', name: '开会模式', sky: '#fff0d8', hill: '#e6a772', sun: '#ff9364' },
  { id: 'relax', name: '放松模式', sky: '#efe9ff', hill: '#a69bd3', sun: '#fff3cd' },
]
const key = 'desk-minute.scene'
const saved = localStorage.getItem(key) ?? localStorage.getItem('desk-minute.theme')
const current = ref(scenes.find(scene => scene.id === saved) ?? scenes[0])
const visible = computed(() => actions.filter(action =>
  current.value.id === 'all' || action.themes.includes(current.value.id)
))
function select(scene: typeof scenes[number]) {
  current.value = scene
  localStorage.setItem(key, scene.id)
}
</script>

<template>
  <aside>
    <strong><span class="logo">🌱</span>工位一分钟</strong>
    <nav aria-label="设置">
      <button :aria-current="page === 'theme' ? 'page' : undefined" @click="page = 'theme'">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <rect v-for="(x,i) in [3,14,3,14]" :key="i" :x="x" :y="i < 2 ? 3 : 14" width="7" height="7" rx="2"/>
        </svg>主题
      </button>
      <button :aria-current="page === 'scene' ? 'page' : undefined" @click="page = 'scene'">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="M2 7h5m5 0h10M2 17h10m5 0h5"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>
        </svg>场景模式
      </button>
    </nav>
  </aside>
  <main v-if="page === 'theme'">
    <h1>主题</h1>
    <p>选择动作示范的动画风格</p>
    <div class="styles" role="group" aria-label="动画主题">
      <button v-for="item in themes" :key="item.id" :aria-pressed="theme.id === item.id" :class="item.id" @click="selectTheme(item)">
        {{ item.icon }} {{ item.name }}
      </button>
    </div>
    <h2>{{ theme.name }} · 动作预览</h2>
    <div class="previews" :class="theme.id" :key="theme.id">
      <ActionPreview v-for="action in theme.actions" :key="action.name" :action="action" :theme="theme.id" />
    </div>
  </main>
  <main v-else>
    <h1>场景模式</h1>
    <p>按场景筛选运动库中的动作</p>
    <div class="themes" role="group" aria-label="场景模式">
      <button v-for="(scene,i) in scenes" :key="scene.id" :aria-pressed="current.id === scene.id" @click="select(scene)">
        <svg viewBox="0 0 180 84" aria-hidden="true" :style="{ background: scene.sky }">
          <circle :cx="[48,105,60,116][i]" cy="32" r="17" :fill="scene.sun"/>
          <g :fill="scene.hill" :transform="i % 2 ? 'translate(180 0) scale(-1 1)' : ''">
            <path opacity=".5" d="M0 67 Q36 26 89 56 T180 42 V84H0Z"/>
            <path d="M0 78 C82 88 102 25 180 48 V84H0Z"/>
            <path stroke="white" stroke-width="2" fill="none" stroke-linecap="round" d="M83 19q5 0 7 5q2-5 7-5M103 29q4 0 5 4q2-4 5-4"/>
          </g>
        </svg>
        {{ scene.name }}
      </button>
    </div>
    <h2 aria-live="polite">{{ current.name }} · 动作列表 <small>{{ visible.length }} 个动作</small></h2>
    <ul>
      <li v-for="action in visible" :key="action.name">
        <span class="area">{{ action.area }}</span>
        <div><b>{{ action.name }}</b><p>{{ action.cue }}</p></div>
        <span class="period">{{ action.periodMs / 1000 }} 秒 / 次</span>
      </li>
    </ul>
  </main>
</template>
