import * as React from 'react'
import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldContent } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { type FeatureOption } from '../../store/featureStore'
import { nanoid } from 'nanoid'

interface FeatureFormProps {
  formData: {
    name: string
    prompt: string
    options: FeatureOption[]
  }
  onChange: (data: { name: string; prompt: string; options: FeatureOption[] }) => void
}

const FeatureForm: React.FC<FeatureFormProps> = ({ formData, onChange }) => {
  const [editingCell, setEditingCell] = useState<{
    rowId: string
    field: 'name' | 'description'
  } | null>(null)

  // 更新表单数据
  const setFormData = (updates: Partial<typeof formData>) => {
    onChange({ ...formData, ...updates })
  }

  // 添加功能选项
  const handleAddOption = () => {
    const newOption: FeatureOption = {
      id: nanoid(),
      isDefault: false,
      name: '',
      description: ''
    }
    setFormData({
      options: [...formData.options, newOption]
    })
    // 自动进入编辑模式
    setEditingCell({ rowId: newOption.id, field: 'name' })
  }

  // 删除功能选项
  const handleDeleteOption = (optionId: string) => {
    setFormData({
      options: formData.options.filter(opt => opt.id !== optionId)
    })
    if (editingCell?.rowId === optionId) {
      setEditingCell(null)
    }
  }

  // 更新功能选项
  const handleUpdateOption = (optionId: string, updates: Partial<FeatureOption>) => {
    setFormData({
      options: formData.options.map(opt => (opt.id === optionId ? { ...opt, ...updates } : opt))
    })
  }

  // 切换默认选择（允许多选）
  const handleToggleDefault = (optionId: string) => {
    setFormData({
      options: formData.options.map(opt =>
        opt.id === optionId ? { ...opt, isDefault: !opt.isDefault } : opt
      )
    })
  }

  // 开始编辑单元格
  const handleStartEdit = (rowId: string, field: 'name' | 'description') => {
    setEditingCell({ rowId, field })
  }

  // 结束编辑单元格
  const handleEndEdit = (rowId: string, field: 'name' | 'description', value: string) => {
    handleUpdateOption(rowId, { [field]: value })
    setEditingCell(null)
  }

  return (
    <div className='flex-1 overflow-y-auto px-4 py-4'>
      <div className='space-y-4'>
        <Field>
          <FieldLabel htmlFor='feature-name'>功能名称</FieldLabel>
          <FieldContent>
            <Input
              id='feature-name'
              value={formData.name}
              onChange={e => setFormData({ name: e.target.value })}
              placeholder='请输入功能名称'
            />
          </FieldContent>
        </Field>

        <Field>
          <FieldLabel>功能选项</FieldLabel>
          <FieldContent>
            <div className='space-y-2'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='w-12'>默认</TableHead>
                    <TableHead>选项名称</TableHead>
                    <TableHead>选项描述</TableHead>
                    <TableHead className='w-12'>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {formData.options.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className='text-center text-muted-foreground py-8'>
                        暂无选项，点击下方添加按钮创建
                      </TableCell>
                    </TableRow>
                  ) : (
                    formData.options.map(option => (
                      <TableRow key={option.id}>
                        <TableCell>
                          <Checkbox
                            checked={option.isDefault}
                            onCheckedChange={() => handleToggleDefault(option.id)}
                          />
                        </TableCell>
                        <TableCell>
                          {editingCell?.rowId === option.id && editingCell?.field === 'name' ? (
                            <Input
                              value={option.name}
                              onChange={e =>
                                handleUpdateOption(option.id, { name: e.target.value })
                              }
                              onBlur={e => handleEndEdit(option.id, 'name', e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter') {
                                  e.currentTarget.blur()
                                }
                              }}
                              autoFocus
                              className='h-8'
                            />
                          ) : (
                            <div
                              onClick={() => handleStartEdit(option.id, 'name')}
                              className='min-h-[32px] px-2 py-1.5 rounded-md cursor-text hover:bg-accent/50 flex items-center'
                            >
                              {option.name || (
                                <span className='text-muted-foreground'>点击编辑</span>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {editingCell?.rowId === option.id &&
                          editingCell?.field === 'description' ? (
                            <Input
                              value={option.description}
                              onChange={e =>
                                handleUpdateOption(option.id, { description: e.target.value })
                              }
                              onBlur={e => handleEndEdit(option.id, 'description', e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter') {
                                  e.currentTarget.blur()
                                }
                              }}
                              autoFocus
                              className='h-8'
                            />
                          ) : (
                            <div
                              onClick={() => handleStartEdit(option.id, 'description')}
                              className='min-h-[32px] px-2 py-1.5 rounded-md cursor-text hover:bg-accent/50 flex items-center'
                            >
                              {option.description || (
                                <span className='text-muted-foreground'>点击编辑</span>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant='ghost'
                            size='icon'
                            className='h-7 w-7 text-destructive hover:text-destructive'
                            onClick={() => handleDeleteOption(option.id)}
                            title='删除'
                          >
                            <Trash2 className='h-3.5 w-3.5' />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={handleAddOption}
                className='w-full'
              >
                <Plus className='h-4 w-4 mr-2' />
                添加选项
              </Button>
            </div>
          </FieldContent>
        </Field>

        <Field>
          <FieldLabel htmlFor='feature-prompt'>提示词</FieldLabel>
          <FieldContent>
            <Textarea
              id='feature-prompt'
              value={formData.prompt}
              onChange={e => setFormData({ prompt: e.target.value })}
              placeholder='请输入提示词'
              rows={8}
              className='text-sm'
            />
          </FieldContent>
        </Field>
      </div>
    </div>
  )
}

export default FeatureForm
