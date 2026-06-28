const app = getApp()

Page({
  data: { username: '', password: '', loading: false, focusUser: false, focusPwd: false },

  onLoad() {
    if (app.globalData.token && app.globalData.user) {
      this.redirectByRole(app.globalData.user.role)
    }
  },

  onInput(e) {
    const k = e.currentTarget.dataset.k
    this.setData({ [k]: e.detail.value })
  },

  onFocusUser() { this.setData({ focusUser: true }) },
  onBlurUser() { this.setData({ focusUser: false }) },
  onFocusPwd() { this.setData({ focusPwd: true }) },
  onBlurPwd() { this.setData({ focusPwd: false }) },

  async onLogin() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({ title: '请输入账号密码', icon: 'none' })
      return
    }
    this.setData({ loading: true })
    try {
      const res = await app.request('/auth/login', {
        username: this.data.username,
        password: this.data.password,
      })
      if (res.code === 0) {
        const { token, user } = res.data
        if (user.role === 'admin') {
          wx.showToast({ title: '管理员请用平台端', icon: 'none' })
          return
        }
        app.saveLogin(token, user)
        wx.showToast({ title: '登录成功', icon: 'success' })
        setTimeout(() => this.redirectByRole(user.role), 600)
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  redirectByRole(role) {
    const url = role === 'teacher' ? '/pages/publish/publish' : '/pages/student-home/student-home'
    wx.reLaunch({ url })
  },

  goRegister() {
    wx.navigateTo({ url: '/pages/register/register' })
  },
})
