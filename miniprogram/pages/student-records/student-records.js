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

  goDetail(e) {
    const r = e.currentTarget.dataset.record
    const qs = [
      `id=${r.id}`,
      `task_id=${r.task_id}`,
      `task_title=${encodeURIComponent(r.task_title || '')}`,
      `course_name=${encodeURIComponent(r.course_name || '')}`,
      `status=${r.status || ''}`,
      `checkin_time=${r.checkin_time || ''}`,
      `method=${r.method || ''}`,
      `text_content=${encodeURIComponent(r.text_content || '')}`,
      `photo=${r.photo || ''}`,
      `gps_lat=${r.gps_lat || ''}`,
      `gps_lng=${r.gps_lng || ''}`,
      `note=${r.note || ''}`,
    ].join('&')
    wx.navigateTo({ url: `/pages/record-detail/record-detail?${qs}` })
  },

  goAppeal(e) {
    const { id, title } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/appeal-submit/appeal-submit?task_id=${id}&title=${encodeURIComponent(title || '')}&type=appeal` })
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
