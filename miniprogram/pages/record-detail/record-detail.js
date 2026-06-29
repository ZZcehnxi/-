const app = getApp()

Page({
  data: {
    record: null,
    timeline: [],
    loading: true,
    showPhoto: false,
  },

  onLoad(opt) {
    const record = {
      id: Number(opt.id || 0),
      task_id: Number(opt.task_id || 0),
      task_title: decodeURIComponent(opt.task_title || ''),
      course_name: decodeURIComponent(opt.course_name || ''),
      status: opt.status || '',
      checkin_time: opt.checkin_time || '',
      method: opt.method || '',
      text_content: decodeURIComponent(opt.text_content || ''),
      photo: opt.photo || '',
      gps_lat: opt.gps_lat || '',
      gps_lng: opt.gps_lng || '',
      note: opt.note || '',
    }
    this.setData({ record })
    this.loadTimeline(record.id)
  },

  async loadTimeline(recordId) {
    this.setData({ loading: true })
    try {
      const res = await app.request('/record/timeline', { record_id: recordId })
      if (res.code === 0) {
        this.setData({ timeline: res.data || [] })
      }
    } catch (e) {
      // network error, show empty timeline
    } finally {
      this.setData({ loading: false })
    }
  },

  previewPhoto() {
    if (this.data.record.photo) {
      wx.previewImage({ urls: [this.data.record.photo] })
    }
  },

  goAppeal() {
    const { record } = this.data
    wx.navigateTo({
      url: `/pages/appeal-submit/appeal-submit?task_id=${record.task_id}&title=${encodeURIComponent(record.task_title)}&type=appeal`,
    })
  },

  goBack() {
    wx.navigateBack()
  },
})
