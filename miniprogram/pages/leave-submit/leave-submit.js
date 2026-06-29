const app = getApp()

Page({
  data: {
    editId: 0,
    classes: [],
    selectedClass: null,
    selectedClassIdx: -1,
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    reason: '',
    loading: false,
    minDate: '',
  },

  onLoad(opt) {
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, '0')
    const d = String(now.getDate()).padStart(2, '0')
    this.setData({ minDate: `${y}-${m}-${d}` })

    if (opt.edit_id) {
      this.setData({ editId: Number(opt.edit_id) })
      this.loadDetail(Number(opt.edit_id))
    }
    this.loadClasses()
  },

  async loadClasses() {
    const res = await app.request('/classroom/myClasses')
    if (res.code === 0) {
      this.setData({ classes: res.data || [] })
      this._tryRestoreClass()
    }
  },

  async loadDetail(id) {
    const res = await app.request('/leave/detail', { id })
    if (res.code === 0) {
      const d = res.data
      const st = (d.start_time || '').split(' ')
      const et = (d.end_time || '').split(' ')
      this.setData({
        _classroomId: d.classroom_id,
        startDate: st[0] || '',
        startTime: st[1] ? st[1].slice(0, 5) : '',
        endDate: et[0] || '',
        endTime: et[1] ? et[1].slice(0, 5) : '',
        reason: d.reason || '',
      })
      this._tryRestoreClass()
    }
  },

  _tryRestoreClass() {
    if (!this.data.editId || !this.data._classroomId || this.data.classes.length === 0) return
    if (this.data.selectedClass) return
    this._restoreClassSelection()
  },

  _restoreClassSelection() {
    const classes = this.data.classes
    const cid = this.data._classroomId
    for (let i = 0; i < classes.length; i++) {
      if (classes[i].id === cid) {
        this.setData({ selectedClass: classes[i], selectedClassIdx: i })
        return
      }
    }
  },

  onClassSelect(e) {
    const idx = e.detail.value
    this.setData({ selectedClass: this.data.classes[idx], selectedClassIdx: idx })
  },

  onStartDate(e) { this.setData({ startDate: e.detail.value }) },
  onStartTime(e) { this.setData({ startTime: e.detail.value }) },
  onEndDate(e) { this.setData({ endDate: e.detail.value }) },
  onEndTime(e) { this.setData({ endTime: e.detail.value }) },
  onReasonInput(e) { this.setData({ reason: e.detail.value }) },

  async onSubmit() {
    const { editId, selectedClass, startDate, startTime, endDate, endTime, reason } = this.data
    if (!selectedClass) return wx.showToast({ title: '请选择班级', icon: 'none' })
    if (!startDate || !startTime) return wx.showToast({ title: '请选择开始时间', icon: 'none' })
    if (!endDate || !endTime) return wx.showToast({ title: '请选择结束时间', icon: 'none' })
    if (!reason.trim()) return wx.showToast({ title: '请填写请假理由', icon: 'none' })

    const start = `${startDate} ${startTime}:00`
    const end = `${endDate} ${endTime}:00`

    if (start >= end) return wx.showToast({ title: '结束时间必须晚于开始时间', icon: 'none' })

    this.setData({ loading: true })
    try {
      let res
      if (editId) {
        res = await app.request('/leave/update', {
          id: editId,
          classroom_id: selectedClass.id,
          start_time: start,
          end_time: end,
          reason: reason.trim(),
        })
      } else {
        res = await app.request('/leave/submit', {
          classroom_id: selectedClass.id,
          start_time: start,
          end_time: end,
          reason: reason.trim(),
        })
      }
      if (res.code === 0) {
        wx.showToast({ title: editId ? '修改成功' : '提交成功', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 1000)
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } catch (e) {
      wx.showToast({ title: '网络错误，请重试', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  goBack() { wx.navigateBack() },
})
