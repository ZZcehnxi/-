const app = getApp()

const ACTION_MAP = {
  blink:       { name: '眨眼',   hint: '请缓慢眨眼',     icon: '👁️', done: '眨眼完成' },
  turn_left:   { name: '左转头', hint: '请向左缓慢转头', icon: '↩️', done: '左转头完成' },
  turn_right:  { name: '右转头', hint: '请向右缓慢转头', icon: '↪️', done: '右转头完成' },
  mouth_open:  { name: '张嘴',   hint: '请张开嘴',       icon: '😮', done: '张嘴完成' },
}

Page({
  data: {
    sessionToken: '',
    actions: [],
    currentAction: 0,
    currentHint: '',
    currentIcon: '',
    progress: '0/4',
    message: '',
    stepStatus: [],      // 'pending' | 'active' | 'done'
    sessionStatus: 'pending',
    uploading: false,
    timer: null,
    elapsed: 0,
    showSkip: false,
  },

  ctx: null,
  uploadTimer: null,

  onLoad() {
    this.createSession()
  },

  onUnload() {
    this.stopUpload()
    if (this._timer) {
      clearInterval(this._timer)
      this._timer = null
    }
  },

  async createSession() {
    try {
      const res = await app.request('/liveness/enroll/create')
      if (res.code !== 0 || !res.data) {
        wx.showToast({ title: (res && res.message) || '创建会话失败', icon: 'none' })
        return
      }
      const { session_token, actions, expire_at } = res.data
    const stepStatus = actions.map((_, i) => i === 0 ? 'active' : 'pending')
    const first = ACTION_MAP[actions[0]] || {}
    this.setData({
      sessionToken: session_token,
      actions,
      stepStatus,
      currentHint: first.hint || '',
      currentIcon: first.icon || '',
      progress: `0/${actions.length}`,
      message: first.hint || '请正对镜头',
    })
    this.startCamera()
    this.startUpload()
    this.startTimer()
    } catch (err) {
      wx.showToast({ title: '网络错误', icon: 'none' })
      console.error('createSession failed:', err)
    }
  },

  startCamera() {
    this.ctx = wx.createCameraContext()
  },

  startUpload() {
    this.uploadTimer = setInterval(() => {
      this.captureAndUpload()
    }, 500)
  },

  stopUpload() {
    if (this.uploadTimer) {
      clearInterval(this.uploadTimer)
      this.uploadTimer = null
    }
  },

  startTimer() {
    this._timer = setInterval(() => {
      this.setData({ elapsed: this.data.elapsed + 1 })
    }, 1000)
  },

  captureAndUpload() {
    if (this.data.sessionStatus !== 'pending' || this.data.uploading) return
    this.ctx.takePhoto({
      quality: 'low',
      success: (res) => {
        wx.getFileSystemManager().readFile({
          filePath: res.tempImagePath,
          encoding: 'base64',
          success: (r) => {
            this.uploadFrame(r.data)
          },
        })
      },
    })
  },

  async uploadFrame(base64) {
    this.setData({ uploading: true })
    try {
      const res = await app.request('/liveness/enroll/upload', {
        session_token: this.data.sessionToken,
        frame: base64,
      })
      if (res.code !== 0) {
        this.setData({ message: res.message })
        return
      }
      const d = res.data
      this.setData({ message: d.message || '' })

      // 更新进度
      if (d.progress) this.setData({ progress: d.progress })

      // 动作完成
      if (d.action_completed && d.session_status === 'pending') {
        const idx = this.data.currentAction
        const stepStatus = [...this.data.stepStatus]
        stepStatus[idx] = 'done'
        if (idx + 1 < stepStatus.length) stepStatus[idx + 1] = 'active'
        const next = ACTION_MAP[d.current_action] || {}
        this.setData({
          stepStatus,
          currentAction: idx + 1,
          currentHint: next.hint || '',
          currentIcon: next.icon || '',
          message: (ACTION_MAP[this.data.actions[idx]]?.done || '完成') + '！' + (next.hint || ''),
        })
      }

      // 全部完成
      if (d.session_status === 'completed') {
        this.stopUpload()
        if (this._timer) {
          clearInterval(this._timer)
          this._timer = null
        }
        this.setData({ sessionStatus: 'completed', message: '所有动作已完成！人脸录入成功' })
        wx.vibrateShort()
        setTimeout(() => {
          wx.redirectTo({ url: '/pages/face-success/face-success' })
        }, 1500)
      }
    } catch (e) {
      this.setData({ message: '网络异常，请检查网络后重试' })
    } finally {
      this.setData({ uploading: false })
    }
  },

  onSkip() {
    wx.showModal({
      title: '跳过确认',
      content: '跳过后将无法使用动态活体核验，是否继续？',
      confirmText: '确认跳过',
      cancelText: '继续录入',
      success: (r) => {
        if (r.confirm) {
          this.stopUpload()
          app.request('/face/skip').then(() => {
            wx.navigateBack()
          })
        }
      },
    })
  },

  onRetry() {
    this.stopUpload()
    if (this._timer) {
      clearInterval(this._timer)
      this._timer = null
    }
    this.setData({ elapsed: 0, sessionStatus: 'pending' })
    this.createSession()
  },
})
