'use client'

import * as React from 'react'
import { Send, RefreshCw, Loader2, CircleStop } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import type { ChatStatus } from 'ai'
import type { SelectedFeature } from './tool-selector'

export interface SendButtonGroupProps {
  /** 是否正在加载 HTML */
  isLoadingHtml: boolean
  /** 节点 ID 是否不匹配 */
  isIdMismatched: boolean
  /** 切换到新节点的回调 */
  onSwitchToNewNode: () => void
  /** 提交回调 */
  onSubmit: () => void
  /** 终止生成回调 */
  onStop: () => Promise<void>
  /** 输入文本 */
  inputText: string
  /** 选中的功能 */
  selectedFeature: SelectedFeature | null
  /** 聊天状态 */
  status: ChatStatus
  /** 是否有处理中的节点数据 */
  hasProcessingNodeData: boolean
  /** 是否有选中的节点 */
  hasSelectedNode: boolean
}

/**
 * 发送按钮组组件
 * 包含加载状态、更新节点按钮和发送按钮
 */
export const SendButtonGroup: React.FC<SendButtonGroupProps> = ({
  isLoadingHtml,
  isIdMismatched,
  onSwitchToNewNode,
  onSubmit,
  onStop,
  inputText,
  selectedFeature,
  status,
  hasProcessingNodeData,
  hasSelectedNode
}) => {
  const isDisabled =
    !hasSelectedNode ||
    (!inputText.trim() && !selectedFeature) ||
    status === 'submitted' ||
    status === 'streaming' ||
    isLoadingHtml

  // 判断是否正在生成
  const isGenerating = status === 'submitted' || status === 'streaming'

  const buttonText =
    isGenerating
      ? '生成中...'
      : hasProcessingNodeData
        ? '重新生成'
        : '生成代码'

  return (
    <div className='flex items-center gap-2'>
      {isLoadingHtml && (
        <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
          <RefreshCw className='h-3 w-3 animate-spin' />
          <span>正在解析节点数据...</span>
        </div>
      )}
      {/* 生成中时显示终止生成按钮 */}
      {isGenerating && (
        <Button
          variant='outline'
          size='sm'
          className='h-8 shrink-0'
          onClick={onStop}
        >
          <CircleStop className='h-4 w-4 mr-1.5' />
          <span className='text-xs'>终止生成</span>
        </Button>
      )}
      {/* 生成完成且节点不匹配时显示更新节点按钮 */}
      {!isGenerating && isIdMismatched && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant='outline'
                size='sm'
                className='h-8 shrink-0'
                onClick={onSwitchToNewNode}
              >
                <RefreshCw className='h-4 w-4 mr-1.5' />
                <span className='text-xs'>更新节点</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>选中节点已经变化，是否需要更新节点，并重新生成代码</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      <Button size='sm' className='h-8 shrink-0' onClick={onSubmit} disabled={isDisabled}>
        {status === 'submitted' || status === 'streaming' ? (
          <Loader2 className='h-4 w-4 mr-1.5 animate-spin' />
        ) : (
          <Send className='h-4 w-4 mr-1.5' />
        )}
        <span>{buttonText}</span>
      </Button>
    </div>
  )
}
