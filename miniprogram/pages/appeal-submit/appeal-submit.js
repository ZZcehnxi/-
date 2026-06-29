const app = getApp()

Page({
  data: {
    taskId: null,
    taskTitle: '',
    type: 'leave',  // leave=请假, appeal=缺勤申诉
    reason: '',
    loading: false,
  },

  onLoad(opt) {
    this.setData({
      taskId: Number(opt.task_id || 0),
      taskTitle: decodeURIComponent(opt.title || ''),
      type: opt.type || 'leave',
    })
  },

  onReasonInput(e) {
    this.setData({ reason: e.detail.value })
  },

  async onSubmit() {
    const { type, reason, taskId } = this.data
    if (!reason.trim()) {
      return wx.showToast({ title: type === 'appeal' ? '请填写申诉理由' : '请填写请假原因', icon: 'none' })
    }
    this.setData({ loading: true })
    try {
      const res = await app.request('/appeal/submit', {
        task_id: taskId,
        type,
        biz_type: 'general',
        reason: reason.trim(),
      })
      if (res.code === 0) {
        wx.showToast({ title: '提交成功，等待审核', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 1000)
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  goBack() {
    wx.navigateBack()
  },

  goClassJoin() {
    wx.navigateTo({ url: '/pages/class-join/class-join' })
  },
  goAppealList() {
    wx.navigateTo({ url: '/pages/appeal-list/appeal-list' })
  },
  goHome() {
    wx.reLaunch({ url: '/pages/student-home/student-home' })
  },
})
