import { defineConfig } from '@pixso/plugin-cli'
// @ts-ignore
import * as path from 'path'
// @ts-ignore
import * as webpack from 'webpack'
// @ts-ignore
import * as fs from 'fs'

// 获取当前目录路径
// @ts-ignore
const rootDir = path.resolve(process.cwd?.() || '.')

// 支持 chainWebpack 和 configureWebpack 配置
export default defineConfig({
  ui: './ui/index.tsx',
  main: './main.ts',
  template: './ui/ui.html',
  chainWebpack: config => {
    // 添加路径别名 @ 指向根目录
    config.resolve.alias.set('@', rootDir)

    // 自动注入 React，避免每个文件都需要导入
    config.plugin('provide-react').use(webpack.ProvidePlugin, [
      {
        React: 'react'
      }
    ])

    // 添加 PostCSS 处理
    config.module.rule('css').oneOf('normal').use('postcss-loader').loader('postcss-loader')

    // 添加 proxy 配置
    config.devServer.proxy({
      '/swift/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    })

    // 配置 HtmlWebpackPlugin 的详细选项（如果存在）
    const htmlPlugin = config.plugins.get('html')
    if (htmlPlugin) {
      htmlPlugin.tap(args => {
        const options = args[0] || {}
        return [
          {
            ...options,
            minify: false // 暂时禁用压缩
          }
        ]
      })
    }

    // 构建完成后复制 ui.html 到 ../server/views，并重命名为 plugin.html（仅在生产环境）
    if (process.env.NODE_ENV === 'production') {
      config.plugin('copy-ui-html').use(
        class CopyUIHtmlPlugin {
          apply(compiler: webpack.Compiler) {
            compiler.hooks.afterEmit.tap('CopyUIHtmlPlugin', () => {
              const distHtmlPath = path.join(rootDir, 'dist', 'ui.html')
              const targetDir = path.join(rootDir, '..', 'server', 'views')
              const targetHtmlPath = path.join(targetDir, 'plugin.html')

              // 检查源文件是否存在
              if (!fs.existsSync(distHtmlPath)) {
                console.warn(`警告: 源文件 ${distHtmlPath} 不存在，跳过复制`)
                return
              }

              // 确保目标目录存在
              if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true })
                console.log(`已创建目标目录: ${targetDir}`)
              }

              // 复制文件
              try {
                fs.copyFileSync(distHtmlPath, targetHtmlPath)
                console.log(`✓ 已复制 ui.html 到 ${targetHtmlPath}`)
              } catch (error) {
                console.error(`复制文件失败:`, error)
              }
            })
          }
        }
      )
    }

    return config
  }
})
