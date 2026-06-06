import type { CanvasElement, Page } from '@/types'

function elementToHTML(el: CanvasElement): string {
  const props = el.properties
  const style = `position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;`

  switch (el.type) {
    case 'button':
      return `<button style="${style}background:${props.backgroundColor};color:${props.color};border:${props.borderWidth}px solid ${props.borderColor};border-radius:${props.borderRadius}px;font-size:${props.fontSize}px;font-family:${props.fontFamily};font-weight:${props.fontWeight};cursor:pointer;">${props.text || '按钮'}</button>`

    case 'input':
      return `<input type="text" placeholder="${props.placeholder || ''}" style="${style}background:${props.backgroundColor};color:${props.color};border:${props.borderWidth}px solid ${props.borderColor};border-radius:${props.borderRadius}px;font-size:${props.fontSize}px;font-family:${props.fontFamily};padding:0 8px;">`

    case 'label':
      return `<div style="${style}color:${props.color};font-size:${props.fontSize}px;font-family:${props.fontFamily};font-weight:${props.fontWeight};display:flex;align-items:center;">${props.text || '文本标签'}</div>`

    case 'rectangle':
      return `<div style="${style}background:${props.backgroundColor};border:${props.borderWidth}px solid ${props.borderColor};border-radius:${props.borderRadius}px;"></div>`

    case 'circle':
      return `<div style="${style}background:${props.backgroundColor};border:${props.borderWidth}px solid ${props.borderColor};border-radius:50%;"></div>`

    case 'image':
      if (props.imageUrl) {
        return `<img src="${props.imageUrl}" style="${style}object-fit:cover;border-radius:${props.borderRadius}px;" />`
      }
      return `<div style="${style}background:${props.backgroundColor};border-radius:${props.borderRadius}px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:14px;">图片占位</div>`

    case 'select':
      return `<select style="${style}background:${props.backgroundColor};color:${props.color};border:${props.borderWidth}px solid ${props.borderColor};border-radius:${props.borderRadius}px;font-size:${props.fontSize}px;font-family:${props.fontFamily};padding:0 8px;">
  ${(props.options || []).map(opt => `<option>${opt}</option>`).join('\n  ')}
</select>`

    case 'radio':
      return `<label style="${style}display:flex;align-items:center;gap:8px;color:${props.color};font-size:${props.fontSize}px;font-family:${props.fontFamily};cursor:pointer;">
  <input type="radio" ${props.checked ? 'checked' : ''} style="width:16px;height:16px;">
  ${props.text || '单选选项'}
</label>`

    case 'checkbox':
      return `<label style="${style}display:flex;align-items:center;gap:8px;color:${props.color};font-size:${props.fontSize}px;font-family:${props.fontFamily};cursor:pointer;">
  <input type="checkbox" ${props.checked ? 'checked' : ''} style="width:16px;height:16px;">
  ${props.text || '复选框选项'}
</label>`

    default:
      return ''
  }
}

export function pageToHTML(page: Page): string {
  const elementsHTML = page.elements
    .sort((a, b) => a.zIndex - b.zIndex)
    .map(el => elementToHTML(el))
    .join('\n    ')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.name}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Inter, system-ui, sans-serif; }
    .prototype-container { position: relative; width: 100%; height: 100vh; background: ${page.backgroundColor}; overflow: hidden; }
  </style>
</head>
<body>
  <div class="prototype-container">
    ${elementsHTML}
  </div>
</body>
</html>`
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function downloadDataURL(dataUrl: string, filename: string): void {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}
