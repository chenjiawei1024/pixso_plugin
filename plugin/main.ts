import { handleFetchNodeData } from './main/nodeHandler'
import { handleGenerateCode, handleGetNodeHtml } from './main/codeGenerator'
import { handleGetStore, handleSetStore } from './main/storeHandler'
import { debounce } from './main/utils/debounce'

const options = {
  title: 'Swift Code AI',
  appendTo: 'RIGHT_PANEL'
}
// 开发态下
if (process.env.NODE_ENV === 'development') {
  pixso.showUI(__html__, options)
} else {
  pixso.showUI(
    `<script>window.location.href = "https://pixso.hikvision.com.cn/hik-plugin/swift-code/plugin.html"</script>`,
    options
  )
}

pixso.ui.onmessage = async msg => {
  // 新增：处理来自 UI 的 Pixso 插件通信消息
  if (msg.type === 'get-node-data') {
    await handleFetchNodeData(msg, pixso)
  }

  if (msg.type === 'get-node-code') {
    handleGenerateCode(msg, pixso)
  }

  if (msg.type === 'get-node-html') {
    await handleGetNodeHtml(msg, pixso)
  }

  if (msg.type === 'get-store') {
    await handleGetStore(msg, pixso)
  }

  if (msg.type === 'set-store') {
    await handleSetStore(msg, pixso)
  }

  // pixso.closePlugin()
}

// 创建防抖版本的 handleFetchNodeData
const debouncedHandleFetchNodeData = debounce(
  () => handleFetchNodeData(null, pixso),
  800 // 800ms 防抖延迟
)

pixso.on('selectionchange', () => {
  console.log('[Pixso Plugin] selectionchange 事件触发')
  debouncedHandleFetchNodeData()
})
