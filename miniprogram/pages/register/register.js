const app = getApp()

const RE_PHONE = /^1[3-9]\d{9}$/
const RE_EMAIL = /^[\w.+-]+@[\w-]+\.[\w.-]+$/
const RE_NO = /^[A-Za-z0-9]{4,20}$/

Page({
  data: {
    currentStep: 1,
    form: {
      role: 'student',
      name: '',
      username: '',
      password: '',
      student_id: '',
      phone: '',
      teacher_id: '',
      department: '',
      email: '',
      code: '',
    },
    // 输入框焦点状态
    focusName: false,
    focusUser: false,
    focusPwd: false,
    focusSid: false,
    focusPhone: false,
    focusTid: false,
    focusDept: false,
    focusEmail: false,
    focusCode: false,
    // 其他状态
    counting: 0,
    sending: false,
    loading: false,
    agreed: false,
  },

  // 返回
  goBack() {
    wx.navigateBack()
  },

  // 返回登录
  goLogin() {
    wx.navigateBack()
  },

  // 设置角色
  setRole(e) {
    this.setData({ 'form.role': e.currentTarget.dataset.v })
  },

  // 统一输入处理
  onInput(e) {
    const key = e.currentTarget.dataset.k
    this.setData({ [`form.${key}`]: e.detail.value })
  },

  // 下一步
  nextStep() {
    const step = this.data.currentStep
    if (step === 1) {
      this.setData({ currentStep: 2 })
    } else if (step === 2) {
      const err = this._validateStep2()
      if (err) {
        wx.showToast({ title: err, icon: 'none' })
        return
      }
      this.setData({ currentStep: 3 })
      this.onSendCode()
    }
  },

  // 上一步
  prevStep() {
    this.setData({ currentStep: this.data.currentStep - 1 })
  },

  // 验证步骤2
  _validateStep2() {
    const f = this.data.form
    if (!f.name) return '请填写姓名'
    if (f.username.length < 3) return '账号至少3位'
    if (f.password.length < 6) return '密码至少6位'

    if (f.role === 'student') {
      if (!RE_NO.test(f.student_id)) return '学号格式不正确'
      if (!RE_PHONE.test(f.phone)) return '手机号格式不正确'
    } else {
      if (!RE_NO.test(f.teacher_id)) return '工号格式不正确'
      if (!f.department) return '请填写部门'
      if (!RE_EMAIL.test(f.email)) return '邮箱格式不正确'
    }
    return null
  },

  // 验证目标
  _verifyTarget() {
    return this.data.form.role === 'student' ? this.data.form.phone : this.data.form.email
  },

  // 发送验证码
  async onSendCode() {
    const role = this.data.form.role
    const target = this._verifyTarget()

    if (!target) {
      wx.showToast({ title: role === 'student' ? '请先填写手机号' : '请先填写邮箱', icon: 'none' })
      return
    }

    this.setData({ sending: true })
    try {
      const res = await app.request('/auth/sendCode', { target, scene: 'register' })
      if (res.code === 0) {
        if (res.data.dev_code) {
          this.setData({ 'form.code': res.data.dev_code })
          wx.showToast({ title: '验证码已发送(已自动填充)', icon: 'none' })
        } else {
          wx.showToast({ title: '验证码已发送', icon: 'success' })
        }
        this._startCounting()
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } catch (e) {
      wx.showToast({ title: '发送失败', icon: 'none' })
    } finally {
      this.setData({ sending: false })
    }
  },

  // 倒计时
  _startCounting() {
    this.setData({ counting: 60 })
    const timer = setInterval(() => {
      const c = this.data.counting - 1
      this.setData({ counting: c })
      if (c <= 0) clearInterval(timer)
    }, 1000)
  },

  // 切换同意状态
  toggleAgree() {
    this.setData({ agreed: !this.data.agreed })
  },

  // 提交注册
  async onSubmit() {
    if (!this.data.agreed) {
      wx.showToast({ title: '请同意用户协议', icon: 'none' })
      return
    }

    const f = this.data.form
    if (!f.code) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }

    this.setData({ loading: true })
    try {
      const res = await app.request('/auth/register', this.data.form)
      if (res.code === 0) {
        wx.showToast({ title: '注册成功，正在登录...', icon: 'success' })
        // 自动登录
        await this._autoLogin()
      } else {
        wx.showToast({ title: res.message, icon: 'none' })
      }
    } catch (e) {
      wx.showToast({ title: '注册失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 自动登录
  async _autoLogin() {
    const f = this.data.form
    try {
      const loginRes = await app.request('/auth/login', {
        username: f.username,
        password: f.password
      })
      if (loginRes.code === 0) {
        // 保存登录信息
        app.saveLogin(loginRes.data.token, loginRes.data.user)
        // 根据角色跳转到对应首页
        const role = loginRes.data.user.role
        if (role === 'student') {
          wx.reLaunch({ url: '/pages/student-home/student-home' })
        } else if (role === 'teacher') {
          wx.reLaunch({ url: '/pages/personal/personal' })
        } else {
          wx.reLaunch({ url: '/pages/student-home/student-home' })
        }
      } else {
        wx.showToast({ title: '自动登录失败，请手动登录', icon: 'none' })
        setTimeout(() => {
          wx.navigateBack({ delta: 2 })
        }, 2000)
      }
    } catch (e) {
      wx.showToast({ title: '登录失败，请手动登录', icon: 'none' })
      setTimeout(() => {
        wx.navigateBack({ delta: 2 })
      }, 2000)
    }
  },
})
