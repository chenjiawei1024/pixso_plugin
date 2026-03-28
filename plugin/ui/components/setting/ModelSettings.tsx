import * as React from 'react'
import { Field, FieldLabel, FieldContent, FieldDescription } from '@/components/ui/field'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
// import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useModelStore } from '../../store/modelStore'
import { testApiKey } from '../../utils/api-config'
import { toast } from 'sonner'
import { CheckCircle2, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const ModelSettings: React.FC = () => {
  const { massKey, setMassKey } = useModelStore()
  const [isTesting, setIsTesting] = React.useState(false)
  const [testStatus, setTestStatus] = React.useState<'success' | 'error' | null>(null)

  const handleTestKey = async () => {
    if (!massKey || massKey.trim() === '') {
      toast.error('请输入 MASS KEY')
      setTestStatus('error')
      return
    }

    setIsTesting(true)
    setTestStatus(null)
    try {
      const result = await testApiKey(massKey)
      if (result.code === 0) {
        setTestStatus('success')
        toast.success('测试成功，API Key 有效')
      } else {
        setTestStatus('error')
        toast.error(result.message || '测试失败，API Key 无效')
      }
    } catch (error) {
      setTestStatus('error')
      toast.error(error instanceof Error ? error.message : '测试失败，请稍后重试')
    } finally {
      setIsTesting(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMassKey(e.target.value)
    // 当用户修改输入时，清除测试状态
    if (testStatus !== null) {
      setTestStatus(null)
    }
  }

  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      <div>
        <h2 className='text-lg font-semibold text-foreground'>大模型配置</h2>
      </div>

      <div className='space-y-4'>
        {/* MASS KEY 配置 */}
        <Field>
          <FieldLabel htmlFor='mass-key'>MASS KEY</FieldLabel>
          <FieldContent>
            <InputGroup>
              <InputGroupInput
                id='mass-key'
                value={massKey}
                onChange={handleInputChange}
                placeholder='sk-xxxxxxxxx'
                disabled={isTesting}
                className={cn(testStatus === 'success' && 'pr-9', testStatus === 'error' && 'pr-9')}
              />
              <InputGroupAddon align='inline-end'>
                {isTesting ? (
                  <Spinner className='h-4 w-4 animate-spin' aria-hidden='true' />
                ) : testStatus === 'success' ? (
                  <CheckCircle2 className='h-4 w-4 text-green-500' aria-hidden='true' />
                ) : testStatus === 'error' ? (
                  <XCircle className='h-4 w-4 text-red-500' aria-hidden='true' />
                ) : null}
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>
              请前往{' '}
              <a
                href='https://maas.hikvision.com.cn/maas/#/apiKey'
                target='_blank'
                rel='noopener noreferrer'
              >
                MASS平台
              </a>{' '}
              获取 key
            </FieldDescription>
          </FieldContent>
        </Field>

        {/* 测试链接按钮 */}
        <Button variant='default' className='w-full' onClick={handleTestKey} disabled={isTesting}>
          {isTesting ? '测试中...' : '测试连接'}
        </Button>
      </div>
    </div>
  )
}

export default ModelSettings
