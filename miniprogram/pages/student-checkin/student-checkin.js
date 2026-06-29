const app = getApp()

Page({
  data: {
    taskId: null,
    title: '',
    method: 'code',   // code / gps / photo / face / both / text
    code: '',
    lat: null,
    lng: null,
    locText: '',
    photoPath: '',
    photoBase64: '',
    hasFace: false,
    loading: false,
    result: null,
    step: 'ready',
    textContent: '',
    requirement: '',
    alreadySigned: false,
  },

  onLoad(opt) {
    const taskId = Number(opt.id)
    if (!taskId || isNaN(taskId)) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }
    const method = opt.method || 'code'
    this.setData({
      taskId,
      title: decodeURIComponent(opt.title || '签到'),
      method,
    })
    if (method === 'gps' || method === 'both') this.getLocation()
    if (method === 'face' || method === 'both') this.checkFace()
    if (method === 'text') {
      this.loadTaskRequirement()
      this.checkAlreadySigned()
    }
    if (method === 'normal') {
      this.checkAlreadySigned()
    }
  },

  async checkAlreadySigned() {
    // 通过查询自己的记录来判断是否已签到
    const res = await app.request('/record/myList', { pageNum: 1, pageSize: 50 })
    if (res.code === 0 && res.data) {
      const record = (res.data || []).find(r => r.task_id === this.data.taskId)
      if (record && (record.status === 'checked' || record.status === 'late')) {
        this.setData({
          alreadySigned: true,
          signedStatus: record.status,
          step: 'done',
          result: {
            ok: true,
            msg: record.status === 'late' ? '你已签到（迟到）' : '你已签到，无需重复签到',
          },
        })
      }
    }
  },

  loadTaskRequirement() {
    app.request('/task/view', { id: this.data.taskId }).then(res => {
      if (res.code === 0 && res.data) {
        this.setData({ requirement: res.data.checkin_requirement || '' })
      }
    })
  },

  onTextInput(e) {
    this.setData({ textContent: e.detail.value })
  },

  checkFace() {
    app.request('/punch/faceStatus').then(res => {
      if (res.code === 0) this.setData({ hasFace: res.data.has_face })
    })
  },

  getLocation() {
    this.setData({ step: 'locating' })
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          lat: res.latitude, lng: res.longitude,
          locText: `${res.latitude.toFixed(5)}, ${res.longitude.toFixed(5)}`,
          step: 'ready',
        })
      },
      fail: () => {
        this.setData({ locText: '定位失败', step: 'ready' })
      },
    })
  },

  takePhoto() {
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['camera'],
      camera: 'front', sizeType: ['compressed'],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath
        wx.getFileSystemManager().readFile({
          filePath: path, encoding: 'base64',
          success: (r) => this.setData({ photoPath: path, photoBase64: r.data }),
        })
      },
    })
  },

  async onSubmit() {
    const { taskId, method, code, lat, lng, photoBase64, textContent } = this.data

    // 校验
    if ((method === 'code') && !code) {
      return wx.showToast({ title: '请输入签到码', icon: 'none' })
    }
    if ((method === 'gps' || method === 'both') && lat === null) {
      this.getLocation()
      return wx.showToast({ title: '正在获取定位，请重试', icon: 'none' })
    }
    if ((method === 'face' || method === 'both') && !photoBase64) {
      return wx.showToast({ title: '请先拍照', icon: 'none' })
    }
    if (method === 'text') {
      if (!textContent.trim()) return wx.showToast({ title: '请输入打卡内容', icon: 'none' })
      if (textContent.trim().length < 10) return wx.showToast({ title: '打卡内容不少于10个字', icon: 'none' })
    }

    this.setData({ loading: true, result: null, step: 'submitting' })

    try {
      let res
      if (method === 'face' || method === 'both') {
        // 人脸签到 → 走 /punch/do
        const mode = method === 'both' ? 'both' : 'face'
        res = await app.request('/punch/do', {
          scene: 'class', mode,
          lat: lat, lng: lng,
          face_image: photoBase64,
        })
      } else {
        // 普通签到 → 走 /record/checkin
        const params = { task_id: taskId }
        if (code) params.code = code
        if (lat !== null) { params.gps_lat = lat; params.gps_lng = lng }
        if (photoBase64) params.photo = photoBase64
        if (textContent) params.text_content = textContent.trim()
        res = await app.request('/record/checkin', params)
      }

      if (res.code === 0) {
        const data = res.data || {}
        const msg = data.message || (data.status === 'late' ? '签到成功（迟到）' : '签到成功')
        this.setData({ result: { ok: true, msg, data }, step: 'done' })
        wx.showToast({ title: '签到成功', icon: 'success' })
      } else {
        this.setData({ result: { ok: false, msg: res.message }, step: 'ready' })
      }
    } catch (e) {
      this.setData({ result: { ok: false, msg: '网络错误' }, step: 'ready' })
    } finally {
      this.setData({ loading: false })
    }
  },

  goBack() {
    wx.navigateBack()
  },
})
