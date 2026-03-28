/**
 * 将 Figma 节点转换为 JSON 格式
 * @param node - 要转换的节点
 * @param visited - 已访问的节点ID集合，用于防止循环引用
 * @param depth - 当前递归深度
 * @param maxDepth - 最大递归深度限制
 * @returns 转换后的 JSON 对象
 */
export function nodeToJSON(
  node: any,
  visited: Set<string> = new Set(),
  depth: number = 0,
  maxDepth: number = 100
): any {
  if (!node) return null

  // 检查递归深度限制
  if (depth > maxDepth) {
    console.warn(`递归深度超过限制 (${maxDepth})，停止处理节点: ${node.id || 'unknown'}`)
    return {
      id: node.id,
      name: node.name,
      type: node.type,
      error: '递归深度超限'
    }
  }

  // 检查循环引用
  if (node.id && visited.has(node.id)) {
    console.warn(`检测到循环引用，跳过节点: ${node.id}`)
    return {
      id: node.id,
      name: node.name,
      type: node.type,
      error: '循环引用'
    }
  }

  // 将当前节点ID添加到已访问集合
  if (node.id) {
    visited.add(node.id)
  }

  // 基础属性
  const json: any = {
    id: node.id,
    name: node.name,
    type: node.type,
    visible: node.visible !== undefined ? node.visible : true,
    locked: node.locked || false,
    rotation: node.rotation || 0
  }

  // index 用于 z-index
  if (node.index !== undefined) {
    json.index = node.index
  }

  // 只在调试模式下输出详细信息
  if (depth === 0) {
    console.log(`处理根节点: ${json.name} (${json.type})`)
  }

  // 使用类型断言来访问可能不存在的属性
  const nodeAny = node as any

  // 处理布局相关属性
  if (nodeAny.absoluteBoundingBox) {
    json.absoluteBoundingBox = {
      x: nodeAny.absoluteBoundingBox.x,
      y: nodeAny.absoluteBoundingBox.y,
      width: nodeAny.absoluteBoundingBox.width,
      height: nodeAny.absoluteBoundingBox.height
    }
  }

  if (nodeAny.absoluteRenderBounds) {
    json.absoluteRenderBounds = {
      x: nodeAny.absoluteRenderBounds.x,
      y: nodeAny.absoluteRenderBounds.y,
      width: nodeAny.absoluteRenderBounds.width,
      height: nodeAny.absoluteRenderBounds.height
    }
  }

  // 处理约束
  if (nodeAny.constraints) {
    json.constraints = {
      horizontal: nodeAny.constraints.horizontal,
      vertical: nodeAny.constraints.vertical
    }
  }

  // 处理变换矩阵
  if (nodeAny.relativeTransform) {
    json.relativeTransform = nodeAny.relativeTransform
  }

  // 处理填充
  if (nodeAny.fills && Array.isArray(nodeAny.fills)) {
    json.fills = nodeAny.fills.map((fill: any) => ({
      type: fill.type,
      color: fill.color,
      opacity: fill.opacity,
      visible: fill.visible,
      blendMode: fill.blendMode,
      gradientStops: fill.gradientStops,
      gradientTransform: fill.gradientTransform,
      scaleMode: fill.scaleMode,
      imageRef: fill.imageRef
    }))
  }

  // 处理描边
  if (nodeAny.strokes && Array.isArray(nodeAny.strokes)) {
    json.strokes = nodeAny.strokes.map((stroke: any) => ({
      type: stroke.type,
      color: stroke.color,
      opacity: stroke.opacity,
      visible: stroke.visible,
      blendMode: stroke.blendMode
    }))
  }

  if (nodeAny.strokeWeight !== undefined) {
    json.strokeWeight = nodeAny.strokeWeight
  }

  // 各边不同的描边宽度
  if (nodeAny.strokeTopWeight !== undefined) {
    json.strokeTopWeight = nodeAny.strokeTopWeight
  }
  if (nodeAny.strokeRightWeight !== undefined) {
    json.strokeRightWeight = nodeAny.strokeRightWeight
  }
  if (nodeAny.strokeBottomWeight !== undefined) {
    json.strokeBottomWeight = nodeAny.strokeBottomWeight
  }
  if (nodeAny.strokeLeftWeight !== undefined) {
    json.strokeLeftWeight = nodeAny.strokeLeftWeight
  }

  if (nodeAny.strokeAlign) {
    json.strokeAlign = nodeAny.strokeAlign
  }

  // dashpattern
  if (nodeAny.dashPattern) {
    json.dashPattern = nodeAny.dashPattern
  }

  // 处理圆角
  if (nodeAny.cornerRadius !== undefined) {
    json.cornerRadius = nodeAny.cornerRadius
  }

  // 单独四个角的圆角
  if (nodeAny.topLeftRadius !== undefined) {
    json.topLeftRadius = nodeAny.topLeftRadius
  }
  if (nodeAny.topRightRadius !== undefined) {
    json.topRightRadius = nodeAny.topRightRadius
  }
  if (nodeAny.bottomLeftRadius !== undefined) {
    json.bottomLeftRadius = nodeAny.bottomLeftRadius
  }
  if (nodeAny.bottomRightRadius !== undefined) {
    json.bottomRightRadius = nodeAny.bottomRightRadius
  }

  if (nodeAny.cornerSmoothing !== undefined) {
    json.cornerSmoothing = nodeAny.cornerSmoothing
  }

  // 处理效果
  if (nodeAny.effects && Array.isArray(nodeAny.effects)) {
    json.effects = nodeAny.effects.map((effect: any) => ({
      type: effect.type,
      visible: effect.visible,
      radius: effect.radius,
      color: effect.color,
      offset: effect.offset,
      spread: effect.spread,
      showShadowBehindNode: effect.showShadowBehindNode,
      blendMode: effect.blendMode
    }))
  }

  // 处理混合模式和透明度
  if (nodeAny.blendMode) {
    json.blendMode = nodeAny.blendMode
  }

  if (nodeAny.opacity !== undefined) {
    json.opacity = nodeAny.opacity
  }

  // 处理文本相关属性
  if (node.type === 'TEXT') {
    const textNode = node as any
    if (textNode.characters) {
      json.characters = textNode.characters
    }
    json.style = {
      fontName: textNode.fontName,
      fontSize: textNode.fontSize,
      textDecoration: textNode.textDecoration,
      textCase: textNode.textCase,
      lineHeight: textNode.lineHeight,
      letterSpacing: textNode.letterSpacing,
      hyperlink: textNode.hyperlink
    }
  }

  // 处理组件相关属性
  if (nodeAny.componentPropertyReferences) {
    json.componentPropertyReferences = nodeAny.componentPropertyReferences
  }

  if (nodeAny.componentPropertyDefinitions) {
    json.componentPropertyDefinitions = nodeAny.componentPropertyDefinitions
  }

  // 处理插件数据
  if (nodeAny.pluginData) {
    json.pluginData = nodeAny.pluginData
  }

  if (nodeAny.sharedPluginData) {
    json.sharedPluginData = nodeAny.sharedPluginData
  }

  // 处理绑定变量
  if (nodeAny.boundVariables) {
    json.boundVariables = nodeAny.boundVariables
  }

  // 处理导出设置
  if (nodeAny.exportSettings && Array.isArray(nodeAny.exportSettings)) {
    json.exportSettings = nodeAny.exportSettings.map((setting: any) => ({
      suffix: setting.suffix,
      format: setting.format,
      constraint: setting.constraint
    }))
  }

  // 处理子节点（递归）
  if (nodeAny.children && Array.isArray(nodeAny.children)) {
    json.children = nodeAny.children.map((child: any) =>
      nodeToJSON(child, visited, depth + 1, maxDepth)
    )
  }

  // 处理 AltNode 特有的属性
  if (nodeAny.styledTextSegments && Array.isArray(nodeAny.styledTextSegments)) {
    json.styledTextSegments = nodeAny.styledTextSegments.map((segment: any) => ({
      characters: segment.characters,
      start: segment.start,
      end: segment.end
    }))
  }

  if (nodeAny.cumulativeRotation !== undefined) {
    json.cumulativeRotation = nodeAny.cumulativeRotation
  }

  if (nodeAny.uniqueName) {
    json.uniqueName = nodeAny.uniqueName
  }

  if (nodeAny.canBeFlattened !== undefined) {
    json.canBeFlattened = nodeAny.canBeFlattened
  }

  if (nodeAny.isRelative !== undefined) {
    json.isRelative = nodeAny.isRelative
  }

  if (nodeAny.width !== undefined) {
    json.width = nodeAny.width
  }

  if (nodeAny.height !== undefined) {
    json.height = nodeAny.height
  }

  if (nodeAny.x !== undefined) {
    json.x = nodeAny.x
  }

  if (nodeAny.y !== undefined) {
    json.y = nodeAny.y
  }

  // 处理特定节点类型的特殊属性
  switch (node.type) {
    case 'FRAME':
    case 'GROUP':
    case 'COMPONENT':
    case 'COMPONENT_SET':
      if (nodeAny.layoutMode) {
        json.layoutMode = nodeAny.layoutMode
      }
      if (nodeAny.primaryAxisSizingMode) {
        json.primaryAxisSizingMode = nodeAny.primaryAxisSizingMode
      }
      if (nodeAny.counterAxisSizingMode) {
        json.counterAxisSizingMode = nodeAny.counterAxisSizingMode
      }
      if (nodeAny.primaryAxisAlignItems) {
        json.primaryAxisAlignItems = nodeAny.primaryAxisAlignItems
      }
      if (nodeAny.counterAxisAlignItems) {
        json.counterAxisAlignItems = nodeAny.counterAxisAlignItems
      }
      if (nodeAny.paddingLeft !== undefined) {
        json.paddingLeft = nodeAny.paddingLeft
      }
      if (nodeAny.paddingRight !== undefined) {
        json.paddingRight = nodeAny.paddingRight
      }
      if (nodeAny.paddingTop !== undefined) {
        json.paddingTop = nodeAny.paddingTop
      }
      if (nodeAny.paddingBottom !== undefined) {
        json.paddingBottom = nodeAny.paddingBottom
      }
      if (nodeAny.itemSpacing !== undefined) {
        json.itemSpacing = nodeAny.itemSpacing
      }
      if (nodeAny.layoutWrap !== undefined) {
        json.layoutWrap = nodeAny.layoutWrap
      }
      if (nodeAny.layoutGrow !== undefined) {
        json.layoutGrow = nodeAny.layoutGrow
      }
      break

    case 'RECTANGLE':
    case 'ELLIPSE':
    case 'REGULAR_POLYGON':
    case 'STAR':
    case 'VECTOR':
      // 形状节点的特殊属性已在上面处理
      break

    case 'TEXT':
      // 文本节点的特殊属性已在上面处理
      break

    case 'INSTANCE':
      if (nodeAny.componentId) {
        json.componentId = nodeAny.componentId
      }
      if (nodeAny.overrides) {
        json.overrides = nodeAny.overrides
      }
      break

    case 'BOOLEAN_OPERATION':
      if (nodeAny.booleanOperation) {
        json.booleanOperation = nodeAny.booleanOperation
      }
      break

    case 'SLICE':
      // SliceNode 没有 size 属性，移除这部分
      break

    case 'CONNECTOR':
      if (nodeAny.connectorStart) {
        json.connectorStart = nodeAny.connectorStart
      }
      if (nodeAny.connectorEnd) {
        json.connectorEnd = nodeAny.connectorEnd
      }
      if (nodeAny.connectorStartStrokeCap) {
        json.connectorStartStrokeCap = nodeAny.connectorStartStrokeCap
      }
      if (nodeAny.connectorEndStrokeCap) {
        json.connectorEndStrokeCap = nodeAny.connectorEndStrokeCap
      }
      break

    case 'STICKY':
      if (nodeAny.authorVisible) {
        json.authorVisible = nodeAny.authorVisible
      }
      break

    case 'SHAPE_WITH_TEXT':
      if (nodeAny.shapeType) {
        json.shapeType = nodeAny.shapeType
      }
      break

    case 'WIDGET':
      // WidgetNode 没有 widgetPropertyDefinitions 属性，移除这部分
      break

    case 'WASHI_TAPE':
      // WashiTapeNode 没有 washiTapeType 属性，移除这部分
      break

    case 'SECTION':
      // SectionNode 没有 sectionContents 属性，移除这部分
      break

    case 'TABLE':
      // TableNode 没有 tableColumnCount 和 tableRowCount 属性，移除这部分
      break

    case 'TABLE_CELL':
      // TableCellNode 没有这些属性，移除这部分
      break

    case 'EMBED':
      // EmbedNode 没有这些属性，移除这部分
      break

    case 'LINK_UNFURL':
      // LinkUnfurlNode 没有这些属性，移除这部分
      break
  }

  // 处理完成后，从已访问集合中移除当前节点ID
  // 这样可以允许同一节点在不同分支中被访问（如果不是循环引用）
  if (node.id) {
    visited.delete(node.id)
  }

  return json
}

/**
 * 安全的节点转换函数，提供默认参数
 * @param node - 要转换的节点
 * @param maxDepth - 最大递归深度限制，默认100
 * @returns 转换后的 JSON 对象
 */
export function safeNodeToJSON(node: any, maxDepth: number = 100): any {
  return nodeToJSON(node, new Set(), 0, maxDepth)
}
