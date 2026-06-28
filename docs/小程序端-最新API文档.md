# 小程序端 最新 API 文档

> 本文档用于**微信小程序（师生端）**开发，基于当前后端实际接口整理。
> 统一返回体：`{ code, message, log, data }`；`code=0` 成功，`code=-1` 失败，`code=401` 未登录。
> 所有接口 `POST JSON`，鉴权：`Authorization: Bearer <token>`。

---

## 1. 认证 `/auth`

### 1.1 登录 `/auth/login`
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | str | 是 | 账号 |
| password | str | 是 | 密码 |
| remember | bool | 否 | 记住密码 |

返回：`{ token, user, expires_in, remote_warning }`

### 1.2 发送验证码 `/auth/sendCode`
| 字段 | 类型 | 说明 |
|------|------|------|
| target | str | 手机号或邮箱 |
| scene | str | register / reset |

### 1.3 注册 `/auth/register`
| 字段 | 类型 | 说明 |
|------|------|------|
| role | str | student / teacher |
| name/username/password | str | 基础信息 |
| phone/email/code | str | 联系方式+验证码 |
| student_id/class_name | str | 学生字段 |
| teacher_id/department | str | 教师字段 |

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
| pageNum/pageSize | int | 分页 |
| status | str | pending/active/ended |
| teacher_id | int | 按老师过滤 |
| keyword | str | 关键字 |

### 2.2 任务详情 `/task/view` `{ id }`

---

## 3. 签到 `/record`

### 3.1 学生签到 `/record/checkin`
| 字段 | 类型 | 说明 |
|------|------|------|
| task_id | int | 任务ID |
| code | str | 签到码 |
| gps_lat/gps_lng | float | 定位 |
| photo | str | 拍照凭证 |

### 3.2 我的签到记录 `/record/myList` `{ pageNum, pageSize }`

### 3.3 个人记录筛选 `/record/myRecords`
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum/pageSize | int | 分页 |
| course | str | 课程筛选 |
| start/end | str | 日期范围 |

### 3.4 个人出勤统计 `/record/personalStats` `{}`

### 3.5 个人报告 `/record/report` `{ period: "month"/"semester" }`

### 3.6 导出个人记录 `/record/export` `{ fmt: "csv"/"excel" }`

### 3.7 记录时间线 `/record/timeline` `{ record_id }`

---

## 4. 首页 `/home`

### 4.1 学生首页 `/home/student` `{}`

### 4.2 老师首页 `/home/teacher` `{ course?, klass? }`

### 4.3 未签到名单 `/home/unsigned` `{ task_id }`

### 4.4 一键提醒 `/home/remind` `{ task_id }`

### 4.5 通知列表 `/home/noticeList` `{ pageNum, pageSize }`

### 4.6 标记已读 `/home/noticeRead` `{ id }`

---

## 5. 申诉请假 `/appeal`

### 5.1 提交申诉 `/appeal/submit`
| 字段 | 类型 | 说明 |
|------|------|------|
| task_id | int | 关联任务 |
| type | str | appeal/leave |
| biz_type | str | general/face_update |
| reason | str | 理由 |
| evidence | str | 证据 |

### 5.2 我的申请 `/appeal/myList` `{ pageNum, pageSize }`

---

## 6. 个人中心 `/profile`

### 6.1 查看信息 `/profile/info` `{}`
### 6.2 修改信息 `/profile/update` `{ name?, avatar_url?, class_name?, department? }`
### 6.3 绑定 `/profile/bind` `{ kind: "phone"/"email", value, code }`
### 6.4 解绑 `/profile/unbind` `{ kind: "phone"/"email" }`
### 6.5 改密码 `/profile/changePassword` `{ old_password?, code?, new_password }`
### 6.6 安全策略 `/profile/security` `{ remote_alert?, single_device? }`
### 6.7 设备列表 `/profile/deviceList` `{}`
### 6.8 绑定设备 `/profile/deviceBind` `{}`
### 6.9 解绑设备 `/profile/deviceUnbind` `{ id }`

---

## 7. 人脸打卡 `/punch`（静态模式）

### 7.1 人脸状态 `/punch/faceStatus` `{}`
返回：`{ has_face, face_status }`

### 7.2 录入人脸 `/punch/enrollFace` `{ image: "base64" }`

### 7.3 打卡 `/punch/do`
| 字段 | 类型 | 说明 |
|------|------|------|
| scene | str | dorm/class/intern/general |
| mode | str | both/gps/face |
| lat/lng | float | 定位 |
| face_image | str | 人脸图 base64 |
| log | str | 备注 |

### 7.4 我的打卡记录 `/punch/myList` `{ pageNum, pageSize, scene? }`

---

## 8. 人脸策略 `/face`

### 8.1 策略状态 `/face/status` `{}`
返回：`{ face_status, has_face, temp_count, pending_appeal_id }`

### 8.2 提交临时人脸 `/face/temp/submit` `{ image: "base64" }`

### 8.3 清空临时人脸 `/face/temp/clear` `{}`

### 8.4 确认最终人脸 `/face/finalize` `{ selected_index: 0-2 }`

### 8.5 人脸修改申诉 `/face/appeal/submit` `{ reason?, evidence? }`

---

## 9. 动态活体检测 `/liveness`（新增重点）

### 9.1 创建录入会话 `/liveness/enroll/create` `{}`
返回：
| 字段 | 说明 |
|------|------|
| session_token | 会话令牌 |
| actions | 动作序列 `["blink","turn_left","turn_right","mouth_open"]` |
| expire_at | 过期时间 |

### 9.2 上传录入帧 `/liveness/enroll/upload`
| 字段 | 类型 | 说明 |
|------|------|------|
| session_token | str | 会话令牌 |
| frame | str | 当前帧 base64 |

返回：
| 字段 | 说明 |
|------|------|
| session_status | pending/completed |
| current_action | 当前动作 |
| action_completed | 本帧是否完成当前动作 |
| progress | "2/4" 进度 |
| message | 提示信息 |

### 9.3 查询录入状态 `/liveness/enroll/status` `{ session_token }`

### 9.4 创建打卡会话 `/liveness/punch/create` `{}`
返回：同 9.1（actions 为随机 1-2 个动作）

### 9.5 上传打卡帧 `/liveness/punch/upload`
| 字段 | 类型 | 说明 |
|------|------|------|
| session_token | str | 会话令牌 |
| frame | str | 当前帧 base64 |

返回：同 9.2

### 9.6 查询打卡状态 `/liveness/punch/status` `{ session_token }`

### 9.7 活体打卡提交 `/liveness/punch/submit`
| 字段 | 类型 | 说明 |
|------|------|------|
| session_token | str | 已完成的会话令牌 |
| scene | str | 打卡场景 |
| mode | str | both/gps/face |
| lat/lng | float | 定位 |
| log | str | 备注 |

---

## 10. 业务参数速查

| 字段 | 可选值 |
|------|--------|
| scene | dorm/class/intern/general |
| mode | both/gps/face |
| status(任务) | pending/active/ended |
| status(记录) | checked/late/absent/leave |
| face_status | none/locked/appealing/re_recordable |
| liveness actions | blink/turn_left/turn_right/mouth_open |
| biz_type | general/face_update |

---

## 11. 坐标参考

| 地点 | lat | lng |
|------|-----|-----|
| 南华大学雨母校区中心 | 26.8803 | 112.5152 |

| 场景 | 围栏半径 |
|------|----------|
| dorm | 300m |
| class | 200m |
| general | 500m |
| intern | 不限 |
