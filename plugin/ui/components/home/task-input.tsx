'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface Tool {
  id: string
  name: string
  icon?: React.ReactNode
  color?: string
}

export interface TaskInputProps {
  selectedTools: Tool[]
  onToolsChange: (tools: Tool[]) => void
  text: string
  onTextChange: (text: string) => void
  placeholder?: string
  availableTools?: Tool[]
  onToolSelect?: (tool: Tool) => void
  className?: string
  onToolSelectorClick?: () => void
  onSendClick?: () => void
  renderToolSelector?: () => React.ReactNode
  renderSendButton?: () => React.ReactNode
  disabled?: boolean
}

export const TaskInput: React.FC<TaskInputProps> = ({
  selectedTools,
  onToolsChange,
  text,
  onTextChange,
  placeholder = '有什么我能帮您的?',
  className,
  renderToolSelector,
  renderSendButton,
  disabled = false
}) => {
  const inputRef = React.useRef<HTMLDivElement>(null)
  const [isFocused, setIsFocused] = React.useState(false)

  const handleRemoveTool = (toolId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onToolsChange(selectedTools.filter(t => t.id !== toolId))
    // 聚焦到输入框
    setTimeout(() => {
      inputRef.current?.focus()
    }, 0)
  }

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    if (disabled) return
    const newText = e.currentTarget.textContent || ''
    onTextChange(newText)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    // 如果按 Backspace 且输入框为空，删除最后一个 tool
    if (e.key === 'Backspace' && !text && selectedTools.length > 0) {
      e.preventDefault()
      onToolsChange(selectedTools.slice(0, -1))
    }
    // 阻止 Enter 键提交（如果需要的话）
    if (e.key === 'Enter' && !e.shiftKey) {
      // 可以在这里处理提交逻辑
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (disabled) {
      e.preventDefault()
      return
    }
    e.preventDefault()
    const pastedText = e.clipboardData.getData('text/plain')
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0)
      range.deleteContents()
      const textNode = document.createTextNode(pastedText)
      range.insertNode(textNode)
      range.setStartAfter(textNode)
      range.collapse(true)
      selection.removeAllRanges()
      selection.addRange(range)
    }
    // 更新文本内容
    const newText = inputRef.current?.textContent || ''
    onTextChange(newText)
  }

  // 只在外部清空或强制更新时同步内容（避免用户输入时干扰）
  const prevTextRef = React.useRef(text)
  React.useEffect(() => {
    // 如果文本从有内容变为空，或者外部强制更新，则同步
    if (inputRef.current && prevTextRef.current && !text && inputRef.current.textContent !== text) {
      inputRef.current.textContent = text
    }
    prevTextRef.current = text
  }, [text])

  return (
    <div
      className={cn(
        'relative flex flex-col w-full rounded-lg border bg-background transition-colors',
        isFocused && !disabled && 'ring-2 ring-ring ring-offset-2',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {/* 顶部内容区域：工具标签和文本输入 */}
      <div
        className='flex flex-wrap items-start gap-2 px-3 pt-2 pb-1'
        onClick={() => inputRef.current?.focus()}
      >
        {/* 工具标签区域 */}
        {selectedTools.length > 0 && (
          <div className='flex flex-wrap items-center gap-1.5'>
            {selectedTools.map(tool => (
              <Badge
                key={tool.id}
                variant='secondary'
                className='group relative flex items-center gap-1.5 pr-1 pl-2 py-0.5'
                style={
                  tool.color
                    ? {
                        backgroundColor: `${tool.color}15`,
                        borderColor: `${tool.color}30`
                      }
                    : undefined
                }
              >
                {tool.icon && <span className='flex items-center'>{tool.icon}</span>}
                <span className='text-xs font-medium'>{tool.name}</span>
                <Button
                  variant='ghost'
                  size='icon'
                  className='h-4 w-4 rounded-full p-0 opacity-70 hover:opacity-100 hover:bg-destructive/20'
                  onClick={e => handleRemoveTool(tool.id, e)}
                  onMouseDown={e => e.preventDefault()}
                >
                  <X className='h-3 w-3' />
                </Button>
              </Badge>
            ))}
          </div>
        )}

        {/* 文本输入区域 */}
        <div className='relative flex-1 min-w-[120px]'>
          <div
            ref={inputRef}
            contentEditable={!disabled}
            suppressContentEditableWarning
            className={cn('outline-none min-h-[20px]', disabled && 'cursor-not-allowed')}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={() => !disabled && setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
          {!text && !selectedTools.length && (
            <div
              className='pointer-events-none absolute left-0 top-0 text-muted-foreground'
              aria-hidden='true'
            >
              {placeholder}
            </div>
          )}
        </div>
      </div>

      {/* 底部工具栏 */}
      <div
        className={cn(
          'flex items-center justify-between gap-2 px-3 py-2',
          disabled && 'pointer-events-none'
        )}
      >
        <div className='flex items-center gap-2' onClick={e => e.stopPropagation()}>
          {renderToolSelector?.()}
        </div>
        <div onClick={e => e.stopPropagation()}>{renderSendButton?.()}</div>
      </div>
    </div>
  )
}
