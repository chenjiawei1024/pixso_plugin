import path from "path"
import os from "os"
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from '@tanstack/router-plugin/vite'


// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const localIP = getLocalIP()
  const proxyTarget = `http://${localIP}:3000`
  return {
    base: `/${env.VITE_APP_CONTEXT}`,
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
      }),
      react({
        babel: {
          plugins: [['babel-plugin-react-compiler']],
        },
      }),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        '~/': `${path.resolve(__dirname, './')}/`,
      },
    },
    build: {
      sourcemap: false, // 生产环境下将不会生成源映射文件
      outDir: path.resolve(__dirname, '../server/views'), // 使用 resolve 确保路径正确
      assetsDir: env.VITE_APP_ASSETS,
    },
    server: {
      host: true,
      proxy: {
        ['/swift/ui']: {
          target: proxyTarget,
          changeOrigin: true,
          secure: false
        }
      }
    }
  }
})


// 获取本机 IP 地址
function getLocalIP() {
  const interfaces = os.networkInterfaces()
  for (const name of Object.keys(interfaces)) {
    const iface = interfaces[name]
    if (iface) {
      for (const alias of iface) {
        if (alias.family === 'IPv4' && !alias.internal) {
          return alias.address
        }
      }
    }
  }
  return 'localhost'
}
