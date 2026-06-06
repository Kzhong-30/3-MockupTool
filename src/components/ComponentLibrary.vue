<script setup lang="ts">
import {
  Square,
  Circle,
  Type,
  Image as ImageIcon,
  SquareCheck,
  CircleDot,
  ChevronDown,
  RectangleHorizontal,
  FormInput
} from 'lucide-vue-next'
import type { ComponentType } from '@/types'

interface ComponentItem {
  type: ComponentType
  name: string
  icon: any
}

const components: ComponentItem[] = [
  { type: 'button', name: '按钮', icon: RectangleHorizontal },
  { type: 'input', name: '输入框', icon: FormInput },
  { type: 'label', name: '文本标签', icon: Type },
  { type: 'image', name: '图片占位', icon: ImageIcon },
  { type: 'rectangle', name: '矩形', icon: Square },
  { type: 'circle', name: '圆形', icon: Circle },
  { type: 'select', name: '下拉框', icon: ChevronDown },
  { type: 'radio', name: '单选框', icon: CircleDot },
  { type: 'checkbox', name: '复选框', icon: SquareCheck },
]

function handleDragStart(e: DragEvent, type: ComponentType) {
  if (e.dataTransfer) {
    e.dataTransfer.setData('component-type', type)
    e.dataTransfer.effectAllowed = 'copy'
  }
}
</script>

<template>
  <div class="w-[240px] bg-slate-900 border-r border-slate-700 flex flex-col h-full">
    <div class="px-4 py-3 border-b border-slate-700">
      <h2 class="text-white text-sm font-semibold tracking-wide">组件库</h2>
    </div>
    <div class="flex-1 overflow-y-auto p-3 space-y-2">
      <div
        v-for="comp in components"
        :key="comp.type"
        draggable="true"
        @dragstart="handleDragStart($event, comp.type)"
        class="group flex items-center gap-3 px-3 py-2.5 bg-slate-800 rounded-md cursor-grab hover:bg-slate-700 transition-all duration-150 hover:border-blue-500 border border-transparent hover:shadow-lg"
      >
        <div class="w-8 h-8 flex items-center justify-center bg-slate-700 rounded group-hover:bg-blue-600 transition-colors">
          <component :is="comp.icon" class="w-4 h-4 text-slate-300 group-hover:text-white" />
        </div>
        <span class="text-slate-300 text-sm group-hover:text-white">{{ comp.name }}</span>
      </div>
    </div>
    <div class="px-4 py-3 border-t border-slate-700 text-xs text-slate-500">
      拖拽组件到画布
    </div>
  </div>
</template>
