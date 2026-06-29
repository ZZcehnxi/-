const app = getApp()

Page({
  data: {
    user: {},
    avatarLetter: '?',
    hasFace: false,
    faceStatus: 'none',
    showResetSheet: false,
    resetReason: '',
    resetLoading: false,
  },

  onShow() {
    const user = app.globalData.user || {}
    this.setData({
      user,
      avatarLetter: (user.name || '?')[0] || '?',
    })
    this.checkFace()
  },

  checkFace() {
    app.request('/punch/faceStatus').then(res => {
      if (res.code === 0) {
        this.setData({
          hasFace: res.data.has_face,
          faceStatus: res.data.face_status || 'none',
        })
      }
    })
  },

  onStart() {
    wx.authorize({
      scope: 'scope.camera',
      success: () => {
        wx.navigateTo({ url: '/pages/face-enroll/face-enroll' })
      },
      fail: () => {
        wx.showModal({
          title: '摄像头权限',
          content: '需要摄像头权限才能完成人脸录入',
          confirmText: '去开启',
          cancelText: '暂不录入',
          success: (r) => {
            if (r.confirm) {
              wx.openSetting({
                success: (s) => {
                  if (s.authSetting['scope.camera']) {
                    wx.navigateTo({ url: '/pages/face-enroll/face-enroll' })
                  }
                },
              })
            }
          },
        })
      },
    })
  },

  onSkip() {
    wx.showModal({
      title: '跳过确认',
      content: '跳过后将无法使用动态活体核验，是否继续？',
      confirmText: '确认跳过',
      cancelText: '继续录入',
      success: (r) => {
        if (r.confirm) {
          app.request('/face/skip').then(() => {
            wx.navigateBack()
          })
        }
      },
    })
  },

  onShowResetSheet() {
    this.setData({ showResetSheet: true, resetReason: '' })
  },

  onHideResetSheet() {
    this.setData({ showResetSheet: false })
  },

  onResetReasonInput(e) {
    this.setData({ resetReason: e.detail.value })
  },

  onSubmitReset() {
    if (!this.data.resetReason.trim()) {
      return wx.showToast({ title: '请填写申请理由', icon: 'none' })
    }
    this.setData({ resetLoading: true })
    app.request('/face/appeal/submit', {
      reason: this.data.resetReason.trim(),
    }).then(res => {
      if (res.code === 0) {
        wx.showToast({ title: '申请已发送给管理员', icon: 'success' })
        this.setData({ showResetSheet: false })
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    }).finally(() => {
      this.setData({ resetLoading: false })
    })
  },

  goBack() {
    wx.navigateBack()
  },
})
