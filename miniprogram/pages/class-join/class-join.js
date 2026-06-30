const app = getApp()

Page({
  data: {
    classes: [],
    myClassIds: [],
    loading: false,
    joining: null,
    // 邀请码弹窗
    showCodeModal: false,
    joinClassId: null,
    joinClassName: '',
    inviteCode: '',
  },

  onShow() {
    this.loadData()
  },

  async loadData() {
    this.setData({ loading: true })
    try {
      const [allRes, myRes] = await Promise.all([
        app.request('/classroom/allClasses', { pageNum: 1, pageSize: 50 }),
        app.request('/classroom/myClasses'),
      ])

      if (allRes.code === 0 && Array.isArray(allRes.data)) {
        const list = allRes.data.map(c => ({ ...c, id: Number(c.id) }))
        this.setData({ classes: list })
      } else {
        this.setData({ classes: [] })
      }

      if (myRes.code === 0 && Array.isArray(myRes.data)) {
        const ids = myRes.data.map(c => Number(c.id))
        this.setData({ myClassIds: ids })
      } else {
        this.setData({ myClassIds: [] })
      }
    } catch (e) {
      console.error('[class-join] 请求异常:', e)
      this.setData({ classes: [], myClassIds: [] })
    } finally {
      this.setData({ loading: false })
    }
  },

  goBack() {
    wx.navigateBack()
  },

  // 点击"加入" → 弹出邀请码输入框
  onJoin(e) {
    const id = Number(e.currentTarget.dataset.id)
    const name = e.currentTarget.dataset.name
    this.setData({
      showCodeModal: true,
      joinClassId: id,
      joinClassName: name,
      inviteCode: '',
    })
  },

  onCodeInput(e) {
    this.setData({ inviteCode: e.detail.value })
  },

  hideCodeModal() {
    this.setData({ showCodeModal: false, inviteCode: '' })
  },

  preventBubble() {},

  // 提交邀请码加入
  async submitJoin() {
    const { joinClassId, joinClassName, inviteCode } = this.data
    if (!inviteCode.trim()) {
      wx.showToast({ title: '请输入邀请码', icon: 'none' })
      return
    }
    this.setData({ joining: joinClassId })
    try {
      const res = await app.request('/classroom/join', { invite_code: inviteCode.trim() })
      if (res.code === 0) {
        wx.showToast({ title: '已加入', icon: 'success' })
        this.setData({
          myClassIds: [...this.data.myClassIds, joinClassId],
          showCodeModal: false,
          inviteCode: '',
        })
      } else {
        wx.showToast({ title: res.message || '加入失败', icon: 'none' })
      }
    } catch (e) {
      wx.showToast({ title: '网络错误', icon: 'none' })
    } finally {
      this.setData({ joining: null })
    }
  },
})
