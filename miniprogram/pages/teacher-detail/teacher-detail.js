const app = getApp()

Page({
  data: { taskId: null, task: null, records: [] },

  onLoad(opt) {
    this.setData({ taskId: Number(opt.id) })
    this.load()
  },

  async load() {
    const res = await app.request('/task/view', { id: this.data.taskId })
    if (res.code === 0) this.setData({ task: res.data })

    const rec = await app.request('/record/list', { pageNum: 1, pageSize: 100, task_id: this.data.taskId })
    if (rec.code === 0) this.setData({ records: rec.data })
  },

  onEnd() {
    wx.showModal({
      title: '提示', content: '确定强制结束该签到任务？',
      success: async (r) => {
        if (r.confirm) {
          const res = await app.request('/task/end', { id: this.data.taskId })
          if (res.code === 0) { wx.showToast({ title: '已结束' }); this.load() }
        }
      },
    })
  },

  onDel() {
    wx.showModal({
      title: '提示', content: '删除后无法恢复，确定删除？',
      success: async (r) => {
        if (r.confirm) {
          const res = await app.request('/task/del', { id: this.data.taskId })
          if (res.code === 0) {
            wx.showToast({ title: '已删除' })
            setTimeout(() => wx.navigateBack(), 600)
          }
        }
      },
    })
  },
})
