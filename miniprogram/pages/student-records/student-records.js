const app = getApp()

Page({
  data: {
    records: [],
    loading: false,
    course: '',
    start: '',
    end: '',
    showFilter: false,
    activeTab: 'record',
  },

  onShow() {
    this.loadRecords()
  },

  async loadRecords() {
    this.setData({ loading: true })
    try {
      const { course, start, end } = this.data
      const res = await app.request('/record/myRecords', {
        pageNum: 1, pageSize: 50,
        course, start, end,
      })
      if (res.code === 0) this.setData({ records: res.data || [] })
    } finally {
      this.setData({ loading: false })
    }
  },

  toggleFilter() {
    this.setData({ showFilter: !this.data.showFilter })
  },

  onCourseInput(e) {
    this.setData({ course: e.detail.value })
  },

  onStartDate(e) {
    this.setData({ start: e.detail.value })
  },

  onEndDate(e) {
    this.setData({ end: e.detail.value })
  },

  onSearch() {
    this.loadRecords()
  },

  onReset() {
    this.setData({ course: '', start: '', end: '' })
    this.loadRecords()
  },

  goTimeline(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/student-records/timeline?record_id=${id}` })
  },

  goHome() {
    wx.redirectTo({ url: '/pages/student-home/student-home' })
  },

  goAppealList() {
    wx.navigateTo({ url: '/pages/appeal-list/appeal-list' })
  },

  goRecords() {
    wx.navigateTo({ url: '/pages/student-records/student-records' })
  },

  goSettings() {
    wx.navigateTo({ url: '/pages/settings/settings' })
  },

  goBack() {
    wx.navigateBack()
  },
})
