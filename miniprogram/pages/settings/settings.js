const app = getApp()

Page({
  data: {
    user: {},
    avatarLetter: '?',
    profile: null,
    hasFace: false,
    classes: [],
    showPhoneModal: false,
    phoneForm: { phone: '', code: '' },
    sending: false,
    counting: 0,
    saving: false,
  },

  onShow() {
    const user = app.globalData.user || {}
    this.setData({
      user,
      avatarLetter: (user.name || '?')[0] || '?',
    })
    this.loadProfile()
    this.loadFaceStatus()
    this.loadClasses()
  },

  async loadProfile() {
    const res = await app.request('/profile/info')
    if (res.code === 0) this.setData({ profile: res.data })
  },

  loadFaceStatus() {
    app.request('/punch/faceStatus').then(res => {
      if (res.code === 0) this.setData({ hasFace: res.data.has_face })
    })
  },

  async loadClasses() {
    const res = await app.request('/classroom/myClasses')
    if (res.code === 0) this.setData({ classes: res.data || [] })
  },

  // ---- 绑定手机号 ----
  openPhoneModal() {
    this.setData({ showPhoneModal: true, phoneForm: { phone: '', code: '' } })
  },
  closePhoneModal() {
    this.setData({ showPhoneModal: false })
  },
  onPhoneInput(e) {
    const k = e.currentTarget.dataset.k
    this.setData({ [`phoneForm.${k}`]: e.detail.value })
  },
  async onSendCode() {
    const phone = this.data.phoneForm.phone
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return wx.showToast({ title: '请输入正确手机号', icon: 'none' })
    }
    this.setData({ sending: true })
    try {
      const res = await app.request('/auth/sendCode', { target: phone, scene: 'register' })
      if (res.code === 0) {
        wx.showToast({ title: '验证码已发送', icon: 'success' })
        this.setData({ counting: 60 })
        const timer = setInterval(() => {
          const c = this.data.counting - 1
          this.setData({ counting: c })
          if (c <= 0) clearInterval(timer)
        }, 1000)
        if (res.data && res.data.dev_code) {
          this.setData({ 'phoneForm.code': res.data.dev_code })
        }
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } finally {
      this.setData({ sending: false })
    }
  },
  async onChangePhone() {
    const { phone, code } = this.data.phoneForm
    if (!phone || !code) return wx.showToast({ title: '请填写完整', icon: 'none' })
    this.setData({ saving: true })
    try {
      const res = await app.request('/profile/bind', { kind: 'phone', value: phone, code })
      if (res.code === 0) {
        wx.showToast({ title: '绑定成功', icon: 'success' })
        this.setData({ showPhoneModal: false })
        this.loadProfile()
        const user = app.globalData.user
        user.phone = phone
        app.saveLogin(app.globalData.token, user)
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } finally {
      this.setData({ saving: false })
    }
  },

  goFaceEnroll() {
    wx.navigateTo({ url: '/pages/face-guide/face-guide' })
  },

  goClassJoin() {
    wx.navigateTo({ url: '/pages/class-join/class-join' })
  },

  goMyClasses() {
    wx.navigateTo({ url: '/pages/class-my/class-my' })
  },

  preventBubble() {},

  goBack() {
    wx.navigateBack()
  },

  onLogout() {
    wx.showModal({
      title: '提示', content: '确定退出登录？',
      success: (r) => { if (r.confirm) app.logout() },
    })
  },
})
