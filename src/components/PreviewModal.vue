<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { X } from 'lucide-vue-next'
import { useCanvasStore } from '@/stores/canvas'
import { downloadDataURL } from '@/utils/export'

const props = defineProps<{
  stageRef: any
}>()

const emit = defineEmits<{
  close: []
}>()

const store = useCanvasStore()
const previewRef = ref<HTMLDivElement | null>(null)

const sortedElements = computed(() => {
  return [...store.currentPage.elements].sort((a, b) => a.zIndex - b.zIndex)
})

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    emit('close')
  }
}

function handleExportImage() {
  if (props.stageRef?.value) {
    const stage = props.stageRef.value.getStage()
    const dataUrl = stage.toDataURL({ pixelRatio: 2 })
    downloadDataURL(dataUrl, `${store.currentPage.name}.png`)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  document.body.style.overflow = 'hidden'
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
    <div class="absolute top-4 right-4 flex items-center gap-2 z-10">
      <span class="text-slate-400 text-sm">按 ESC 退出</span>
      <button
        class="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
        @click="handleExportImage"
        title="导出图片"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      </button>
      <button
        class="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
        @click="emit('close')"
      >
        <X class="w-5 h-5" />
      </button>
    </div>

    <div
      ref="previewRef"
      class="relative shadow-2xl"
      :style="{
        width: '1200px',
        height: '800px',
        backgroundColor: store.currentPage.backgroundColor,
        maxWidth: '95vw',
        maxHeight: '90vh',
      }"
    >
      <div
        v-for="el in sortedElements"
        :key="el.id"
        class="absolute transition-all duration-150"
        :style="{
          left: el.x + 'px',
          top: el.y + 'px',
          width: el.width + 'px',
          height: el.height + 'px',
          transform: `rotate(${el.rotation}deg)`,
          cursor: el.type === 'button' ? 'pointer' : 'default',
        }"
        :class="{ 'hover:opacity-90': el.type === 'button' }"
      >
        <template v-if="el.type === 'button'">
          <div
            class="w-full h-full flex items-center justify-center"
            :style="{
              backgroundColor: el.properties.backgroundColor,
              color: el.properties.color,
              border: `${el.properties.borderWidth || 0}px solid ${el.properties.borderColor}`,
              borderRadius: (el.properties.borderRadius || 0) + 'px',
              fontSize: (el.properties.fontSize || 14) + 'px',
              fontFamily: el.properties.fontFamily || 'Inter',
              fontWeight: el.properties.fontWeight || '500',
            }"
          >
            {{ el.properties.text || '按钮' }}
          </div>
        </template>

        <template v-else-if="el.type === 'input'">
          <input
            type="text"
            :placeholder="el.properties.placeholder"
            class="w-full h-full outline-none"
            :style="{
              backgroundColor: el.properties.backgroundColor,
              color: el.properties.color,
              border: `${el.properties.borderWidth || 1}px solid ${el.properties.borderColor}`,
              borderRadius: (el.properties.borderRadius || 0) + 'px',
              fontSize: (el.properties.fontSize || 14) + 'px',
              fontFamily: el.properties.fontFamily || 'Inter',
              padding: '0 8px',
            }"
          />
        </template>

        <template v-else-if="el.type === 'label'">
          <div
            class="w-full h-full flex items-center"
            :style="{
              color: el.properties.color,
              fontSize: (el.properties.fontSize || 14) + 'px',
              fontFamily: el.properties.fontFamily || 'Inter',
              fontWeight: el.properties.fontWeight || '400',
            }"
          >
            {{ el.properties.text || '文本标签' }}
          </div>
        </template>

        <template v-else-if="el.type === 'rectangle'">
          <div
            class="w-full h-full"
            :style="{
              backgroundColor: el.properties.backgroundColor,
              border: `${el.properties.borderWidth || 0}px solid ${el.properties.borderColor}`,
              borderRadius: (el.properties.borderRadius || 0) + 'px',
            }"
          />
        </template>

        <template v-else-if="el.type === 'circle'">
          <div
            class="w-full h-full"
            :style="{
              backgroundColor: el.properties.backgroundColor,
              border: `${el.properties.borderWidth || 0}px solid ${el.properties.borderColor}`,
              borderRadius: '50%',
            }"
          />
        </template>

        <template v-else-if="el.type === 'image'">
          <div
            v-if="!el.properties.imageUrl"
            class="w-full h-full flex items-center justify-center"
            :style="{
              backgroundColor: el.properties.backgroundColor || '#e2e8f0',
              borderRadius: (el.properties.borderRadius || 0) + 'px',
              color: '#94a3b8',
              fontSize: '14px',
            }"
          >
            图片占位
          </div>
          <img
            v-else
            :src="el.properties.imageUrl"
            class="w-full h-full object-cover"
            :style="{ borderRadius: (el.properties.borderRadius || 0) + 'px' }"
          />
        </template>

        <template v-else-if="el.type === 'select'">
          <select
            class="w-full h-full outline-none cursor-pointer"
            :style="{
              backgroundColor: el.properties.backgroundColor,
              color: el.properties.color,
              border: `${el.properties.borderWidth || 1}px solid ${el.properties.borderColor}`,
              borderRadius: (el.properties.borderRadius || 0) + 'px',
              fontSize: (el.properties.fontSize || 14) + 'px',
              fontFamily: el.properties.fontFamily || 'Inter',
              padding: '0 8px',
            }"
          >
            <option v-for="opt in el.properties.options" :key="opt" :value="opt">
              {{ opt }}
            </option>
          </select>
        </template>

        <template v-else-if="el.type === 'radio'">
          <label class="w-full h-full flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              :checked="el.properties.checked"
              class="w-4 h-4"
            />
            <span
              :style="{
                color: el.properties.color,
                fontSize: (el.properties.fontSize || 14) + 'px',
                fontFamily: el.properties.fontFamily || 'Inter',
              }"
            >
              {{ el.properties.text || '单选选项' }}
            </span>
          </label>
        </template>

        <template v-else-if="el.type === 'checkbox'">
          <label class="w-full h-full flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              :checked="el.properties.checked"
              class="w-4 h-4 rounded"
            />
            <span
              :style="{
                color: el.properties.color,
                fontSize: (el.properties.fontSize || 14) + 'px',
                fontFamily: el.properties.fontFamily || 'Inter',
              }"
            >
              {{ el.properties.text || '复选框选项' }}
            </span>
          </label>
        </template>
      </div>
    </div>
  </div>
</template>
