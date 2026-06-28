const app = getApp()

Page({
  data: {
    user: {},
    tasks: [],
    stats: { total: 0, active: 0, ended: 0 },
  },

  onShow() {
    this.setData({ user: app.globalData.user || {} })
    this.loadTasks()
  },

  async loadTasks() {
    const res = await app.request('/task/list', {
      pageNum: 1, pageSize: 50, teacher_id: app.globalData.user.id,
    })
    if (res.code === 0) {
      const tasks = res.data
      this.setData({
        tasks,
        stats: {
          total: tasks.length,
          active: tasks.filter(t => t.status === 'active').length,
          ended: tasks.filter(t => t.status === 'ended').length,
        },
      })
    }
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/teacher-create/teacher-create' })
  },
  goDetail(e) {
    wx.navigateTo({ url: `/pages/teacher-detail/teacher-detail?id=${e.currentTarget.dataset.id}` })
  },
  onLogout() {
    wx.showModal({
      title: '提示', content: '确定退出登录？',
      success: (r) => { if (r.confirm) app.logout() },
    })
  },
})
