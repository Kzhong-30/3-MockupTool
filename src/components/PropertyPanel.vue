<script setup lang="ts">
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { Copy, Trash2, ArrowUpToLine, ArrowDownToLine, Paintbrush } from 'lucide-vue-next'

const store = useCanvasStore()

const selectedElement = computed(() => store.selectedElements[0])
const hasSelection = computed(() => store.hasSelection)

function updatePosition(axis: 'x' | 'y', value: string) {
  if (!selectedElement.value) return
  store.updateElement(selectedElement.value.id, {
    [axis]: parseFloat(value) || 0
  })
}

function updateSize(dim: 'width' | 'height', value: string) {
  if (!selectedElement.value) return
  store.updateElement(selectedElement.value.id, {
    [dim]: Math.max(5, parseFloat(value) || 5)
  })
}

function updateProperty(key: string, value: any) {
  if (!selectedElement.value) return
  store.updateElementProperties(selectedElement.value.id, { [key]: value })
}

const propertyGroups = computed(() => {
  if (!selectedElement.value) return []
  const props = selectedElement.value.properties
  const type = selectedElement.value.type

  const groups = [
    {
      name: '位置与尺寸',
      icon: null,
      fields: [
        { key: 'x', label: 'X 坐标', type: 'number', value: selectedElement.value.x },
        { key: 'y', label: 'Y 坐标', type: 'number', value: selectedElement.value.y },
        { key: 'width', label: '宽度', type: 'number', value: selectedElement.value.width },
        { key: 'height', label: '高度', type: 'number', value: selectedElement.value.height },
      ]
    },
    {
      name: '样式',
      icon: Paintbrush,
      fields: [] as any[]
    }
  ]

  const styleGroup = groups[1].fields

  if (props.backgroundColor !== undefined) {
    styleGroup.push({ key: 'backgroundColor', label: '背景色', type: 'color', value: props.backgroundColor })
  }
  if (props.color !== undefined) {
    styleGroup.push({ key: 'color', label: '文字颜色', type: 'color', value: props.color })
  }
  if (props.borderColor !== undefined) {
    styleGroup.push({ key: 'borderColor', label: '边框颜色', type: 'color', value: props.borderColor })
  }
  if (props.borderWidth !== undefined) {
    styleGroup.push({ key: 'borderWidth', label: '边框宽度', type: 'number', value: props.borderWidth, min: 0, max: 20 })
  }
  if (props.borderRadius !== undefined) {
    styleGroup.push({ key: 'borderRadius', label: '圆角', type: 'number', value: props.borderRadius, min: 0, max: 100 })
  }
  if (props.fontSize !== undefined) {
    styleGroup.push({ key: 'fontSize', label: '字体大小', type: 'number', value: props.fontSize, min: 8, max: 72 })
  }
  if (props.fontWeight !== undefined) {
    styleGroup.push({ key: 'fontWeight', label: '字重', type: 'select', value: props.fontWeight, options: ['300', '400', '500', '600', '700'] })
  }
  if (props.text !== undefined) {
    groups.push({
      name: '内容',
      icon: null,
      fields: [
        { key: 'text', label: '文本内容', type: 'text', value: props.text }
      ]
    })
  }
  if (props.placeholder !== undefined) {
    groups.push({
      name: '内容',
      icon: null,
      fields: [
        { key: 'placeholder', label: '占位文本', type: 'text', value: props.placeholder }
      ]
    })
  }
  if (props.checked !== undefined) {
    groups.push({
      name: '状态',
      icon: null,
      fields: [
        { key: 'checked', label: '已选中', type: 'checkbox', value: props.checked }
      ]
    })
  }
  if (props.options !== undefined) {
    groups.push({
      name: '选项',
      icon: null,
      fields: [
        { key: 'options', label: '选项列表（逗号分隔）', type: 'text', value: props.options.join(', ') }
      ]
    })
  }

  if (type === 'image') {
    groups.push({
      name: '图片',
      icon: null,
      fields: [
        { key: 'imageUrl', label: '图片 URL', type: 'text', value: props.imageUrl || '' }
      ]
    })
  }

  return groups.filter(g => g.fields.length > 0)
})

