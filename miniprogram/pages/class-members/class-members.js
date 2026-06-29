const app = getApp()

Page({
  data: {
    classId: '',
    className: '',
    teacherName: '',
    students: [],
    loading: false,
  },

  onLoad(opt) {
    this.setData({
      classId: Number(opt.id || 0),
      className: decodeURIComponent(opt.name || '班级成员'),
    })
    this.loadMembers()
  },

  async loadMembers() {
    this.setData({ loading: true })
    try {
      const res = await app.request('/classroom/members', { id: this.data.classId })
      if (res.code === 0) {
        const data = res.data || {}
        const teacherName = data.teacher_name || ''
        const list = (data.members || data.list || (Array.isArray(data) ? data : [])).map(item => ({
          ...item,
          avatarLetter: (item.student_name || item.name || '?')[0] || '?',
        }))
        this.setData({ teacherName, students: list })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  goBack() {
    wx.navigateBack()
  },

  onLeaveClass() {
    wx.showModal({
      title: '退出班级',
      content: `确定退出"${this.data.className}"？退出后将无法接收该班级的签到任务。`,
      confirmColor: '#E57373',
      success: async (r) => {
        if (!r.confirm) return
        const res = await app.request('/classroom/leave', { id: this.data.classId })
        if (res.code === 0) {
          wx.showToast({ title: '已退出', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 1000)
        } else {
          wx.showToast({ title: res.message, icon: 'none' })
        }
      },
    })
  },
})
