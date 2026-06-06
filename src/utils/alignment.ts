import type { CanvasElement, AlignmentType, DistributionType } from '@/types'

export function alignElements(
  elements: CanvasElement[],
  alignment: AlignmentType
): CanvasElement[] {
  if (elements.length < 2) return elements

  const result = [...elements]
  const reference = result[0]

  switch (alignment) {
    case 'left':
      return result.map(el => ({ ...el, x: reference.x }))
    case 'center': {
      const refCenterX = reference.x + reference.width / 2
      return result.map(el => ({
        ...el,
        x: refCenterX - el.width / 2
      }))
    }
    case 'right': {
      const refRight = reference.x + reference.width
      return result.map(el => ({
        ...el,
        x: refRight - el.width
      }))
    }
    case 'top':
      return result.map(el => ({ ...el, y: reference.y }))
    case 'middle': {
      const refCenterY = reference.y + reference.height / 2
      return result.map(el => ({
        ...el,
        y: refCenterY - el.height / 2
      }))
    }
    case 'bottom': {
      const refBottom = reference.y + reference.height
      return result.map(el => ({
        ...el,
        y: refBottom - el.height
      }))
    }
    default:
      return result
  }
}

export function distributeElements(
  elements: CanvasElement[],
  direction: DistributionType
): CanvasElement[] {
  if (elements.length < 3) return elements

  const sorted = [...elements]
  const result = [...elements]

  if (direction === 'horizontal') {
    sorted.sort((a, b) => a.x - b.x)
    const totalWidth = sorted[sorted.length - 1].x + sorted[sorted.length - 1].width - sorted[0].x
    const elementsWidth = sorted.reduce((sum, el) => sum + el.width, 0)
    const gap = (totalWidth - elementsWidth) / (sorted.length - 1)

    let currentX = sorted[0].x
    for (let i = 0; i < sorted.length; i++) {
      const idx = result.findIndex(el => el.id === sorted[i].id)
      result[idx] = { ...result[idx], x: currentX }
      currentX += sorted[i].width + gap
    }
  } else {
    sorted.sort((a, b) => a.y - b.y)
    const totalHeight = sorted[sorted.length - 1].y + sorted[sorted.length - 1].height - sorted[0].y
    const elementsHeight = sorted.reduce((sum, el) => sum + el.height, 0)
    const gap = (totalHeight - elementsHeight) / (sorted.length - 1)

    let currentY = sorted[0].y
    for (let i = 0; i < sorted.length; i++) {
      const idx = result.findIndex(el => el.id === sorted[i].id)
      result[idx] = { ...result[idx], y: currentY }
      currentY += sorted[i].height + gap
    }
  }

  return result
}
