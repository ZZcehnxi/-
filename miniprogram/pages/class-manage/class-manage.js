const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    classList: [],
    showModal: false,
    modalType: 'create',
    editingId: '',
    formName: '',
    formDesc: ''
  },

  onShow() {
    this.loadClasses()
  },

  goBack() {
    wx.navigateBack()
  },

  loadClasses() {
    wx.showLoading({ title: '加载中...' })
    api.classroomList({ pageNum: 1, pageSize: 50 }).then(res => {
      const data = res.data
      const list = Array.isArray(data) ? data : (data && data.list) || []
      console.log('classroomList 返回:', JSON.stringify(list))
      this.setData({ classList: list })
    }).catch(() => {}).finally(() => {
      wx.hideLoading()
    })
  },

  showCreateDialog() {
    this.setData({
      showModal: true,
      modalType: 'create',
      editingId: '',
      formName: '',
      formDesc: ''
    })
  },

  editClass(e) {
    const { id, name, desc } = e.currentTarget.dataset
    this.setData({
      showModal: true,
      modalType: 'edit',
      editingId: id,
      formName: name || '',
      formDesc: desc || ''
    })
  },

  hideModal() {
    this.setData({ showModal: false })
  },

  preventBubble() {},

  onNameInput(e) {
    this.setData({ formName: e.detail.value })
  },

  onDescInput(e) {
    this.setData({ formDesc: e.detail.value })
  },

  submitForm() {
    const { modalType, editingId, formName, formDesc } = this.data
    if (!formName.trim()) {
      wx.showToast({ title: '请输入班级名称', icon: 'none' })
      return
    }

    wx.showLoading({ title: '提交中...' })
    if (modalType === 'create') {
      api.classroomCreate({ name: formName.trim(), description: formDesc.trim() }).then((res) => {
        wx.hideLoading()
        if (res && res.code === 0) {
          wx.showToast({ title: '创建成功', icon: 'success' })
          this.hideModal()
          this.loadClasses()
        } else {
          wx.showToast({ title: (res && res.message) || '创建失败', icon: 'none' })
        }
      }).catch(() => {
        wx.hideLoading()
        wx.showToast({ title: '网络错误', icon: 'none' })
      })
    } else {
      api.classroomUpdate({ id: Number(editingId), name: formName.trim(), description: formDesc.trim() }).then((res) => {
        wx.hideLoading()
        if (res && res.code === 0) {
          wx.showToast({ title: '更新成功', icon: 'success' })
          this.hideModal()
          this.loadClasses()
        } else {
          wx.showToast({ title: (res && res.message) || '更新失败', icon: 'none' })
        }
      }).catch(() => {
        wx.hideLoading()
        wx.showToast({ title: '网络错误', icon: 'none' })
      })
    }
  },

  deleteClass(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '确认删除',
      content: `确定要删除班级"${name}"吗？此操作不可撤销。`,
      confirmColor: '#dc2626',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' })
          api.classroomDelete({ id: Number(id) }).then((res) => {
            wx.hideLoading()
            if (res && res.code === 0) {
              wx.showToast({ title: '已删除', icon: 'success' })
              this.loadClasses()
            } else {
              wx.showToast({ title: (res && res.message) || '删除失败', icon: 'none' })
            }
          }).catch(() => {
            wx.hideLoading()
            wx.showToast({ title: '网络错误', icon: 'none' })
          })
        }
      }
    })
  },

  goStudents(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/class-students/class-students?id=${id}`
    })
  },

  // ---- 邀请码功能 ----

  copyCode(e) {
    const code = e.currentTarget.dataset.code
    wx.setClipboardData({
      data: code,
      success: () => {
        wx.showToast({ title: '已复制邀请码', icon: 'success' })
      }
    })
  },

  refreshCode(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '刷新邀请码',
      content: '刷新后旧邀请码立即失效，确定要刷新吗？',
      confirmColor: '#26A69A',
      success: (r) => {
        if (!r.confirm) return
        wx.showLoading({ title: '刷新中...' })
        api.classroomRefreshCode({ classroom_id: Number(id) }).then(res => {
          if (res.code === 0) {
            wx.showToast({ title: '已刷新', icon: 'success' })
            this.loadClasses()
          } else {
            wx.showToast({ title: res.message, icon: 'none' })
          }
        }).catch(() => {}).finally(() => {
          wx.hideLoading()
        })
      }
    })
  }
})
