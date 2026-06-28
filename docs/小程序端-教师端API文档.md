# 小程序端 — 教师端 API 文档（最新版）

> 所有接口 `POST JSON`，鉴权：`Authorization: Bearer <token>`
> 统一返回体：`{ code, message, log, data }`；`code=0` 成功，`code=-1` 失败，`code=401` 未登录，`code=403` 无权限

---

## 1. 认证 `/auth`

### 1.1 登录 `/auth/login`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | str | 是 | 账号 |
| password | str | 是 | 密码 |

返回：`{ token, user, expires_in }`

---

## 2. 签到任务 `/task`

### 2.1 创建任务 `/task/add`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | str | 是 | 任务标题 |
| course_name | str | 否 | 课程名称 |
| type | str | 否 | single/course/long |
| repeat_cycle | str | 课程签到必填 | 每天/每周/每两周/每月 |
| checkin_method | str | 是 | code/gps/photo/face/both |
| checkin_code | str | code方式必填 | 签到码 |
| allow_no_limit | bool | 否 | 无限制签到 |
| start_time | str | 是 | 开始时间 YYYY-MM-DD HH:MM:SS |
| end_time | str | 是 | 结束时间 |
| classroom_ids | list | 否 | 关联班级ID数组 |
| location_lat | float | gps/both必填 | 纬度 |
| location_lng | float | gps/both必填 | 经度 |
| location_radius | int | gps/both必填 | 范围（米）：50/100/200/300/500 |

返回：任务详情对象

### 2.2 任务列表 `/task/list`
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum/pageSize | int | 分页 |
| status | str | pending/active/ended |
| keyword | str | 标题/课程关键字 |

> 教师只看自己的任务，学生看全部，管理员看全部

### 2.3 任务详情 `/task/view` `{ id }`
返回含统计：checked_count/late_count/absent_count/leave_count/record_total

### 2.4 实时统计 `/task/realtimeStats` `{ id }`
返回：
| 字段 | 说明 |
|------|------|
| checked_count | 已签到 |
| late_count | 迟到 |
| absent_count | 缺勤 |
| leave_count | 请假 |
| total_students | 班级总人数 |
| signed_count | 已签+迟到 |
| unsigned_count | 未签人数 |

### 2.5 修改任务 `/task/update`
`{ id, title?, course_name?, checkin_code?, end_time?, notify_before? }`

### 2.6 强制结束 `/task/end` `{ id }`

### 2.7 删除任务 `/task/del` `{ id }`

### 2.8 手动标记 `/task/mark`
| 字段 | 类型 | 说明 |
|------|------|------|
| task_id | int | 任务ID |
| student_id | int | 学生ID |
| status | str | checked/late/absent/leave |
| note | str | 备注 |

### 2.9 导出任务签到明细 `/task/exportTask` `{ id }`
返回 CSV 文件下载

---

## 3. 签到记录 `/record`

### 3.1 记录列表 `/record/list`
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum/pageSize | int | 分页 |
| task_id | int | 任务ID |
| student_id | int | 学生ID |
| status | str | checked/late/absent/leave |

返回每条含：id/task_id/student_id/student_name/student_no/status/checkin_time/method/note/verify_method/liveness_session_id

---

## 4. 班级管理 `/classroom`

### 4.1 创建班级 `/classroom/create`
| 字段 | 类型 | 说明 |
|------|------|------|
| name | str | 班级名称 |
| description | str | 描述（选填） |

### 4.2 班级列表 `/classroom/list` `{ pageNum, pageSize }`
返回每条含：id/name/teacher_name/member_count

### 4.3 班级详情 `/classroom/detail` `{ id }`
返回含 members 数组（student_id/student_name/student_no/joined_at）

### 4.4 修改班级 `/classroom/update` `{ id, name?, description? }`

### 4.5 删除班级 `/classroom/delete` `{ id }`

### 4.6 移除成员 `/classroom/removeMember` `{ classroom_id, student_id }`

### 4.7 成员列表 `/classroom/members` `{ id }`

---

## 5. 提前请假 `/leave`

### 5.1 老师看待审核 `/leave/teacherList`
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum/pageSize | int | 分页 |
| status | str | pending/approved/rejected |

返回每条含：id/student_id/student_name/classroom_id/start_time/end_time/reason/status/review_note/created_at

### 5.2 老师审核 `/leave/review`
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 请假ID |
| approve | bool | 是否通过 |
| note | str | 审核意见 |

---

## 6. 事后申诉 `/appeal`

### 6.1 老师看待审核 `/appeal/teacherList`
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum/pageSize | int | 分页 |
| status | str | pending/approved/rejected |

返回每条含：id/task_id/student_id/student_name/type/biz_type/reason/status/review_note/created_at

### 6.2 老师审核 `/appeal/review` `{ id, approve, note }`

### 6.3 查看详情 `/appeal/detail` `{ id }`
人脸申诉时返回 face_info（face_status/has_face/enroll_method）和 enroll_history

---

## 7. 个人中心 `/profile`

| 接口 | 功能 |
|------|------|
| `/profile/info` | 查看个人信息 |
| `/profile/update` | 修改信息 `{ name?, avatar_url?, class_name?, department? }` |
| `/profile/changePassword` | 改密码 `{ old_password?, code?, new_password }` |
| `/profile/security` | 安全策略 `{ remote_alert?, single_device? }` |
| `/profile/deviceList` | 设备列表 |
| `/profile/deviceBind` | 绑定设备 |
| `/profile/deviceUnbind` | 解绑设备 `{ id }` |

---

## 8. 首页 `/home`

### 8.1 老师首页 `/home/teacher` `{ course?, klass? }`
返回：
- status_count：{ pending, active, ended, total }
- stats：{ total, checked, late, absent, attend_rate, distribution }
- recent_tasks
- filter_courses / filter_classes

### 8.2 未签到名单 `/home/unsigned` `{ task_id }`
返回：{ task, total_students, signed_count, unsigned: [{id,name,student_no,class_name}] }

### 8.3 一键提醒 `/home/remind` `{ task_id }`
返回：{ reminded: 人数 }

---

## 9. 统计 `/stats`

| 接口 | 功能 |
|------|------|
| `/stats/overview` | 平台总览（管理员） |
| `/stats/task` `{ id }` | 单任务统计 |
| `/stats/dimension` `{ dimension, start, end }` | 多维度统计 class/student/course/time |
| `/stats/trend` `{ days }` | 签到趋势 |
| `/stats/export` `{ fmt, start, end, klass, course }` | 导出 CSV/Excel |

---

## 10. 业务参数速查

| 字段 | 可选值 |
|------|--------|
| checkin_method | code / gps / photo / face / both |
| status(任务) | pending / active / ended |
| status(记录) | checked / late / absent / leave |
| classroom_ids | [1, 2, 3] 班级ID数组 |
| location_radius | 50 / 100 / 200 / 300 / 500（米） |
| dimension | class / student / course / time |
| biz_type | general / face_update |

---

## 11. 坐标参考

| 地点 | lat | lng |
|------|-----|-----|
| 南华大学雨母校区中心 | 26.8803 | 112.5152 |

---

## 12. 教师端开发优先级

### P0（必须完成）
- 登录
- 发布签到（选班级/选方式/选范围）
- 任务列表（实时统计）
- 任务详情（补签/导出）

### P1（核心功能）
- 班级管理（增删改查+成员）
- 请假审批（提前请假+事后申诉）
- 一键提醒未签到

### P2（体验优化）
- 个人中心（改密码/安全策略）
- 统计图表（趋势/维度）
