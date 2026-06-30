# 平台端 完整 API 文档（最新版）

> 面向管理员网页（admin-web）开发，所有接口 `POST JSON`，鉴权 `Authorization: Bearer <token>`
> 统一返回体：`{ code, message, log, data }`

---

## 1. 认证 `/auth`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/auth/login` | `{ username, password }` | 管理员登录 |
| `/auth/info` | `{}` | 获取当前用户信息 |
| `/auth/logList` | `{ pageNum, pageSize, username? }` | 登录日志 |

---

## 2. 用户管理 `/user`（管理员专属）

| 接口 | 参数 | 说明 |
|------|------|------|
| `/user/list` | `{ pageNum, pageSize, keyword?, role?, status? }` | 用户列表 |
| `/user/view` | `{ id }` | 查询单个用户 |
| `/user/add` | 见下方 | 新增用户 |
| `/user/update` | 见下方 | 修改用户 |
| `/user/del` | `{ id }` | 删除用户 |
| `/user/batchDel` | `{ ids: [1,2,3] }` | 批量删除 |
| `/user/batchUpdate` | `{ ids, status?, role?, class_name?, department? }` | 批量更新 |
| `/user/batchExport` | `{ ids }` → CSV | 批量导出 |
| `/user/batchInport` | `{ csv: "csv文本" }` | 批量导入 |

### `/user/add` 参数
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | str | 是 | 3-64字符 |
| password | str | 是 | 至少6位 |
| name | str | 是 | 姓名 |
| role | str | 否 | student（默认）/ teacher / admin |
| student_id | str | 否 | 学号 |
| class_name | str | 否 | 班级 |
| teacher_id | str | 否 | 教师编号 |
| department | str | 否 | 院系 |
| phone | str | 否 | 手机号 |
| email | str | 否 | 邮箱 |

### `/user/update` 参数
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 必填 |
| name | str | 姓名 |
| role | str | student / teacher / admin |
| student_id | str | 学号 |
| class_name | str | 班级 |
| teacher_id | str | 教师编号 |
| department | str | 院系 |
| phone | str | 手机号 |
| email | str | 邮箱 |
| status | str | active / disabled |

---

## 3. 签到任务 `/task`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/task/add` | 见下方 | 创建任务 |
| `/task/list` | `{ pageNum, pageSize, status?, keyword?, classroom_id?, start_date?, end_date?, checkin_method? }` | 任务列表（管理员看全部） |
| `/task/view` | `{ id }` | 任务详情（含统计） |
| `/task/realtimeStats` | `{ id }` | 实时统计（含未签人数） |
| `/task/update` | `{ id, title?, course_name?, checkin_code?, end_time?, notify_before? }` | 修改任务 |
| `/task/end` | `{ id }` | 强制结束 |
| `/task/del` | `{ id }` | 删除任务（级联清理） |
| `/task/mark` | `{ task_id, student_id, status, note? }` | 手动标记（补签/请假） |
| `/task/exportTask` | `{ id }` → CSV | 导出明细 |

### `/task/add` 参数
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | str | 是 | 任务标题（1-128字） |
| course_name | str | 否 | 课程名称 |
| type | str | 否 | single（默认）/ course / long |
| checkin_method | str | 否 | code（默认）/ gps / photo / face / both / text / normal |
| checkin_code | str | 否 | 签到码（code方式自动生成） |
| checkin_requirement | str | 否 | **打卡要求内容（text方式必填）** |
| allow_no_limit | bool | 否 | 允许不限位置 |
| start_time | str | 是 | 开始时间 |
| end_time | str | 是 | 结束时间 |
| notify_before | bool | 否 | 开启提醒 |
| target_class | str | 否 | 目标班级名称 |
| location_lat | float | 否 | 纬度 |
| location_lng | float | 否 | 经度 |
| location_radius | int | 否 | 围栏半径 50/100/200/300/500 |
| classroom_ids | list[int] | 否 | 关联班级ID列表 |

### `/task/mark` 参数
| 字段 | 类型 | 说明 |
|------|------|------|
| task_id | int | 任务ID |
| student_id | int | 学生ID |
| status | str | checked / late / absent / leave |
| note | str | 备注 |

---

