import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

/**
 * 全局 axios 实例
 * 约定：所有接口都是 POST + JSON，统一返回 { code, message, data }
 * - code === 0 视为成功，resolve(整个响应体，含 totalNum / totalPage)
 * - code !== 0 视为业务失败，弹出 message 并 reject
 * - 401 视为登录失效，清理 token 并跳回登录页
 */
const service = axios.create({
  baseURL: '/api',
  timeout: 15000
})

const TOKEN_KEY = 'tongqin_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// 请求拦截：自动携带 token
service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
      config.headers['token'] = token // 兼容后端可能读取的 token 头
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截：统一处理业务码
service.interceptors.response.use(
  (response) => {
    const res = response.data

    // 后端若直接返回非标准结构（如文件流），原样放行
    if (typeof res !== 'object' || res === null || res.code === undefined) {
      return res
    }

    if (res.code === 0) {
      return res
    }

    // 业务失败
    const msg = res.message || '请求失败'

    // 登录失效（约定 code 为 401 或后端给出的失效码）
    if (res.code === 401) {
      clearToken()
      router.replace('/login')
      ElMessage.error('登录已失效，请重新登录')
      return Promise.reject(new Error(msg))
    }

    ElMessage.error(msg)
    return Promise.reject(new Error(msg))
  },
  (error) => {
    // HTTP 层错误
    let msg = '网络异常，请稍后重试'
    if (error.response) {
      if (error.response.status === 401) {
        clearToken()
        router.replace('/login')
        msg = '登录已失效，请重新登录'
      } else {
        // 尽量把后端返回的真实错误原因显示出来，便于联调
        const data = error.response.data
        msg = parseErrorDetail(data, error.response.status)
      }
    } else if (error.code === 'ECONNABORTED') {
      msg = '请求超时，请检查后端是否启动'
    }
    ElMessage.error(msg)
    return Promise.reject(error)
  }
)

/**
 * 解析后端错误详情，尤其是 FastAPI 的 422：
 * detail 是数组 [{ loc:['body','task_id'], msg:'...', type:'...' }, ...]
 * 把它转成「字段: 原因」的可读文本，而不是 [object Object]
 */
function parseErrorDetail(data, status) {
  if (!data) return `服务异常（${status}）`
  if (typeof data === 'string') return `服务异常（${status}）：${data}`

  const detail = data.detail ?? data.message
  if (Array.isArray(detail)) {
    const text = detail
      .map((e) => {
        const field = Array.isArray(e.loc) ? e.loc[e.loc.length - 1] : ''
        return field ? `${field}: ${e.msg}` : e.msg
      })
      .join('；')
    return `参数错误（${status}）：${text}`
  }
  if (typeof detail === 'string') return `服务异常（${status}）：${detail}`
  return `服务异常（${status}）`
}

/**
 * 清洗请求参数：去掉值为 ''、null、undefined 的字段。
 * 后端（FastAPI）对类型敏感，空字符串传给 int 字段会 422，
 * 统一在这里剔除，各页面无需再手动判空。
 * 保留 0 / false（它们是有效值）。
 */
function cleanParams(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data
  const out = {}
  for (const [k, v] of Object.entries(data)) {
    if (v === '' || v === null || v === undefined) continue
    out[k] = v
  }
  return out
}

/** 统一的 POST 请求封装 */
export function post(url, data = {}, config = {}) {
  return service.post(url, cleanParams(data), config)
}

export default service
