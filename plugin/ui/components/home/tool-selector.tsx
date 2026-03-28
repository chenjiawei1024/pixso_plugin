'use client'

import * as React from 'react'
import { Menu, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { useFeatureStore } from '../../store/featureStore'

/**
 * 选中的功能和选项
 */
export interface SelectedFeature {
  /** 功能 ID */
  featureId: string
  /** 功能名称 */
  featureName: string
  /** 选中的选项 ID 列表 */
  selectedOptionIds: string[]
}

export interface ToolSelectorProps {
  /** 当前选中的功能 */
  selectedFeature: SelectedFeature | null
  /** 功能选择变化回调 */
  onFeatureChange: (feature: SelectedFeature | null) => void
  className?: string
}

export const ToolSelector: React.FC<ToolSelectorProps> = ({
  selectedFeature,
  onFeatureChange,
  className
}) => {
  const [open, setOpen] = React.useState(false)
  const [tempSelectedFeatureId, setTempSelectedFeatureId] = React.useState<string | null>(null)
  const [tempSelectedOptionIds, setTempSelectedOptionIds] = React.useState<Set<string>>(new Set())

  const { features } = useFeatureStore()

  // 初始化：默认选择第一个功能项
  React.useEffect(() => {
    if (features.length > 0 && !selectedFeature) {
      const firstFeature = features[0]
      const defaultOptionIds =
        firstFeature.options?.filter(opt => opt.isDefault).map(opt => opt.id) || []

      onFeatureChange({
        featureId: firstFeature.id,
        featureName: firstFeature.name,
        selectedOptionIds: defaultOptionIds
      })
    }
  }, [features, selectedFeature, onFeatureChange])

  // 当打开弹窗时，初始化临时选择状态
  React.useEffect(() => {
    if (open) {
      if (selectedFeature) {
        setTempSelectedFeatureId(selectedFeature.featureId)
        setTempSelectedOptionIds(new Set(selectedFeature.selectedOptionIds))
      } else if (features.length > 0) {
        const firstFeature = features[0]
        setTempSelectedFeatureId(firstFeature.id)
        const defaultOptionIds =
          firstFeature.options?.filter(opt => opt.isDefault).map(opt => opt.id) || []
        setTempSelectedOptionIds(new Set(defaultOptionIds))
      }
    }
  }, [open, selectedFeature, features])

  // 获取当前选中的功能
  const currentFeature = React.useMemo(() => {
    if (!tempSelectedFeatureId) return null
    return features.find(f => f.id === tempSelectedFeatureId) || null
  }, [tempSelectedFeatureId, features])

  // 处理功能选择
  const handleFeatureSelect = (featureId: string) => {
    setTempSelectedFeatureId(featureId)
    const feature = features.find(f => f.id === featureId)
    if (feature) {
      // 重置选项选择，只选中默认选项
      const defaultOptionIds =
        feature.options?.filter(opt => opt.isDefault).map(opt => opt.id) || []
      setTempSelectedOptionIds(new Set(defaultOptionIds))
    }
  }

  // 处理选项切换
  const handleOptionToggle = (optionId: string) => {
    setTempSelectedOptionIds(prev => {
      const newSet = new Set(prev)
      if (newSet.has(optionId)) {
        newSet.delete(optionId)
      } else {
        newSet.add(optionId)
      }
      return newSet
    })
  }

  // 处理确定按钮
  const handleConfirm = () => {
    if (!tempSelectedFeatureId) return

    const feature = features.find(f => f.id === tempSelectedFeatureId)
    if (feature) {
      onFeatureChange({
        featureId: feature.id,
        featureName: feature.name,
        selectedOptionIds: Array.from(tempSelectedOptionIds)
      })
      setOpen(false)
    }
  }

  // 获取显示文本
  const displayText = selectedFeature
    ? selectedFeature.selectedOptionIds.length > 0
      ? `${selectedFeature.featureName} (${selectedFeature.selectedOptionIds.length} 选项)`
      : selectedFeature.featureName
    : '功能'

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='h-8 gap-1.5 px-3'>
            <Menu className='h-4 w-4' />
            <span className='text-xs'>{displayText}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-[400px] p-0' align='start'>
          <div className='flex h-[400px]'>
            {/* 左侧：功能列表 */}
            <div className='w-1/2 border-r overflow-y-auto'>
              <div className='p-2'>
                <div className='text-sm font-semibold px-2 py-2 text-foreground'>功能列表</div>
                <div className='space-y-1'>
                  {features.map(feature => {
                    const isSelected = tempSelectedFeatureId === feature.id
                    return (
                      <div
                        key={feature.id}
                        onClick={() => handleFeatureSelect(feature.id)}
                        className={cn(
                          'px-3 py-2 rounded-md cursor-pointer transition-colors',
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted text-foreground'
                        )}
                      >
                        <div className='flex items-center justify-between'>
                          <span className='text-sm'>{feature.name}</span>
                          {isSelected && <Check className='h-4 w-4' />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* 右侧：选项列表 */}
            <div className='w-1/2 overflow-y-auto'>
              <div className='p-2'>
                <div className='text-sm font-semibold px-2 py-2 text-foreground'>
                  {currentFeature ? `${currentFeature.name} - 选项` : '请选择功能'}
                </div>
                {currentFeature && currentFeature.options && currentFeature.options.length > 0 ? (
                  <div className='space-y-2'>
                    {currentFeature.options.map(option => {
                      const isChecked = tempSelectedOptionIds.has(option.id)
                      return (
                        <div
                          key={option.id}
                          className='flex items-start gap-2 px-2 py-2 rounded-md hover:bg-muted/50 transition-colors'
                        >
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => handleOptionToggle(option.id)}
                            className='mt-0.5'
                          />
                          <div className='flex-1'>
                            <div className='text-sm font-medium text-foreground'>{option.name}</div>
                            {option.description && (
                              <div className='text-xs text-muted-foreground mt-0.5'>
                                {option.description}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className='px-2 py-4 text-sm text-muted-foreground text-center'>
                    {currentFeature ? '该功能暂无选项' : '请先选择功能'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 底部确定按钮 */}
          <div className='border-t p-3 flex justify-end'>
            <Button size='sm' onClick={handleConfirm} disabled={!tempSelectedFeatureId}>
              确定
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
