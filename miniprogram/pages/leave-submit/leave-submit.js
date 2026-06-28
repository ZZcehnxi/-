const app = getApp()

Page({
  data: {
    classes: [],
    selectedClass: null,
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    reason: '',
    loading: false,
    minDate: '',
  },

  onLoad() {
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, '0')
    const d = String(now.getDate()).padStart(2, '0')
    this.setData({ minDate: `${y}-${m}-${d}` })
    this.loadClasses()
  },

  async loadClasses() {
    const res = await app.request('/classroom/myClasses')
    if (res.code === 0) this.setData({ classes: res.data || [] })
  },

  onClassSelect(e) {
    const idx = e.detail.value
    this.setData({ selectedClass: this.data.classes[idx] })
  },

  onStartDate(e) { this.setData({ startDate: e.detail.value }) },
  onStartTime(e) { this.setData({ startTime: e.detail.value }) },
  onEndDate(e) { this.setData({ endDate: e.detail.value }) },
  onEndTime(e) { this.setData({ endTime: e.detail.value }) },
  onReasonInput(e) { this.setData({ reason: e.detail.value }) },

  async onSubmit() {
    const { selectedClass, startDate, startTime, endDate, endTime, reason } = this.data
    if (!selectedClass) return wx.showToast({ title: '请选择班级', icon: 'none' })
    if (!startDate || !startTime) return wx.showToast({ title: '请选择开始时间', icon: 'none' })
    if (!endDate || !endTime) return wx.showToast({ title: '请选择结束时间', icon: 'none' })
    if (!reason.trim()) return wx.showToast({ title: '请填写请假理由', icon: 'none' })

    const start = `${startDate} ${startTime}:00`
    const end = `${endDate} ${endTime}:00`

    if (start >= end) return wx.showToast({ title: '结束时间必须晚于开始时间', icon: 'none' })

    this.setData({ loading: true })
    try {
      const res = await app.request('/leave/submit', {
        classroom_id: selectedClass.id,
        start_time: start,
        end_time: end,
        reason: reason.trim(),
      })
      if (res.code === 0) {
        wx.showToast({ title: '提交成功', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 1000)
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  goBack() { wx.navigateBack() },
})
