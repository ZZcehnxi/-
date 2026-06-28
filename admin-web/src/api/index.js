import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

// 统一请求实例（走 vite 代理 /api → localhost:8080）
const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

// 请求拦截：带 token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 响应拦截：统一处理 ReponseVo
request.interceptors.response.use(
  (resp) => {
    const data = resp.data
    // 文件下载（CSV）直接返回
    if (resp.config.responseType === 'blob') return resp
    // 401 未登录
    if (data.code === 401) {
      localStorage.removeItem('token')
      router.push('/login')
      ElMessage.error(data.message || '请重新登录')
      return Promise.reject(data)
    }
    return data
  },
  (err) => {
    ElMessage.error(err.message || '网络错误')
    return Promise.reject(err)
  }
)

export default request

// ============ API 封装 ============

export const authApi = {
  login: (data) => request.post('/auth/login', data),
  info: () => request.post('/auth/info', {}),
  logList: (data) => request.post('/auth/logList', data),
}

export const userApi = {
  list: (data) => request.post('/user/list', data),
  view: (id) => request.post('/user/view', { id }),
  add: (data) => request.post('/user/add', data),
  update: (data) => request.post('/user/update', data),
  del: (id) => request.post('/user/del', { id }),
  batchDel: (ids) => request.post('/user/batchDel', { ids }),
  batchUpdate: (data) => request.post('/user/batchUpdate', data),
  batchExport: (ids) =>
    request.post('/user/batchExport', { ids }, { responseType: 'blob' }),
  batchImport: (csv) => request.post('/user/batchInport', { csv }),
}

export const taskApi = {
  list: (data) => request.post('/task/list', data),
  view: (id) => request.post('/task/view', { id }),
  add: (data) => request.post('/task/add', data),
  update: (data) => request.post('/task/update', data),
  del: (id) => request.post('/task/del', { id }),
  end: (id) => request.post('/task/end', { id }),
}

export const recordApi = {
  list: (data) => request.post('/record/list', data),
}

export const statsApi = {
  overview: () => request.post('/stats/overview', {}),
  task: (id) => request.post('/stats/task', { id }),
}