## 4. 签到记录 `/record`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/record/list` | `{ pageNum, pageSize, task_id?, student_id?, status? }` | 记录列表（含 verify_method / liveness_session_id / text_content） |
| `/record/revoke` | `{ record_id }` | 撤销手动标记 |

---

## 5. 统计 `/stats`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/stats/overview` | `{}` | 平台总览 |
| `/stats/task` | `{ id }` | 单任务统计 |
| `/stats/dimension` | `{ dimension: "class"/"student"/"course"/"time", start?, end? }` | 多维度统计 |
| `/stats/trend` | `{ days?: 30 }` | 签到趋势 |
| `/stats/export` | `{ fmt?: "csv"/"excel", start?, end?, klass?, course? }` | 导出 |

---

## 6. 班级管理 `/classroom`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/classroom/list` | `{ pageNum, pageSize }` | 全部班级（管理员看全部，教师看自己的） |
| `/classroom/detail` | `{ id }` | 班级详情（含成员列表） |
| `/classroom/create` | `{ name, description? }` | 创建班级 |
| `/classroom/update` | `{ id, name?, description? }` | 编辑班级 |
| `/classroom/delete` | `{ id }` | 删除班级 |
| `/classroom/members` | `{ id }` | 成员列表 |
| `/classroom/addMember` | `{ classroom_id, student_id? }` | 添加成员 |
| `/classroom/removeMember` | `{ classroom_id, student_id }` | 移除成员 |
| `/classroom/refreshInviteCode` | `{ classroom_id }` | 刷新邀请码 |

---

## 7. 请假审核 `/leave`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/leave/teacherList` | `{ pageNum, pageSize, status?, keyword? }` | 请假列表 |
| `/leave/review` | `{ id, approve: bool, note? }` | 审核请假 |
| `/leave/detail` | `{ id }` | 请假详情 |

---

## 8. 申诉审核 `/appeal`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/appeal/teacherList` | `{ pageNum, pageSize, status? }` | 申诉列表（含 biz_type） |
| `/appeal/review` | `{ id, approve: bool, note? }` | 审核申诉 |
| `/appeal/detail` | `{ id }` | 详情（含 face_info + enroll_history） |

---

## 9. 打卡记录 `/punch`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/punch/list` | `{ pageNum, pageSize, scene?, success? }` | 打卡记录（含 verify_method / liveness_session_id） |

---

## 10. 审计日志 `/audit`（管理员专属）

| 接口 | 参数 | 说明 |
|------|------|------|
| `/audit/list` | `{ pageNum, pageSize, module?, action?, operator_id?, target_type?, result?, start?, end? }` | 日志列表 |
| `/audit/detail` | `{ id }` | 日志详情（含 before_data / after_data） |
| `/audit/export` | `{ module?, action?, operator_id?, start?, end? }` → CSV | 导出日志 |
| `/audit/stats` | `{ start?, end? }` | 审计统计（按模块/操作类型/操作人聚合） |

审计覆盖模块：user / task / mark / appeal / config / face / classroom / leave

---

## 11. 接口总览（按页面）

| 页面 | 接口 |
|------|------|
| 仪表盘 | `/stats/overview` |
| 用户管理 | `/user/*` 全部 |
| 签到任务 | `/task/*` 全部 |
| 签到记录 | `/record/list` `/record/revoke` |
| 打卡记录 | `/punch/list` |
| 统计 | `/stats/*` 全部 |
| 班级管理 | `/classroom/*` 全部 |
| 请假审核 | `/leave/teacherList` `/leave/review` `/leave/detail` |
| 申诉审核 | `/appeal/teacherList` `/appeal/review` `/appeal/detail` |
| 审计日志 | `/audit/*` 全部 |
| 登录日志 | `/auth/logList` |

---

## 12. 业务参数速查

| 字段 | 可选值 |
|------|--------|
| checkin_method | code / gps / photo / face / both / text / normal |
| status（任务） | pending / active / ended |
| status（记录） | checked / late / absent / leave |
| status（请假/申诉） | pending / approved / rejected |
| classroom_ids | [1, 2, 3] |
| location_radius | 50 / 100 / 200 / 300 / 500 |
| dimension | class / student / course / time |
| biz_type | general / face_update |
| verify_method | static / liveness |
| audit module | user / task / mark / appeal / config / face / classroom / leave |
| task type | single / course / long |
