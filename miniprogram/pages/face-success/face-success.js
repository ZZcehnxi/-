const app = getApp()

Page({
  onShow() {
    setTimeout(() => {
      wx.reLaunch({ url: '/pages/student-home/student-home' })
    }, 1500)
  },

  goHome() {
    wx.reLaunch({ url: '/pages/student-home/student-home' })
  },

  goBack() {
    wx.navigateBack({ delta: 3 })
  },
})
