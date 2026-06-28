const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    userInfo: {},
    avatarLetter: '?',
    stats: {
      attendance_rate: 0,
      check_in_count: 0
    }
  },

  onShow() {
    const userInfo = app.globalData.userInfo || {}
    this.setData({
      userInfo,
      avatarLetter: (userInfo.name || userInfo.username || '?')[0] || '?'
    })
    this.loadProfile()
    this.loadStats()
  },

  loadProfile() {
    api.profileInfo({}).then(res => {
      const info = res.data || {}
      this.setData({ userInfo: info })
      app.globalData.userInfo = info
      try {
        wx.setStorageSync('userInfo', info)
      } catch (e) {}
    }).catch(() => {})
  },

  loadStats() {
    api.recordPersonalStats({}).then(res => {
      const stats = res.data || {}
      this.setData({
        stats: {
          attendance_rate: stats.attendance_rate || stats.rate || 0,
          check_in_count: stats.check_in_count || stats.count || 0
        }
      })
    }).catch(() => {})
  },

  goPage(e) {
    const url = e.currentTarget.dataset.url
    wx.navigateTo({ url })
  },

  goSecurity() {
    wx.navigateTo({ url: '/pages/security/security' })
  },

  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      confirmColor: '#dc2626',
      success: (res) => {
        if (res.confirm) {
          app.logout()
        }
      }
    })
  },

  goPublish() {
    wx.navigateTo({ url: '/pages/publish/publish' })
  },

  goHistory() {
    wx.navigateTo({ url: '/pages/history/history' })
  },

  goPersonal() {
    wx.navigateTo({ url: '/pages/personal/personal' })
  },
})
