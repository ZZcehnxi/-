const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    focusOld: false,
    focusNew: false,
    focusConfirm: false,
    isKeyboardShow: false,
    saving: false
  },

  // 页面状态标记
  _isMounted: true,
  _lastTapTime: 0,
  _blurTimer: null,

  onLoad() {
    this._isMounted = true
  },

  onUnload() {
    this._isMounted = false
    if (this._blurTimer) {
      clearTimeout(this._blurTimer)
    }
  },

  // 防止页面滚动穿透
  preventBubble() {},

  // 防抖：防止快速点击
  _checkTapDebounce() {
    const now = Date.now()
    if (now - this._lastTapTime < 300) {
      return false
    }
    this._lastTapTime = now
    return true
  },

  onOldPwdInput(e) {
    this.setData({ oldPassword: e.detail.value })
  },

  onNewPwdInput(e) {
    this.setData({ newPassword: e.detail.value })
  },

  onConfirmPwdInput(e) {
    this.setData({ confirmPassword: e.detail.value })
  },

  onFocusOld() {
    if (!this._isMounted) return
    this.setData({ focusOld: true, isKeyboardShow: true })
  },

  onBlurOld() {
    if (!this._isMounted) return
    this.setData({ focusOld: false })
    this._scheduleKeyboardHide()
  },

  onFocusNew() {
    if (!this._isMounted) return
    this.setData({ focusNew: true, isKeyboardShow: true })
  },

  onBlurNew() {
    if (!this._isMounted) return
    this.setData({ focusNew: false })
    this._scheduleKeyboardHide()
  },

  onFocusConfirm() {
    if (!this._isMounted) return
    this.setData({ focusConfirm: true, isKeyboardShow: true })
  },

  onBlurConfirm() {
    if (!this._isMounted) return
    this.setData({ focusConfirm: false })
    this._scheduleKeyboardHide()
  },

  // 延迟检测键盘是否隐藏（防抖）
  _scheduleKeyboardHide() {
    if (this._blurTimer) {
      clearTimeout(this._blurTimer)
    }
    this._blurTimer = setTimeout(() => {
      if (!this._isMounted) return
      if (!this.data.focusOld && !this.data.focusNew && !this.data.focusConfirm) {
        this.setData({ isKeyboardShow: false })
      }
    }, 150)
  },

  submitPassword() {
    if (!this._checkTapDebounce()) return
    if (!this._isMounted) return

    const { oldPassword, newPassword, confirmPassword } = this.data
    if (!oldPassword) {
      wx.showToast({ title: '请输入原密码', icon: 'none' })
      return
    }
    if (!newPassword) {
      wx.showToast({ title: '请输入新密码', icon: 'none' })
      return
    }
    if (newPassword !== confirmPassword) {
      wx.showToast({ title: '两次密码不一致', icon: 'none' })
      return
    }
    if (newPassword.length < 6) {
      wx.showToast({ title: '密码至少6位', icon: 'none' })
      return
    }

    // 先收起键盘
    wx.hideKeyboard()

    this.setData({ saving: true })
    wx.showLoading({ title: '修改中...' })

    api.changePassword({
      old_password: oldPassword,
      new_password: newPassword
    }).then(() => {
      if (!this._isMounted) return
      wx.showToast({ title: '修改成功', icon: 'success' })
      // 清空表单
      this.setData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    }).catch((err) => {
      if (!this._isMounted) return
      wx.showToast({ title: err.message || '修改失败', icon: 'none' })
    }).finally(() => {
      wx.hideLoading()
      if (this._isMounted) {
        this.setData({ saving: false })
      }
    })
  },

  goBack() {
    if (!this._checkTapDebounce()) return
    if (!this._isMounted) return

    // 键盘弹出时不执行返回，防止误触
    if (this.data.isKeyboardShow) {
      wx.hideKeyboard()
      return
    }

    // 防止重复点击
    this._isMounted = false

    wx.navigateBack({
      delta: 1,
      fail: () => {
        // 如果 navigateBack 失败，使用 reLaunch 兜底
        wx.reLaunch({ url: '/pages/personal/personal' })
      }
    })
  }
})
