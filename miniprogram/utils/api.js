const app = getApp()
const r = (url, data) => app.request(url, data)

module.exports = {
  // Auth
  login: d => r('/auth/login', d),
  register: d => r('/auth/register', d),
  sendCode: d => r('/auth/sendCode', d),
  resetPassword: d => r('/auth/resetPassword', d),

  // Teacher home
  teacherHome: d => r('/home/teacher', d || {}),
  unsignedList: d => r('/home/unsigned', d),
  remind: d => r('/home/remind', d),
  noticeList: d => r('/home/noticeList', d),
  noticeRead: d => r('/home/noticeRead', d),

  // Task
  taskList: d => r('/task/list', d),
  taskView: d => r('/task/view', d),
  taskAdd: d => r('/task/add', d),
  taskUpdate: d => r('/task/update', d),
  taskEnd: d => r('/task/end', d),
  taskDel: d => r('/task/del', d),
  taskMark: d => r('/task/mark', d),
  taskRealtimeStats: d => r('/task/realtimeStats', d),
  taskExport: d => r('/task/exportTask', d),
  taskRevoke: d => r('/record/revoke', d),

  // Record
  recordList: d => r('/record/list', d),
  recordMyList: d => r('/record/myList', d),
  recordMyRecords: d => r('/record/myRecords', d),
  recordPersonalStats: d => r('/record/personalStats', d),
  recordExport: d => r('/record/export', d),

  // Punch
  faceStatus: d => r('/punch/faceStatus', d),
  enrollFace: d => r('/punch/enrollFace', d),
  punchDo: d => r('/punch/do', d),
  punchMyList: d => r('/punch/myList', d),

  // Face
  facePolicyStatus: d => r('/face/status', d),
  faceTempSubmit: d => r('/face/temp/submit', d),
  faceFinalize: d => r('/face/finalize', d),
  faceAppealSubmit: d => r('/face/appeal/submit', d),

  // Liveness
  livenessEnrollCreate: d => r('/liveness/enroll/create', d),
  livenessEnrollUpload: d => r('/liveness/enroll/upload', d),
  livenessEnrollStatus: d => r('/liveness/enroll/status', d),
  livenessPunchCreate: d => r('/liveness/punch/create', d),
  livenessPunchUpload: d => r('/liveness/punch/upload', d),
  livenessPunchStatus: d => r('/liveness/punch/status', d),
  livenessPunchSubmit: d => r('/liveness/punch/submit', d),

  // Profile
  profileInfo: d => r('/profile/info', d),
  profileUpdate: d => r('/profile/update', d),
  profileBind: d => r('/profile/bind', d),
  profileUnbind: d => r('/profile/unbind', d),
  changePassword: d => r('/profile/changePassword', d),
  securityPolicy: d => r('/profile/security', d),
  deviceList: d => r('/profile/deviceList', d),
  deviceBind: d => r('/profile/deviceBind', d),
  deviceUnbind: d => r('/profile/deviceUnbind', d),

  // Leave（提前请假）
  leaveTeacherList: d => r('/leave/teacherList', d),
  leaveReview: d => r('/leave/review', d),

  // Appeal（事后申诉）
  appealSubmit: d => r('/appeal/submit', d),
  appealMyList: d => r('/appeal/myList', d),
  appealTeacherList: d => r('/appeal/teacherList', d),
  appealReview: d => r('/appeal/review', d),
  appealDetail: d => r('/appeal/detail', d),

  // Classroom
  classroomList: d => r('/classroom/list', d),
  classroomDetail: d => r('/classroom/detail', d),
  classroomCreate: d => r('/classroom/create', d),
  classroomUpdate: d => r('/classroom/update', d),
  classroomDelete: d => r('/classroom/delete', d),
  classroomMembers: d => r('/classroom/members', d),
  classroomRemoveMember: d => r('/classroom/removeMember', d),
  classroomJoin: d => r('/classroom/join', d),
  classroomRefreshCode: d => r('/classroom/refreshInviteCode', d),
  classroomMyClasses: d => r('/classroom/myClasses', d),

  // Stats
  statsOverview: d => r('/stats/overview', d),
  statsDimension: d => r('/stats/dimension', d),
  statsTrend: d => r('/stats/trend', d),
}
