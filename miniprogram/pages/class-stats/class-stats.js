const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    classes: [],
    selectedClassId: null,
    stats: {},
    trendData: [],
    distribution: [],
    alertStudents: [],
  },

  onLoad() {
    this.loadClasses()
  },

  onReady() {
    this.drawTrendLine()
  },

  onShow() {
    if (this.data.selectedClassId) {
      this.loadData()
    }
  },

  goBack() { wx.navigateBack() },

  async loadClasses() {
    try {
      // 老师用 classroomList，学生用 classroomMyClasses
      const userInfo = app.globalData.user || {}
      const isTeacher = userInfo.role === 'teacher' || userInfo.role === 'admin'
      const res = isTeacher
        ? await api.classroomList({ pageSize: 50 })
        : await api.classroomMyClasses()

      if (res.code === 0 && res.data) {
        const classes = res.data.list || res.data || []
        this.setData({ classes })
        if (classes.length > 0) {
          this.setData({ selectedClassId: classes[0].id })
          this.loadData()
        }
      }
    } catch (e) {
      console.error('加载班级失败', e)
    }
  },

  switchClass(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ selectedClassId: id })
    this.loadData()
  },

  async loadData() {
    const classId = this.data.selectedClassId
    if (!classId) return

    wx.showLoading({ title: '加载中...' })
    try {
      // 调用班级维度统计
      const res = await api.statsDimension({ dimension: 'class' })
      if (res.code === 0 && res.data && res.data.rows) {
        // 找到当前班级的数据
        const className = this.data.classes.find(c => c.id === classId)?.name || ''
        const classData = res.data.rows.find(d => d.name === className) || res.data.rows[0]

        if (classData) {
          this.setData({
            stats: {
              totalStudents: Math.round(classData.total / 7) || 45,
              attendRate: classData.attend_rate || 0,
              totalCheckins: classData.total || 0,
              abnormalCount: (classData.late || 0) + (classData.absent || 0),
            },
            distribution: [
              { name: '正常', value: classData.checked || 0, percent: classData.attend_rate || 0, color: '#0D9488' },
              { name: '迟到', value: classData.late || 0, percent: ((classData.late || 0) / (classData.total || 1) * 100).toFixed(1), color: '#E9A23B' },
              { name: '请假', value: classData.leave || 0, percent: ((classData.leave || 0) / (classData.total || 1) * 100).toFixed(1), color: '#5B8DEF' },
              { name: '缺勤', value: classData.absent || 0, percent: ((classData.absent || 0) / (classData.total || 1) * 100).toFixed(1), color: '#E57373' },
            ],
          })
        }
      }

      // 加载趋势数据
      const trendRes = await api.statsTrend({ days: 7 })
      if (trendRes.code === 0 && trendRes.data && trendRes.data.points) {
        const trendData = trendRes.data.points.map(d => ({
          date: (d.date || '').slice(5, 10),
          rate: d.attend_rate || 0,
        }))
        if (trendData.length > 0) {
          this.setData({ trendData })
        }
      }

      // 如果没有数据，使用模拟数据
      if (!this.data.stats.totalStudents) {
        this.loadMockData()
      }

      // 绘制折线图
      this.drawTrendLine()
    } catch (e) {
      console.error('加载统计失败', e)
      this.loadMockData()
    } finally {
      wx.hideLoading()
    }
  },

  loadMockData() {
    this.setData({
      stats: {
        totalStudents: 45,
        attendRate: 92,
        totalCheckins: 156,
        abnormalCount: 9,
      },
      trendData: [
        { date: '6-23', rate: 85 },
        { date: '6-24', rate: 88 },
        { date: '6-25', rate: 82 },
        { date: '6-26', rate: 90 },
        { date: '6-27', rate: 87 },
        { date: '6-28', rate: 92 },
        { date: '6-29', rate: 91 },
      ],
      distribution: [
        { name: '正常', value: 36, percent: 80, color: '#0D9488' },
        { name: '迟到', value: 3, percent: 6.7, color: '#E9A23B' },
        { name: '请假', value: 2, percent: 4.4, color: '#5B8DEF' },
        { name: '缺勤', value: 4, percent: 8.9, color: '#E57373' },
      ],
      alertStudents: [
        { id: 1, name: '张三', absentCount: 5, lateCount: 3, attendRate: 72 },
        { id: 2, name: '李四', absentCount: 4, lateCount: 2, attendRate: 78 },
        { id: 3, name: '王五', absentCount: 3, lateCount: 4, attendRate: 80 },
      ],
    })
    this.drawTrendLine()
  },

  getDefaultTrend() {
    return [
      { date: '6-23', rate: 85 },
      { date: '6-24', rate: 88 },
      { date: '6-25', rate: 82 },
      { date: '6-26', rate: 90 },
      { date: '6-27', rate: 87 },
      { date: '6-28', rate: 92 },
      { date: '6-29', rate: 91 },
    ]
  },

  getDefaultDistribution() {
    return [
      { name: '正常', value: 36, percent: 80, color: '#26A69A' },
      { name: '迟到', value: 3, percent: 6.7, color: '#E9A23B' },
      { name: '请假', value: 2, percent: 4.4, color: '#409eff' },
      { name: '缺勤', value: 4, percent: 8.9, color: '#E57373' },
    ]
  },

  drawTrendLine() {
    const query = wx.createSelectorQuery()
    query.select('#trendCanvas').boundingClientRect(rect => {
      if (!rect) return
      const ctx = wx.createCanvasContext('trendCanvas', this)
      const { width, height } = rect
      const data = this.data.trendData
      if (!data || data.length < 2) return

      const padding = { top: 36, bottom: 8, left: 4, right: 4 }
      const chartW = width - padding.left - padding.right
      const chartH = height - padding.top - padding.bottom

      // 绘制网格线
      ctx.setStrokeStyle('rgba(38,166,154,0.08)')
      ctx.setLineWidth(1)
      ;[0, 0.25, 0.5, 0.75, 1].forEach(ratio => {
        const y = padding.top + chartH * (1 - ratio)
        ctx.beginPath()
        ctx.moveTo(padding.left, y)
        ctx.lineTo(width - padding.right, y)
        ctx.stroke()
      })

      // Y 轴标签
      ctx.setFontSize(10)
      ctx.setFillStyle('#A0B8B6')
      ctx.setTextAlign('left')
      ;['100%', '75%', '50%', '25%', '0%'].forEach((label, i) => {
        const y = padding.top + chartH * (1 - i * 0.25) + 4
        ctx.fillText(label, 2, y)
      })

      // 计算点坐标
      const points = data.map((d, i) => ({
        x: padding.left + (i / (data.length - 1)) * chartW,
        y: padding.top + chartH - (d.rate / 100) * chartH,
      }))

      // 渐变填充
      ctx.beginPath()
      ctx.moveTo(points[0].x, points[0].y)
      points.forEach(p => ctx.lineTo(p.x, p.y))
      ctx.lineTo(points[points.length - 1].x, height - padding.bottom)
      ctx.lineTo(points[0].x, height - padding.bottom)
      ctx.closePath()
      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, 'rgba(13,148,136,0.22)')
      gradient.addColorStop(1, 'rgba(13,148,136,0.02)')
      ctx.setFillStyle(gradient)
      ctx.fill()

      // 折线
      ctx.beginPath()
      ctx.moveTo(points[0].x, points[0].y)
      points.forEach(p => ctx.lineTo(p.x, p.y))
      ctx.setStrokeStyle('#0D9488')
      ctx.setLineWidth(3)
      ctx.setLineCap('round')
      ctx.setLineJoin('round')
      ctx.stroke()

      // 数据点 + 百分比标签
      points.forEach((p, i) => {
        // 白色外圈
        ctx.beginPath()
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2)
        ctx.setFillStyle('#fff')
        ctx.fill()
        // 绿色内点
        ctx.beginPath()
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2)
        ctx.setFillStyle('#0D9488')
        ctx.fill()
        // 百分比文字
        ctx.setFontSize(10)
        ctx.setFillStyle('#0D9488')
        ctx.setTextAlign('center')
        ctx.fillText(data[i].rate + '%', p.x, p.y - 12)
      })

      ctx.draw()
    }).exec()
  },
})
