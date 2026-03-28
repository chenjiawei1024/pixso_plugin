import * as React from 'react'
import { useState } from 'react'
import { Settings as SettingsIcon, Cog, Brain, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import FeatureSettings from './components/setting/FeatureSettings'
import ModelSettings from './components/setting/ModelSettings'
import About from './components/setting/About'

type SettingsTab = 'feature' | 'model' | 'about'

interface SettingsPageProps {
  onBack: () => void
  onSave: () => void
  onDone: () => void
  initialTab?: 'feature' | 'model' | 'about'
}

const SettingsPage: React.FC<SettingsPageProps> = ({
  onBack: _onBack,
  onSave,
  onDone,
  initialTab = 'feature'
}) => {
  // 使用 initialTab 作为初始值，由于使用了 key prop，组件会在 initialTab 变化时重新挂载
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab)

  const renderContent = () => {
    switch (activeTab) {
      case 'feature':
        return <FeatureSettings />
      case 'model':
        return <ModelSettings />
      case 'about':
        return <About />
      default:
        return <FeatureSettings />
    }
  }

  return (
    <div className='flex flex-col h-full w-full bg-background'>
      {/* 顶部标题栏 */}
      <header className='flex items-center justify-between px-4 py-2 border-b'>
        <h1 className='text-lg font-semibold text-foreground'>设置</h1>
        <div className='flex items-center gap-2'>
          <Button variant='outline' onClick={onDone} size='sm'>
            返回
          </Button>
        </div>
      </header>

      <div className='flex flex-1 overflow-hidden'>
        {/* 左侧导航栏 */}
        <aside className='w-12 border-r flex flex-col items-center py-1.5 gap-1.5'>
          <div className='flex flex-col gap-1.5'>
            <Button
              variant='ghost'
              size='icon'
              className={`h-10 w-10 ${activeTab === 'feature' ? 'bg-accent' : ''}`}
              onClick={() => setActiveTab('feature')}
              title='功能配置'
            >
              <Cog className='h-5 w-5' />
            </Button>
            <Button
              variant='ghost'
              size='icon'
              className={`h-10 w-10 ${activeTab === 'model' ? 'bg-accent' : ''}`}
              onClick={() => setActiveTab('model')}
              title='大模型配置'
            >
              <Brain className='h-5 w-5' />
            </Button>
            <Button
              variant='ghost'
              size='icon'
              className={`h-10 w-10 ${activeTab === 'about' ? 'bg-accent' : ''}`}
              onClick={() => setActiveTab('about')}
              title='关于'
            >
              <Info className='h-5 w-5' />
            </Button>
          </div>
        </aside>

        {/* 主内容区 */}
        <main className='flex-1 overflow-y-auto p-3'>{renderContent()}</main>
      </div>
    </div>
  )
}

export default SettingsPage
