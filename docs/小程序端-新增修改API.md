# 小程序端 新增/修改 API 文档

> 对应之前 `小程序端开发指南-师生.md` 的补充。**仅列出本期新增或修改过的接口**。

---

## 一、定位+人脸打卡 `/punch`（全新模块）

### 人脸录入状态 `/punch/faceStatus`
请求（POST JSON，需登录）：
```
{}
```
返回 data：
| 字段 | 类型 | 说明 |
|------|------|------|
| has_face | bool | 是否已录入人脸 |

### 录入人脸 `/punch/enrollFace`
请求（POST JSON，需登录）：
| 字段 | 类型 | 说明 |
|------|------|------|
| image | str | 人脸照片 base64，上限 8MB（超出被422拦） |

成功返回 `{ enrolled: true, dim: 512, cached: true }`。
> 常见错误：`"未检测到人脸，请正对摄像头"`（照片无人脸）、`"检测到多张人脸，请确保画面只有本人"`

### 定位+人脸/仅定位/仅人脸打卡 `/punch/do`
请求（POST JSON，需登录）：
| 字段 | 类型 | 说明 |
|------|------|------|
| scene | str | 场景 `dorm`查寝 / `class`上课 / `intern`实习 / `general`通用 |
| **mode** | str | **打卡方式** `both`定位+人脸(默认) / `gps`仅定位 / `face`仅人脸 |
| lat | float/null | 纬度（gps/both 需要，仅人脸可空） |
| lng | float/null | 经度（gps/both 需要） |
| face_image | str | 人脸照片 base64（face/both 需要，仅定位可空），上限 8MB |
| log | str | 实习日志/备注（可选，实习场景用） |

成功返回 data 示例：
```json
{
  "id": 10, "scene": "dorm", "success": true,
  "lat": 26.8803, "lng": 112.5152,
  "distance": 45, "in_fence": true,
  "face_similarity": 0.95, "face_pass": true,
  "message": "查寝打卡成功（定位+人脸：在打卡范围内，人脸核验通过）"
}
```
> gps 模式不校验人脸，face 模式不校验定位。
> 失败时 code≠0，message 带具体原因。

### 我的打卡记录 `/punch/myList`
请求（POST JSON，需登录）：
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum | int | 页码 |
| pageSize | int | 每页条数 |
| scene | str | 场景过滤，空=全部 |

---

## 二、用户首页 `/home`（全新模块）

### 学生端首页 `/home/student`
请求（POST JSON，需登录）：`{}`
返回 data：
| 字段 | 说明 |
|------|------|
| `pending_tasks` | 待签到任务数组，每个含 `id/title/course_name/teacher_name/checkin_code/remaining剩余时长/start_time/end_time` |
| `stats` | 出勤统计 `{ total, checked, late, absent, leave, attend_rate出勤率, streak连续天数 }` |
| `reward` | 奖励进度 `{ points积分, level等级, progress进度%, rewards权益数组 }` |
| `notices` | 最新通知列表 |

### 老师端首页 `/home/teacher`
请求（POST JSON，需教师权限）：
| 字段 | 类型 | 说明 |
|------|------|------|
| course | str | 按课程筛选（可选） |
| klass | str | 按班级筛选（可选） |

返回 data：
| 字段 | 说明 |
|------|------|
| `status_count` | `{ pending, active, ended, total }` 任务状态计数 |
| `stats` | `{ total, checked, late, absent, attend_rate, distribution分布数组 }` |
| `recent_tasks` | 近期任务列表 |
| `filter_courses/filter_classes` | 可选的课程/班级列表 |

### 未签到学生名单 `/home/unsigned`
请求（POST JSON，需教师权限）：
| 字段 | 类型 | 说明 |
|------|------|------|
| task_id | int | 任务ID |

返回 `{ task, total_students班级总人数, signed_count已签人数, unsigned: [{id,name,student_no,class_name}] }`

### 一键提醒未签到 `/home/remind`
请求（POST JSON，需教师权限）：`{ task_id }`
返回 `{ reminded: 提醒人数 }`

### 通知列表 `/home/noticeList`
请求（POST JSON，需登录）：`{ pageNum, pageSize }`

### 标记通知已读 `/home/noticeRead`
请求（POST JSON，需登录）：`{ id }`

---

## 三、申诉请假 `/appeal`（全新模块）

### 学生提交申诉/请假 `/appeal/submit`
请求（POST JSON，需登录）：
| 字段 | 类型 | 说明 |
|------|------|------|
| task_id | int | 关联签到任务 |
| type | str | `appeal`申诉 / `leave`请假 |
| reason | str | 理由（必填） |
| evidence | str | 证据 url/base64（可选） |

### 学生看自己的申请 `/appeal/myList`
请求（POST JSON，需登录）：`{ pageNum, pageSize }`

---

## 四、个人签到记录 `/record`（新增接口）

### 个人记录(课程/时间筛选) `/record/myRecords`
请求（POST JSON，需登录）：
| 字段 | 类型 | 说明 |
|------|------|------|
| pageNum/pageSize | int | 分页 |
| course | str | 按课程名筛选 |
| start | str | 开始日期(如 "2026-06-01") |
| end | str | 结束日期(如 "2026-06-30") |

### 个人出勤统计面板 `/record/personalStats`
请求（POST JSON，需登录）：`{}`
返回 `{ total, checked, late, absent, leave, attend_rate, streak }`

### 个人月度/学期报告 `/record/report`
请求（POST JSON，需登录）：`{ period: "month"或"semester" }`
返回 `{ title, period, range, summary出勤汇总, by_course按课程分组 }`

### 导出个人记录 `/record/export`
请求（POST JSON，需登录）：`{ fmt: "csv"或"excel" }`
返回文件下载。

### 单条记录状态变更时间线 `/record/timeline`
请求（POST JSON，需登录）：`{ record_id }`
返回该签到记录从创建到现在的所有状态变更记录 `[{from_status, to_status, operator, reason, time}]`

---

## 五、任务 `/task`（新增接口）

### 手动标记(补签/请假) `/task/mark`
请求（POST JSON，需教师权限）：
| 字段 | 类型 | 说明 |
|------|------|------|
| task_id | int | 任务ID |
| student_id | int | 学生ID |
| status | str | 目标状态 `checked`/`late`/`absent`/`leave` |
| note | str | 备注说明 |

> 课程签到任务结束后会**自动生成下一期**（周期为"每周"则+7天），新任务的 parent_id 指向原任务。

---

## 六、认证 `/auth`（修改）

### 登录 `/auth/login` — 返回新增 `remote_warning`
| 字段 | 类型 | 说明 |
|------|------|------|
| remote_warning | str | 异地登录提醒（非空时弹出提示用户） |

### 注册 `/auth/register` — 新增验证码必填
| 字段 | 类型 | 说明 |
|------|------|------|
| code | str | 验证码（新增必填，先调 /auth/sendCode 获取） |

### 发送验证码 `/auth/sendCode` — 新增场景校验
- `scene="register"` 时要求目标手机/邮箱未注册
- `scene="reset"` 时要求目标手机/邮箱已注册

---

## 七、坐标参考
| 地点 | 纬度(lat) | 经度(lng) |
|------|-----------|-----------|
| 南华大学雨母校区中心 | 26.8803 | 112.5152 |

各场景围栏半径：
| 场景 | 半径 |
|------|------|
| 查寝 dorm | 300m |
| 上课 class | 200m |
| 通用 general | 500m |
