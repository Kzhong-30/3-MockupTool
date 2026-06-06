import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  ComponentType,
  CanvasElement,
  Page,
  AlignmentType,
  DistributionType,
  ProjectState
} from '@/types'
import { COMPONENT_DEFAULTS } from '@/types'
import { generateId } from '@/utils/export'
import { alignElements as align, distributeElements as distribute } from '@/utils/alignment'

const STORAGE_KEY = 'proto-design-project'

function createInitialState(): ProjectState {
  const pageId = generateId()
  return {
    pages: [
      {
        id: pageId,
        name: '页面 1',
        elements: [],
        backgroundColor: '#ffffff'
      }
    ],
    currentPageId: pageId,
    selectedElementIds: [],
    isPreviewMode: false,
    zoom: 1
  }
}

export const useCanvasStore = defineStore('canvas', () => {
  const state = ref<ProjectState>(createInitialState())

  const currentPage = computed(() => {
    return state.value.pages.find(p => p.id === state.value.currentPageId) || state.value.pages[0]
  })

  const selectedElements = computed(() => {
    return currentPage.value.elements.filter(el =>
      state.value.selectedElementIds.includes(el.id)
    )
  })

  const hasSelection = computed(() => state.value.selectedElementIds.length > 0)
  const hasMultiSelection = computed(() => state.value.selectedElementIds.length > 1)

  function addElement(type: ComponentType, x: number, y: number) {
    const defaults = COMPONENT_DEFAULTS[type]
    const maxZ = currentPage.value.elements.reduce(
      (max, el) => Math.max(max, el.zIndex),
      0
    )
    const element: CanvasElement = {
      id: generateId(),
      type,
      x: x - defaults.width / 2,
      y: y - defaults.height / 2,
      width: defaults.width,
      height: defaults.height,
      rotation: 0,
      properties: { ...defaults.properties },
      zIndex: maxZ + 1
    }
    currentPage.value.elements.push(element)
    selectElement(element.id)
    saveToStorage()
  }

  function updateElement(id: string, updates: Partial<CanvasElement>) {
    const page = currentPage.value
    const idx = page.elements.findIndex(el => el.id === id)
    if (idx !== -1) {
      page.elements[idx] = { ...page.elements[idx], ...updates }
      saveToStorage()
    }
  }

  function updateElementProperties(id: string, propUpdates: Record<string, any>) {
    const page = currentPage.value
    const idx = page.elements.findIndex(el => el.id === id)
    if (idx !== -1) {
      page.elements[idx].properties = {
        ...page.elements[idx].properties,
        ...propUpdates
      }
      saveToStorage()
    }
  }

  function deleteElement(id: string) {
    const page = currentPage.value
    const idx = page.elements.findIndex(el => el.id === id)
    if (idx !== -1) {
      page.elements.splice(idx, 1)
      state.value.selectedElementIds = state.value.selectedElementIds.filter(sid => sid !== id)
      saveToStorage()
    }
  }

  function deleteSelectedElements() {
    const ids = [...state.value.selectedElementIds]
    ids.forEach(id => deleteElement(id))
  }

  function selectElement(id: string, multi = false) {
    if (multi) {
      if (state.value.selectedElementIds.includes(id)) {
        state.value.selectedElementIds = state.value.selectedElementIds.filter(sid => sid !== id)
      } else {
        state.value.selectedElementIds.push(id)
      }
    } else {
      state.value.selectedElementIds = [id]
    }
  }

  function clearSelection() {
    state.value.selectedElementIds = []
  }

  function alignElements(alignment: AlignmentType) {
    if (selectedElements.value.length < 2) return
    const aligned = align(selectedElements.value, alignment)
    aligned.forEach(el => {
      updateElement(el.id, { x: el.x, y: el.y })
    })
  }

  function distributeElements(direction: DistributionType) {
    if (selectedElements.value.length < 3) return
    const distributed = distribute(selectedElements.value, direction)
    distributed.forEach(el => {
      updateElement(el.id, { x: el.x, y: el.y })
    })
  }

  function addPage() {
    const newId = generateId()
    const newPage: Page = {
      id: newId,
      name: `页面 ${state.value.pages.length + 1}`,
      elements: [],
      backgroundColor: '#ffffff'
    }
    state.value.pages.push(newPage)
    state.value.currentPageId = newId
    state.value.selectedElementIds = []
    saveToStorage()
  }

  function deletePage(id: string) {
    if (state.value.pages.length <= 1) return
    const idx = state.value.pages.findIndex(p => p.id === id)
    if (idx !== -1) {
      state.value.pages.splice(idx, 1)
      if (state.value.currentPageId === id) {
        state.value.currentPageId = state.value.pages[Math.max(0, idx - 1)].id
      }
      state.value.selectedElementIds = []
      saveToStorage()
    }
  }

  function renamePage(id: string, name: string) {
    const page = state.value.pages.find(p => p.id === id)
    if (page) {
      page.name = name
      saveToStorage()
    }
  }

  function switchPage(id: string) {
    state.value.currentPageId = id
    state.value.selectedElementIds = []
    saveToStorage()
  }

  function updatePageBackgroundColor(color: string) {
    currentPage.value.backgroundColor = color
    saveToStorage()
  }

  function togglePreviewMode() {
    state.value.isPreviewMode = !state.value.isPreviewMode
  }

  function setZoom(zoom: number) {
    state.value.zoom = Math.max(0.25, Math.min(2, zoom))
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
    } catch (e) {
      console.error('Failed to save to localStorage:', e)
    }
  }

  function loadFromStorage() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        const parsed = JSON.parse(data)
        if (parsed.pages && parsed.pages.length > 0) {
          state.value = parsed
        }
      }
    } catch (e) {
      console.error('Failed to load from localStorage:', e)
    }
  }

  function clearStorage() {
    localStorage.removeItem(STORAGE_KEY)
    state.value = createInitialState()
  }

  function bringForward() {
    if (!hasSelection.value) return
    selectedElements.value.forEach(el => {
      const maxZ = currentPage.value.elements.reduce((max, e) => Math.max(max, e.zIndex), 0)
      updateElement(el.id, { zIndex: maxZ + 1 })
    })
  }

  function sendBackward() {
    if (!hasSelection.value) return
    selectedElements.value.forEach(el => {
      const minZ = currentPage.value.elements.reduce((min, e) => Math.min(min, e.zIndex), 0)
      updateElement(el.id, { zIndex: minZ - 1 })
    })
  }

  function duplicateElement(id: string) {
    const el = currentPage.value.elements.find(e => e.id === id)
    if (!el) return
    const maxZ = currentPage.value.elements.reduce((max, e) => Math.max(max, e.zIndex), 0)
    const newElement: CanvasElement = {
      ...JSON.parse(JSON.stringify(el)),
      id: generateId(),
      x: el.x + 20,
      y: el.y + 20,
      zIndex: maxZ + 1
    }
    currentPage.value.elements.push(newElement)
    selectElement(newElement.id)
    saveToStorage()
  }

  return {
    state,
    currentPage,
    selectedElements,
    hasSelection,
    hasMultiSelection,
    addElement,
    updateElement,
    updateElementProperties,
    deleteElement,
    deleteSelectedElements,
    selectElement,
    clearSelection,
    alignElements,
    distributeElements,
    addPage,
    deletePage,
    renamePage,
    switchPage,
    updatePageBackgroundColor,
    togglePreviewMode,
    setZoom,
    saveToStorage,
    loadFromStorage,
    clearStorage,
    bringForward,
    sendBackward,
    duplicateElement
  }
})
