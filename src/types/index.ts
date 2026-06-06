export type ComponentType = 'button' | 'input' | 'label' | 'image' | 'rectangle' | 'circle' | 'select' | 'radio' | 'checkbox'

export interface ElementProperties {
  text?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  color?: string
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number
  placeholder?: string
  checked?: boolean
  options?: string[]
  imageUrl?: string
}

export interface CanvasElement {
  id: string
  type: ComponentType
  x: number
  y: number
  width: number
  height: number
  rotation: number
  properties: ElementProperties
  zIndex: number
}

export interface Page {
  id: string
  name: string
  elements: CanvasElement[]
  backgroundColor: string
}

export interface ProjectState {
  pages: Page[]
  currentPageId: string
  selectedElementIds: string[]
  isPreviewMode: boolean
  zoom: number
}

export type AlignmentType = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'
export type DistributionType = 'horizontal' | 'vertical'

export const COMPONENT_DEFAULTS: Record<ComponentType, { width: number; height: number; properties: ElementProperties }> = {
  button: {
    width: 120,
    height: 40,
    properties: {
      text: '按钮',
      fontSize: 14,
      fontFamily: 'Inter',
      fontWeight: '500',
      color: '#ffffff',
      backgroundColor: '#2563eb',
      borderColor: '#2563eb',
      borderWidth: 0,
      borderRadius: 6,
    },
  },
  input: {
    width: 200,
    height: 40,
    properties: {
      placeholder: '请输入内容',
      fontSize: 14,
      fontFamily: 'Inter',
      color: '#1e293b',
      backgroundColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderRadius: 6,
    },
  },
  label: {
    width: 120,
    height: 24,
    properties: {
      text: '文本标签',
      fontSize: 14,
      fontFamily: 'Inter',
      fontWeight: '400',
      color: '#1e293b',
    },
  },
  image: {
    width: 200,
    height: 150,
    properties: {
      backgroundColor: '#e2e8f0',
      borderRadius: 0,
      imageUrl: '',
    },
  },
  rectangle: {
    width: 150,
    height: 100,
    properties: {
      backgroundColor: '#3b82f6',
      borderColor: '#2563eb',
      borderWidth: 0,
      borderRadius: 0,
    },
  },
  circle: {
    width: 100,
    height: 100,
    properties: {
      backgroundColor: '#8b5cf6',
      borderColor: '#7c3aed',
      borderWidth: 0,
    },
  },
  select: {
    width: 200,
    height: 40,
    properties: {
      placeholder: '请选择',
      fontSize: 14,
      fontFamily: 'Inter',
      color: '#1e293b',
      backgroundColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderRadius: 6,
      options: ['选项一', '选项二', '选项三'],
    },
  },
  radio: {
    width: 120,
    height: 24,
    properties: {
      text: '单选选项',
      fontSize: 14,
      fontFamily: 'Inter',
      color: '#1e293b',
      checked: false,
    },
  },
  checkbox: {
    width: 120,
    height: 24,
    properties: {
      text: '复选框选项',
      fontSize: 14,
      fontFamily: 'Inter',
      color: '#1e293b',
      checked: false,
    },
  },
}
