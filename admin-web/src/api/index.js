import { post } from '@/utils/request'

/**
 * 接口封装总览
 * 所有接口均为 POST + JSON，返回 { code, message, data, totalNum?, totalPage? }
 * 调用方只需 await xxxApi.yyy(params)，code===0 时拿 res.data。
 * 在线文档：http://localhost:8080/docs
 */

// ===== 认证 /auth =====
export const authApi = {
  login: (data) => post('/auth/login', data), // { username, password, remember }
  info: () => post('/auth/info', {}), // 当前登录用户
  logList: (data) => post('/auth/logList', data), // { pageNum, pageSize, username }
  sendCode: (data) => post('/auth/sendCode', data) // { phone/email } → 返回 { dev_code }
}

// ===== 用户管理 /user =====
export const userApi = {
  list: (data) => post('/user/list', data), // { pageNum, pageSize, keyword, role, status }
  view: (data) => post('/user/view', data), // { id }
  add: (data) => post('/user/add', data), // { username, password, name, role, ... }
  update: (data) => post('/user/update', data), // { id, ... }
  del: (data) => post('/user/del', data), // { id }
  batchDel: (data) => post('/user/batchDel', data), // { ids: [] }
  batchUpdate: (data) => post('/user/batchUpdate', data), // { ids, status?, role? }
  batchExport: (data) => post('/user/batchExport', data), // { ids: [] } 空=全部
  batchInport: (data) => post('/user/batchInport', data) // { csv: "..." }
}

// ===== 签到任务 /task =====
export const taskApi = {
  list: (data) => post('/task/list', data), // { pageNum, pageSize, status?, keyword? }
  view: (data) => post('/task/view', data), // { id }
  add: (data) => post('/task/add', data), // { title, course_name, type, checkin_method, checkin_code, classroom_ids, location_radius, ... }
  update: (data) => post('/task/update', data), // { id, title?, course_name?, checkin_code?, end_time?, notify_before? }
  end: (data) => post('/task/end', data), // { id }
  del: (data) => post('/task/del', data), // { id }
  mark: (data) => post('/task/mark', data), // { task_id, student_id, status, note }
  realtimeStats: (data) => post('/task/realtimeStats', data), // { id } → 实时签到统计
  exportTask: (data) => post('/task/exportTask', data) // { id } → CSV 下载
}

// ===== 签到记录 /record =====
export const recordApi = {
  list: (data) => post('/record/list', data), // { pageNum, pageSize, task_id?, student_id?, status? }
  revoke: (data) => post('/record/revoke', data) // { record_id } 撤销手动标记
}

// ===== 打卡记录 /punch（定位+人脸打卡） =====
export const punchApi = {
  list: (data) => post('/punch/list', data) // { pageNum, pageSize, scene?, success? }
}

// ===== 提前请假 /leave =====
export const leaveApi = {
  teacherList: (data) => post('/leave/teacherList', data), // { pageNum, pageSize, status?, keyword? }
  review: (data) => post('/leave/review', data), // { id, approve: bool, note }
  detail: (data) => post('/leave/detail', data) // { id } 请假详情
}

// ===== 事后申诉 /appeal =====
export const appealApi = {
  teacherList: (data) => post('/appeal/teacherList', data), // { pageNum, pageSize, status?, biz_type? }
  review: (data) => post('/appeal/review', data), // { id, approve: bool, note }
  detail: (data) => post('/appeal/detail', data) // { id } → 含 face_info + enroll_history
}

// ===== 班级管理 /classroom =====
export const classroomApi = {
  list: (data) => post('/classroom/list', data), // { pageNum, pageSize }
  detail: (data) => post('/classroom/detail', data), // { id } → 含 members 数组
  create: (data) => post('/classroom/create', data), // { name, description? }
  update: (data) => post('/classroom/update', data), // { id, name?, description? }
  del: (data) => post('/classroom/delete', data), // { id }
  members: (data) => post('/classroom/members', data), // { id }
  addMember: (data) => post('/classroom/addMember', data), // { classroom_id, student_id? }
  removeMember: (data) => post('/classroom/removeMember', data), // { classroom_id, student_id }
  refreshCode: (data) => post('/classroom/refreshInviteCode', data) // { classroom_id }
}

// ===== 审计日志 /audit =====
export const auditApi = {
  list: (data) => post('/audit/list', data), // { pageNum, pageSize, module?, action?, operator_id?, result?, start?, end? }
  detail: (data) => post('/audit/detail', data), // { id }
  export: (data) => post('/audit/export', data), // CSV 下载
  stats: (data) => post('/audit/stats', data) // 统计聚合
}

// ===== 统计 /stats =====
export const statsApi = {
  overview: () => post('/stats/overview', {}), // 平台总览
  task: (data) => post('/stats/task', data), // { id } 单任务统计
  trend: (data) => post('/stats/trend', data), // { days? } 逐日趋势
  dimension: (data) => post('/stats/dimension', data), // { dimension, start, end } 多维统计
  export: (data) => post('/stats/export', data, { responseType: 'blob' }) // { fmt, start, end, klass, course }
}

export default { authApi, userApi, taskApi, recordApi, punchApi, leaveApi, appealApi, statsApi, classroomApi, auditApi }
