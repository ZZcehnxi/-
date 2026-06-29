const app = getApp()

Page({
  data: {
    records: [],
    avgLength: 0,
    maxLength: 0,
  },

  onLoad(opt) {
    const data = app.globalData.textOverviewData
    if (data && data.records) {
      const records = data.records
      // 计算统计
      let totalLength = 0
      let maxLen = 0
      records.forEach(r => {
        const len = (r.text_content || '').length
        totalLength += len
        if (len > maxLen) maxLen = len
      })
      this.setData({
        records,
        avgLength: records.length > 0 ? Math.round(totalLength / records.length) : 0,
        maxLength: maxLen,
      })
    }
  },

  goBack() {
    wx.navigateBack()
  },
})
