# 平台端 最新 API 文档（最新版）

> 面向管理员网页（admin-web）开发，所有接口 `POST JSON`，鉴权 `Authorization: Bearer <token>`
> 统一返回体：`{ code, message, log, data }`

---

## 1. 认证 `/auth`

| 接口 | 功能 |
|------|------|
| `/auth/login` | 管理员登录 `{ username, password }` |
| `/auth/info` | 获取当前用户 `{}` |
| `/auth/logList` | 登录日志 `{ pageNum, pageSize, username? }` |

---

## 2. 用户管理 `/user`（管理员专属）

| 接口 | 功能 | 关键参数 |
|------|------|----------|
| `/user/list` | 用户列表 | keyword/role/status |
| `/user/view` | 查询用户 | `{ id }` |
| `/user/add` | 新增用户 | username/password/name/role/student_id/class_name/teacher_id/department/phone/email |
| `/user/update` | 修改用户 | `{ id, ...fields }` |
| `/user/del` | 删除用户 | `{ id }` |
| `/user/batchDel` | 批量删除 | `{ ids: [1,2,3] }` |
| `/user/batchUpdate` | 批量更新 | `{ ids, ...fields }` |
| `/user/batchExport` | 批量导出 | `{ ids? }` → CSV |
| `/user/batchInport` | 批量导入 | `{ csv: "csv文本" }` |

---

## 3. 签到任务 `/task`

| 接口 | 功能 | 说明 |
|------|------|------|
| `/task/add` | 创建任务 | 支持 classroom_ids、location_radius |
| `/task/list` | 任务列表 | 管理员看全部 |
| `/task/view` | 任务详情 | 含统计 |
| `/task/realtimeStats` | 实时统计 | 含未签人数 |
| `/task/update` | 修改任务 | |
| `/task/end` | 强制结束 | |
| `/task/del` | 删除任务 | 级联清理 |
| `/task/mark` | 手动标记 | 补签/请假 |
| `/task/exportTask` | 导出明细 | CSV 下载 |

---

## 4. 签到记录 `/record`

| 接口 | 功能 |
|------|------|
| `/record/list` | 记录列表（含 verify_method/liveness_session_id） |

---

## 5. 统计 `/stats`

| 接口 | 功能 |
|------|------|
| `/stats/overview` | 平台总览 |
| `/stats/task` | 单任务统计 |
| `/stats/dimension` | 多维度 class/student/course/time |
| `/stats/trend` | 签到趋势 |
| `/stats/export` | 导出 CSV/Excel |

---

## 6. 班级管理 `/classroom`

| 接口 | 功能 |
|------|------|
| `/classroom/list` | 全部班级（管理员看全部，教师看自己的） |
| `/classroom/detail` | 班级详情（含成员列表） |

---

## 7. 请假审核 `/leave`

| 接口 | 功能 |
|------|------|
| `/leave/teacherList` | 提前请假列表 |
| `/leave/review` | 审核请假 `{ id, approve, note }` |

---

## 8. 申诉审核 `/appeal`

| 接口 | 功能 |
|------|------|
| `/appeal/teacherList` | 申诉列表（含 biz_type） |
| `/appeal/review` | 审核申诉 `{ id, approve, note }` |
| `/appeal/detail` | 详情（含 face_info + enroll_history） |

---

## 9. 审计日志 `/audit`（管理员专属）

| 接口 | 功能 | 说明 |
|------|------|------|
| `/audit/list` | 日志列表 | module/action/operator_id/result/start/end |
| `/audit/detail` | 日志详情 | `{ id }` 含 before_data/after_data |
| `/audit/export` | 导出日志 | CSV 下载 |
| `/audit/stats` | 审计统计 | 按模块/操作类型/操作人聚合 |

审计覆盖模块：user/task/mark/appeal/config/face/classroom/leave

---

## 10. 打卡记录 `/punch`

| 接口 | 功能 |
|------|------|
| `/punch/list` | 打卡记录（含 verify_method / liveness_session_id） |

---

## 11. 接口总览（按页面）

| 页面 | 接口 |
|------|------|
| 用户管理 | `/user/*` 全部 |
| 任务管理 | `/task/*` 全部 |
| 签到记录 | `/record/list` |
| 统计 | `/stats/*` 全部 |
| 班级管理 | `/classroom/list` `/classroom/detail` |
| 请假审核 | `/leave/teacherList` `/leave/review` |
| 申诉审核 | `/appeal/teacherList` `/appeal/review` `/appeal/detail` |
| 打卡记录 | `/punch/list` |
| 审计日志 | `/audit/*` 全部 |
| 登录日志 | `/auth/logList` |

---

## 12. 业务参数速查

| 字段 | 可选值 |
|------|--------|
| checkin_method | code/gps/photo/face/both |
| status(任务) | pending/active/ended |
| status(记录) | checked/late/absent/leave |
| classroom_ids | [1,2,3] |
| location_radius | 50/100/200/300/500 |
| dimension | class/student/course/time |
| biz_type | general/face_update |
| verify_method | static/liveness |
| audit module | user/task/mark/appeal/config/face/classroom/leave |
