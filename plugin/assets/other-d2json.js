// ------- 处理D2JSON -------
const allPropertyNames = [
  'id',
  'name',
  'type',
  'width',
  'height',
  'x',
  'y',
  'backgrounds',
  'index',
  'opacity',
  'fills',
  'effects',
  'dashPattern',
  'strokes',
  'strokeTopWeight',
  'strokeRightWeight',
  'strokeBottomWeight',
  'strokeLeftWeight',
  'layoutMode', //flex-direction
  'layoutWrap', //flex-wrap
  'itemSpacing', //grid
  'primaryAxisAlignItems', //justify-content
  'counterAxisAlignItems', //align-items
  'rotation',
  'letterSpacing',
  'lineHeight',
  'textAlignHorizontal',
  'textAlignVertical',
  'fontName',
  'fontSize',
  'characters',
  'bottomLeftRadius',
  'bottomRightRadius',
  'topLeftRadius',
  'topRightRadius',
  'cornerRadius',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
  'variantProperties'
]
const mainComponentPropertyNames = [
  'id',
  'name',
  'type',
  'width',
  'height',
  'x',
  'y',
  'index',
  'opacity',
  'rotation',
  'variantProperties'
]
function setProperties(result, node, names) {
  names.forEach(name => {
    if (name === 'fills' && node[name]?.length) {
      let fills = Array.from(node[name])
      if (fills.find(n => n.visible)) {
        result[name] = fills.filter(n => n.visible)
      }
      return
    }
    node[name] !== undefined && (result[name] = node[name])
  })
}
/**
 * 将 Figma 的 fills 数组转换为 background 相关的 CSS 样式对象。
 *
 * @param {Array} fills - Figma 节点中的 fills 数组
 * @returns {Object} 包含 background 相关样式的 CSS 对象
 */
