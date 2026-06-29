const app = getApp()

Page({
  data: {
    classes: [],
    loading: false,
  },

  onShow() {
    this.loadClasses()
  },

  async loadClasses() {
    this.setData({ loading: true })
    try {
      const res = await app.request('/classroom/myClasses')
      if (res.code === 0) this.setData({ classes: res.data || [] })
    } finally {
      this.setData({ loading: false })
    }
  },

  goMembers(e) {
    const { id, name } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/class-members/class-members?id=${id}&name=${encodeURIComponent(name)}` })
  },

  goJoin() {
    wx.navigateTo({ url: '/pages/class-join/class-join' })
  },

  goBack() {
    wx.navigateBack()
  },
})
