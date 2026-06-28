const app = getApp()

Page({
  data: {
    classes: [],
    myClassIds: [],
    loading: false,
    joining: null,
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
      if (allRes.code === 0) this.setData({ classes: allRes.data || [] })
      if (myRes.code === 0) {
        const ids = (myRes.data || []).map(c => c.id)
        this.setData({ myClassIds: ids })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  isJoined(id) {
    return this.data.myClassIds.indexOf(id) !== -1
  },

  goBack() {
    wx.navigateBack()
  },

  async onJoin(e) {
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name
    wx.showModal({
      title: '加入班级',
      content: `确定加入"${name}"？`,
      success: async (r) => {
        if (!r.confirm) return
        this.setData({ joining: id })
        try {
          const res = await app.request('/classroom/addMember', { classroom_id: id })
          if (res.code === 0) {
            wx.showToast({ title: '已加入', icon: 'success' })
            this.setData({ myClassIds: [...this.data.myClassIds, id] })
          } else {
            wx.showToast({ title: res.message, icon: 'none' })
          }
        } finally {
          this.setData({ joining: null })
        }
      },
    })
  },
})
