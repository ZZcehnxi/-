// 全局请求封装 + 状态
// 真机测试用：手机开热点 → 电脑连手机热点 → 用电脑热点分配的IP

// 本机测试用 127.0.0.1，真机预览用局域网 IP
const BASE_URL = 'http://192.168.232.167:8080'
App({
  globalData: {
    baseUrl: BASE_URL,
    token: '',
    user: null,
  },

  onLaunch() {
    const token = wx.getStorageSync('token')
    const user = wx.getStorageSync('user')
    if (token && user) {
      this.globalData.token = token
      this.globalData.user = user
    }
  },

  // 统一请求
  request(path, data = {}, method = 'POST') {
    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.baseUrl + path,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          'Authorization': this.globalData.token ? `Bearer ${this.globalData.token}` : '',
        },
        success: (res) => {
          const body = res.data
          if (body && body.code === 401) {
            this.logout()
            wx.showToast({ title: '请重新登录', icon: 'none' })
            reject(body)
          } else {
            resolve(body)
          }
        },
        fail: (err) => {
          wx.showToast({ title: '网络错误', icon: 'none' })
          reject(err)
        },
      })
    })
  },

  saveLogin(token, user) {
    this.globalData.token = token
    this.globalData.user = user
    wx.setStorageSync('token', token)
    wx.setStorageSync('user', user)
  },

  logout() {
    this.globalData.token = ''
    this.globalData.user = null
    wx.removeStorageSync('token')
    wx.removeStorageSync('user')
    wx.reLaunch({ url: '/pages/login/login' })
  },
})
