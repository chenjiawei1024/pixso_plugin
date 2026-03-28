import * as React from 'react'
import { useState, useMemo, useEffect, useRef } from 'react'
import { TaskInput, type Tool } from './components/home/task-input'
import { ToolSelector, type SelectedFeature } from './components/home/tool-selector'
import { ChatMessages } from './components/home/chat-messages'
import { EmptyState } from './components/home/empty-state'
import { PageHeader } from './components/home/page-header'
import { SendButtonGroup } from './components/home/send-button-group'
import { useSelectedNodeDataStore, useProcessingNodeDataStore } from './store/nodeDataStore'
import { useFeatureStore } from './store/featureStore'
import { useModelStore } from './store/modelStore'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, FileUIPart } from 'ai'
import { buildPrompt } from './components/home/prompt-builder'
import { getNodeHtml } from '../channel/uiChannel'
import { getApiConfig } from './utils/api-config'
import { toast } from 'sonner'

interface HomePageProps {
  onSettingsClick: (tab?: 'feature' | 'model' | 'about') => void
  visible?: boolean
}

const HomePage: React.FC<HomePageProps> = ({ onSettingsClick, visible = true }) => {
  const [selectedFeature, setSelectedFeature] = useState<SelectedFeature | null>(null)
  const [inputText, setInputText] = useState('')
  const { selectedNodeData } = useSelectedNodeDataStore()
  const {
    processingNodeData,
    setProcessingNodeData,
    reset: resetProcessingNodeData
  } = useProcessingNodeDataStore()
  const { features } = useFeatureStore()
  const { massKey } = useModelStore()

  // 用于跟踪是否是首次发送消息
  const [hasSentFirstMessage, setHasSentFirstMessage] = useState(false)
  // 用于跟踪获取 HTML 代码的 loading 状态
  const [isLoadingHtml, setIsLoadingHtml] = useState(false)

  // 用于跟踪上一次的 visible 状态
  const prevVisibleRef = useRef(visible)

  // 创建 transport，动态获取 apiKey
  const transport = useMemo(() => {
    const apiConfig = getApiConfig('/api/code/chat')
    return new DefaultChatTransport({
      api: apiConfig.url,
      headers: apiConfig.headers,
      // 自定义 fetch 以转换消息格式并添加 apiKey 参数
      fetch: async (url, options) => {
        const body = options?.body ? JSON.parse(options.body as string) : {}

        const { massKey: currentMassKey } = useModelStore.getState()
        const requestBody = {
          messages: body.messages,
          apiKey: currentMassKey
        }

        return fetch(url, {
          ...options,
          body: JSON.stringify(requestBody)
        })
      }
    })
  }, [])

  // 使用 useChat hook
  const { messages, sendMessage, status, setMessages, stop } = useChat({
    transport
  })

  // 当从隐藏变为显示时，检查 selectedFeature 是否还在 features 中
  useEffect(() => {
    // 检查是否从隐藏变为显示
    if (visible && !prevVisibleRef.current) {
      // 如果当前有选中的功能，检查它是否还在 features 中
      if (selectedFeature) {
        const featureExists = features.some(f => f.id === selectedFeature.featureId)
        if (!featureExists) {
          // 如果功能不存在，默认选中第一个功能（参考 ToolSelector 的逻辑）
          if (features.length > 0) {
            const firstFeature = features[0]
            const defaultOptionIds =
              firstFeature.options?.filter(opt => opt.isDefault).map(opt => opt.id) || []

            setSelectedFeature({
              featureId: firstFeature.id,
              featureName: firstFeature.name,
              selectedOptionIds: defaultOptionIds
            })
          } else {
            // 如果没有功能，清空选中
            setSelectedFeature(null)
          }
        }
      } else if (features.length > 0) {
        // 如果没有选中的功能，默认选中第一个（参考 ToolSelector 的逻辑）
        const firstFeature = features[0]
        const defaultOptionIds =
          firstFeature.options?.filter(opt => opt.isDefault).map(opt => opt.id) || []

        setSelectedFeature({
          featureId: firstFeature.id,
          featureName: firstFeature.name,
          selectedOptionIds: defaultOptionIds
        })
      }
    }
    // 更新上一次的 visible 状态
    prevVisibleRef.current = visible
  }, [visible, selectedFeature, features])

  // 将选中的功能和选项转换为 Tool 格式，用于在输入框中显示
  const selectedTools = useMemo<Tool[]>(() => {
    if (!selectedFeature) return []

    const feature = features.find(f => f.id === selectedFeature.featureId)
    if (!feature) return []

    const tools: Tool[] = []

    // 添加功能本身作为工具
    tools.push({
      id: `feature-${feature.id}`,
      name: feature.name,
      color: '#3b82f6' // 默认蓝色
    })

    // 添加选中的选项作为工具
    if (feature.options && selectedFeature.selectedOptionIds.length > 0) {
      const selectedOptions = feature.options.filter(
        opt => selectedFeature.selectedOptionIds.indexOf(opt.id) !== -1
      )
      selectedOptions.forEach(option => {
        tools.push({
          id: `option-${option.id}`,
          name: option.name,
          color: '#10b981' // 默认绿色
        })
      })
    }

    return tools
  }, [selectedFeature, features])

  // 处理工具变化（当用户删除标签时）
  const handleToolsChange = (tools: Tool[]) => {
    if (tools.length === 0) {
      // 如果所有工具都被删除，清空选中的功能
      setSelectedFeature(null)
      return
    }

    if (!selectedFeature) return

    // 检查功能标签是否还在
    const featureTool = tools.find(t => t.id.startsWith('feature-'))
    if (!featureTool) {
      // 如果功能标签被删除，清空选中的功能
      setSelectedFeature(null)
      return
    }

    // 更新选中的选项 ID 列表
    const optionTools = tools.filter(t => t.id.startsWith('option-'))
    const newSelectedOptionIds = optionTools.map(t => t.id.replace('option-', ''))

    setSelectedFeature({
      ...selectedFeature,
      selectedOptionIds: newSelectedOptionIds
    })
  }

  // 判断是否有选中节点
  const hasSelectedNode = selectedNodeData.id !== null

  // 判断 processingNodeData 是否有值
  const hasProcessingNodeData =
    processingNodeData.id !== null ||
    processingNodeData.screenshot !== null ||
    processingNodeData.name !== null

  // 判断 id 是否一致
  const isIdMismatched =
    selectedNodeData.id !== null &&
    processingNodeData.id !== null &&
    selectedNodeData.id !== processingNodeData.id

  // 调用请求函数
  const callRequestFunction = async (nodeData: typeof processingNodeData) => {
    if (!selectedFeature) {
      return
    }

    // 获取功能配置
    const feature = features.find(f => f.id === selectedFeature.featureId)
    if (!feature) {
      return
    }

    // 获取节点的 HTML 代码
    let htmlCode: string | null = null
    if (nodeData.id) {
      try {
        setIsLoadingHtml(true)
        htmlCode = await getNodeHtml(nodeData.id)
      } catch (error) {
        console.error('获取节点 HTML 代码失败:', error)
        // 即使获取失败也继续执行，只是不包含 HTML 代码
        htmlCode = null
      } finally {
        setIsLoadingHtml(false)
      }
    }

    // 组装提示词
    const prompt = buildPrompt(
      feature,
      selectedFeature,
      inputText,
      {
        id: nodeData.id,
        name: nodeData.name,
        screenshot: nodeData.screenshot,
        structuredData: nodeData.structuredData
      },
      htmlCode
    )

    // 组装 FileList
    let files = [
      {
        type: 'file',
        mediaType: 'image/png',
        filename: 'screenshot.png',
        url: nodeData.screenshot || ''
      }
    ]
    // 发送消息
    await sendMessage({ text: prompt, files: files as FileUIPart[] })

    // 标记已发送过消息
    setHasSentFirstMessage(true)

    // 清空输入框
    setInputText('')
  }

  const handleSubmit = async () => {
    // 检查是否选中了节点
    if (!hasSelectedNode) {
      return
    }

    if (!inputText.trim() && !selectedFeature) {
      return
    }

    // 检查是否配置了 apikey
    if (!massKey || massKey.trim() === '') {
      // 显示提示并跳转到设置页面的大模型配置
      toast.error('请先配置 MASS KEY 才能使用代码生成功能')
      onSettingsClick('model')
      return
    }

    // 确定要使用的节点数据
    let nodeDataToUse = processingNodeData

    // 如果 processingNodeData 没有值，从 selectedNodeData 赋值
    if (!hasProcessingNodeData) {
      nodeDataToUse = {
        id: selectedNodeData.id,
        name: selectedNodeData.name,
        screenshot: selectedNodeData.screenshot,
        structuredData: selectedNodeData.structuredData
      }
      setProcessingNodeData(nodeDataToUse)
    } else {
      // 如果是重新生成，清空原来的 messages 对话
      setMessages([])
      setHasSentFirstMessage(false)
    }

    // 调用请求函数，传入要使用的节点数据
    await callRequestFunction(nodeDataToUse)
  }

  // 切换到新节点
  const handleSwitchToNewNode = async () => {
    // console.log('切换到新节点，并且重新生成代码')
    // 清空上下文,先清空上下文，再调用api接口生成
    setMessages([])
    // 清空当前状态，重新用 selectedNodeData 赋值 processingNodeData
    const newNodeData = {
      id: selectedNodeData.id,
      name: selectedNodeData.name,
      screenshot: selectedNodeData.screenshot,
      structuredData: selectedNodeData.structuredData
    }
    setProcessingNodeData(newNodeData)

    // 调用请求函数，传入新的节点数据
    await callRequestFunction(newNodeData)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  // 清除当前生成内容
  const handleClear = () => {
    resetProcessingNodeData()
    setMessages([])
    setHasSentFirstMessage(false)
    setInputText('')
  }

  return (
    <div className='flex flex-col h-full w-full bg-background'>
      {/* 顶部标题栏 */}
      <PageHeader
        showClearButton={messages && messages.length > 0}
        onClear={handleClear}
        onSettingsClick={onSettingsClick}
      />

      {/* 主内容区 */}
      <main className='flex-1 flex flex-col overflow-hidden'>
        {messages.length === 0 ? (
          <EmptyState onSettingsClick={onSettingsClick} />
        ) : (
          <ChatMessages messages={messages} hideFirstUserMessage={hasSentFirstMessage} />
        )}
      </main>

      {/* 底部区域 */}
      <footer className='border-t px-4 py-3'>
        {/* 未选中节点时的提示 */}
        {!hasSelectedNode && (
          <div className='mb-2 text-xs text-muted-foreground text-center'>
            请选中视觉稿中的某个节点
          </div>
        )}
        {/* 任务输入框 */}
        <div className='w-full' onKeyDown={handleKeyDown}>
          <TaskInput
            selectedTools={selectedTools}
            onToolsChange={handleToolsChange}
            text={inputText}
            onTextChange={setInputText}
            placeholder='有什么我能帮您的?'
            disabled={!hasSelectedNode}
            renderToolSelector={() => (
              <ToolSelector
                selectedFeature={selectedFeature}
                onFeatureChange={setSelectedFeature}
              />
            )}
            renderSendButton={() => (
              <SendButtonGroup
                isLoadingHtml={isLoadingHtml}
                isIdMismatched={isIdMismatched}
                onSwitchToNewNode={handleSwitchToNewNode}
                onSubmit={handleSubmit}
                onStop={stop}
                inputText={inputText}
                selectedFeature={selectedFeature}
                status={status}
                hasProcessingNodeData={hasProcessingNodeData}
                hasSelectedNode={hasSelectedNode}
              />
            )}
          />
        </div>
      </footer>
    </div>
  )
}

export default HomePage
