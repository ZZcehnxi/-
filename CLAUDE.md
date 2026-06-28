# 项目交接说明（CLAUDE.md）

> 本文件供新对话快速了解项目全貌。这是一个**同勤 — 校园考勤 + 思政打卡系统**，三端架构（后端 + 管理员网页 + 微信小程序）。

---

## 一、项目位置与结构

项目根：`C:\Users\LAN\Desktop\test`

```
test/
├── attendance-system/main/code/backend/   ← 后端（FastAPI）
│   ├── main.py / config.yaml / pyproject.toml
│   └── app/
│       ├── config.py database.py logger.py middleware.py cache.py scheduler.py deps.py
│       ├── models/    user/auth/attendance/notice/appeal/punch/liveness/leave/classroom/audit
│       ├── schemas/   common/user/auth/attendance/profile/liveness
│       ├── services/  auth/user/attendance/appeal/home/profile/punch/verify/face/geofence/liveness/leave/classroom/audit
│       ├── routers/   auth/user/task/record/stats/home/appeal/profile/punch/face_policy/liveness/leave/classroom/audit
│       └── decorators/ audit.py
├── miniprogram/                 ← 微信小程序（学生+教师，16个页面）
├── admin-web/                   ← 管理员网页（Vue3+ElementPlus+Vite）
├── docs/                        ← 文档（20+文件，含日报/API/分工/PPT）
└── bruno-tests/                 ← Bruno API 测试集合
```

---

## 二、技术栈

| 组件 | 说明 |
|------|------|
| 后端 | Python 3.13 + FastAPI + SQLAlchemy + MariaDB + Redis |
| 人脸识别 | InsightFace（buffalo_sc，CPU，本地） |
| 活体检测 | InsightFace 5点关键点（眨眼/转头/张嘴） |
| 小程序 | 原生微信小程序（16页面：学生+教师） |
| 平台端 | Vue3 + Element Plus + Vite |

### 启动命令
```bash
cd C:/Users/LAN/Desktop/test/attendance-system/main/code/backend
UV_PROJECT_ENVIRONMENT="D:/AI_Models/venv" uv run python main.py
# 健康检查：curl http://127.0.0.1:8080/health
```

### 数据库
- MariaDB `127.0.0.1:3308`，`root/root123`，库 `attendance`
- 13 张表：user/login_log/verify_code/user_device/attendance_task/attendance_record/notice/appeal/status_change/check_punch/liveness_session/leave_request/classroom/class_member/audit_log

---

## 三、后端 14 个模块、83 个接口

| 模块 | 前缀 | 核心功能 |
|------|------|---------|
| 认证 | `/auth` | 登录/注册/验证码/重置密码/日志 |
| 用户 | `/user` | 增删改查+批量（管理员鉴权） |
| 任务 | `/task` | 创建/列表/详情/统计/修改/删除/补签/撤销/导出 |
| 记录 | `/record` | 签到/查询/报告/导出/时间线/撤销 |
| 统计 | `/stats` | 总览/维度/趋势/导出（admin全量） |
| 首页 | `/home` | 学生/老师首页+提醒 |
| 申诉 | `/appeal` | 提交/审核/详情（含biz_type） |
| 个人 | `/profile` | 信息/密码/安全/设备 |
| 打卡 | `/punch` | 录入/打卡/查询 |
| 人脸策略 | `/face` | 状态/临时/确认/申诉/跳过 |
| 活体检测 | `/liveness` | 录入/打卡/查询（4种动作） |
| 提前请假 | `/leave` | 提交/查询/状态/审核/调度联动 |
| 班级管理 | `/classroom` | 增删改查+成员管理 |
| 审计日志 | `/audit` | 列表/详情/导出/统计 |

---

## 四、演示账号

| 角色 | 账号 | 密码 |
|------|------|------|
| 管理员 | admin | admin123 |
| 老师 | teacher01 | 123456 |
| 学生 | student01~10 | 123456 |

---

## 五、小程序页面（16页）

### 学生端（10页）
| 页面 | 功能 |
|------|------|
| login | 登录（支持角色跳转） |
| register | 注册 |
| student-home | 首页（出勤统计+待签到+班级） |
| student-checkin | 统一签到页（码/GPS/拍照/人脸/文字） |
| student-records | 签到记录（筛选+查看） |
| face-guide | 活体录入引导 |
| face-enroll | 活体录入（摄像头+4动作） |
| face-success | 录入成功页 |
| settings | 人脸管理+手机号+加入班级+退出 |
| change-pwd | 修改密码（独立页面） |

### 教师端（6页）
| 页面 | 功能 |
|------|------|
| publish | 发布签到（地图+选班+选方式） |
| history | 签到记录列表（筛选） |
| task-detail | 签到详情+补签+撤销+导出 |
| class-manage | 班级管理 |
| class-students | 班级成员 |
| leave-approve | 请假审批 |
| text-publish | 文字打卡发布 |
| text-history | 文字打卡记录 |
| personal | 个人中心 |
| notice | 通知 |

---

## 六、本次会话完成的工作

### 后端新增/改造
- 操作审计模块（装饰器+异步写入+查询/导出/统计）
- 班级管理模块（增删改查+成员）
- 提前请假模块（学生提交/老师审核/调度联动/时间冲突检测）
- 动态活体检测（录入/打卡/防重放/consumed状态）
- 文字打卡功能（text方式+打卡要求+文字内容）
- teacher_id 过滤修复、班级过滤修复、AttendanceRecord 唯一约束
- list_tasks 支持 classroom_id/start_date/end_date 筛选
- 迟到阈值统一为 3 分钟

### 小程序端
- 教师端代码合并（14页面+utils）
- 10 个学生端页面重构（浅绿玻璃拟态风格）
- 6 个教师端页面重构
- 底部导航栏统一（首页/请假/记录/设置）
- 返回键修复（padding-left 防重叠）
- 修改密码改为独立页面（避免安卓键盘闪退）

### 文档
- 教师端 API 文档、平台端 API 文档、三人分工方案
- 项目介绍 PPT 文案、UI 设计系统、系统开发日志

---

## 七、已知待办

- 验证码真实发送（生产关闭 dev_code）
- 人脸/证据图真实文件存储（当前存 base64）
- 微信真机 HTTPS 问题
- 教师端小程序开发（队友负责）
- 平台端班级管理页 + 审计日志页
- PPT 演示准备

---

## 八、Git 仓库

- 地址：`https://xplaza.cn/mGOzaWLfHwedPqeg/Tongchum-app.git`
- 分支：`master`（生产）、`feature/v2-audit-leave-text-checkin`（开发）
- 小程序代码在仓库 `code/miniprogram` 下，本地在 `C:\Users\LAN\Desktop\test\miniprogram`

---

## 九、工作风格约定

1. 改后端只加不改，不动已有接口
2. 数据库迁移用 pymysql 脚本
3. 改完必回归测试
4. bug 排查亲自实测，不盲信报告
5. 每次改动同步更新 `docs/系统开发日志.md`
