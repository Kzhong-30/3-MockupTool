## 1. 架构设计

```mermaid
graph TD
    A["Vue 3 应用层"] --> B["Pinia 状态管理"]
    A --> C["组件层"]
    C --> C1["ComponentLibrary 组件库面板"]
    C --> C2["Canvas 画布区域"]
    C --> C3["PageTabs 页面标签栏"]
    C --> C4["PropertyPanel 属性面板"]
    C --> C5["Toolbar 工具栏"]
    C --> C6["PreviewModal 预览弹窗"]
    B --> D["localStorage 持久化"]
    A --> E["Konva.js 画布渲染"]
    E --> F["vue-konva 绑定层"]
```

## 2. 技术描述

- **前端框架**：Vue 3 + TypeScript + Vite
- **画布引擎**：Konva.js + vue-konva（Vue 3 绑定）
- **状态管理**：Pinia
- **样式方案**：TailwindCSS 3
- **图标库**：Lucide Vue Next
- **数据持久化**：localStorage 自动保存
- **初始化工具**：vite-init

## 3. 目录结构

```
src/
├── components/
│   ├── ComponentLibrary.vue    # 左侧组件库
│   ├── CanvasArea.vue          # 中央画布
│   ├── CanvasElement.vue       # 画布元素组件
│   ├── PageTabs.vue            # 底部页面标签
│   ├── PropertyPanel.vue       # 右侧属性面板
│   ├── Toolbar.vue             # 顶部工具栏
│   └── PreviewModal.vue        # 预览弹窗
├── stores/
│   └── canvas.ts               # Pinia 画布状态
├── types/
│   └── index.ts                # TypeScript 类型定义
├── utils/
│   ├── export.ts               # 导出工具函数
│   └── alignment.ts            # 对齐分布工具
├── App.vue                     # 根组件
├── main.ts                     # 入口文件
└── style.css                   # 全局样式
```

## 4. 数据模型

### 4.1 类型定义

```typescript
// 组件类型
type ComponentType = 'button' | 'input' | 'label' | 'image' | 'rectangle' | 'circle' | 'select' | 'radio' | 'checkbox'

// 画布元素
interface CanvasElement {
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

// 元素属性
interface ElementProperties {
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

// 页面
interface Page {
  id: string
  name: string
  elements: CanvasElement[]
  backgroundColor: string
}

// 项目状态
interface ProjectState {
  pages: Page[]
  currentPageId: string
  selectedElementIds: string[]
  isPreviewMode: boolean
  zoom: number
}
```

### 4.2 Pinia Store 核心方法

- `addElement(type: ComponentType, x: number, y: number)`: 添加组件到画布
- `updateElement(id: string, updates: Partial<CanvasElement>)`: 更新元素属性
- `deleteElement(id: string)`: 删除元素
- `selectElement(id: string, multi?: boolean)`: 选中元素
- `alignElements(alignment: 'left'|'center'|'right'|'top'|'middle'|'bottom')`: 对齐选中元素
- `distributeElements(direction: 'horizontal'|'vertical')`: 等间距分布
- `addPage()`: 添加新页面
- `deletePage(id: string)`: 删除页面
- `renamePage(id: string, name: string)`: 重命名页面
- `switchPage(id: string)`: 切换页面
- `exportImage()`: 导出为图片
- `exportHTML()`: 导出为 HTML 代码
- `loadFromStorage()`: 从 localStorage 加载
- `saveToStorage()`: 保存到 localStorage

## 5. 核心交互流程

1. **组件拖拽**：HTML5 Drag & Drop API，从组件库面板拖拽到画布区域
2. **画布渲染**：vue-konva 的 v-stage, v-layer, v-group, v-shape 系列组件
3. **属性编辑**：双向绑定，实时更新 Pinia 状态触发画布重绘
4. **自动保存**：watch 监听 store 变化，debounce 后写入 localStorage

## 6. 关键技术点

- **Konva.js 变换**：使用 Transformer 组件实现元素的拖拽和缩放
- **智能辅助线**：计算元素位置时检测与其他元素的对齐关系
- **导出图片**：Konva 的 toDataURL() 方法
- **导出 HTML**：根据元素类型和属性生成静态 HTML + CSS 代码
