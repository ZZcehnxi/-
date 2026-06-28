const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    // Tab: leave(提前请假) / appeal(事后申诉)
    currentTab: 'leave',
    // 状态筛选
    statusFilter: 'pending',

    leaveList: [],
    appealList: [],
    filteredList: [],
    pendingCount: 0,
    loading: false,
    // 驳回弹窗
    showRejectModal: false,
    rejectingId: '',
    rejectType: '',
    rejectNote: ''
  },

  onShow() {
    this.loadData()
  },

  goBack() {
    wx.navigateBack()
  },

  onPullDownRefresh() {
    this.loadData().finally(() => wx.stopPullDownRefresh())
  },

  async loadData() {
    this.setData({ loading: true })
    try {
      await Promise.all([this.loadLeaves(), this.loadAppeals()])
      this.filterList()
    } finally {
      this.setData({ loading: false })
    }
  },

  async loadLeaves() {
    try {
      const res = await api.leaveTeacherList({ pageNum: 1, pageSize: 50 })
      const data = res.data
      const list = Array.isArray(data) ? data : (data && data.list) || []
      this.setData({ leaveList: list })
    } catch (e) {
      console.error('加载请假列表失败:', e)
    }
  },

  async loadAppeals() {
    try {
      const res = await api.appealTeacherList({ pageNum: 1, pageSize: 50 })
      const data = res.data
      const list = Array.isArray(data) ? data : (data && data.list) || []
      this.setData({ appealList: list })
    } catch (e) {
      console.error('加载申诉列表失败:', e)
    }
  },

  switchTab(e) {
    this.setData({ currentTab: e.currentTarget.dataset.tab })
    this.filterList()
  },

  switchStatus(e) {
    this.setData({ statusFilter: e.currentTarget.dataset.status })
    this.filterList()
  },

  filterList() {
    const { currentTab, statusFilter, leaveList, appealList } = this.data
    const source = currentTab === 'leave' ? leaveList : appealList
    const filtered = source.filter(item => {
      if (statusFilter === 'all') return true
      return item.status === statusFilter
    })
    const pendingCount = source.filter(item => item.status === 'pending').length
    this.setData({ filteredList: filtered, pendingCount })
  },

  // 审核通过
  approve(e) {
    const { id, type } = e.currentTarget.dataset
    wx.showModal({
      title: '确认通过',
      content: type === 'leave' ? '确定批准该请假申请吗？' : '确定通过该申诉吗？',
      confirmColor: '#115E59',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' })
          const apiCall = type === 'leave'
            ? api.leaveReview({ id, approve: true, note: '' })
            : api.appealReview({ id, approve: true, note: '' })
          apiCall.then(() => {
            wx.showToast({ title: '已通过', icon: 'success' })
            this.loadData()
          }).catch(() => {}).finally(() => wx.hideLoading())
        }
      }
    })
  },

  // 显示驳回弹窗
  showRejectInput(e) {
    this.setData({
      showRejectModal: true,
      rejectingId: e.currentTarget.dataset.id,
      rejectType: e.currentTarget.dataset.type,
      rejectNote: ''
    })
  },

  hideRejectModal() {
    this.setData({ showRejectModal: false })
  },

  preventBubble() {},

  onRejectNoteInput(e) {
    this.setData({ rejectNote: e.detail.value })
  },

  confirmReject() {
    const { rejectingId, rejectType, rejectNote } = this.data
    wx.showLoading({ title: '处理中...' })
    const apiCall = rejectType === 'leave'
      ? api.leaveReview({ id: rejectingId, approve: false, note: rejectNote })
      : api.appealReview({ id: rejectingId, approve: false, note: rejectNote })
    apiCall.then(() => {
      wx.showToast({ title: '已驳回', icon: 'success' })
      this.hideRejectModal()
      this.loadData()
    }).catch(() => {}).finally(() => wx.hideLoading())
  }
})
