const api = require('../../utils/api')
const util = require('../../utils/util')
const app = getApp()

Page({
  data: {
    // 任务列表
    allTasks: [],
    filteredTasks: [],
    keyword: '',
    loading: false,

    // 发布表单
    showForm: false,
    title: '',
    startDate: '', startTime: '',
    endDate: '', endTime: '',
    classrooms: [],
    selectedClassrooms: [],
    methods: [
      { value: 'normal', label: '普通签到', icon: '✅', isSelected: false },
      { value: 'code', label: '签到码', icon: '📝', isSelected: false },
      { value: 'gps', label: '定位', icon: '📍', isSelected: false },
      { value: 'face', label: '人脸识别', icon: '😊', isSelected: false },
      { value: 'both', label: '定位+人脸', icon: '🔐', isSelected: false }
    ],
    selectedMethods: [],
    showRange: false,
    showCodeInput: false,
    checkinCode: '',
    rangeOptions: [
      { value: 50, label: '50米' },
      { value: 100, label: '100米' },
      { value: 150, label: '150米' },
      { value: 200, label: '200米' }
    ],
    rangeIndex: 0,
    publishing: false,

    // 地图选点
    showMap: false,
    mapLat: 26.8803,
    mapLng: 112.5152,
    mapScale: 16,
    markers: [],
    circles: []
  },

  onLoad() { this.initDefaultTime() },

  onShow() {
    this.loadTasks()
    this.loadClassrooms()
    this.startAutoRefresh()
  },

  onHide() { this.stopAutoRefresh() },
  onUnload() { this.stopAutoRefresh() },

  onPullDownRefresh() {
    this.loadTasks().finally(() => wx.stopPullDownRefresh())
  },

  initDefaultTime() {
    const now = new Date()
    const p = n => String(n).padStart(2, '0')
    const end = new Date(now.getTime() + 3600000)
    this.setData({
      startDate: `${now.getFullYear()}-${p(now.getMonth()+1)}-${p(now.getDate())}`,
      startTime: `${p(now.getHours())}:${p(now.getMinutes())}`,
      endDate: `${end.getFullYear()}-${p(end.getMonth()+1)}-${p(end.getDate())}`,
      endTime: `${p(end.getHours())}:${p(end.getMinutes())}`
    })
  },

  // ===== 加载任务 =====
  async loadTasks() {
    this.setData({ loading: true })
    try {
      const res = await api.taskList({ pageNum: 1, pageSize: 50 })
      const data = res.data
      const list = Array.isArray(data) ? data : (data && data.list) || []

      // 处理显示信息
      const allTasks = list.map(item => {
        const statusInfo = util.statusMap[item.status] || { text: '未知', type: 'default' }
        const methodLabel = util.methodMap[item.checkin_method] || item.checkin_method || '普通签到'
        return {
          ...item,
          statusText: statusInfo.text,
          statusType: statusInfo.type,
          methodText: methodLabel,
          timeRange: `${(item.start_time || '').slice(11, 16)} - ${(item.end_time || '').slice(11, 16)}`,
          classroom_names: item.classroom_names || item.target_class || '',
          signed: item.signed_count || item.signed || 0,
          unsigned: item.unsigned_count || item.unsigned || 0,
          total: item.total_students || item.total || 0
        }
      })

      // 只保留进行中(active)的任务
      const activeTasks = allTasks.filter(t => t.status === 'active')

      this.setData({ allTasks: activeTasks })
      this.applyFilter()

      // 加载实时统计
      activeTasks.forEach(t => {
        api.taskRealtimeStats({ id: t.id }).then(statsRes => {
          const s = statsRes.data || {}
          const idx = this.data.allTasks.findIndex(x => x.id === t.id)
          if (idx > -1) {
            const key = `allTasks[${idx}].signed`
            const key2 = `allTasks[${idx}].unsigned`
            const key3 = `allTasks[${idx}].total`
            this.setData({
              [key]: s.signed_count || s.checked_count || 0,
              [key2]: s.unsigned_count || 0,
              [key3]: s.total_students || 0
            })
            this.applyFilter()
          }
        }).catch(() => {})
      })
    } catch (err) {
      console.error('加载任务失败:', err)
    } finally {
      this.setData({ loading: false })
    }
  },

  // ===== 搜索过滤 =====
  onSearch(e) {
    this.setData({ keyword: e.detail.value })
    this.applyFilter()
  },

  applyFilter() {
    const kw = this.data.keyword.trim().toLowerCase()
    let list = this.data.allTasks
    if (kw) {
      list = list.filter(t =>
        (t.title || '').toLowerCase().includes(kw) ||
        (t.classroom_names || '').toLowerCase().includes(kw)
      )
    }
    this.setData({ filteredTasks: list })
  },

  // ===== 自动刷新 =====
  startAutoRefresh() {
    this.stopAutoRefresh()
    this._refreshTimer = setInterval(() => this.loadTasks(), 8000)
  },

  stopAutoRefresh() {
    if (this._refreshTimer) {
      clearInterval(this._refreshTimer)
      this._refreshTimer = null
    }
  },

  // ===== 发布表单 =====
  showCreateForm() {
    this.initDefaultTime()
    this.setData({
      showForm: true,
      title: '',
      selectedClassrooms: [],
      selectedMethods: [],
      showRange: false,
      showCodeInput: false,
      checkinCode: '',
      showMap: false,
      mapLat: 26.8803,
      mapLng: 112.5152,
      markers: [],
      circles: [],
      classrooms: this.data.classrooms.map(c => ({ ...c, isSelected: false })),
      methods: this.data.methods.map(m => ({ ...m, isSelected: false }))
    })
  },

  hideForm() { this.setData({ showForm: false }) },
  preventBubble() {},

  async loadClassrooms() {
    try {
      const res = await api.classroomList()
      const data = res.data
      const list = Array.isArray(data) ? data : (data && data.list) || []
      this.setData({ classrooms: list })
    } catch (e) { console.error(e) }
  },

  onTitleInput(e) { this.setData({ title: e.detail.value }) },
  onStartDateChange(e) { this.setData({ startDate: e.detail.value }) },
  onStartTimeChange(e) { this.setData({ startTime: e.detail.value }) },
  onEndDateChange(e) { this.setData({ endDate: e.detail.value }) },
  onEndTimeChange(e) { this.setData({ endTime: e.detail.value }) },
  onCodeInput(e) { this.setData({ checkinCode: e.detail.value }) },

  toggleClassroom(e) {
    const id = e.currentTarget.dataset.id
    let list = [...this.data.selectedClassrooms]
    const idx = list.indexOf(id)
    if (idx > -1) list.splice(idx, 1)
    else list.push(id)
    const classrooms = this.data.classrooms.map(c => ({
      ...c, isSelected: list.indexOf(c.id) > -1
    }))
    this.setData({ selectedClassrooms: list, classrooms })
  },

  toggleMethod(e) {
    const value = e.currentTarget.dataset.value
    const current = this.data.selectedMethods[0]
    const next = current === value ? '' : value
    const list = next ? [next] : []
    const methods = this.data.methods.map(m => ({ ...m, isSelected: m.value === next }))
    const isGps = next === 'gps' || next === 'both'
    this.setData({
      selectedMethods: list, methods,
      showRange: isGps,
      showCodeInput: next === 'code',
      showMap: isGps
    })
    // 选择定位方式时，自动获取当前位置作为默认中心
    if (isGps) {
      this.getCurrentLocation()
    }
  },

  // 获取当前定位作为地图中心
  getCurrentLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const lat = res.latitude
        const lng = res.longitude
        const radius = this.data.rangeOptions[this.data.rangeIndex].value
        this.setData({
          mapLat: lat,
          mapLng: lng,
          markers: [{
            id: 1,
            latitude: lat,
            longitude: lng,
            width: 30,
            height: 30,
            callout: {
              content: '签到中心',
              color: '#115E59',
              fontSize: 12,
              borderRadius: 6,
              padding: 6,
              display: 'ALWAYS'
            }
          }],
          circles: [{
            latitude: lat,
            longitude: lng,
            radius: radius,
            color: '#115E5920',
            fillColor: '#115E5918',
            strokeWidth: 2,
            strokeColor: '#115E59'
          }]
        })
      },
      fail: () => {
        wx.showToast({ title: '获取定位失败，请手动选点', icon: 'none' })
      }
    })
  },

  // 地图点击选点
  onMapTap(e) {
    const { latitude, longitude } = e.detail
    if (!latitude) return
    const radius = this.data.rangeOptions[this.data.rangeIndex].value
    this.setData({
      mapLat: latitude,
      mapLng: longitude,
      markers: [{
        id: 1,
        latitude,
        longitude,
        width: 30,
        height: 30,
        callout: {
          content: '签到中心',
          color: '#115E59',
          fontSize: 12,
          borderRadius: 6,
          padding: 6,
          display: 'ALWAYS'
        }
      }],
      circles: [{
        latitude,
        longitude,
        radius: radius,
        color: '#115E5920',
        fillColor: '#115E5918',
        strokeWidth: 2,
        strokeColor: '#115E59'
      }]
    })
  },

  // 坐标轴点击选择范围
  onRangeTap(e) {
    const idx = e.currentTarget.dataset.index
    this.onRangeChange({ detail: { value: idx } })
  },

  // 范围改变时更新圆圈
  onRangeChange(e) {
    const idx = parseInt(e.detail.value)
    const radius = this.data.rangeOptions[idx].value
    this.setData({
      rangeIndex: idx,
      circles: [{
        latitude: this.data.mapLat,
        longitude: this.data.mapLng,
        radius: radius,
        color: '#115E5920',
        fillColor: '#115E5918',
        strokeWidth: 2,
        strokeColor: '#115E59'
      }]
    })
  },

  // ===== 发布 =====
  async publish() {
    const { title, startDate, startTime, endDate, endTime, selectedClassrooms, selectedMethods, rangeOptions, rangeIndex } = this.data
    if (!title.trim()) return wx.showToast({ title: '请输入标题', icon: 'none' })
    if (selectedClassrooms.length === 0) return wx.showToast({ title: '请选择班级', icon: 'none' })
    if (selectedMethods.length === 0) return wx.showToast({ title: '请选择方式', icon: 'none' })
    if (selectedMethods[0] === 'code' && !this.data.checkinCode) return wx.showToast({ title: '请输入签到码', icon: 'none' })

    const startAt = `${startDate} ${startTime}:00`
    const endAt = `${endDate} ${endTime}:00`
    if (new Date(endAt) <= new Date(startAt)) return wx.showToast({ title: '结束时间须晚于开始', icon: 'none' })

    const method = selectedMethods[0]
    const isGps = method === 'gps' || method === 'both'
    const postData = {
      title: title.trim(), type: 'single', checkin_method: method,
      start_time: startAt, end_time: endAt,
      classroom_ids: selectedClassrooms.map(id => Number(id)),
      location_radius: isGps ? rangeOptions[rangeIndex].value : 200,
      location_lat: isGps ? this.data.mapLat : undefined,
      location_lng: isGps ? this.data.mapLng : undefined
    }
    if (method === 'code') postData.checkin_code = this.data.checkinCode
    Object.keys(postData).forEach(k => postData[k] === undefined && delete postData[k])

    this.setData({ publishing: true })
    try {
      await api.taskAdd(postData)
      wx.showToast({ title: '发布成功', icon: 'success' })
      this.setData({ showForm: false, publishing: false })
      this.loadTasks()
    } catch (err) {
      console.error(err)
      this.setData({ publishing: false })
    }
  },

  // ===== 操作 =====
  viewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/task-detail/task-detail?id=' + id })
  },

  endTask(e) {
    const id = e.currentTarget.dataset.id
    const title = e.currentTarget.dataset.title || '签到'
    wx.showModal({
      title: '确认结束',
      content: `确定结束「${title}」吗？`,
      confirmColor: '#115E59',
      success: (res) => {
        if (res.confirm) {
          api.taskEnd({ id }).then(() => {
            wx.showToast({ title: '已结束', icon: 'success' })
            this.loadTasks()
          })
        }
      }
    })
  },

  goTextPublish() {
    wx.navigateTo({ url: '/pages/text-publish/text-publish' })
  },

  goPublish() {
    wx.navigateTo({ url: '/pages/publish/publish' })
  },

  goHistory() {
    wx.navigateTo({ url: '/pages/history/history' })
  },

  goPersonal() {
    wx.navigateTo({ url: '/pages/personal/personal' })
  },

  goPage(e) {
    const url = e.currentTarget.dataset.url
    wx.navigateTo({ url })
  },
})
