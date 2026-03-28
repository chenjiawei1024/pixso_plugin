'use client'

import * as React from 'react'
import { useMemo, memo } from 'react'
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message'
import type { UIMessage } from 'ai'

export interface ChatMessagesProps {
  messages: UIMessage[]
  /** 是否隐藏首次用户消息 */
  hideFirstUserMessage?: boolean
}

// 单个消息项组件，使用 memo 优化
// 对于流式输出，文本内容会变化，这是正常的
// memo 确保只有 props 变化时才重新渲染
const MessageItem = memo<{
  messageId: string
  role: UIMessage['role']
  text: string
}>(
  ({ role, text }) => {
    return (
      <Message from={role} className='max-w-full'>
        <MessageContent className='max-w-full'>
          {role === 'user' ? <span>生成代码</span> : <MessageResponse>{text}</MessageResponse>}
        </MessageContent>
      </Message>
    )
  },
  (prevProps, nextProps) => {
    // memo 比较函数：返回 true 表示 props 相同，不需要重新渲染
    // 返回 false 表示 props 不同，需要重新渲染
    // 对于流式输出，文本内容会频繁变化，这是正常的
    return (
      prevProps.messageId === nextProps.messageId &&
      prevProps.role === nextProps.role &&
      prevProps.text === nextProps.text
    )
  }
)

MessageItem.displayName = 'MessageItem'

export const ChatMessages: React.FC<ChatMessagesProps> = memo(
  ({ messages, hideFirstUserMessage = false }) => {
    // 使用 useMemo 缓存过滤后的消息列表，暂不实现
    // const filteredMessages = useMemo(() => {
    //   if (!hideFirstUserMessage || messages.length === 0) {
    //     return messages
    //   }

    //   const firstUserMessageIndex = messages.findIndex(msg => msg.role === 'user')
    //   if (firstUserMessageIndex === -1) {
    //     return messages
    //   }

    //   return messages.slice(firstUserMessageIndex + 1)
    // }, [messages, hideFirstUserMessage])

    // 直接渲染，让 React 的 reconciliation 和 MessageItem 的 memo 来处理优化
    // 每个 MessageItem 都有稳定的 key，只有 props 变化时才会重新渲染
    return (
      <div className='flex-1 overflow-y-auto px-4 py-4 space-y-4 w-full'>
        {messages.map(message =>
          message.parts.map((part, i) => {
            if (part.type !== 'text') {
              return null
            }
            return (
              <MessageItem
                key={`${message.id}-${i}`}
                messageId={message.id}
                role={message.role}
                text={part.text}
              />
            )
          })
        )}
      </div>
    )
  }
)

ChatMessages.displayName = 'ChatMessages'
