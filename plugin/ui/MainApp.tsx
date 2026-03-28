import * as React from 'react'
import { useState, useEffect } from 'react'
import HomePage from './HomePage'
import SettingsPage from './SettingsPage'
import { uiChannel, getStore } from '../channel/uiChannel'
import { useSelectedNodeDataStore } from './store/nodeDataStore'
import { useFeatureStore } from './store/featureStore'
import { useModelStore } from './store/modelStore'
import { Toaster } from '@/components/ui/sonner'

const MainApp: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'home' | 'settings'>('home')
  const [settingsInitialTab, setSettingsInitialTab] = useState<'feature' | 'model' | 'about'>(
    'feature'
  )
  const [isLoading, setIsLoading] = useState(true)
  const { setSelectedNodeData, setError } = useSelectedNodeDataStore()
  const { loadFromStorage: loadFeaturesFromStorage, loadDefaultFeatures } = useFeatureStore()
  const { loadFromStorage: loadModelFromStorage } = useModelStore()

  // 从 serverStorage 加载配置数据
  const loadStoreData = async () => {
    console.log('开始加载配置数据')
    try {
      // 测试
      parent.postMessage({ pluginMessage: '123' }, '*')
      // 旧逻辑：从主线程 serverStorage 获取
      const allData = await getStore()

      // 加载功能配置
      if (allData && typeof allData === 'object' && 'features' in allData) {
        // allData.features 是字符串（JSON.stringify 的结果）
        loadFeaturesFromStorage(allData.features)
      } else {
        // 尝试单独获取 features
        const featuresData = await getStore('features')
        if (featuresData) {
          loadFeaturesFromStorage(featuresData)
        }
      }

      // 如果功能列表为空，请求默认功能
      await loadDefaultFeatures()

      // 加载大模型配置
      if (allData && typeof allData === 'object' && 'modelConfig' in allData) {
        // allData.modelConfig 是字符串（JSON.stringify 的结果）
        loadModelFromStorage(allData.modelConfig)
      } else {
        // 尝试单独获取 modelConfig
        const modelData = await getStore('modelConfig')
        if (modelData) {
          loadModelFromStorage(modelData)
        }
      }

      // 临时逻辑：使用 localStorage 读取配置
      // const featuresData = localStorage.getItem('features')
      // if (featuresData) {
      //   loadFeaturesFromStorage(featuresData)
      // }

      // const modelData = localStorage.getItem('modelConfig')
      // if (modelData) {
      //   loadModelFromStorage(modelData)
      // }
    } catch (err) {
      console.error('Error loading store data:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // 从主线程获取选中节点的截图和结构化数据
  const fetchNodeData = async () => {
    try {
      // 发送请求给主线程
      uiChannel.post({ type: 'get-node-data' })
      setError(null)
    } catch (err) {
      setError('获取节点数据失败，请检查Pixso连接')
      console.error('Error fetching node data:', err)
    }
  }

  // 初始化时加载配置数据和节点数据
  useEffect(() => {
    // 先加载配置数据
    loadStoreData()

    // 然后获取节点数据
    fetchNodeData()

    // 监听来自主线程的消息
    const offAny = uiChannel.on('node-data', message => {
      console.log('[UI] 收到 node-data 消息:', message)
      console.log('[UI] 节点数据详情:', {
        id: message.data.id,
        name: message.data.name,
        hasScreenshot: !!message.data.screenshot,
        screenshotLength: message.data.screenshot?.length || 0,
        data: message.data.data
      })
      setSelectedNodeData({
        id: message.data.id || null,
        name: message.data.name || null,
        screenshot: message.data.screenshot || null,
        structuredData: message.data.data || null
      })
    })

    return () => {
      offAny()
    }
  }, [
    setSelectedNodeData,
    setError,
    loadFeaturesFromStorage,
    loadModelFromStorage,
    loadDefaultFeatures
  ])

  const handleSettingsClick = (tab?: 'feature' | 'model' | 'about') => {
    if (tab) {
      setSettingsInitialTab(tab)
    }
    setCurrentPage('settings')
  }

  const handleBack = () => {
    setCurrentPage('home')
  }

  const handleSave = () => {
    // TODO: 实现保存逻辑
    console.log('保存设置')
  }

  const handleDone = () => {
    setCurrentPage('home')
  }

  // 加载中显示
  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-full w-full'>
        <div className='text-muted-foreground'>加载中...</div>
      </div>
    )
  }

  return (
    <>
      <div className={currentPage === 'home' ? 'h-full w-full' : 'hidden'}>
        <HomePage onSettingsClick={handleSettingsClick} visible={currentPage === 'home'} />
      </div>
      <div className={currentPage === 'settings' ? 'h-full w-full' : 'hidden'}>
        <SettingsPage
          key={settingsInitialTab}
          onBack={handleBack}
          onSave={handleSave}
          onDone={handleDone}
          initialTab={settingsInitialTab}
        />
      </div>
      <Toaster position='top-center' />
    </>
  )
}

export default MainApp
