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
    requirement: '',
    startDate: '', startTime: '',
    endDate: '', endTime: '',
    classrooms: [],
    selectedClassrooms: [],
    publishing: false
  },

  onLoad() { this.initDefaultTime() },

  goBack() { wx.navigateBack() },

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

      // 只筛选文字打卡方式的任务，且仅显示进行中的
      const allTasks = list
        .filter(item => item.checkin_method === 'text')
        .map(item => {
          const statusInfo = util.statusMap[item.status] || { text: '未知', type: 'default' }
          return {
            ...item,
            statusText: statusInfo.text,
            statusType: statusInfo.type,
            requirementPreview: (item.checkin_requirement || '').slice(0, 50),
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
        (t.title || '').toLowerCase().includes(kw)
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
      requirement: '',
      selectedClassrooms: [],
      classrooms: this.data.classrooms.map(c => ({ ...c, isSelected: false }))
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
  onRequirementInput(e) { this.setData({ requirement: e.detail.value }) },
  onStartDateChange(e) { this.setData({ startDate: e.detail.value }) },
  onStartTimeChange(e) { this.setData({ startTime: e.detail.value }) },
  onEndDateChange(e) { this.setData({ endDate: e.detail.value }) },
  onEndTimeChange(e) { this.setData({ endTime: e.detail.value }) },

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

  // ===== 发布 =====
  async publish() {
    const { title, requirement, startDate, startTime, endDate, endTime, selectedClassrooms } = this.data
    if (!title.trim()) return wx.showToast({ title: '请输入标题', icon: 'none' })
    if (!requirement.trim()) return wx.showToast({ title: '请输入打卡要求', icon: 'none' })
    if (requirement.trim().length < 10) return wx.showToast({ title: '打卡要求不少于10个字', icon: 'none' })
    if (selectedClassrooms.length === 0) return wx.showToast({ title: '请选择班级', icon: 'none' })

    const startAt = `${startDate} ${startTime}:00`
    const endAt = `${endDate} ${endTime}:00`
    if (new Date(endAt) <= new Date(startAt)) return wx.showToast({ title: '结束时间须晚于开始', icon: 'none' })

    const postData = {
      title: title.trim(),
      type: 'single',
      checkin_method: 'text',
      checkin_requirement: requirement.trim(),
      start_time: startAt,
      end_time: endAt,
      classroom_ids: selectedClassrooms.map(id => Number(id))
    }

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
    const title = e.currentTarget.dataset.title || '文字打卡'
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

  goTextHistory() {
    wx.navigateTo({ url: '/pages/text-history/text-history' })
  }
})
