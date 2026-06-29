const app = getApp()

Page({
  data: {
    detail: null,
    loading: true,
    loadError: false,
  },

  _id: 0,

  onLoad(opt) {
    this._id = Number(opt.id || 0)
    this.loadDetail(this._id)
  },

  onShow() {
    if (this._id) this.loadDetail(this._id)
  },

  async loadDetail(id) {
    this.setData({ loading: true, loadError: false })
    try {
      const res = await app.request('/leave/detail', { id })
      if (res.code === 0) {
        this.setData({ detail: res.data })
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
        this.setData({ loadError: true })
      }
    } catch (e) {
      this.setData({ loadError: true })
    } finally {
      this.setData({ loading: false })
    }
  },

  onRevoke() {
    if (!this.data.detail) return
    wx.showModal({
      title: '确认撤销',
      content: '确定要撤销这条请假申请吗？撤销后无法恢复。',
      confirmColor: '#DC2626',
      success: async (r) => {
        if (r.confirm) {
          const res = await app.request('/leave/revoke', { id: this.data.detail.id })
          if (res.code === 0) {
            wx.showToast({ title: '已撤销', icon: 'success' })
            this.loadDetail(this.data.detail.id)
          } else {
            wx.showToast({ title: res.message, icon: 'none' })
          }
        }
      },
    })
  },

  onEdit() {
    if (!this.data.detail) return
    wx.navigateTo({ url: `/pages/leave-submit/leave-submit?edit_id=${this.data.detail.id}` })
  },

  goBack() {
    wx.navigateBack()
  },
})
