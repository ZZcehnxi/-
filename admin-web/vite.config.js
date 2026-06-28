import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// 后端地址从环境变量读取（各人配各人的 .env.local，互不冲突）
// 默认 localhost:8080（后端和前端在同一台电脑时）
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:8080'
  return {
    plugins: [vue()],
    server: {
      host: '0.0.0.0',   // 对外开放，局域网内其他电脑可访问
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
