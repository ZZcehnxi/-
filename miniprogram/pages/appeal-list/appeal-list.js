const app = getApp()

Page({
  data: {
    activeTab: 'pending',
    pendingList: [],
    pendingLoading: false,
    recordList: [],
    recordLoading: false,
    keyword: '',
    statusFilter: '',
    page: 1,
    hasMore: true,
  },

  onShow() {
    if (this.data.activeTab === 'pending') this.loadPending()
    else this.loadRecords(true)
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.v
    this.setData({ activeTab: tab })
    if (tab === 'pending') this.loadPending()
    else this.loadRecords(true)
  },

  // ===== 审批中 =====
  async loadPending() {
    this.setData({ pendingLoading: true })
    try {
      const res = await app.request('/leave/myList', { pageNum: 1, pageSize: 50, status: 'pending' })
      if (res.code === 0) this.setData({ pendingList: res.data || [] })
    } catch (e) {
      // network error
    } finally {
      this.setData({ pendingLoading: false })
    }
  },

  // ===== 请假记录 =====
  async loadRecords(reset) {
    if (reset) this.setData({ page: 1, hasMore: true, recordList: [] })
    const { page, keyword, statusFilter } = this.data
    this.setData({ recordLoading: true })
    try {
      const params = { pageNum: page, pageSize: 20, keyword }
      if (statusFilter) params.status = statusFilter
      const res = await app.request('/leave/myList', params)
      if (res.code === 0) {
        const list = reset ? (res.data || []) : [...this.data.recordList, ...(res.data || [])]
        this.setData({
          recordList: list,
          hasMore: list.length < (res.total || 0),
        })
      }
    } catch (e) {
      // network error
    } finally {
      this.setData({ recordLoading: false })
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearch() {
    this.loadRecords(true)
  },

  onClearSearch() {
    this.setData({ keyword: '' })
    this.loadRecords(true)
  },

  onStatusFilter(e) {
    const v = e.currentTarget.dataset.v
    this.setData({ statusFilter: v === this.data.statusFilter ? '' : v })
    this.loadRecords(true)
  },

  loadMore() {
    if (!this.data.hasMore || this.data.recordLoading) return
    const nextPage = this.data.page + 1
    this.setData({ page: nextPage })
    this.loadRecords(false)
  },

  // ===== 操作 =====
  goSubmit() {
    wx.navigateTo({ url: '/pages/leave-submit/leave-submit' })
  },

  onEdit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/leave-submit/leave-submit?edit_id=${id}` })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/leave-detail/leave-detail?id=${id}` })
  },

  onRevoke(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认撤销',
      content: '确定要撤销这条请假申请吗？',
      confirmColor: '#DC2626',
      success: async (r) => {
        if (r.confirm) {
          try {
            const res = await app.request('/leave/revoke', { id })
            if (res.code === 0) {
              wx.showToast({ title: '已撤销', icon: 'success' })
              this.loadPending()
              this.loadRecords(true)
            } else {
              wx.showToast({ title: res.message, icon: 'none' })
            }
          } catch (e) {
            wx.showToast({ title: '操作失败', icon: 'none' })
          }
        }
      },
    })
  },

  goBack() { wx.navigateBack() },
  goHome() { wx.redirectTo({ url: '/pages/student-home/student-home' }) },
  goAppealList() {},
  goRecords() { wx.navigateTo({ url: '/pages/student-records/student-records' }) },
  goSettings() { wx.navigateTo({ url: '/pages/settings/settings' }) },
})
