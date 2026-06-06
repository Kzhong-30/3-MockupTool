<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { downloadDataURL } from '@/utils/export'
import ComponentLibrary from '@/components/ComponentLibrary.vue'
import CanvasArea from '@/components/CanvasArea.vue'
import PageTabs from '@/components/PageTabs.vue'
import PropertyPanel from '@/components/PropertyPanel.vue'
import Toolbar from '@/components/Toolbar.vue'
import PreviewModal from '@/components/PreviewModal.vue'

const store = useCanvasStore()
const canvasRef = ref<InstanceType<typeof CanvasArea> | null>(null)

function handleExportImage() {
  if (canvasRef.value?.stageRef?.value) {
    const stage = canvasRef.value.stageRef.value.getStage()
    const dataUrl = stage.toDataURL({ pixelRatio: 2 })
    downloadDataURL(dataUrl, `${store.currentPage.name}.png`)
  }
}

onMounted(() => {
  store.loadFromStorage()
})
</script>

<template>
  <div class="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden">
    <Toolbar @export-image="handleExportImage" />

    <div class="flex-1 flex overflow-hidden">
      <ComponentLibrary />
      <CanvasArea ref="canvasRef" />
      <PropertyPanel />
    </div>

    <PageTabs />

    <Teleport to="body">
      <PreviewModal
        v-if="store.state.isPreviewMode"
        :stage-ref="canvasRef?.stageRef"
        @close="store.togglePreviewMode"
      />
    </Teleport>
  </div>
</template>
