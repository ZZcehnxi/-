# 小程序端 完整 API 文档（最新版）

> 面向微信小程序（学生+教师端）开发，所有接口 `POST JSON`，鉴权 `Authorization: Bearer <token>`
> 统一返回体：`{ code, message, log, data }`；`code=0` 成功，`code=-1` 失败，`code=401` 未登录

---

## 1. 认证 `/auth`

### 1.1 登录 `/auth/login`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | str | 是 | 账号 |
| password | str | 是 | 密码 |
| remember | bool | 否 | 记住密码（30天免登录） |

返回：`{ token, user, expires_in, remote_warning }`

### 1.2 发送验证码 `/auth/sendCode`
| 字段 | 类型 | 说明 |
|------|------|------|
| target | str | 手机号或邮箱 |
| scene | str | register / reset（默认 register） |

### 1.3 注册 `/auth/register`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| role | str | 是 | student / teacher |
| username | str | 是 | 3-64字符 |
| password | str | 是 | 至少6位 |
| name | str | 是 | 姓名 |
| student_id | str | 否 | 学号（学生必填） |
| class_name | str | 否 | 班级（学生必填） |
| teacher_id | str | 否 | 教师编号（教师必填） |
| department | str | 否 | 院系（教师必填） |
| phone | str | 否 | 手机号 |
| email | str | 否 | 邮箱 |
| code | str | 是 | 验证码 |

### 1.4 重置密码 `/auth/resetPassword`
| 字段 | 类型 | 说明 |
|------|------|------|
| target | str | 手机号或邮箱 |
| code | str | 验证码 |
| new_password | str | 新密码 |

---

## 2. 任务 `/task`

### 2.1 任务列表 `/task/list`
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum / pageSize | int | 分页（默认1/10） |
| status | str | pending / active / ended |
| teacher_id | int | 按老师过滤 |
| keyword | str | 关键字搜索 |
| classroom_id | int | 按班级过滤 |
| start_date | str | 开始日期 YYYY-MM-DD |
| end_date | str | 结束日期 YYYY-MM-DD |
| checkin_method | str | code/gps/photo/face/both/text/normal |

### 2.2 任务详情 `/task/view` `{ id: int }`

---

## 3. 签到 `/record`

### 3.1 学生签到 `/record/checkin`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| task_id | int | 是 | 任务ID |
| code | str | 否 | 签到码 |
| gps_lat | float | 否 | 纬度 |
| gps_lng | float | 否 | 经度 |
| photo | str | 否 | 拍照凭证（url/base64） |
| text_content | str | 否 | **文字打卡内容（text方式必填）** |

### 3.2 我的签到记录 `/record/myList` `{ pageNum, pageSize }`

### 3.3 个人记录筛选 `/record/myRecords`
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum / pageSize | int | 分页 |
| course | str | 课程筛选 |
| start / end | str | 日期范围 |

### 3.4 个人出勤统计 `/record/personalStats` `{}`

### 3.5 个人报告 `/record/report` `{ period: "month" / "semester" }`

### 3.6 导出个人记录 `/record/export` `{ fmt: "csv" / "excel" }`

### 3.7 记录时间线 `/record/timeline` `{ record_id: int }`

---

## 4. 首页 `/home`

### 4.1 学生首页 `/home/student` `{}`

### 4.2 老师首页 `/home/teacher` `{ course?, klass? }`

### 4.3 未签到名单 `/home/unsigned` `{ task_id: int }`

### 4.4 通知列表 `/home/noticeList` `{ pageNum, pageSize }`

### 4.5 标记已读 `/home/noticeRead` `{ id: int }`

---

## 5. 申诉 `/appeal`

### 5.1 提交申诉 `/appeal/submit`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| task_id | int | 是 | 关联任务 |
| type | str | 是 | appeal（事后申诉）/ leave（请假） |
| biz_type | str | 否 | general（默认）/ face_update（人脸修改） |
| reason | str | 是 | 理由 |
| evidence | str | 否 | 证据（base64） |

### 5.2 我的申请 `/appeal/myList` `{ pageNum, pageSize, status? }`

---

## 6. 个人中心 `/profile`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/profile/info` | `{}` | 查看信息 |
| `/profile/update` | `{ name?, avatar_url?, class_name?, department? }` | 修改信息 |
| `/profile/bind` | `{ kind: "phone"/"email", value, code }` | 绑定手机/邮箱 |
| `/profile/unbind` | `{ kind: "phone"/"email" }` | 解绑 |
| `/profile/changePassword` | `{ old_password?, code?, new_password }` | 改密码 |
| `/profile/security` | `{ remote_alert?, single_device? }` | 安全策略 |
| `/profile/deviceList` | `{}` | 设备列表 |
| `/profile/deviceBind` | `{}` | 绑定当前设备 |
| `/profile/deviceUnbind` | `{ id: int }` | 解绑设备 |

---

## 7. 人脸打卡 `/punch`（静态模式）

| 接口 | 参数 | 说明 |
|------|------|------|
| `/punch/faceStatus` | `{}` | 返回 `{ has_face, face_status }` |
| `/punch/enrollFace` | `{ image: "base64" }` | 录入人脸 |
| `/punch/do` | 见下方 | 打卡 |
| `/punch/myList` | `{ pageNum, pageSize, scene? }` | 我的打卡记录 |

### `/punch/do` 参数
| 字段 | 类型 | 说明 |
|------|------|------|
| scene | str | dorm / class / intern / general |
| mode | str | both（定位+人脸）/ gps / face |
| lat / lng | float | 定位（gps/both需要） |
| face_image | str | 人脸图 base64 |
| log | str | 备注 |

