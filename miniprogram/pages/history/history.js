const api = require('../../utils/api')
const util = require('../../utils/util')
const app = getApp()

Page({
  data: {
    tasks: [],
    pageNum: 1,
    pageSize: 10,
    total: 0,
    hasMore: false,
    loading: false,
    // Filters
    classrooms: [],
    classroomNames: ['全部班级'],
    classroomIndex: 0,
    filterStart: '',
    filterEnd: ''
  },

  onLoad() {
    this.loadClassrooms()
  },

  goBack() {
    wx.navigateBack()
  },

  onShow() {
    this.setData({ pageNum: 1, tasks: [] })
    this.loadTasks()
  },

  onPullDownRefresh() {
    this.setData({ pageNum: 1, tasks: [] })
    this.loadTasks().then(() => {
      wx.stopPullDownRefresh()
    }).catch(() => {
      wx.stopPullDownRefresh()
    })
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMore()
    }
  },

  async loadClassrooms() {
    try {
      const res = await api.classroomList()
      const list = res.data || res.list || []
      const classrooms = Array.isArray(list) ? list : []
      const names = ['全部班级', ...classrooms.map(c => c.name)]
      this.setData({ classrooms, classroomNames: names })
    } catch (err) {
      console.error('Load classrooms failed:', err)
    }
  },

  async loadTasks() {
    if (this.data.loading) return
    this.setData({ loading: true })

    try {
      const params = {
        pageNum: this.data.pageNum,
        pageSize: this.data.pageSize
      }

      // Apply filters
      if (this.data.classroomIndex > 0) {
        const cls = this.data.classrooms[this.data.classroomIndex - 1]
        if (cls) params.classroom_id = cls.id
      }
      if (this.data.filterStart) {
        params.start_date = this.data.filterStart
      }
      if (this.data.filterEnd) {
        params.end_date = this.data.filterEnd
      }

      console.log('loadTasks params:', JSON.stringify(params))
      const res = await api.taskList(params)
      console.log('loadTasks 返回:', JSON.stringify(res))

      // 后端返回 data 直接是数组，或 data.list / data.records
      const rawData = res.data
      let list = []
      let total = 0
      if (Array.isArray(rawData)) {
        list = rawData
        total = res.totalNum || res.total || rawData.length
      } else if (rawData && typeof rawData === 'object') {
        list = rawData.list || rawData.records || rawData.tasks || []
        total = rawData.total || res.totalNum || list.length
      }

      // Process tasks
      const processed = list.map(item => {
        const statusInfo = util.statusMap[item.status] || { text: '未知', type: 'default' }
        const methodText = item.checkin_method || 'code'
        const methodLabel = util.methodMap[methodText] || methodText

        return {
          ...item,
          statusText: statusInfo.text,
          statusType: statusInfo.type,
          methodText: methodLabel,
          classroom_names: item.classroom_names || item.target_class || (item.classrooms ? item.classrooms.map(c => c.name).join('、') : '')
        }
      })

      const newTasks = this.data.pageNum === 1 ? processed : [...this.data.tasks, ...processed]

      this.setData({
        tasks: newTasks,
        total: total,
        hasMore: newTasks.length < total,
        loading: false
      })
    } catch (err) {
      console.error('Load tasks failed:', err)
      this.setData({ loading: false })
    }
  },

  loadMore() {
    this.setData({ pageNum: this.data.pageNum + 1 })
    this.loadTasks()
  },

  // Filter handlers
  onClassroomChange(e) {
    this.setData({ classroomIndex: parseInt(e.detail.value) })
    this.refreshList()
  },

  onFilterStartChange(e) {
    this.setData({ filterStart: e.detail.value })
    this.refreshList()
  },

  onFilterEndChange(e) {
    this.setData({ filterEnd: e.detail.value })
    this.refreshList()
  },

  refreshList() {
    this.setData({ pageNum: 1, tasks: [] })
    this.loadTasks()
  },

  // Actions
  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/task-detail/task-detail?id=' + id
    })
  },

  exportTask(e) {
    const id = e.currentTarget.dataset.id
    wx.showLoading({ title: '导出中...' })
    wx.request({
      url: app.globalData.baseUrl + '/task/exportTask',
      method: 'POST',
      data: { id: Number(id) },
      responseType: 'arraybuffer',
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + app.globalData.token,
        'token': app.globalData.token
      },
      success: (res) => {
        wx.hideLoading()
        if (res.statusCode === 200 && res.data) {
          const fs = wx.getFileSystemManager()
          const filePath = `${wx.env.USER_DATA_PATH}/task_${id}_export.csv`
          fs.writeFile({
            filePath,
            data: res.data,
            encoding: 'binary',
            success: () => {
              wx.openDocument({ filePath, showMenu: true })
              wx.showToast({ title: '导出成功', icon: 'success' })
            },
            fail: () => wx.showToast({ title: '保存失败', icon: 'none' })
          })
        } else {
          wx.showToast({ title: '导出失败', icon: 'none' })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '导出失败', icon: 'none' })
      }
    })
  },

  endTask(e) {
    const id = e.currentTarget.dataset.id
    const that = this
    wx.showModal({
      title: '确认结束',
      content: '确定要结束此签到任务吗？',
      confirmColor: '#115E59',
      success(res) {
        if (res.confirm) {
          that.doEndTask(id)
        }
      }
    })
  },

  async doEndTask(id) {
    try {
      await api.taskEnd({ id })
      wx.showToast({ title: '已结束', icon: 'success' })
      this.refreshList()
    } catch (err) {
      console.error('End task failed:', err)
    }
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
