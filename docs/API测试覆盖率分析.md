# API 测试覆盖率分析

> 分析时间：2026-06-28

---

## 一、功能模块覆盖情况

| 模块 | 前缀 | 已测试 | 未测试 | 覆盖率 |
|------|------|--------|--------|--------|
| 认证 | /auth | ✅ 7 个 | - | 100% |
| 用户管理 | /user | ✅ 9 个 | - | 100% |
| 签到任务 | /task | ✅ 5 个 | remind/unsigned/exportTask | 70% |
| 签到记录 | /record | ✅ 6 个 | myRecords/timeline/report | 70% |
| 统计 | /stats | ✅ 2 个 | dimension/trend/export | 50% |
| 首页 | /home | ⚠️ 间接 | student/teacher | 0% |
| 申诉请假 | /appeal | ❌ 0 个 | submit/list/view | 0% |
| 个人中心 | /profile | ✅ 3 个 | security/deviceList/deviceBind | 50% |
| 打卡 | /punch | ❌ 0 个 | create/submit/status | 0% |
| 人脸策略 | /face | ❌ 0 个 | status/appeal/finalize/skip | 0% |
| 活体检测 | /liveness | ❌ 0 个 | enroll/status/submit | 0% |
| 提前请假 | /leave | ✅ 6 个 | - | 100% |
| 班级管理 | /classroom | ✅ 7 个 | myClasses/allClasses | 85% |
| 审计日志 | /audit | ✅ 5 个 | - | 100% |

---

## 二、未覆盖的 API 接口清单

### 2.1 首页模块 `/home`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /home/student | 学生首页 | P0 |
| POST /home/teacher | 教师首页 | P0 |
| POST /home/noticeList | 通知列表 | P1 |
| POST /home/noticeRead | 标记已读 | P2 |

### 2.2 申诉模块 `/appeal`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /appeal/submit | 提交申诉 | P0 |
| POST /appeal/myList | 我的申诉列表 | P1 |
| POST /appeal/teacherList | 教师审核列表 | P1 |
| POST /appeal/review | 审核申诉 | P1 |

### 2.3 人脸策略 `/face`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /face/status | 人脸状态 | P0 |
| POST /face/appeal | 人脸申诉 | P1 |
| POST /face/finalize | 确认人脸 | P1 |
| POST /face/skip | 跳过人脸 | P2 |

### 2.4 活体检测 `/liveness`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /liveness/enroll/create | 创建录入会话 | P0 |
| POST /liveness/enroll/status | 录入状态 | P1 |
| POST /liveness/enroll/upload | 上传活体照片 | P0 |
| POST /liveness/temp/submit | 临时活体提交 | P1 |
| POST /liveness/temp/clear | 清除临时数据 | P2 |

### 2.5 打卡模块 `/punch`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /punch/faceStatus | 人脸状态 | P0 |
| POST /punch/create | 创建打卡 | P1 |
| POST /punch/submit | 提交打卡 | P0 |
| POST /punch/status | 打卡状态 | P1 |
| POST /punch/upload | 上传照片 | P1 |

### 2.6 个人中心 `/profile`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /profile/security | 安全设置 | P1 |
| POST /profile/deviceList | 设备列表 | P2 |
| POST /profile/deviceBind | 绑定设备 | P2 |
| POST /profile/deviceUnbind | 解绑设备 | P2 |

### 2.7 任务扩展 `/task`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /task/remind | 一键提醒未签 | P1 |
| POST /task/unsigned | 未签学生列表 | P1 |
| POST /task/exportTask | 导出明细 | P1 |

### 2.8 记录扩展 `/record`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /record/myRecords | 我的签到记录 | P1 |
| POST /record/timeline | 签到时间线 | P2 |
| POST /record/report | 签到报告 | P2 |

### 2.9 统计扩展 `/stats`
| 接口 | 说明 | 优先级 |
|------|------|--------|
| POST /stats/dimension | 维度统计 | P1 |
| POST /stats/trend | 趋势统计 | P2 |
| POST /stats/export | 导出统计 | P1 |

---

## 三、缺失测试用例统计

| 优先级 | 缺失数量 | 说明 |
|--------|----------|------|
| P0 | 8 个 | 核心功能：首页、人脸、打卡 |
| P1 | 15 个 | 重要功能：申诉、提醒、导出 |
| P2 | 8 个 | 次要功能：设备管理、时间线 |
| **合计** | **31 个** | |

---

## 四、建议补充的测试用例

### 第一批（P0 - 必须）
1. 学生首页数据
2. 教师首页数据
3. 人脸状态查询
4. 人脸录入流程
5. 打卡提交
6. 打卡状态查询
7. 通知列表
8. 我的签到记录

### 第二批（P1 - 重要）
1. 申诉提交
2. 申诉列表
3. 申诉审核
4. 一键提醒未签
5. 未签学生列表
6. 导出明细
7. 维度统计
8. 导出统计

---

**结论**：当前覆盖约 **60%** 的接口，还需补充 **31 个** 测试用例达到 100% 覆盖。