---

## 8. 人脸策略 `/face`

| 接口 | 参数 | 说明 |
|------|------|------|
| `/face/status` | `{}` | 返回 `{ face_status, has_face, temp_count, pending_appeal_id }` |
| `/face/temp/submit` | `{ image: "base64" }` | 提交临时人脸 |
| `/face/temp/clear` | `{}` | 清空临时人脸 |
| `/face/finalize` | `{ selected_index: 0-2 }` | 确认最终人脸 |
| `/face/appeal/submit` | `{ reason?, evidence? }` | 人脸修改申诉 |
| `/face/skip` | `{}` | 跳过人脸录入 |

---

## 9. 动态活体检测 `/liveness`

### 录入流程
| 接口 | 参数 | 说明 |
|------|------|------|
| `/liveness/enroll/create` | `{}` | 创建录入会话 |
| `/liveness/enroll/upload` | `{ session_token, frame }` | 上传帧（每500ms） |
| `/liveness/enroll/status` | `{ session_token }` | 查询状态 |

### 打卡流程
| 接口 | 参数 | 说明 |
|------|------|------|
| `/liveness/punch/create` | `{}` | 创建打卡会话 |
| `/liveness/punch/upload` | `{ session_token, frame }` | 上传帧 |
| `/liveness/punch/status` | `{ session_token }` | 查询状态 |
| `/liveness/punch/submit` | 见下方 | 活体打卡提交 |

### `/liveness/punch/submit` 参数
| 字段 | 类型 | 说明 |
|------|------|------|
| session_token | str | 已完成的会话令牌 |
| scene | str | 打卡场景 |
| mode | str | both / gps / face |
| lat / lng | float | 定位 |
| log | str | 备注 |

### 会话返回字段
| 字段 | 说明 |
|------|------|
| session_token | 会话令牌 |
| actions | 动作序列 `["blink","turn_left","turn_right","mouth_open"]` |
| expire_at | 过期时间 |

### 上传返回字段
| 字段 | 说明 |
|------|------|
| session_status | pending / completed |
| current_action | 当前动作 |
| action_completed | 本帧是否完成当前动作 |
| progress | "2/4" 进度 |
| message | 提示信息 |

---

## 10. 提前请假 `/leave`

### 10.1 学生提交请假 `/leave/submit`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| classroom_id | int | 是 | 班级ID |
| start_time | str | 是 | 开始时间 YYYY-MM-DD HH:MM:SS |
| end_time | str | 是 | 结束时间 YYYY-MM-DD HH:MM:SS |
| reason | str | 是 | 请假理由（1-512字） |

### 10.2 我的请假 `/leave/myList` `{ pageNum, pageSize, status? }`

### 10.3 撤销请假 `/leave/revoke` `{ id: int }`

### 10.4 请假详情 `/leave/detail` `{ id: int }`

### 10.5 修改请假 `/leave/update`
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 请假ID |
| classroom_id | int | 班级ID（可选） |
| start_time | str | 开始时间（可选） |
| end_time | str | 结束时间（可选） |
| reason | str | 理由（可选） |

### 10.6 签到页查请假状态 `/leave/checkStatus` `{ task_id: int }`

### 10.7 老师看待审核 `/leave/teacherList` `{ pageNum, pageSize, status?, keyword? }`

### 10.8 老师审核请假 `/leave/review`
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 请假ID |
| approve | bool | true通过/false驳回 |
| note | str | 审核意见（可选） |

---

## 11. 班级管理 `/classroom`

### 教师端
| 接口 | 参数 | 说明 |
|------|------|------|
| `/classroom/create` | `{ name, description? }` | 创建班级 |
| `/classroom/update` | `{ id, name?, description? }` | 编辑班级 |
| `/classroom/delete` | `{ id }` | 删除班级 |
| `/classroom/list` | `{ pageNum, pageSize }` | 班级列表 |
| `/classroom/detail` | `{ id }` | 班级详情（含成员） |
| `/classroom/members` | `{ id }` | 成员列表 |
| `/classroom/addMember` | `{ classroom_id, student_id? }` | 添加成员 |
| `/classroom/removeMember` | `{ classroom_id, student_id }` | 移除成员 |
| `/classroom/refreshInviteCode` | `{ classroom_id }` | 刷新邀请码 |

### 学生端
| 接口 | 参数 | 说明 |
|------|------|------|
| `/classroom/myClasses` | `{}` | 我加入的班级 |
| `/classroom/allClasses` | `{ pageNum, pageSize }` | 可加入的班级 |
| `/classroom/join` | `{ invite_code }` | 通过邀请码加入 |
| `/classroom/leave` | `{ id }` | 退出班级 |

---

## 12. 业务参数速查

| 字段 | 可选值 |
|------|--------|
| scene | dorm / class / intern / general |
| mode | both / gps / face |
| status（任务） | pending / active / ended |
| status（记录） | checked / late / absent / leave |
| status（请假/申诉） | pending / approved / rejected |
| checkin_method | code / gps / photo / face / both / text / normal |
| face_status | none / locked / appealing / re_recordable |
| liveness actions | blink / turn_left / turn_right / mouth_open |
| biz_type | general / face_update |
| type（申诉） | appeal / leave |

---

## 13. 坐标参考

| 地点 | lat | lng |
|------|-----|-----|
| 南华大学雨母校区中心 | 26.8803 | 112.5152 |

| 场景 | 围栏半径 |
|------|----------|
| dorm | 300m |
| class | 200m |
| general | 500m |
| intern | 不限 |
