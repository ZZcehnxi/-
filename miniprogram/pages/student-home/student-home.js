const app = getApp()

Page({
  data: {
    user: {},
    classes: [],
    tab: 'active',
    tasks: [],
    records: [],
    stats: null,
    loading: false,
    activeTab: 'home',
  },

  onShow() {
    this.setData({ user: app.globalData.user || {} })
    this.loadClasses()
    this.loadStats()
    if (this.data.tab === 'active') this.loadTasks()
    else this.loadRecords()
  },

  async loadClasses() {
    const res = await app.request('/classroom/myClasses')
    if (res.code === 0) this.setData({ classes: res.data || [] })
  },

  async loadStats() {
    const res = await app.request('/record/personalStats')
    if (res.code === 0) this.setData({ stats: res.data })
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.v
    this.setData({ tab })
    if (tab === 'active') this.loadTasks()
    else this.loadRecords()
  },

  async loadTasks() {
    this.setData({ loading: true })
    try {
      const res = await app.request('/task/list', { pageNum: 1, pageSize: 50, status: 'active' })
      if (res.code === 0) {
        // 过滤掉已签到/已迟到的任务
        const tasks = (res.data || []).filter(t => !t.my_status || (t.my_status !== 'checked' && t.my_status !== 'late'))
        this.setData({ tasks })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  async loadRecords() {
    this.setData({ loading: true })
    try {
      const res = await app.request('/record/myList', { pageNum: 1, pageSize: 20 })
      if (res.code === 0) this.setData({ records: res.data || [] })
    } finally {
      this.setData({ loading: false })
    }
  },

  goCheckin(e) {
    const { id, title, method } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/student-checkin/student-checkin?id=${id}&title=${encodeURIComponent(title)}&method=${method || 'code'}` })
  },

  goSettings() {
    wx.navigateTo({ url: '/pages/settings/settings' })
  },

  goClassMembers(e) {
    const { id, name } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/class-members/class-members?id=${id}&name=${encodeURIComponent(name)}` })
  },

  goHome() {
    wx.redirectTo({ url: '/pages/student-home/student-home' })
  },

  goAppealSubmit(e) {
    const { id, title } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/appeal-submit/appeal-submit?task_id=${id}&title=${encodeURIComponent(title || '')}` })
  },

  goAppealList() {
    wx.navigateTo({ url: '/pages/appeal-list/appeal-list' })
  },

  goRecords() {
    wx.navigateTo({ url: '/pages/student-records/student-records' })
  },

  onLogout() {
    wx.showModal({
      title: '提示', content: '确定退出登录？',
      success: (r) => { if (r.confirm) app.logout() },
    })
  },

  statusText(s) {
    return { checked: '已签到', late: '迟到', absent: '缺勤', leave: '请假' }[s] || s
  },
})