function handleFieldChange(field: any, value: any) {
  if (field.key === 'x' || field.key === 'y') {
    updatePosition(field.key, value)
  } else if (field.key === 'width' || field.key === 'height') {
    updateSize(field.key, value)
  } else if (field.key === 'options') {
    updateProperty(field.key, value.split(',').map((s: string) => s.trim()).filter(Boolean))
  } else {
    updateProperty(field.key, value)
  }
}
</script>

<template>
  <div class="w-[280px] bg-slate-900 border-l border-slate-700 flex flex-col h-full">
    <div class="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
      <h2 class="text-white text-sm font-semibold tracking-wide">属性</h2>
      <div v-if="hasSelection" class="flex items-center gap-1">
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          title="复制"
          @click="store.duplicateElement(selectedElement.id)"
        >
          <Copy class="w-3.5 h-3.5" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          title="置于顶层"
          @click="store.bringForward"
        >
          <ArrowUpToLine class="w-3.5 h-3.5" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          title="置于底层"
          @click="store.sendBackward"
        >
          <ArrowDownToLine class="w-3.5 h-3.5" />
        </button>
        <button
          class="p-1.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
          title="删除"
          @click="store.deleteSelectedElements"
        >
          <Trash2 class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <div v-if="!hasSelection" class="flex-1 flex items-center justify-center">
      <p class="text-slate-500 text-sm">选择一个组件以编辑属性</p>
    </div>

    <div v-else class="flex-1 overflow-y-auto p-4 space-y-4">
      <div class="px-3 py-2 bg-slate-800 rounded text-xs text-slate-400">
        类型：<span class="text-blue-400">{{ selectedElement.type }}</span>
      </div>

      <div v-for="group in propertyGroups" :key="group.name" class="space-y-3">
        <h3 class="text-slate-300 text-xs font-medium uppercase tracking-wider">
          {{ group.name }}
        </h3>
        <div class="space-y-2">
          <div
            v-for="field in group.fields"
            :key="field.key"
            class="flex items-center gap-3"
          >
            <label class="text-slate-400 text-xs w-20 shrink-0">{{ field.label }}</label>
            <div class="flex-1">
              <input
                v-if="field.type === 'text'"
                type="text"
                :value="field.value"
                @input="handleFieldChange(field, ($event.target as HTMLInputElement).value)"
                class="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-sm text-white focus:outline-none focus:border-blue-500"
              />
              <input
                v-else-if="field.type === 'number'"
                type="number"
                :value="field.value"
                :min="field.min"
                :max="field.max"
                @input="handleFieldChange(field, ($event.target as HTMLInputElement).value)"
                class="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-sm text-white focus:outline-none focus:border-blue-500"
              />
              <input
                v-else-if="field.type === 'color'"
                type="color"
                :value="field.value"
                @input="handleFieldChange(field, ($event.target as HTMLInputElement).value)"
                class="w-full h-8 bg-slate-800 border border-slate-700 rounded cursor-pointer"
              />
              <select
                v-else-if="field.type === 'select'"
                :value="field.value"
                @change="handleFieldChange(field, ($event.target as HTMLSelectElement).value)"
                class="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option v-for="opt in field.options" :key="opt" :value="opt">{{ opt }}</option>
              </select>
              <label v-else-if="field.type === 'checkbox'" class="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  :checked="field.value"
                  @change="handleFieldChange(field, ($event.target as HTMLInputElement).checked)"
                  class="w-4 h-4 rounded border-slate-600 bg-slate-800 text-blue-500 focus:ring-blue-500"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="px-4 py-3 border-t border-slate-700">
      <div class="flex items-center gap-3">
        <label class="text-slate-400 text-xs w-20">页面背景</label>
        <input
          type="color"
          :value="store.currentPage.backgroundColor"
          @input="store.updatePageBackgroundColor(($event.target as HTMLInputElement).value)"
          class="flex-1 h-8 bg-slate-800 border border-slate-700 rounded cursor-pointer"
        />
      </div>
    </div>
  </div>
</template>
