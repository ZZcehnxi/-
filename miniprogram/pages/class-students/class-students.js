const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    classId: '',
    classInfo: {},
    students: [],
    canAdd: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ classId: options.id })
      this.loadClassDetail()
    }
  },

  goBack() {
    wx.navigateBack()
  },

  loadClassDetail() {
    api.classroomDetail({ id: this.data.classId }).then(res => {
      const info = res.data || {}
      this.setData({ classInfo: info })
      this.loadStudents()
    }).catch(() => {})
  },

  loadStudents() {
    wx.showLoading({ title: '加载中...' })
    // 接口是 /classroom/members，参数是 { id } 不是 { classroom_id }
    api.classroomMembers({ id: Number(this.data.classId) }).then(res => {
      const data = res.data || {}
      const list = (data.members || data.list || (Array.isArray(data) ? data : [])).map(item => ({
        ...item,
        avatarLetter: (item.student_name || item.name || '?')[0] || '?'
      }))
      this.setData({ students: list })
    }).catch(() => {}).finally(() => {
      wx.hideLoading()
    })
  },

  removeStudent(e) {
    const studentId = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name
    wx.showModal({
      title: '移除成员',
      content: `确定要将 ${name} 从该班级移除吗？`,
      confirmColor: '#E57373',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' })
          api.classroomRemoveMember({
            classroom_id: Number(this.data.classId),
            student_id: Number(studentId)
          }).then(() => {
            wx.hideLoading()
            wx.showToast({ title: '已移除', icon: 'success' })
            this.loadStudents()
          }).catch((err) => {
            wx.hideLoading()
            console.error('Remove failed:', err)
          })
        }
      }
    })
  }
})
