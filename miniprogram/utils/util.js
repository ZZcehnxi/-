const formatTime = date => {
  const Y = date.getFullYear()
  const M = date.getMonth() + 1
  const D = date.getDate()
  const h = date.getHours()
  const m = date.getMinutes()
  const s = date.getSeconds()
  return `${Y}-${p(M)}-${p(D)} ${p(h)}:${p(m)}:${p(s)}`
}

const formatDate = date => {
  const Y = date.getFullYear()
  const M = date.getMonth() + 1
  const D = date.getDate()
  return `${Y}-${p(M)}-${p(D)}`
}

const p = n => n.toString().padStart(2, '0')

const statusMap = {
  pending: { text: '未开始', type: 'default' },
  active: { text: '进行中', type: 'success' },
  ended: { text: '已结束', type: 'info' }
}

const checkinStatusMap = {
  checked: { text: '已签到', type: 'success' },
  late: { text: '迟到', type: 'warning' },
  absent: { text: '缺勤', type: 'danger' },
  leave: { text: '请假', type: 'info' },
  manual: { text: '已补签', type: 'teal' }
}

const sceneMap = {
  dorm: '查寝',
  class: '上课',
  intern: '实习',
  general: '通用'
}

const methodMap = {
  normal: '普通签到',
  code: '签到码签到',
  gps: '定位签到',
  face: '人脸识别',
  both: '定位+人脸',
  text: '文字打卡'
}

module.exports = {
  formatTime,
  formatDate,
  statusMap,
  checkinStatusMap,
  sceneMap,
  methodMap
}
