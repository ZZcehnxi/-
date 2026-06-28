const app = getApp()

Page({
  data: {
    appealList: [],
    leaveList: [],
    loading: false,
    activeTab: 'leave',
  },

  onShow() {
    this.loadData()
  },

  async loadData() {
    this.setData({ loading: true })
    try {
      const [appealRes, leaveRes] = await Promise.all([
        app.request('/appeal/myList', { pageNum: 1, pageSize: 50 }),
        app.request('/leave/myList', { pageNum: 1, pageSize: 50 }),
      ])
      if (appealRes.code === 0) this.setData({ appealList: appealRes.data || [] })
      if (leaveRes.code === 0) this.setData({ leaveList: leaveRes.data || [] })
    } finally {
      this.setData({ loading: false })
    }
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.v })
  },

  goSubmitLeave() {
    wx.navigateTo({ url: '/pages/leave-submit/leave-submit' })
  },

  goBack() { wx.navigateBack() },
  goHome() { wx.redirectTo({ url: '/pages/student-home/student-home' }) },
  goRecords() { wx.navigateTo({ url: '/pages/student-records/student-records' }) },
  goSettings() { wx.navigateTo({ url: '/pages/settings/settings' }) },
})
