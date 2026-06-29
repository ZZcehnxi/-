const api = require('../../utils/api')
const util = require('../../utils/util')
const app = getApp()

Page({
  data: {
    taskId: '',
    task: {},
    stats: {},
    students: [],
    loading: false,
    // 文字内容弹窗
    showTextModal: false,
    selectedStudent: '',
    selectedText: '',
    // 签到密码显示控制
    showPassword: false,
    passwordDots: '●●●●'
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ taskId: options.id })
      this.loadDetail()
      this.loadStats()
      this.loadRecords()
    }
  },

  goBack() {
    wx.navigateBack()
  },

  onShow() {
    if (this.data.taskId) {
      this.loadDetail()
      this.loadStats()
      this.loadRecords()
    }
  },

  async loadDetail() {
    this.setData({ loading: true })
    try {
      const res = await api.taskView({ id: this.data.taskId })
      const data = res.data || {}
      const task = data.task || data
      const statusInfo = util.statusMap[task.status] || { text: '未知', type: 'default' }
      const methodText = task.checkin_method || 'code'
      const methodLabel = util.methodMap[methodText] || methodText

      // 生成密码圆点（与密码位数一致）
      const checkinCode = task.checkin_code || ''
      const passwordDots = checkinCode ? '●'.repeat(checkinCode.length) : '●●●●'

      this.setData({
        task: {
          ...task,
          statusText: statusInfo.text,
          statusType: statusInfo.type,
          methodText: methodLabel,
          classroom_names: task.classroom_names || task.target_class || ''
        },
        passwordDots,
        showPassword: false,
        loading: false
      })
    } catch (err) {
      console.error('Load detail failed:', err)
      this.setData({ loading: false })
    }
  },

  async loadStats() {
    try {
      const res = await api.taskRealtimeStats({ id: this.data.taskId })
      const data = res.data || {}
      this.setData({
        stats: {
          checked: data.checked || data.checked_count || data.signed || 0,
          late: data.late || data.late_count || 0,
          absent: data.absent || data.absent_count || data.unsigned || 0,
          leave: data.leave || data.leave_count || 0
        }
      })
    } catch (err) {
      console.error('Load stats failed:', err)
    }
  },

  // 查看学生文字打卡内容
  viewText(e) {
    const { name, text } = e.currentTarget.dataset
    this.setData({
      showTextModal: true,
      selectedStudent: name || '学生',
      selectedText: text || '无内容'
    })
  },

  hideTextModal() {
    this.setData({ showTextModal: false })
  },

  preventBubble() {},

  // 切换密码显示/隐藏
  togglePassword() {
    this.setData({ showPassword: !this.data.showPassword })
  },

  // 加载签到记录列表（学生明细）
  async loadRecords() {
    try {
      const res = await api.recordList({ pageNum: 1, pageSize: 200, task_id: Number(this.data.taskId) })
      const data = res.data
      const list = Array.isArray(data) ? data : (data && data.list) || []
      const students = list.map(item => {
        const checkinStatus = util.checkinStatusMap[item.status] || { text: '未知', type: 'default' }
        return {
          ...item,
          name: item.student_name || item.name || '-',
          student_no: item.student_no || item.student_id || '-',
          statusText: checkinStatus.text,
          statusType: checkinStatus.type
        }
      })
      this.setData({ students })
    } catch (err) {
      console.error('Load records failed:', err)
    }
  },

  // Mark student (make-up sign)
  markStudent(e) {
    const studentId = e.currentTarget.dataset.studentId
    const name = e.currentTarget.dataset.name
    const that = this

    wx.showModal({
      title: '确认补签',
      content: `确定要为 ${name} 补签吗？`,
      confirmColor: '#115E59',
      success(res) {
        if (res.confirm) {
          that.doMark(studentId)
        }
      }
    })
  },

  async doMark(studentId) {
    wx.showLoading({ title: '处理中...' })
    try {
      const res = await api.taskMark({
        task_id: Number(this.data.taskId),
        student_id: Number(studentId),
        status: 'checked'
      })
      wx.hideLoading()
      if (res && res.code === 0) {
        wx.showToast({ title: '补签成功', icon: 'success' })
        this.loadDetail()
        this.loadStats()
        this.loadRecords()
      } else {
        wx.showToast({ title: (res && res.message) || '补签失败', icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '网络错误', icon: 'none' })
      console.error('Mark failed:', err)
    }
  },

  revokeRecord(e) {
    const recordId = e.currentTarget.dataset.recordId
    const name = e.currentTarget.dataset.name
    wx.showModal({
      title: '撤销确认',
      content: `确定要撤销 ${name} 的补签记录吗？`,
      confirmColor: '#E57373',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' })
          api.taskRevoke({ record_id: Number(recordId) }).then((res) => {
            wx.hideLoading()
            if (res && res.code === 0) {
              wx.showToast({ title: '已撤销', icon: 'success' })
              this.loadDetail()
              this.loadStats()
              this.loadRecords()
            } else {
              wx.showToast({ title: (res && res.message) || '撤销失败', icon: 'none' })
            }
          }).catch((err) => {
            wx.hideLoading()
            wx.showToast({ title: '网络错误', icon: 'none' })
            console.error('Revoke failed:', err)
          })
        }
      }
    })
  },

  // Export — 后端直接返回 CSV 文件流，需用 wx.request + arraybuffer 处理
  exportTask() {
    wx.showLoading({ title: '导出中...' })
    wx.request({
      url: app.globalData.baseUrl + '/task/exportTask',
      method: 'POST',
      data: { id: Number(this.data.taskId) },
      responseType: 'arraybuffer',
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + app.globalData.token,
        'token': app.globalData.token
      },
      success: (res) => {
        wx.hideLoading()
        if (res.statusCode === 200 && res.data) {
          // 保存为临时文件再打开
          const fs = wx.getFileSystemManager()
          const filePath = `${wx.env.USER_DATA_PATH}/task_${this.data.taskId}_export.csv`
          fs.writeFile({
            filePath,
            data: res.data,
            encoding: 'binary',
            success: () => {
              wx.openDocument({
                filePath,
                showMenu: true,
                success: () => {
                  wx.showToast({ title: '导出成功', icon: 'success' })
                },
                fail: () => {
                  wx.showToast({ title: '文件已保存', icon: 'success' })
                }
              })
            },
            fail: (err) => {
              console.error('写入文件失败:', err)
              wx.showToast({ title: '保存失败', icon: 'none' })
            }
          })
        } else {
          wx.showToast({ title: `导出失败(${res.statusCode})`, icon: 'none' })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        console.error('Export failed:', err)
        wx.showToast({ title: '导出失败', icon: 'none' })
      }
    })
  },

  // Remind unsigned students
  remindUnsigned() {
    const that = this
    wx.showModal({
      title: '提醒确认',
      content: '确定要向所有未签到的学生发送提醒通知吗？',
      confirmColor: '#115E59',
      async success(res) {
        if (res.confirm) {
          wx.showLoading({ title: '发送中...' })
          try {
            await api.remind({ task_id: Number(that.data.taskId) })
            wx.hideLoading()
            wx.showToast({ title: '提醒已发送', icon: 'success' })
          } catch (err) {
            wx.hideLoading()
            console.error('Remind failed:', err)
          }
        }
      }
    })
  }
})
