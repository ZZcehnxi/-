const app = getApp()

Page({
  data: {
    scenes: [
      { key: 'dorm', name: '查寝' },
      { key: 'class', name: '上课' },
      { key: 'intern', name: '实习' },
      { key: 'general', name: '通用' },
    ],
    scene: 'general',
    modes: [
      { key: 'both', name: '定位+人脸', tip: '最严格，适合正常打卡' },
      { key: 'gps', name: '仅定位', tip: '只校验地理位置' },
      { key: 'face', name: '仅人脸', tip: '只校验人脸相似度' },
    ],
    mode: 'both',
    hasFace: false,
    photoPath: '',
    photoBase64: '',
    lat: null,
    lng: null,
    locText: '',
    logText: '',
    enrolling: false,
    punching: false,
    result: null,
    punchHistory: [],
  },

  onLoad() {
    this.checkFaceStatus()
    this.getLocation()
    this.loadPunchHistory()
  },

  onShow() {
    this.loadPunchHistory()
  },

  checkFaceStatus() {
    app.request('/punch/faceStatus').then(res => {
      if (res.code === 0) this.setData({ hasFace: res.data.has_face })
    })
  },

  getLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          lat: res.latitude,
          lng: res.longitude,
          locText: `${res.latitude.toFixed(5)}, ${res.longitude.toFixed(5)}`,
        })
      },
      fail: () => {
        this.setData({ locText: '定位失败，请授权位置权限' })
        wx.showToast({ title: '需要定位权限', icon: 'none' })
      },
    })
  },

  selectScene(e) {
    this.setData({ scene: e.currentTarget.dataset.key, result: null })
  },

  selectMode(e) {
    this.setData({ mode: e.currentTarget.dataset.key, result: null })
  },

  onLogInput(e) {
    this.setData({ logText: e.detail.value })
  },

  refreshLocation() {
    this.setData({ locText: '定位刷新中...' })
    this.getLocation()
  },

  takePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      camera: 'front',
      sizeType: ['compressed'],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath
        wx.getFileSystemManager().readFile({
          filePath: path,
          encoding: 'base64',
          success: (r) => {
            this.setData({ photoPath: path, photoBase64: r.data, result: null })
          },
          fail: () => wx.showToast({ title: '读取照片失败', icon: 'none' }),
        })
      },
    })
  },

  chooseFromAlbum() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      sizeType: ['compressed'],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath
        wx.getFileSystemManager().readFile({
          filePath: path,
          encoding: 'base64',
          success: (r) => {
            this.setData({ photoPath: path, photoBase64: r.data, result: null })
          },
          fail: () => wx.showToast({ title: '读取照片失败', icon: 'none' }),
        })
      },
    })
  },

  clearPhoto() {
    this.setData({ photoPath: '', photoBase64: '', result: null })
  },

  enrollFace() {
    if (!this.data.photoBase64) {
      return wx.showToast({ title: '请先拍照或从相册选择', icon: 'none' })
    }
    this.setData({ enrolling: true })
    app.request('/punch/enrollFace', { image: this.data.photoBase64 })
      .then(res => {
        if (res.code === 0) {
          this.setData({ hasFace: true })
          wx.showToast({ title: '人脸录入成功', icon: 'success' })
        } else {
          wx.showToast({ title: res.message || '录入失败', icon: 'none' })
        }
      })
      .catch(() => wx.showToast({ title: '录入失败', icon: 'none' }))
      .finally(() => this.setData({ enrolling: false }))
  },

  doPunch() {
    const mode = this.data.mode
    const needFace = mode === 'both' || mode === 'face'
    const needGps = mode === 'both' || mode === 'gps'

    if (needFace && !this.data.photoBase64) {
      return wx.showToast({ title: '请先拍照或从相册选择', icon: 'none' })
    }
    if (needGps && this.data.lat === null) {
      this.getLocation()
      return wx.showToast({ title: '正在获取定位，请重试', icon: 'none' })
    }

    this.setData({ punching: true, result: null })
    app.request('/punch/do', {
      scene: this.data.scene,
      mode,
      lat: needGps ? this.data.lat : null,
      lng: needGps ? this.data.lng : null,
      face_image: needFace ? this.data.photoBase64 : '',
      log: this.data.logText,
    })
      .then(res => {
        const ok = res.code === 0
        const d = res.data || {}
        this.setData({
          result: {
            ok,
            msg: res.message || (ok ? '打卡成功' : '打卡失败'),
            scene: this.data.scene,
            mode,
            distance: d.distance != null ? Math.round(d.distance) : null,
            similarity: d.face_similarity != null ? Math.round(d.face_similarity * 100) : null,
          },
        })
        wx.showToast({ title: ok ? '打卡成功' : '打卡失败', icon: ok ? 'success' : 'none' })
        this.loadPunchHistory()
      })
      .catch(() => wx.showToast({ title: '打卡失败', icon: 'none' }))
      .finally(() => this.setData({ punching: false }))
  },

  loadPunchHistory() {
    app.request('/punch/myList', { pageNum: 1, pageSize: 5 }).then(res => {
      if (res.code === 0) this.setData({ punchHistory: res.data || [] })
    })
  },

  previewImage() {
    if (!this.data.photoPath) return
    wx.previewImage({ urls: [this.data.photoPath], current: this.data.photoPath })
  },

  goHistory() {
    wx.navigateTo({ url: '/pages/student-records/student-records' })
  },
})
