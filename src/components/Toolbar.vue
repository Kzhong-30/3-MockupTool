<script setup lang="ts">
import { ref } from 'vue'
import {
  Play,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  MoveHorizontal,
  MoveVertical,
  Download,
  Code,
  ZoomIn,
  ZoomOut
} from 'lucide-vue-next'
import { useCanvasStore } from '@/stores/canvas'
import { downloadFile, downloadDataURL, pageToHTML } from '@/utils/export'

const emit = defineEmits<{
  exportImage: []
}>()

const store = useCanvasStore()
const showExportMenu = ref(false)

function handleExportImage() {
  emit('exportImage')
  showExportMenu.value = false
}

function handleExportHTML() {
  const html = pageToHTML(store.currentPage)
  downloadFile(html, `${store.currentPage.name}.html`, 'text/html')
  showExportMenu.value = false
}

function handleZoomIn() {
  store.setZoom(store.state.zoom + 0.1)
}

function handleZoomOut() {
  store.setZoom(store.state.zoom - 0.1)
}

function handleResetZoom() {
  store.setZoom(1)
}
</script>

<template>
  <div class="h-12 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-4">
    <div class="flex items-center gap-2">
      <h1 class="text-white font-bold text-lg tracking-tight mr-4">
        <span class="text-blue-400">Proto</span>Design
      </h1>
      <div class="h-6 w-px bg-slate-600 mx-2" />

      <div v-if="!store.state.isPreviewMode" class="flex items-center gap-1" title="对齐">
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!store.hasMultiSelection"
          title="左对齐"
          @click="store.alignElements('left')"
        >
          <AlignLeft class="w-4 h-4" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!store.hasMultiSelection"
          title="水平居中"
          @click="store.alignElements('center')"
        >
          <AlignCenter class="w-4 h-4" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!store.hasMultiSelection"
          title="右对齐"
          @click="store.alignElements('right')"
        >
          <AlignRight class="w-4 h-4" />
        </button>
      </div>

      <div class="h-6 w-px bg-slate-600 mx-1" />

      <div v-if="!store.state.isPreviewMode" class="flex items-center gap-1" title="垂直对齐">
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!store.hasMultiSelection"
          title="顶部对齐"
          @click="store.alignElements('top')"
        >
          <AlignStartVertical class="w-4 h-4" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!store.hasMultiSelection"
          title="垂直居中"
          @click="store.alignElements('middle')"
        >
          <AlignCenterVertical class="w-4 h-4" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!store.hasMultiSelection"
          title="底部对齐"
          @click="store.alignElements('bottom')"
        >
          <AlignEndVertical class="w-4 h-4" />
        </button>
      </div>

      <div class="h-6 w-px bg-slate-600 mx-1" />

      <div v-if="!store.state.isPreviewMode" class="flex items-center gap-1" title="分布">
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="store.state.selectedElementIds.length < 3"
          title="水平等间距"
          @click="store.distributeElements('horizontal')"
        >
          <MoveHorizontal class="w-4 h-4" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="store.state.selectedElementIds.length < 3"
          title="垂直等间距"
          @click="store.distributeElements('vertical')"
        >
          <MoveVertical class="w-4 h-4" />
        </button>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <div class="flex items-center gap-1" title="缩放">
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="缩小"
          @click="handleZoomOut"
        >
          <ZoomOut class="w-4 h-4" />
        </button>
        <button
          class="px-2 py-1 text-xs text-slate-300 hover:text-white min-w-[50px] text-center"
          title="重置缩放"
          @click="handleResetZoom"
        >
          {{ Math.round(store.state.zoom * 100) }}%
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="放大"
          @click="handleZoomIn"
        >
          <ZoomIn class="w-4 h-4" />
        </button>
      </div>

      <div class="h-6 w-px bg-slate-600 mx-1" />

      <div class="relative">
        <button
          class="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-700 text-slate-200 hover:bg-slate-600 hover:text-white transition-colors"
          @click="showExportMenu = !showExportMenu"
        >
          <Download class="w-4 h-4" />
          <span class="text-sm">导出</span>
        </button>
        <div
          v-if="showExportMenu"
          class="absolute right-0 top-full mt-1 bg-slate-800 border border-slate-700 rounded shadow-xl py-1 min-w-[140px] z-50"
        >
          <button
            class="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            @click="handleExportImage"
          >
            <Download class="w-4 h-4" />
            导出图片
          </button>
          <button
            class="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            @click="handleExportHTML"
          >
            <Code class="w-4 h-4" />
            导出 HTML
          </button>
        </div>
      </div>

      <button
        class="flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-500 transition-colors"
        @click="store.togglePreviewMode"
      >
        <Play class="w-4 h-4" />
        <span class="text-sm">{{ store.state.isPreviewMode ? '编辑' : '预览' }}</span>
      </button>
    </div>
  </div>
</template>
