/** 角色 / 状态 等枚举的中文映射与标签颜色，集中管理避免各页面散落 */

export const ROLE_MAP = {
  student: { label: '学生', type: 'info' },
  teacher: { label: '老师', type: 'success' },
  admin: { label: '管理员', type: 'danger' }
}

export const USER_STATUS_MAP = {
  active: { label: '正常', type: 'success' },
  disabled: { label: '禁用', type: 'info' }
}

export const TASK_STATUS_MAP = {
  pending: { label: '未开始', type: 'info' },
  active: { label: '进行中', type: 'primary' },
  ended: { label: '已结束', type: 'warning' }
}

export const RECORD_STATUS_MAP = {
  checked: { label: '已签', type: 'success' },
  late: { label: '迟到', type: 'warning' },
  absent: { label: '缺勤', type: 'danger' },
  leave: { label: '请假', type: 'info' }
}

// 打卡场景
export const SCENE_MAP = {
  dorm: { label: '查寝', type: 'primary' },
  class: { label: '上课', type: 'success' },
  intern: { label: '实习', type: 'warning' },
  general: { label: '通用', type: 'info' }
}

// 申诉请假状态
export const APPEAL_STATUS_MAP = {
  pending: { label: '待审核', type: 'warning' },
  approved: { label: '已通过', type: 'success' },
  rejected: { label: '已驳回', type: 'danger' }
}

// 申诉类型
export const APPEAL_TYPE_MAP = {
  appeal: { label: '申诉', type: 'primary' },
  leave: { label: '请假', type: 'info' }
}

// 申诉业务类型
export const BIZ_TYPE_MAP = {
  general: { label: '普通', type: 'info' },
  face_update: { label: '人脸修改', type: 'warning' }
}

// 打卡验证方式
export const VERIFY_METHOD_MAP = {
  static: { label: '静态拍照', type: 'info' },
  liveness: { label: '动态活体', type: 'primary' }
}

// 人脸状态
export const FACE_STATUS_MAP = {
  none: { label: '未录入', type: 'info' },
  locked: { label: '已锁定', type: 'success' },
  appealing: { label: '申诉中', type: 'warning' },
  re_recordable: { label: '可重录', type: 'primary' }
}

export function roleLabel(v) {
  return ROLE_MAP[v]?.label || v || '-'
}
export function enumLabel(map, v) {
  return map[v]?.label || v || '-'
}

/** 时间戳 / 字符串 → YYYY-MM-DD HH:mm:ss */
export function formatTime(val) {
  if (!val) return '-'
  const d = typeof val === 'number' ? new Date(val) : new Date(String(val).replace(/-/g, '/'))
  if (isNaN(d.getTime())) return val
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes()
  )}:${p(d.getSeconds())}`
}

/** 触发浏览器下载（用于 CSV / Excel 导出） */
export function downloadText(content, filename, mime = 'text/csv;charset=utf-8') {
  // 加 BOM 防止 Excel 打开中文乱码
  const bom = mime.includes('csv') ? '﻿' : ''
  const blob = new Blob([bom + content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