function figmaFillsToBackgroundCSS(fills) {
  const result = {}

  if (!Array.isArray(fills) || fills.length === 0) {
    return result
  }
  result['background'] = []

  for (const fill of fills) {
    // 如果填充不可见，则跳过
    if (!fill.visible) continue

    const { type, color, gradientStops, gradientTransform, opacity, scaleMode, imageRef } = fill

    switch (type) {
      case 'SOLID': {
        const { r, g, b } = color
        const alpha = opacity !== undefined ? opacity : 1
        result['background'].push(
          `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha.toFixed(2)})`
        )
        break
      }
      case 'GRADIENT_LINEAR':
      case 'GRADIENT_RADIAL':
      case 'GRADIENT_ANGULAR':
      case 'GRADIENT_DIAMOND': {
        const isLinear = type === 'GRADIENT_LINEAR'
        const isRadial = type === 'GRADIENT_RADIAL'

        // 构造渐变 stops
        const stops = gradientStops
          .map(stop => {
            const { r, g, b } = stop.color
            const alpha = stop.color.a !== undefined ? stop.color.a : 1
            const position = stop.position !== undefined ? stop.position : 0
            return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha}) ${Math.round(position * 100)}%`
          })
          .join(', ')

        let gradientType = 'linear'
        if (isRadial) {
          gradientType = 'radial'
        } else if (type === 'GRADIENT_ANGULAR') {
          gradientType = 'conic'
        }

        let gradientCSS = ''
        if (isLinear && gradientTransform) {
          // 提取旋转角度（简化处理）
          const transform = gradientTransform
          let angle = parseFloat(
            (90 - Math.atan2(transform[1][0], transform[0][0]) * (180 / Math.PI)).toFixed(2)
          )
          if (angle < 0) angle += 360
          gradientCSS = `${gradientType}-gradient(${angle}deg, ${stops})`
        } else if (isRadial) {
          gradientCSS = `${gradientType}-gradient(circle, ${stops})`
        } else if (type === 'GRADIENT_ANGULAR') {
          gradientCSS = `${gradientType}-gradient(from 0deg, ${stops})`
        } else {
          gradientCSS = `${gradientType}-gradient(${stops})`
        }

        result['background'].push(gradientCSS)
        break
      }
      case 'IMAGE': {
        // if (imageRef && typeof imageRef === 'string') {
        //     const imageUrl = getImageUrlFromRef(imageRef); // 需要你自己实现这个函数
        //     result['background-image'] = `url('${imageUrl}')`;
        //     const size = scaleMode === 'FIT' ? 'contain' :
        //         scaleMode === 'FILL' ? 'cover' :
        //             scaleMode === 'TILE' ? 'auto' : 'auto';
        //     result['background-size'] = size;
        //     result['background-repeat'] = scaleMode === 'TILE' ? 'repeat' : 'no-repeat';
        // }
        // break;
      }
      default:
        console.warn(`Unsupported fill type: ${type}`)
    }
  }
  if (result['background']?.length) {
    result['background'] = result['background'].join()
  } else {
    delete result['background']
  }
  return result
}
function handleShadowEffect(effect, result) {
  const { color, offset = { x: 0, y: 0 }, radius = 0, spread = 0 } = effect

  if (!color) return

  const { r = 0, g = 0, b = 0, a = 1 } = color
  const rgbaColor = `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`

  const x = offset.x || 0
  const y = offset.y || 0
  const blur = radius || 0

  const shadowValue = `${x}px ${y}px ${blur}px ${spread}px ${rgbaColor}`

  if (effect.type === 'DROP_SHADOW') {
    if (!result['box-shadow']) {
      result['box-shadow'] = shadowValue
    } else {
      result['box-shadow'] += `, ${shadowValue}`
    }
  } else if (effect.type === 'INNER_SHADOW') {
    const innerShadowValue = `inset ${shadowValue}`
    if (!result['box-shadow']) {
      result['box-shadow'] = innerShadowValue
    } else {
      result['box-shadow'] += `, ${innerShadowValue}`
    }
  }
}

function handleBlurEffect(effect, result) {
  const { radius = 0 } = effect
  if (radius > 0) {
    result.filter = result.filter ? `${result.filter} ` : ''
    result.filter += `blur(${radius}px)`
  }
}

function handleBackgroundBlurEffect(effect, result) {
  const { radius = 0 } = effect
  if (radius > 0) {
    result.backdropFilter = result.backdropFilter ? `${result.backdropFilter} ` : ''
    result.backdropFilter += `blur(${radius}px)`
  }
}

function mapBlendMode(blendMode) {
  const blendModeMap = {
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
function figmaEffectsToCSS(effects) {
  let result = {}

  if (!effects || !Array.isArray(effects) || effects.length === 0) {
    return result
  }
  effects.sort((a, b) => a.type > b.type)
  effects.forEach(effect => {
    if (!effect || !effect.type) return

    const { type, visible = true, blendMode = 'NORMAL' } = effect

    if (!visible) return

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
    if (blendMode !== 'NORMAL') {
      result.mixBlendMode = mapBlendMode(blendMode)
    }
  })
  return result
}
//  从 Figma JSON 中提取 solid 类型笔画的 RGBA 颜色值数组
function getSolidStrokeColorsFromStrokes(strokes) {
  if (!Array.isArray(strokes)) {
    return []
  }

  return strokes
    .filter(stroke => stroke.type === 'SOLID' && stroke.color)
    .map(stroke => {
      const { r, g, b, a = stroke.opacity || 1 } = stroke.color
      return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`
    })
}
// 解析CSS
function setCssProperties(node, result, isRoot, isAutoLayout, isText) {
  let twcls = '' //tailwindcss类名
  let css = {
    overflow: 'hidden'
  }
  let offsetX = 0,
    offsetY = 0
  if (node.parent?.type === 'GROUP') {
    offsetX = node.parent.x
    offsetY = node.parent.y
  }
  let isFlex = result['layoutMode'] === 'HORIZONTAL' || result['layoutMode'] === 'VERTICAL'
  if (!isRoot && !isAutoLayout) {
    css['left'] = `${Math.round(result.x - offsetX)}px`
    css['top'] = `${Math.round(result.y - offsetY)}px`
    css['position'] = 'absolute'
    //twcls = `absolute`;
  } else {
    css['position'] = 'relative'
    //twcls = "relative"
  }
  if (result.mainComponentName) {
    result.tagName = 'div'
    // twcls += ' bg-gray-300';
  } else if (!isText) {
    result.tagName = 'div'
  } else {
    result.tagName = 'label'
    // twcls += ' inline-flex flex-row items-center'
    // css['display'] = 'inline-flex';
    // css['flex-direction'] = 'row';
    // css['align-items'] = 'center';
  }
  if (result.cornerRadius) {
    if (typeof result.cornerRadius === 'number') {
      css['border-radius'] = result.cornerRadius + 'px'
    } else {
      css['border-top-left-radius'] = result.topLeftRadius + 'px'
      css['border-top-right-radius'] = result.topRightRadius + 'px'
      css['border-bottom-left-radius'] = result.bottomLeftRadius + 'px'
      css['border-bottom-right-radius'] = result.bottomRightRadius + 'px'
    }
    delete result.cornerRadius
    delete result.topLeftRadius
    delete result.topRightRadius
    delete result.bottomLeftRadius
    delete result.bottomRightRadius
  }
  let colors = getSolidStrokeColorsFromStrokes(result.strokes || [])?.join()
  Object.keys(result).map(key => {
    switch (key) {
      case 'width':
        css['width'] = Math.round(result[key]) + 'px'
        css['min-width'] = css['width']
        delete result[key]
        break
      case 'height':
        css['height'] = Math.round(result[key]) + 'px'
        css['min-height'] = css['height']
        delete result[key]
        break
      case 'opacity':
        if (result[key] !== 1) {
          css['opacity'] = result[key]
        }
        delete result[key]
        break
      case 'index':
        css['z-index'] = result[key]
        delete result[key]
        break
      case 'layoutMode':
        if (isFlex) {
          //twcls += ` flex flex-${result[key] === 'HORIZONTAL' ? 'row' : 'col'}`;
          css['display'] = 'flex'
          css['flex-direction'] = result[key] === 'HORIZONTAL' ? 'row' : 'column'
        }
        delete result[key]
        break
      case 'layoutWrap':
        if (isFlex) {
          // twcls += ` flex-${result[key] === 'NO_WRAP' ? 'nowrap' : 'wrap'}`;
          css['flex-wrap'] = result[key] === 'NO_WRAP' ? 'nowrap' : 'wrap'
        }
        delete result[key]
        break
      case 'itemSpacing':
        if (isFlex) {
          css['gap'] = Math.round(result[key]) + 'px'
        }
        delete result[key]
        break
      case 'primaryAxisAlignItems':
        if (isFlex) {
          //twcls += ` justify-${result[key] === 'MIN' ? 'start' : (result[key] === 'MAX' ? 'end' : result[key].toLowerCase().replace("space_", ''))}`
          css['justify-content'] =
            `${result[key] === 'MIN' ? 'flex-start' : result[key] === 'MAX' ? 'flex-end' : result[key].toLowerCase().replace('_', '-')}`
        }
        delete result[key]
        break
      case 'counterAxisAlignItems':
        if (isFlex) {
          //twcls += ` items-${result[key] === 'MIN' ? 'start' : (result[key] === 'MAX' ? 'end' : result[key].toLowerCase().replace("space_", ''))}`
          css['align-items'] =
            `${result[key] === 'MIN' ? 'flex-start' : result[key] === 'MAX' ? 'flex-end' : result[key].toLowerCase().replace('_', '-')}`
        }
        delete result[key]
        break
      case 'effects':
        let effectsCss = figmaEffectsToCSS(result[key])
        Object.keys(effectsCss).map(k => {
          css[k] = effectsCss[k]
        })
        delete result[key]
        break
      case 'fills':
        let backcss = figmaFillsToBackgroundCSS(result[key])
        Object.keys(backcss).map(k => {
          if (k === 'background' && ['TEXT'].includes(node.type)) {
            css['color'] = backcss[k]
          } else {
            css[k] = backcss[k]
          }
        })
        delete result[key]
        break
      case 'strokeTopWeight':
        if (result[key] && result.strokes?.find(s => s.type === 'SOLID')) {
          css['border-top'] =
            `${result.dashPattern?.length ? 'dashed' : 'solid'} ${result[key]}px ${colors}`
        }
        delete result[key]
        break
      case 'strokeRightWeight':
        if (result[key] && result.strokes?.find(s => s.type === 'SOLID')) {
          css['border-right'] =
            `${result.dashPattern?.length ? 'dashed' : 'solid'} ${result[key]}px ${colors}`
        }
        delete result[key]
        break
      case 'strokeBottomWeight':
        if (result[key] && result.strokes?.find(s => s.type === 'SOLID')) {
          css['border-bottom'] =
            `${result.dashPattern?.length ? 'dashed' : 'solid'} ${result[key]}px ${colors}`
        }
        delete result[key]
        break
      case 'strokeLeftWeight':
        if (result[key] && result.strokes?.find(s => s.type === 'SOLID')) {
          css['border-left'] =
            `${result.dashPattern?.length ? 'dashed' : 'solid'} ${result[key]}px ${colors}`
        }
        delete result[key]
        break
      case 'rotation':
        if (result[key]) {
          let value = Math.round(result[key])
          if (value) {
            css['transform'] = `rotate(-${Math.round(result[key])}deg)`
          }
        }
        delete result[key]
        break
      case 'letterSpacing':
        if (result[key]) {
          css['letter-spacing'] = `${result[key].value}px`
        }
        delete result[key]
        break
      case 'lineHeight':
        if (result[key]) {
          css['line-height'] = `${result[key].value}px`
        }
        delete result[key]
        break
      case 'fontName':
        if (result[key]) {
          css['font-family'] = `${result[key].family}`
        }
        delete result[key]
        break
      case 'fontSize':
        if (result[key]) {
          css['font-size'] = `${result[key]}px`
        }
        delete result[key]
        break
      case 'textAlignHorizontal':
        if (result[key]) {
          // twcls += ` text-${result[key].toLowerCase()}`
          css['text-align'] = result[key].toLowerCase()
        }
        delete result[key]
        break
    }
  })
  if (result.paddingLeft !== undefined) {
    let top = Math.round(result.paddingTop)
    let right = Math.round(result.paddingRight)
    let bottom = Math.round(result.paddingBottom)
    let left = Math.round(result.paddingLeft)
    if (top || right || bottom || left) {
      css['padding'] = `${top}px ${right}px ${bottom}px ${left}px`
    }
    // twcls += ` pt-${top} pr-${right} pb-${bottom} pl-${left}`
    delete result.paddingTop
    delete result.paddingRight
    delete result.paddingBottom
    delete result.paddingLeft
  }
  delete result.x
  delete result.y
  delete result.dashPattern
  delete result.strokes
  result.css = css
  result.twcls = twcls
}
// 获取指定页面对应的json
export function getNodeJson(node, ids, isRoot, isAutoLayout) {
  let result = {},
    control
  if (!node || node.visible === false) return result
  if (node.mainComponent) {
    control = Object.values(_globalCacheAllControls).find(c => {
      return (
        !c['组件忽略'] &&
        (c['组件ID'] === node.mainComponent.key ||
          (c['组件变体'] && Object.values(c['组件变体']).find(v => v === node.mainComponent.key)))
      )
    })
    // console.log('我是控件', control,node.mainComponent.key,node.mainComponent.name,node.name);
  }
  if (control) {
    setProperties(result, node, mainComponentPropertyNames)
    result.children = []
    result.mainComponentKey = node.mainComponent.key
    const textNames = getAllTextNames(node)
    result.data = textNames
    // result.data = control['组件数据'];
    // console.log(await node.mainComponent.getLibraryInfoAsync())
    result.mainComponentName = control['组件名称'] //`${node.mainComponent.pageName}:${node.mainComponent.containerName}:${node.mainComponent.name}`;
    // console.log(node.mainComponent);
  } else {
    setProperties(result, node, allPropertyNames)
    let _isAutoLayout = result['layoutMode'] === 'HORIZONTAL' || result['layoutMode'] === 'VERTICAL'
    result.children =
      node.children
        ?.filter(n => (!ids || ids.includes(n.id)) && n.visible !== false)
        ?.map(node => getNodeJson(node, null, false, _isAutoLayout)) || []
  }
  setCssProperties(node, result, isRoot, isAutoLayout, node.type === 'TEXT')
  return result
}
// ------------
