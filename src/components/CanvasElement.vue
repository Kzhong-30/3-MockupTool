<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CanvasElement as CanvasElementType } from '@/types'

const props = defineProps<{
  element: CanvasElementType
  isSelected: boolean
  isPreview: boolean
}>()

const emit = defineEmits<{
  select: [multi: boolean]
  'transform-end': [x: number, y: number, width: number, height: number, rotation: number]
}>()

const groupRef = ref<any>(null)

const props_ = computed(() => props.element.properties)

function handleClick(e: any) {
  if (props.isPreview) return
  e.evt.stopPropagation()
  emit('select', e.evt.shiftKey || e.evt.metaKey)
}

function handleDragEnd(e: any) {
  if (props.isPreview) return
  const node = e.target
  emit('transform-end',
    node.x(),
    node.y(),
    props.element.width,
    props.element.height,
    props.element.rotation
  )
}

function getNode() {
  return groupRef.value?.getNode()
}

defineExpose({ getNode })
</script>

<template>
  <v-group
    ref="groupRef"
    :config="{
      id: element.id,
      x: element.x,
      y: element.y,
      rotation: element.rotation,
      draggable: !isPreview
    }"
    @click="handleClick"
    @dragend="handleDragEnd"
  >
    <template v-if="element.type === 'button'">
      <v-rect :config="{
        width: element.width,
        height: element.height,
        fill: props_.backgroundColor,
        stroke: isSelected && !isPreview ? '#2563eb' : props_.borderColor,
        strokeWidth: isSelected && !isPreview ? 2 : (props_.borderWidth || 0),
        cornerRadius: props_.borderRadius || 0
      }" />
      <v-text :config="{
        text: props_.text || '按钮',
        x: element.width / 2,
        y: element.height / 2,
        fontSize: props_.fontSize || 14,
        fontFamily: props_.fontFamily || 'Inter',
        fontStyle: props_.fontWeight === '500' ? 'bold' : 'normal',
        fill: props_.color,
        align: 'center',
        verticalAlign: 'middle',
        offsetX: element.width / 2,
        offsetY: element.height / 2
      }" />
    </template>

    <template v-else-if="element.type === 'input'">
      <v-rect :config="{
        width: element.width,
        height: element.height,
        fill: props_.backgroundColor,
        stroke: isSelected && !isPreview ? '#2563eb' : props_.borderColor,
        strokeWidth: isSelected && !isPreview ? 2 : (props_.borderWidth || 1),
        cornerRadius: props_.borderRadius || 0
      }" />
      <v-text :config="{
        text: props_.placeholder || '请输入内容',
        x: 8,
        y: element.height / 2,
        fontSize: props_.fontSize || 14,
        fontFamily: props_.fontFamily || 'Inter',
        fill: '#94a3b8',
        verticalAlign: 'middle',
        offsetY: element.height / 2
      }" />
    </template>

    <template v-else-if="element.type === 'label'">
      <v-text :config="{
        text: props_.text || '文本标签',
        width: element.width,
        height: element.height,
        fontSize: props_.fontSize || 14,
        fontFamily: props_.fontFamily || 'Inter',
        fontWeight: props_.fontWeight || 'normal',
        fill: props_.color || '#1e293b',
        verticalAlign: 'middle'
      }" />
      <v-rect v-if="isSelected && !isPreview" :config="{
        width: element.width,
        height: element.height,
        fill: 'transparent',
        stroke: '#2563eb',
        strokeWidth: 2
      }" />
    </template>

    <template v-else-if="element.type === 'rectangle'">
      <v-rect :config="{
        width: element.width,
        height: element.height,
        fill: props_.backgroundColor,
        stroke: isSelected && !isPreview ? '#2563eb' : props_.borderColor,
        strokeWidth: isSelected && !isPreview ? 2 : (props_.borderWidth || 0),
        cornerRadius: props_.borderRadius || 0
      }" />
    </template>

    <template v-else-if="element.type === 'circle'">
      <v-circle :config="{
        x: element.width / 2,
        y: element.height / 2,
        radius: Math.min(element.width, element.height) / 2,
        fill: props_.backgroundColor,
        stroke: isSelected && !isPreview ? '#2563eb' : props_.borderColor,
        strokeWidth: isSelected && !isPreview ? 2 : (props_.borderWidth || 0)
      }" />
    </template>

    <template v-else-if="element.type === 'image'">
      <v-rect :config="{
        width: element.width,
        height: element.height,
        fill: props_.backgroundColor || '#e2e8f0',
        stroke: isSelected && !isPreview ? '#2563eb' : 'transparent',
        strokeWidth: isSelected && !isPreview ? 2 : 0,
        cornerRadius: props_.borderRadius || 0
      }" />
      <v-text :config="{
        text: '图片占位',
        x: element.width / 2,
        y: element.height / 2,
        fontSize: 14,
        fill: '#94a3b8',
        align: 'center',
        verticalAlign: 'middle',
        offsetX: element.width / 2,
        offsetY: element.height / 2
      }" />
    </template>

    <template v-else-if="element.type === 'select'">
      <v-rect :config="{
        width: element.width,
        height: element.height,
        fill: props_.backgroundColor,
        stroke: isSelected && !isPreview ? '#2563eb' : props_.borderColor,
        strokeWidth: isSelected && !isPreview ? 2 : (props_.borderWidth || 1),
        cornerRadius: props_.borderRadius || 0
      }" />
      <v-text :config="{
        text: props_.placeholder || '请选择',
        x: 8,
        y: element.height / 2,
        fontSize: props_.fontSize || 14,
        fontFamily: props_.fontFamily || 'Inter',
        fill: '#64748b',
        verticalAlign: 'middle',
        offsetY: element.height / 2
      }" />
      <v-text :config="{
        text: '▼',
        x: element.width - 20,
        y: element.height / 2,
        fontSize: 10,
        fill: '#94a3b8',
        verticalAlign: 'middle',
        offsetY: element.height / 2
      }" />
    </template>

    <template v-else-if="element.type === 'radio'">
      <v-circle :config="{
        x: 12,
        y: element.height / 2,
        radius: 8,
        fill: props_.checked ? '#2563eb' : 'white',
        stroke: props_.checked ? '#2563eb' : '#cbd5e1',
        strokeWidth: 2
      }" />
      <v-circle v-if="props_.checked" :config="{
        x: 12,
        y: element.height / 2,
        radius: 3,
        fill: 'white'
      }" />
      <v-text :config="{
        text: props_.text || '单选选项',
        x: 28,
        y: element.height / 2,
        fontSize: props_.fontSize || 14,
        fontFamily: props_.fontFamily || 'Inter',
        fill: props_.color || '#1e293b',
        verticalAlign: 'middle',
        offsetY: element.height / 2
      }" />
      <v-rect v-if="isSelected && !isPreview" :config="{
        width: element.width,
        height: element.height,
        fill: 'transparent',
        stroke: '#2563eb',
        strokeWidth: 2
      }" />
    </template>

    <template v-else-if="element.type === 'checkbox'">
      <v-rect :config="{
        x: 0,
        y: element.height / 2 - 8,
        width: 16,
        height: 16,
        fill: props_.checked ? '#2563eb' : 'white',
        stroke: props_.checked ? '#2563eb' : '#cbd5e1',
        strokeWidth: 2,
        cornerRadius: 3
      }" />
      <v-text v-if="props_.checked" :config="{
        text: '✓',
        x: 8,
        y: element.height / 2,
        fontSize: 12,
        fill: 'white',
        align: 'center',
        verticalAlign: 'middle',
        offsetX: 8,
        offsetY: element.height / 2
      }" />
      <v-text :config="{
        text: props_.text || '复选框选项',
        x: 28,
        y: element.height / 2,
        fontSize: props_.fontSize || 14,
        fontFamily: props_.fontFamily || 'Inter',
        fill: props_.color || '#1e293b',
        verticalAlign: 'middle',
        offsetY: element.height / 2
      }" />
      <v-rect v-if="isSelected && !isPreview" :config="{
        width: element.width,
        height: element.height,
        fill: 'transparent',
        stroke: '#2563eb',
        strokeWidth: 2
      }" />
    </template>
  </v-group>
</template>
