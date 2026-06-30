import { defineStore } from 'pinia'
import { authApi } from '@/api'
import { getToken, setToken, clearToken } from '@/utils/request'

/** 当前登录管理员的全局状态 */
export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    userInfo: null // { id, username, name, role, avatar... }
  }),
  getters: {
    isLogin: (state) => !!state.token,
    name: (state) => state.userInfo?.name || state.userInfo?.username || '管理员',
    avatar: (state) => state.userInfo?.avatar || ''
  },
  actions: {
    async login(payload) {
      const res = await authApi.login(payload)
      // 兼容后端 token 字段命名：token / access_token
      const token = res.data?.token || res.data?.access_token || res.data
      this.token = token
      setToken(token)
      // 异地登录提醒（新接口字段）
      if (res.data?.remote_warning) {
        const { ElMessage } = await import('element-plus')
        ElMessage({ message: res.data.remote_warning, type: 'warning', duration: 5000 })
      }
      // 登录成功后顺带把用户信息拿回来（失败不阻塞登录）
      try {
        await this.fetchInfo()
      } catch (e) {
        /* ignore */
      }
      return res
    },
    async fetchInfo() {
      const res = await authApi.info()
      this.userInfo = res.data
      return res.data
    },
    logout() {
      this.token = ''
      this.userInfo = null
      clearToken()
    }
  }
})
