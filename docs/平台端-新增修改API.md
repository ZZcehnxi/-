# 平台端 新增/修改 API 文档

> 对应之前 `平台端开发指南-管理员网页.md` 的补充。**仅列出本期新增或修改过的接口**，未变的用户管理/签到任务/记录/统计等接口见原文档。

---

## 一、定位+人脸打卡 `/punch`（全新模块）

> 管理员/老师可查看全平台打卡记录。

### 打卡记录列表 `/punch/list`
请求（POST JSON）：
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum | int | 页码 |
| pageSize | int | 每页条数 |
| scene | str | 场景过滤 dorm/class/intern/general，空=全部 |
| success | bool/null | 是否成功，null=全部 |

返回 data 数组，每条打卡记录：
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 记录ID |
| user_id | int | 用户ID |
| user_name | str | 姓名 |
| scene | str | 打卡场景 |
| lat/lng | float/null | 定位(仅人脸时为null) |
| distance | float/null | 距围栏中心距离(仅定位时为null) |
| in_fence | bool/null | 是否在围栏内(仅定位时为null) |
| face_similarity | float/null | 人脸相似度(仅人脸时为null) |
| face_pass | bool | 人脸是否通过 |
| success | bool | 打卡是否成功 |
| message | str | 结果说明 |
| log | str/null | 实习日志 |
| time | str | 打卡时间 |

---

## 二、申诉请假 `/appeal`（全新模块）

### 老师看待审核申请 `/appeal/teacherList`
请求（POST JSON）：
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum | int | 页码 |
| pageSize | int | 每页条数 |
| status | str | 状态过滤 pending/approved/rejected，空=全部 |

返回 data 数组，每条：
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 申请ID |
| task_id | int | 关联签到任务 |
| student_id | int | 学生ID |
| student_name | str | 学生姓名 |
| type | str | 类型 appeal申诉/leave请假 |
| reason | str | 申请理由 |
| evidence | str/null | 证据url |
| status | str | 状态 pending/approved/rejected |
| review_note | str/null | 审核意见 |
| created_at | str | 提交时间 |
| reviewed_at | str/null | 审核时间 |

---

## 三、统计 `/stats`（新增接口）

### 多维度统计 `/stats/dimension`
请求（POST JSON，需教师/管理员权限）：
| 字段 | 类型 | 说明 |
|------|------|------|
| dimension | str | 统计维度 class/student/course/time |
| start | str | 起始日期(如 "2026-06-01") |
| end | str | 结束日期(如 "2026-06-30") |

返回 data 按维度分组的数据列表。

### 签到趋势 `/stats/trend`
请求（POST JSON，需教师/管理员权限）：
| 字段 | 类型 | 说明 |
|------|------|------|
| days | int | 统计天数（默认30） |

返回逐日的签到数据趋势列表。

### 导出签到结果 `/stats/export`
请求（POST JSON，需教师/管理员权限）：
| 字段 | 类型 | 说明 |
|------|------|------|
| fmt | str | csv 或 excel |
| start | str | 起始日期 |
| end | str | 结束日期 |
| klass | str | 班级筛选 |
| course | str | 课程筛选 |

返回文件下载（Content-Disposition: attachment）。

---

## 四、认证 `/auth`（修改）

### 登录 `/auth/login` — 返回值增加了 `remote_warning`
| 新增字段 | 类型 | 说明 |
|---------|------|------|
| remote_warning | str | 异地登录提醒消息（开启开关 + IP变化时有值，否则空） |

### 发送验证码 `/auth/sendCode` — 返回值增加了 `dev_code`
| 新增字段 | 类型 | 说明 |
|---------|------|------|
| dev_code | str | 开发环境返回验证码明文（生产环境无此字段） |

---

## 五、角色取值速查
| 字段 | 可选值 |
|------|--------|
| scene | `dorm`(查寝) / `class`(上课) / `intern`(实习) / `general`(通用) |
| mode | `both`(定位+人脸) / `gps`(仅定位) / `face`(仅人脸) |
| appeal type | `appeal`(申诉) / `leave`(请假) |
| appeal status | `pending` / `approved` / `rejected` |
