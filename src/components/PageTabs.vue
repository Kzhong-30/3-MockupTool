<script setup lang="ts">
import { ref } from 'vue'
import { Plus, X, Pencil } from 'lucide-vue-next'
import { useCanvasStore } from '@/stores/canvas'

const store = useCanvasStore()
const editingId = ref<string | null>(null)
const editingName = ref('')

function startRename(id: string, currentName: string) {
  editingId.value = id
  editingName.value = currentName
}

function finishRename() {
  if (editingId.value && editingName.value.trim()) {
    store.renamePage(editingId.value, editingName.value.trim())
  }
  editingId.value = null
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    finishRename()
  } else if (e.key === 'Escape') {
    editingId.value = null
  }
}

function handleDelete(e: Event, id: string) {
  e.stopPropagation()
  if (store.state.pages.length <= 1) return
  if (confirm('确定要删除这个页面吗？')) {
    store.deletePage(id)
  }
}
</script>

<template>
  <div class="h-12 bg-slate-800 border-t border-slate-700 flex items-center px-2 gap-1">
    <div class="flex items-center gap-1 overflow-x-auto flex-1">
      <div
        v-for="page in store.state.pages"
        :key="page.id"
        class="group flex items-center gap-2 px-3 py-1.5 rounded-t-md cursor-pointer transition-all min-w-[120px] max-w-[200px]"
        :class="[
          store.state.currentPageId === page.id
            ? 'bg-slate-700 text-white'
            : 'bg-slate-900 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
        ]"
        @click="store.switchPage(page.id)"
      >
        <input
          v-if="editingId === page.id"
          v-model="editingName"
          class="bg-transparent border-none outline-none text-sm flex-1 min-w-0"
          @blur="finishRename"
          @keydown="handleKeydown"
          @click.stop
          autofocus
        />
        <span
          v-else
          class="text-sm truncate flex-1"
          @dblclick="startRename(page.id, page.name)"
        >
          {{ page.name }}
        </span>
        <div
          v-if="editingId !== page.id && !store.state.isPreviewMode"
          class="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <button
            class="p-0.5 rounded hover:bg-slate-600"
            @click.stop="startRename(page.id, page.name)"
          >
            <Pencil class="w-3 h-3" />
          </button>
          <button
            v-if="store.state.pages.length > 1"
            class="p-0.5 rounded hover:bg-red-500/50"
            @click="(e) => handleDelete(e, page.id)"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
    <button
      v-if="!store.state.isPreviewMode"
      class="p-1.5 rounded bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white transition-colors"
      @click="store.addPage"
    >
      <Plus class="w-4 h-4" />
    </button>
  </div>
</template>
