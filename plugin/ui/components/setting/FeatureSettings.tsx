import * as React from 'react'
import { useState } from 'react'
import { Plus, Edit, Trash2, Copy, Sparkles, ArrowLeft } from 'lucide-react'
import * as dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter
} from '@/components/ui/drawer'
import { useFeatureStore, type Feature, type FeatureOption } from '../../store/featureStore'
import FeatureForm from './FeatureForm'

const FeatureSettings: React.FC = () => {
  const { features, addFeature, updateFeature, deleteFeature, duplicateFeature } = useFeatureStore()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingFeature, setEditingFeature] = useState<Feature | null>(null)
  const [formData, setFormData] = useState<{
    name: string
    prompt: string
    options: FeatureOption[]
  }>({
    name: '',
    prompt: '',
    options: []
  })

  // 打开添加抽屉
  const handleAdd = () => {
    setEditingFeature(null)
    setFormData({ name: '', prompt: '', options: [] })
    setIsDrawerOpen(true)
  }

  // 打开编辑抽屉
  const handleEdit = (feature: Feature) => {
    setEditingFeature(feature)
    setFormData({
      name: feature.name,
      prompt: feature.prompt,
      options: feature.options || []
    })
    setIsDrawerOpen(true)
  }

  // 保存功能
  const handleSave = () => {
    if (!formData.name.trim() || !formData.prompt.trim()) {
      return
    }

    if (editingFeature) {
      updateFeature(editingFeature.id, formData)
    } else {
      addFeature(formData)
    }

    setIsDrawerOpen(false)
    setFormData({ name: '', prompt: '', options: [] })
    setEditingFeature(null)
  }

  // 取消编辑
  const handleCancel = () => {
    setIsDrawerOpen(false)
    setFormData({ name: '', prompt: '', options: [] })
    setEditingFeature(null)
  }

  // 删除功能
  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个功能吗？')) {
      deleteFeature(id)
    }
  }

  // 复制功能
  const handleCopy = (id: string) => {
    duplicateFeature(id)
  }

  // 格式化时间
  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('YYYY-MM-DD HH:mm')
  }

  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      {/* 标题和添加按钮 */}
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-semibold text-foreground'>功能配置</h2>
        <Button onClick={handleAdd} size='sm'>
          <Plus className='h-4 w-4' />
          添加
        </Button>
      </div>

      {/* 功能卡片列表 */}
      <div className='space-y-3'>
        {features.length === 0 ? (
          <div className='text-center py-12 text-muted-foreground'>
            暂无功能配置，点击添加按钮创建第一个功能
          </div>
        ) : (
          features.map(feature => (
            <div
              key={feature.id}
              className='group flex items-center gap-4 rounded-lg border border-border/50 bg-card/50 px-4 py-3 transition-all hover:border-border hover:bg-card hover:shadow-sm'
            >
              {/* 左侧图标 - 圆形，垂直居中 */}
              <div className='flex-shrink-0'>
                <div className='flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/20 text-yellow-600 dark:text-yellow-500'>
                  <Sparkles className='h-8 w-8' />
                </div>
              </div>

              {/* 右侧内容区域 */}
              <div className='flex-1 min-w-0'>
                {/* 标题和描述 */}
                <div className='pt-[8px]'>
                  <div className='flex items-center justify-between gap-2 mb-0.5'>
                    <h3 className='text-sm font-semibold text-foreground leading-tight'>
                      {feature.name}
                    </h3>
                    <div>
                      {feature.options && feature.options.length > 0 && (
                        <span className='text-xs text-muted-foreground'>
                          {feature.options.length} 个选项
                        </span>
                      )}
                    </div>
                  </div>
                  <p
                    className='text-sm text-muted-foreground line-clamp-1 leading-relaxed'
                    title={feature.prompt}
                  >
                    {feature.prompt}
                  </p>
                </div>

                {/* 底部信息行：时间和按钮组 */}
                <div className='flex items-center justify-between gap-3'>
                  <div className='text-xs text-muted-foreground'>
                    <span>{formatDate(feature.updatedAt)}</span>
                  </div>

                  {/* 操作按钮组 */}
                  <div className='flex items-center gap-0.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100'>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-7 w-7 text-muted-foreground hover:text-foreground'
                      onClick={() => handleEdit(feature)}
                      title='编辑'
                    >
                      <Edit className='h-3.5 w-3.5' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-7 w-7 text-muted-foreground hover:text-foreground'
                      onClick={() => handleCopy(feature.id)}
                      title='复制'
                    >
                      <Copy className='h-3.5 w-3.5' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-7 w-7 text-muted-foreground hover:text-destructive'
                      onClick={() => handleDelete(feature.id)}
                      title='删除'
                    >
                      <Trash2 className='h-3.5 w-3.5' />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 编辑/添加抽屉 */}
      <Drawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        direction='right'
        dismissible={false}
      >
        <DrawerContent className='h-full' style={{ width: '100%' }}>
          <DrawerHeader>
            <div className='flex items-center gap-3'>
              <Button
                variant='ghost'
                size='icon'
                className='h-8 w-8 -ml-2'
                onClick={handleCancel}
                title='返回'
              >
                <ArrowLeft className='h-4 w-4' />
              </Button>
              <DrawerTitle>{editingFeature ? '编辑功能' : '添加功能'}</DrawerTitle>
            </div>
          </DrawerHeader>

          <FeatureForm formData={formData} onChange={setFormData} />

          <DrawerFooter>
            <div className='flex justify-end gap-2'>
              <Button className='flex-1' variant='outline' onClick={handleCancel}>
                取消
              </Button>
              <Button
                className='flex-1'
                onClick={handleSave}
                disabled={!formData.name.trim() || !formData.prompt.trim()}
              >
                保存
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

export default FeatureSettings
