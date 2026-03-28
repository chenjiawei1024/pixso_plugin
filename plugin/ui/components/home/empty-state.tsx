import * as React from 'react'
import { User, Grid3x3 } from 'lucide-react'
import { useSelectedNodeDataStore } from '../../store/nodeDataStore'
import { useModelStore } from '../../store/modelStore'
import IconSvg from '@/assets/icon.svg'

interface EmptyStateProps {
  onSettingsClick?: (tab?: 'feature' | 'model' | 'about') => void
}

/**
 * 空状态展示组件
 * 当没有消息时显示默认的欢迎界面
 */
export const EmptyState: React.FC<EmptyStateProps> = ({ onSettingsClick }) => {
  const { selectedNodeData } = useSelectedNodeDataStore()
  const { massKey } = useModelStore()

  // 检查是否配置了 apikey
  const hasApiKey = massKey && massKey.trim() !== ''

  // 判断是否有选中的节点数据
  const hasNodeData =
    selectedNodeData.id !== null ||
    selectedNodeData.screenshot !== null ||
    selectedNodeData.name !== null

  return (
    <div className='flex-1 flex flex-col items-center justify-center px-4 py-6'>
      {!hasNodeData ? (
        <>
          {/* AI Logo */}
          <div className='mb-4'>
            <div className='w-32 h-32 rounded-lg bg-muted flex items-center justify-center'>
              <img src={IconSvg} alt='Swift Code' className='w-full h-full' />
            </div>
          </div>

          {/* 介绍文字 */}
          <div className='text-center mb-4 max-w-2xl'>
            <p className='text-base text-foreground mb-2'>将选中内容一键转换为代码</p>
          </div>
        </>
      ) : (
        <>
          {/* 截图展示 */}
          {selectedNodeData.screenshot && (
            <div className='mb-4'>
              <img
                src={selectedNodeData.screenshot}
                alt={selectedNodeData.name || '节点截图'}
                className='max-w-full max-h-[200px] rounded-lg border'
              />
            </div>
          )}

          {/* 节点名称 */}
          {selectedNodeData.name && (
            <div className='text-center mb-4'>
              <p className='text-lg font-semibold text-foreground'>{selectedNodeData.name}</p>
            </div>
          )}
        </>
      )}

      {/* API Key 未配置提示 */}
      {!hasApiKey && (
        <div className='mb-4 text-center max-w-2xl'>
          <span className='text-sm text-muted-foreground mb-2'>请先 </span>{' '}
          {onSettingsClick && (
            <button
              onClick={() => onSettingsClick('model')}
              className='text-sm text-primary hover:underline cursor-pointer'
            >
              配置 MASS KEY
            </button>
          )}{' '}
          <span className='text-sm text-muted-foreground mb-2'> 才能使用代码生成功能</span>
        </div>
      )}

      {/* 功能描述 */}
      {hasApiKey && (
        <div className='flex flex-col gap-2 mb-6 max-w-2xl'>
          <div className='flex items-center gap-2 text-sm text-foreground'>
            <User className='h-5 w-5 text-muted-foreground' />
            <span>
              自定义模式: 您可以在{' '}
              {onSettingsClick ? (
                <button
                  onClick={() => onSettingsClick('feature')}
                  className='text-primary hover:underline cursor-pointer'
                >
                  功能配置页面
                </button>
              ) : (
                '配置页面'
              )}{' '}
              自定义功能模式
            </span>
          </div>
          {/* <div className='flex items-center gap-2 text-sm text-foreground'>
            <Grid3x3 className='h-5 w-5 text-muted-foreground' />
            <span>任务编排: 将任务拆分为更小、更易于管理的部分。</span>
          </div> */}
        </div>
      )}
    </div>
  )
}
