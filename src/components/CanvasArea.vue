<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import CanvasElement from './CanvasElement.vue'
import type { ComponentType } from '@/types'

const store = useCanvasStore()
const stageRef = ref<any>(null)
const containerRef = ref<HTMLDivElement | null>(null)
const transformerRef = ref<any>(null)
const elementRefs = ref<Record<string, any>>({})
const stageWidth = ref(1200)
const stageHeight = ref(800)

const sortedElements = computed(() => {
  return [...store.currentPage.elements].sort((a, b) => a.zIndex - b.zIndex)
})

const isSelected = (id: string) => store.state.selectedElementIds.includes(id)

function setElementRef(el: any, id: string) {
  if (el) {
    elementRefs.value[id] = el
  }
}

function updateTransformer() {
  if (!transformerRef.value) return
  const tr = transformerRef.value.getNode()
  if (!tr) return

  if (store.state.isPreviewMode || store.state.selectedElementIds.length === 0) {
    tr.nodes([])
    return
  }

  const nodes = store.state.selectedElementIds
    .map(id => elementRefs.value[id]?.getNode())
    .filter(Boolean)

  tr.nodes(nodes)
}

watch(
  () => [store.state.selectedElementIds, store.state.isPreviewMode, sortedElements.value.length],
  () => nextTick(updateTransformer),
  { deep: true }
)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy'
  }
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  const type = e.dataTransfer?.getData('component-type') as ComponentType
  if (!type || !stageRef.value || !containerRef.value) return

  const stage = stageRef.value.getStage()
  const containerRect = containerRef.value.getBoundingClientRect()
  const canvasWrapper = containerRef.value.querySelector('.shadow-xl') as HTMLElement
  const canvasRect = canvasWrapper ? canvasWrapper.getBoundingClientRect() : containerRect

  const x = (e.clientX - canvasRect.left) / store.state.zoom
  const y = (e.clientY - canvasRect.top) / store.state.zoom

  store.addElement(type, x, y)
}

function handleStageClick(e: any) {
  if (e.target === e.target.getStage()) {
    store.clearSelection()
  }
}

function handleSelect(id: string, multi: boolean) {
  store.selectElement(id, multi)
}

function handleTransformEnd(id: string, x: number, y: number, width: number, height: number, rotation: number) {
  store.updateElement(id, { x, y, width, height, rotation })
}

function handleTransformerEnd() {
  if (!transformerRef.value) return
  const tr = transformerRef.value.getNode()
  const nodes = tr.nodes()

  for (const node of nodes) {
    const id = node.id()
    if (!id) continue

    const element = store.currentPage.elements.find(el => el.id === id)
    if (!element) continue

    const scaleX = node.scaleX()
    const scaleY = node.scaleY()
    node.scaleX(1)
    node.scaleY(1)

    store.updateElement(id, {
      x: node.x(),
      y: node.y(),
      width: Math.max(10, element.width * scaleX),
      height: Math.max(10, element.height * scaleY),
      rotation: node.rotation()
    })
  }
}

function handleKeyDown(e: KeyboardEvent) {
  if (store.state.isPreviewMode) return
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (store.hasSelection && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
      store.deleteSelectedElements()
    }
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
    e.preventDefault()
    if (store.selectedElements.length === 1) {
      store.duplicateElement(store.selectedElements[0].id)
    }
  }
}

function updateSize() {
  if (containerRef.value) {
    const rect = containerRef.value.getBoundingClientRect()
    stageWidth.value = Math.max(1200, rect.width)
    stageHeight.value = Math.max(800, rect.height)
  }
}

onMounted(() => {
  updateSize()
  window.addEventListener('resize', updateSize)
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateSize)
  window.removeEventListener('keydown', handleKeyDown)
})

defineExpose({ stageRef })
</script>

<template>
  <div
    ref="containerRef"
    class="flex-1 bg-slate-100 overflow-auto relative"
    @dragover="handleDragOver"
    @drop="handleDrop"
  >
    <div
      class="min-w-full min-h-full flex items-center justify-center p-8"
      :style="{ transform: `scale(${store.state.zoom})`, transformOrigin: 'top left' }"
    >
      <div
        class="shadow-xl relative"
        :style="{
          width: stageWidth + 'px',
          height: stageHeight + 'px',
          backgroundColor: store.currentPage.backgroundColor,
        }"
      >
        <div
          v-if="!store.state.isPreviewMode"
          class="absolute inset-0 pointer-events-none opacity-30"
          :style="{
            backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }"
        />
        <v-stage
          ref="stageRef"
          :config="{
            width: stageWidth,
            height: stageHeight,
          }"
          @click="handleStageClick"
        >
          <v-layer>
            <CanvasElement
              v-for="el in sortedElements"
              :key="el.id"
              :ref="(instance: any) => setElementRef(instance, el.id)"
              :element="el"
              :is-selected="isSelected(el.id)"
              :is-preview="store.state.isPreviewMode"
              @select="(multi: boolean) => handleSelect(el.id, multi)"
              @transform-end="(x: number, y: number, w: number, h: number, r: number) => handleTransformEnd(el.id, x, y, w, h, r)"
            />
            <v-transformer
              v-if="!store.state.isPreviewMode"
              ref="transformerRef"
              :config="{
                borderStroke: '#2563eb',
                borderStrokeWidth: 1,
                anchorStroke: '#2563eb',
                anchorFill: '#fff',
                anchorSize: 8,
                anchorCornerRadius: 2,
                rotateEnabled: true,
                keepRatio: false,
                boundBoxFunc: (_oldBox: any, newBox: any) => {
                  if (newBox.width < 10 || newBox.height < 10) {
                    return _oldBox
                  }
                  return newBox
                }
              }"
              @transformend="handleTransformerEnd"
            />
          </v-layer>
        </v-stage>
      </div>
    </div>
  </div>
</template>
