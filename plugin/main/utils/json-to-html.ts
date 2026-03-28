/**
 * 将 nodeJSON 转换为内联样式的 HTML 片段
 */

export interface NodeJSON {
  id: string
  name: string
  type: string
  visible?: boolean
  locked?: boolean
  rotation?: number
  absoluteBoundingBox?: {
    x: number
    y: number
    width: number
    height: number
  }
  fills?: Array<{
    type: string
    color?: {
      r: number
      g: number
      b: number
      a?: number
    }
    opacity?: number
    visible?: boolean
    gradientStops?: Array<{
      position?: number
      color: {
        r: number
        g: number
        b: number
        a?: number
      }
    }>
    gradientTransform?: number[][]
    scaleMode?: string
    imageRef?: string
  }>
  strokes?: Array<{
    type: string
    color?: {
      r: number
      g: number
      b: number
      a?: number
    }
    opacity?: number
    visible?: boolean
  }>
  strokeWeight?: number
  strokeTopWeight?: number
  strokeRightWeight?: number
  strokeBottomWeight?: number
  strokeLeftWeight?: number
  strokeAlign?: string
  cornerRadius?: number
  topLeftRadius?: number
  topRightRadius?: number
  bottomLeftRadius?: number
  bottomRightRadius?: number
  dashPattern?: number[]
  effects?: Array<{
    type: string
    visible?: boolean
    radius?: number
    color?: {
      r: number
      g: number
      b: number
      a?: number
    }
    offset?: {
      x: number
      y: number
    }
    spread?: number
    blendMode?: string
  }>
  opacity?: number
  index?: number
  characters?: string
  style?: {
    fontName?: {
      family: string
      style: string
    }
    fontSize?: number
    textAlignHorizontal?: string
    textAlignVertical?: string
    lineHeightPx?: {
      value: number
      unit: string
    }
    letterSpacing?: {
      value: number
      unit: string
    }
    textCase?: string
    textDecoration?: string
    fills?: Array<any>
  }
  children?: NodeJSON[]
  layoutMode?: string
  layoutWrap?: string
  primaryAxisAlignItems?: string
  counterAxisAlignItems?: string
  paddingLeft?: number
  paddingRight?: number
  paddingTop?: number
  paddingBottom?: number
  itemSpacing?: number
}

/**
 * 将 RGB 颜色值转换为 CSS 颜色字符串
 */
function rgbToCSS(rgb: { r: number; g: number; b: number }, opacity: number = 1): string {
  const r = Math.round(rgb.r * 255)
  const g = Math.round(rgb.g * 255)
  const b = Math.round(rgb.b * 255)
  // 限制透明度精度到2位小数
  const roundedOpacity = Math.round(opacity * 100) / 100
  return `rgba(${r}, ${g}, ${b}, ${roundedOpacity})`
}

/**
 * 检查值是否为 Symbol 类型
 */
function isSymbol(value: unknown): value is symbol {
  return typeof value === 'symbol'
}

/**
 * 安全获取数值，如果是 symbol 或无效值则返回 undefined
 */
function safeGetNumber(value: unknown): number | undefined {
  if (isSymbol(value) || value === null || value === undefined) {
    return undefined
  }
  if (typeof value === 'number' && !isNaN(value) && isFinite(value)) {
    return value
  }
  return undefined
}

/**
 * 安全获取字符串，如果是 symbol 或无效值则返回 undefined
 */
function safeGetString(value: unknown): string | undefined {
  if (isSymbol(value) || value === null || value === undefined) {
    return undefined
  }
  if (typeof value === 'string') {
    return value
  }
  return undefined
}

/**
 * 将 Pixso 对齐值转换为有效的 CSS 值
 */
function convertAlignValue(alignValue: string): string {
  switch (alignValue) {
    case 'MIN':
      return 'flex-start'
    case 'MAX':
      return 'flex-end'
    case 'CENTER':
      return 'center'
    case 'SPACE_BETWEEN':
      return 'space-between'
    case 'SPACE_AROUND':
      return 'space-around'
    case 'SPACE_EVENLY':
      return 'space-evenly'
    default:
      return 'flex-start'
  }
}

