const app = getApp()

// 生成未来7天 + 时段的可选时间
function buildTimeRange() {
  const days = []
  const dayMap = []
  const now = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getTime() + i * 86400000)
    const m = d.getMonth() + 1
    const day = d.getDate()
    const label = i === 0 ? '今天' : (i === 1 ? '明天' : `${m}月${day}日`)
    days.push(label)
    dayMap.push(`${d.getFullYear()}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
  }
  const hours = []
  for (let h = 0; h < 24; h++) hours.push(String(h).padStart(2, '0') + '时')
  const mins = []
  for (let m = 0; m < 60; m += 5) mins.push(String(m).padStart(2, '0') + '分')
  return { range: [days, hours, mins], dayMap }
}

Page({
  data: {
    form: {
      title: '', course_name: '', type: 'single', repeat_cycle: '',
      checkin_method: 'code', checkin_code: '', allow_no_limit: false,
      start_time: '', end_time: '', notify_before: false,
    },
    cycleOptions: ['每天', '每周', '每两周', '每月'],
    timeRange: [[], [], []],
    dayMap: [],
    startIdx: [0, 0, 0],
    endIdx: [0, 0, 0],
    loading: false,
  },

  onLoad() {
    const { range, dayMap } = buildTimeRange()
    this.setData({ timeRange: range, dayMap })
  },

  setType(e) {
    this.setData({ 'form.type': e.currentTarget.dataset.v })
  },
  onCycle(e) {
    this.setData({ 'form.repeat_cycle': this.data.cycleOptions[e.detail.value] })
  },
  onNoLimit(e) {
    this.setData({ 'form.allow_no_limit': e.detail.value })
  },
  onNotify(e) {
    this.setData({ 'form.notify_before': e.detail.value })
  },

  _composeTime(idx) {
    const date = this.data.dayMap[idx[0]]
    const hour = String(idx[1]).padStart(2, '0')
    const min = String(idx[2] * 5).padStart(2, '0')
    return `${date} ${hour}:${min}:00`
  },
  onStartTime(e) {
    const idx = e.detail.value
    this.setData({ startIdx: idx, 'form.start_time': this._composeTime(idx) })
  },
  onEndTime(e) {
    const idx = e.detail.value
    this.setData({ endIdx: idx, 'form.end_time': this._composeTime(idx) })
  },

  async onSubmit() {
    const f = this.data.form
    // 前端基础校验（后端还会再校验一遍）
    if (!f.title) return wx.showToast({ title: '请填写任务标题', icon: 'none' })
    if (!f.start_time || !f.end_time) return wx.showToast({ title: '请选择起止时间', icon: 'none' })
    if (f.type === 'course' && !f.repeat_cycle) return wx.showToast({ title: '请选择重复周期', icon: 'none' })
    if (!f.allow_no_limit && !f.checkin_code) return wx.showToast({ title: '请填写签到码', icon: 'none' })

    this.setData({ loading: true })
    try {
      const res = await app.request('/task/add', f)
      if (res.code === 0) {
        wx.showToast({ title: '发布成功', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 700)
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } finally {
      this.setData({ loading: false })
    }
  },
})