/**
 * 将混合模式转换为 CSS 值
 */
function mapBlendMode(blendMode: string): string {
  const blendModeMap: Record<string, string> = {
    MULTIPLY: 'multiply',
    SCREEN: 'screen',
    OVERLAY: 'overlay',
    DARKEN: 'darken',
    LIGHTEN: 'lighten',
    COLOR_DODGE: 'color-dodge',
    COLOR_BURN: 'color-burn',
    HARD_LIGHT: 'hard-light',
    SOFT_LIGHT: 'soft-light',
    DIFFERENCE: 'difference',
    EXCLUSION: 'exclusion',
    HUE: 'hue',
    SATURATION: 'saturation',
    COLOR: 'color',
    LUMINOSITY: 'luminosity'
  }
  return blendModeMap[blendMode] || blendMode.toLowerCase()
}

/**
 * 将 Figma 的 fills 数组转换为 background 相关的 CSS 样式
 */
function figmaFillsToBackgroundCSS(fills: NodeJSON['fills']): string | null {
  if (!Array.isArray(fills) || fills.length === 0) {
    return null
  }

  const backgrounds: string[] = []

  for (const fill of fills) {
    if (!fill.visible) continue

    const { type, color, gradientStops, gradientTransform, opacity } = fill

    switch (type) {
      case 'SOLID': {
        if (color) {
          const r = safeGetNumber(color.r)
          const g = safeGetNumber(color.g)
          const b = safeGetNumber(color.b)
          const alpha = safeGetNumber(opacity) ?? safeGetNumber(color.a) ?? 1

          if (r !== undefined && g !== undefined && b !== undefined) {
            backgrounds.push(rgbToCSS({ r, g, b }, alpha))
          }
        }
        break
      }
      case 'GRADIENT_LINEAR':
      case 'GRADIENT_RADIAL':
      case 'GRADIENT_ANGULAR':
      case 'GRADIENT_DIAMOND': {
        if (gradientStops && Array.isArray(gradientStops) && gradientStops.length > 0) {
          const isLinear = type === 'GRADIENT_LINEAR'
          const isRadial = type === 'GRADIENT_RADIAL'

          // 构造渐变 stops
          const stops = gradientStops
            .map(stop => {
              const r = safeGetNumber(stop.color.r)
              const g = safeGetNumber(stop.color.g)
              const b = safeGetNumber(stop.color.b)
              const alpha = safeGetNumber(stop.color.a) ?? 1
              const position = safeGetNumber(stop.position) ?? 0

              if (r !== undefined && g !== undefined && b !== undefined) {
                return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha}) ${Math.round(position * 100)}%`
              }
              return null
            })
            .filter((s): s is string => s !== null)
            .join(', ')

          if (stops) {
            let gradientType = 'linear'
            if (isRadial) {
              gradientType = 'radial'
            } else if (type === 'GRADIENT_ANGULAR') {
              gradientType = 'conic'
            }

            let gradientCSS = ''
            if (isLinear && gradientTransform) {
              // 提取旋转角度
              const transform = gradientTransform
              const angle = parseFloat(
                (90 - Math.atan2(transform[1][0], transform[0][0]) * (180 / Math.PI)).toFixed(2)
              )
              const normalizedAngle = angle < 0 ? angle + 360 : angle
              gradientCSS = `${gradientType}-gradient(${normalizedAngle}deg, ${stops})`
            } else if (isRadial) {
              gradientCSS = `${gradientType}-gradient(circle, ${stops})`
            } else if (type === 'GRADIENT_ANGULAR') {
              gradientCSS = `${gradientType}-gradient(from 0deg, ${stops})`
            } else {
              gradientCSS = `${gradientType}-gradient(${stops})`
            }

            backgrounds.push(gradientCSS)
          }
        }
        break
      }
    }
  }

  return backgrounds.length > 0 ? backgrounds.join(', ') : null
}

/**
 * 处理阴影效果
 */
function handleShadowEffect(effect: NodeJSON['effects'][0], result: { boxShadow?: string }): void {
  if (!effect.color) return

  const r = safeGetNumber(effect.color.r)
  const g = safeGetNumber(effect.color.g)
  const b = safeGetNumber(effect.color.b)
  const a = safeGetNumber(effect.color.a) ?? 1

  if (r === undefined || g === undefined || b === undefined) return

  const rgbaColor = rgbToCSS({ r, g, b }, a)
  const offsetX = safeGetNumber(effect.offset?.x) ?? 0
  const offsetY = safeGetNumber(effect.offset?.y) ?? 0
  const blur = safeGetNumber(effect.radius) ?? 0
  const spread = safeGetNumber(effect.spread) ?? 0

  const shadowValue = `${offsetX}px ${offsetY}px ${blur}px ${spread}px ${rgbaColor}`

  if (effect.type === 'DROP_SHADOW') {
    if (!result.boxShadow) {
      result.boxShadow = shadowValue
    } else {
      result.boxShadow += `, ${shadowValue}`
    }
  } else if (effect.type === 'INNER_SHADOW') {
    const innerShadowValue = `inset ${shadowValue}`
    if (!result.boxShadow) {
      result.boxShadow = innerShadowValue
    } else {
      result.boxShadow += `, ${innerShadowValue}`
    }
  }
}

/**
 * 处理模糊效果
 */
function handleBlurEffect(effect: NodeJSON['effects'][0], result: { filter?: string }): void {
  const radius = safeGetNumber(effect.radius) ?? 0
  if (radius > 0) {
    result.filter = result.filter ? `${result.filter} ` : ''
    result.filter += `blur(${radius}px)`
  }
}

/**
 * 处理背景模糊效果
 */
function handleBackgroundBlurEffect(
  effect: NodeJSON['effects'][0],
  result: { backdropFilter?: string }
): void {
  const radius = safeGetNumber(effect.radius) ?? 0
  if (radius > 0) {
    result.backdropFilter = result.backdropFilter ? `${result.backdropFilter} ` : ''
    result.backdropFilter += `blur(${radius}px)`
  }
}

/**
 * 将 effects 转换为 CSS
 */
function figmaEffectsToCSS(effects: NodeJSON['effects']): {
  boxShadow?: string
  filter?: string
  backdropFilter?: string
  mixBlendMode?: string
} {
  const result: {
    boxShadow?: string
    filter?: string
    backdropFilter?: string
    mixBlendMode?: string
  } = {}

  if (!effects || !Array.isArray(effects) || effects.length === 0) {
    return result
  }

  // 按类型排序，确保阴影在模糊之前
  const sortedEffects = [...effects].sort((a, b) => {
    if (a.type === 'DROP_SHADOW' || a.type === 'INNER_SHADOW') return -1
    if (b.type === 'DROP_SHADOW' || b.type === 'INNER_SHADOW') return 1
    return 0
  })

  sortedEffects.forEach(effect => {
    if (!effect || !effect.type || effect.visible === false) return

    const { type, blendMode } = effect

    switch (type) {
      case 'DROP_SHADOW':
      case 'INNER_SHADOW':
        handleShadowEffect(effect, result)
        break
      case 'LAYER_BLUR':
        handleBlurEffect(effect, result)
        break
      case 'BACKGROUND_BLUR':
        handleBackgroundBlurEffect(effect, result)
        break
    }

    // 处理混合模式
    if (blendMode && blendMode !== 'NORMAL') {
      result.mixBlendMode = mapBlendMode(blendMode)
    }
  })

  return result
}

/**
 * 将节点样式转换为内联 CSS 样式字符串
 */
function nodeToInlineStyle(node: NodeJSON): string {
  const styles: string[] = []

  // 基础样式 - 使用相对定位而不是绝对定位
  if (node.absoluteBoundingBox) {
    const width = safeGetNumber(node.absoluteBoundingBox.width)
    const height = safeGetNumber(node.absoluteBoundingBox.height)
    if (width !== undefined) {
      styles.push(`width: ${width}px`)
      // min-width 只在需要时添加（通常和 width 相同，可以省略）
      // styles.push(`min-width: ${width}px`)
    }
    if (height !== undefined) {
      styles.push(`height: ${height}px`)
      // min-height 只在需要时添加（通常和 height 相同，可以省略）
      // styles.push(`min-height: ${height}px`)
    }
  }

  // overflow
  // styles.push(`overflow: hidden`)

  // z-index - 只在非0时添加
  const index = safeGetNumber(node.index)
  if (index !== undefined && index !== 0) {
    styles.push(`z-index: ${index}`)
  }

  // 透明度 - 只在非默认值时添加
  const opacity = safeGetNumber(node.opacity)
  if (opacity !== undefined && opacity !== 1) {
    styles.push(`opacity: ${opacity}`)
  }

  // 旋转
  const rotation = safeGetNumber(node.rotation)
  if (rotation !== undefined && rotation !== 0) {
    styles.push(`transform: rotate(-${rotation}deg)`)
  }

  // 圆角 - 支持单独四个角的圆角，优化为简化形式
  const cornerRadius = safeGetNumber(node.cornerRadius)
  const topLeftRadius = safeGetNumber(node.topLeftRadius)
  const topRightRadius = safeGetNumber(node.topRightRadius)
  const bottomLeftRadius = safeGetNumber(node.bottomLeftRadius)
  const bottomRightRadius = safeGetNumber(node.bottomRightRadius)

  // 计算实际的四个角的值
  const actualTopLeft = topLeftRadius ?? cornerRadius ?? 0
  const actualTopRight = topRightRadius ?? cornerRadius ?? 0
  const actualBottomLeft = bottomLeftRadius ?? cornerRadius ?? 0
  const actualBottomRight = bottomRightRadius ?? cornerRadius ?? 0

  // 如果所有角都相同且大于0，使用统一的 border-radius
  if (
    actualTopLeft === actualTopRight &&
    actualTopRight === actualBottomLeft &&
    actualBottomLeft === actualBottomRight &&
    actualTopLeft > 0
  ) {
    styles.push(`border-radius: ${actualTopLeft}px`)
  } else if (
    actualTopLeft > 0 ||
    actualTopRight > 0 ||
    actualBottomLeft > 0 ||
    actualBottomRight > 0
  ) {
    // 如果有任何角大于0，且不完全相同，使用单独的角（跳过0px的角）
    if (actualTopLeft > 0) {
      styles.push(`border-top-left-radius: ${actualTopLeft}px`)
    }
    if (actualTopRight > 0) {
      styles.push(`border-top-right-radius: ${actualTopRight}px`)
    }
    if (actualBottomLeft > 0) {
      styles.push(`border-bottom-left-radius: ${actualBottomLeft}px`)
    }
    if (actualBottomRight > 0) {
      styles.push(`border-bottom-right-radius: ${actualBottomRight}px`)
    }
  }

  // 填充色 - 支持渐变和纯色
  if (node.fills && node.fills.length > 0) {
    const backgroundCSS = figmaFillsToBackgroundCSS(node.fills)
    if (backgroundCSS) {
      // 检查是否是纯色（不包含 gradient）
      const isGradient = backgroundCSS.includes('gradient')
      if (node.type === 'TEXT' && !isGradient) {
        // 文本节点使用 color，但渐变仍用 background
        styles.push(`color: ${backgroundCSS}`)
      } else {
        styles.push(`background: ${backgroundCSS}`)
      }
    }
  }

  // 描边 - 支持各边不同的描边宽度
  if (node.strokes && node.strokes.length > 0) {
    const stroke = node.strokes.find(s => s.type === 'SOLID' && s.visible !== false)
    if (stroke && stroke.color) {
      const r = safeGetNumber(stroke.color.r)
      const g = safeGetNumber(stroke.color.g)
      const b = safeGetNumber(stroke.color.b)
      const strokeOpacity = safeGetNumber(stroke.opacity) ?? safeGetNumber(stroke.color.a) ?? 1

      // 如果 dashPattern 数组存在且大于0，则为虚线，否则为实线
      const dashPattern = node.dashPattern
      const isDashed = dashPattern && Array.isArray(dashPattern) && dashPattern.length > 0
      const strokeStyle = isDashed ? 'dashed' : 'solid'

      if (r !== undefined && g !== undefined && b !== undefined) {
        const strokeColor = rgbToCSS({ r, g, b }, strokeOpacity)

        // 检查是否有各边不同的描边宽度
        const strokeTopWeight = safeGetNumber(node.strokeTopWeight)
        const strokeRightWeight = safeGetNumber(node.strokeRightWeight)
        const strokeBottomWeight = safeGetNumber(node.strokeBottomWeight)
        const strokeLeftWeight = safeGetNumber(node.strokeLeftWeight)

        if (
          strokeTopWeight !== undefined ||
          strokeRightWeight !== undefined ||
          strokeBottomWeight !== undefined ||
          strokeLeftWeight !== undefined
        ) {
          // 各边不同的描边 - 检查是否所有边都相同
          const topWeight = strokeTopWeight ?? node.strokeWeight ?? 0
          const rightWeight = strokeRightWeight ?? node.strokeWeight ?? 0
          const bottomWeight = strokeBottomWeight ?? node.strokeWeight ?? 0
          const leftWeight = strokeLeftWeight ?? node.strokeWeight ?? 0

          // 如果所有边都相同且大于0，使用统一的 border
          if (
            topWeight === rightWeight &&
            rightWeight === bottomWeight &&
            bottomWeight === leftWeight &&
            topWeight > 0
          ) {
            styles.push(`border: ${topWeight}px ${strokeStyle} ${strokeColor}`)
          } else {
            // 否则使用单独的边（只添加大于0的边）
            if (topWeight > 0) {
              styles.push(`border-top: ${strokeStyle} ${topWeight}px ${strokeColor}`)
            }
            if (rightWeight > 0) {
              styles.push(`border-right: ${strokeStyle} ${rightWeight}px ${strokeColor}`)
            }
            if (bottomWeight > 0) {
              styles.push(`border-bottom: ${strokeStyle} ${bottomWeight}px ${strokeColor}`)
            }
            if (leftWeight > 0) {
              styles.push(`border-left: ${strokeStyle} ${leftWeight}px ${strokeColor}`)
            }
          }
        } else {
          // 统一的描边
          const strokeWeight = safeGetNumber(node.strokeWeight) ?? 1
          if (strokeWeight > 0) {
            styles.push(`border: ${strokeWeight}px ${strokeStyle} ${strokeColor}`)
          }
        }
      }
    }
  }

  // 效果（阴影、模糊、混合模式等）
  if (node.effects && node.effects.length > 0) {
    const effectsCSS = figmaEffectsToCSS(node.effects)
    if (effectsCSS.boxShadow) {
      styles.push(`box-shadow: ${effectsCSS.boxShadow}`)
    }
    if (effectsCSS.filter) {
      styles.push(`filter: ${effectsCSS.filter}`)
    }
    if (effectsCSS.backdropFilter) {
      styles.push(`backdrop-filter: ${effectsCSS.backdropFilter}`)
    }
    if (effectsCSS.mixBlendMode) {
      styles.push(`mix-blend-mode: ${effectsCSS.mixBlendMode}`)
    }
  }

  // 根据节点类型添加特定样式
  switch (node.type) {
    case 'TEXT':
      if (node.style) {
        if (node.style.fontName) {
          const family = safeGetString(node.style.fontName.family)
          const fontStyle = safeGetString(node.style.fontName.style)
          // font-family 暂时注释，避免不必要的样式
          // if (family) {
          //   styles.push(`font-family: "${family}"`)
          // }
          if (fontStyle && fontStyle.includes('bold')) {
            styles.push(`font-weight: bold`)
          }
        }
        const fontSize = safeGetNumber(node.style.fontSize)
        if (fontSize !== undefined) {
          styles.push(`font-size: ${fontSize}px`)
        }
        // 支持 lineHeight 的 value 属性（参考 other-d2json.js）
        if (node.style.lineHeightPx) {
          const value = safeGetNumber(node.style.lineHeightPx.value)
          const unit = safeGetString(node.style.lineHeightPx.unit)
          if (value !== undefined && unit) {
            const cssUnit = unit === 'PIXELS' ? 'px' : ''
            if (cssUnit) {
              styles.push(`line-height: ${value}${cssUnit}`)
            }
          }
        } else if ((node.style as any).lineHeight?.value !== undefined) {
          // 兼容 lineHeight.value 格式
          const value = safeGetNumber((node.style as any).lineHeight.value)
          if (value !== undefined) {
            styles.push(`line-height: ${value}px`)
          }
        }
        // 支持 letterSpacing 的 value 属性 - 只在非0时添加
        if (node.style.letterSpacing) {
          const value = safeGetNumber(node.style.letterSpacing.value)
          const unit = safeGetString(node.style.letterSpacing.unit)
          if (value !== undefined && value !== 0 && unit) {
            const cssUnit = unit === 'PIXELS' ? 'px' : ''
            if (cssUnit) {
              styles.push(`letter-spacing: ${value}${cssUnit}`)
            }
          }
        } else if ((node.style as any).letterSpacing?.value !== undefined) {
          // 兼容 letterSpacing.value 格式
          const value = safeGetNumber((node.style as any).letterSpacing.value)
          if (value !== undefined && value !== 0) {
            styles.push(`letter-spacing: ${value}px`)
          }
        }
        const textAlignHorizontal = safeGetString(node.style.textAlignHorizontal)
        if (textAlignHorizontal) {
          styles.push(`text-align: ${textAlignHorizontal.toLowerCase()}`)
        }
        const textCase = safeGetString(node.style.textCase)
        if (textCase === 'UPPER') {
          styles.push(`text-transform: uppercase`)
        } else if (textCase === 'LOWER') {
          styles.push(`text-transform: lowercase`)
        }
        const textDecoration = safeGetString(node.style.textDecoration)
        if (textDecoration === 'UNDERLINE') {
          styles.push(`text-decoration: underline`)
        } else if (textDecoration === 'STRIKETHROUGH') {
          styles.push(`text-decoration: line-through`)
        }

        // 处理文本样式中的填充色
        if (node.style.fills && node.style.fills.length > 0) {
          const fill = node.style.fills[0]
          if (fill.type === 'SOLID' && fill.color && fill.visible !== false) {
            const r = safeGetNumber(fill.color.r)
            const g = safeGetNumber(fill.color.g)
            const b = safeGetNumber(fill.color.b)
            const fillOpacity = safeGetNumber(fill.opacity) ?? 1

            if (r !== undefined && g !== undefined && b !== undefined) {
              styles.push(`color: ${rgbToCSS({ r, g, b }, fillOpacity)}`)
            }
          }
        }
      }
      // 只在文本内容包含换行符时才添加 white-space 样式
      const characters = safeGetString(node.characters)
      if (characters && characters.includes('\n')) {
        styles.push(`white-space: pre-wrap`)
      }
      break

    case 'FRAME':
    case 'GROUP':
    case 'COMPONENT':
    case 'INSTANCE':
      // 布局模式
      if (node.layoutMode === 'HORIZONTAL') {
        styles.push(`display: flex`)
        styles.push(`flex-direction: row`)
      } else if (node.layoutMode === 'VERTICAL') {
        styles.push(`display: flex`)
        styles.push(`flex-direction: column`)
      }

      // flex-wrap - 只在非默认值（nowrap）时添加
      if (node.layoutWrap) {
        const layoutWrap = safeGetString(node.layoutWrap)
        if (layoutWrap && layoutWrap !== 'NO_WRAP') {
          styles.push(`flex-wrap: wrap`)
        }
      }

      // 对齐方式 - 修复无效的 CSS 值
      const primaryAxisAlignItems = safeGetString(node.primaryAxisAlignItems)
      if (primaryAxisAlignItems) {
        const alignValue = convertAlignValue(primaryAxisAlignItems)
        if (node.layoutMode === 'HORIZONTAL') {
          styles.push(`justify-content: ${alignValue}`)
        } else if (node.layoutMode === 'VERTICAL') {
          styles.push(`align-items: ${alignValue}`)
        }
      }

      const counterAxisAlignItems = safeGetString(node.counterAxisAlignItems)
      if (counterAxisAlignItems) {
        const alignValue = convertAlignValue(counterAxisAlignItems)
        if (node.layoutMode === 'HORIZONTAL') {
          styles.push(`align-items: ${alignValue}`)
        } else if (node.layoutMode === 'VERTICAL') {
          styles.push(`justify-content: ${alignValue}`)
        }
      }

      // 内边距 - 只在有值时添加，并优化重复值
      const paddingTop = safeGetNumber(node.paddingTop) ?? 0
      const paddingRight = safeGetNumber(node.paddingRight) ?? 0
      const paddingBottom = safeGetNumber(node.paddingBottom) ?? 0
      const paddingLeft = safeGetNumber(node.paddingLeft) ?? 0

      if (paddingTop > 0 || paddingRight > 0 || paddingBottom > 0 || paddingLeft > 0) {
        // 简化 padding 值
        if (paddingTop === paddingBottom && paddingLeft === paddingRight) {
          if (paddingTop === paddingLeft) {
            styles.push(`padding: ${paddingTop}px`)
          } else {
            styles.push(`padding: ${paddingTop}px ${paddingLeft}px`)
          }
        } else {
          styles.push(
            `padding: ${paddingTop}px ${paddingRight}px ${paddingBottom}px ${paddingLeft}px`
          )
        }
      }

      // 间距 - 只在有值时添加
      const itemSpacing = safeGetNumber(node.itemSpacing)
      if (itemSpacing !== undefined && itemSpacing > 0) {
        styles.push(`gap: ${itemSpacing}px`)
      }
      break

    case 'RECTANGLE':
    case 'ELLIPSE':
      // 形状节点
      break
  }

  return styles.join('; ')
}

/**
 * 检查节点是否为空（没有内容、没有背景、没有边框）
 */
function isEmptyNode(node: NodeJSON): boolean {
  // 文本节点有内容就不是空的
  const characters = safeGetString(node.characters)
  if (node.type === 'TEXT' && characters) {
    return false
  }

  // 有子节点就不是空的
  if (node.children && node.children.length > 0) {
    return false
  }

  // 有背景色就不是空的
  if (node.fills && node.fills.length > 0) {
    const fill = node.fills[0]
    if (fill.type === 'SOLID' && fill.color && fill.visible !== false) {
      // 检查 color 对象中的属性是否为 symbol
      const r = safeGetNumber(fill.color.r)
      const g = safeGetNumber(fill.color.g)
      const b = safeGetNumber(fill.color.b)
      if (r !== undefined && g !== undefined && b !== undefined) {
        return false
      }
    }
  }

  // 有边框就不是空的
  if (node.strokes && node.strokes.length > 0) {
    const stroke = node.strokes[0]
    if (stroke.type === 'SOLID' && stroke.color && stroke.visible !== false) {
      // 检查 color 对象中的属性是否为 symbol
      const r = safeGetNumber(stroke.color.r)
      const g = safeGetNumber(stroke.color.g)
      const b = safeGetNumber(stroke.color.b)
      if (r !== undefined && g !== undefined && b !== undefined) {
        return false
      }
    }
  }

  return true
}

/**
 * 将节点转换为带内联样式的 HTML
 */
function nodeToHTML(node: NodeJSON): string {
  if (!node.visible) {
    return ''
  }

  const inlineStyle = nodeToInlineStyle(node)
  const styleAttr = inlineStyle ? ` style="${inlineStyle}"` : ''

  // 根据节点类型生成对应的 HTML 标签
  switch (node.type) {
    case 'TEXT':
      const textContent = safeGetString(node.characters) || ''
      return `<div${styleAttr}>${textContent}</div>`

    case 'FRAME':
    case 'GROUP':
    case 'COMPONENT':
    case 'INSTANCE':
      let html = `<div${styleAttr}>`
      if (node.children) {
        node.children.forEach(child => {
          html += nodeToHTML(child)
        })
      }
      html += `</div>`
      return html

    case 'RECTANGLE':
    case 'ELLIPSE':
    default:
      // 如果是空节点且没有特殊样式，可以省略
      if (isEmptyNode(node) && !inlineStyle) {
        return ''
      }
      return `<div${styleAttr}></div>`
  }
}

/**
 * 清理和优化生成的 HTML
 */
function cleanHTML(html: string): string {
  // 移除多余的空格和换行
  let cleaned = html.replace(/\s+/g, ' ').trim()

  // 移除空的 div 标签
  cleaned = cleaned.replace(/<div[^>]*>\s*<\/div>/g, '')

  // 移除连续的空白字符
  cleaned = cleaned.replace(/\s+/g, ' ')

  // 美化 HTML 结构，添加缩进和换行
  cleaned = beautifyHTML(cleaned)

  return cleaned
}

/**
 * 美化 HTML 结构，添加缩进和换行
 */
function beautifyHTML(html: string): string {
  // 简单的 HTML 美化实现
  // 为每个标签添加适当的换行和缩进
  let beautified = ''
  let indent = 0
  const indentStep = 2 // 每层缩进的空格数
  const stack: string[] = [] // 用于跟踪标签栈

  // 匹配标签的正则表达式
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)[^>]*>/g
  let lastIndex = 0
  let match

  while ((match = tagRegex.exec(html)) !== null) {
    // 添加标签前的内容
    if (match.index > lastIndex) {
      beautified += html.substring(lastIndex, match.index)
    }

    const tag = match[0]
    const tagName = match[1]
    const isClosingTag = tag.startsWith('</')

    // 处理标签
    if (isClosingTag) {
      // 关闭标签 - 减少缩进
      if (stack.length > 0) {
        stack.pop()
      }
      indent = Math.max(0, indent - indentStep)
      beautified += '\n' + ' '.repeat(indent) + tag
    } else if (tag.endsWith('/>')) {
      // 自闭合标签 - 不需要处理栈
      beautified += '\n' + ' '.repeat(indent) + tag
    } else {
      // 开始标签
      beautified += '\n' + ' '.repeat(indent) + tag
      // 如果不是自闭合标签，则压入栈
      if (!tag.endsWith('/>')) {
        stack.push(tagName)
        indent += indentStep
      }
    }

    lastIndex = match.index + match[0].length
  }

  // 添加剩余的内容
  if (lastIndex < html.length) {
    beautified += html.substring(lastIndex)
  }

  // 清理多余的空行
  beautified = beautified.replace(/\n\s*\n/g, '\n\n').replace(/^\s+|\s+$/g, '')

  return beautified
}

/**
 * 将 nodeJSON 转换为内联样式的 HTML 片段
 */
export function jsonToHTMLFragment(nodeJSON: NodeJSON | NodeJSON[]): string {
  const nodes = Array.isArray(nodeJSON) ? nodeJSON : [nodeJSON]

  let html = ''
  nodes.forEach(node => {
    html += nodeToHTML(node)
  })

  return cleanHTML(html)
}
