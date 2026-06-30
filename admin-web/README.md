# 同勤 · 管理员网页端（admin-web）

课堂考勤系统平台端，**管理员专用**。技术栈：Vue3 + Vite + Element Plus + Pinia + Vue Router + ECharts。

## 启动

```bash
cd admin-web
npm install --registry=https://registry.npmmirror.com   # 仅首次
npm run dev                                              # → http://localhost:5173
```

> 启动前确认后端在 `http://localhost:8080` 运行。Vite 已配置代理：前端 `/api/xxx` → 后端 `/xxx`，无需关心跨域。

演示账号：`admin` / `admin123`

## 功能页面

| 路由 | 页面 | 说明 |
|------|------|------|
| `/login` | 登录 | 管理员登录，支持「记住密码」 |
| `/dashboard` | 仪表盘 | 统计卡片 + 出勤趋势/状态分布/班级对比 ECharts 图表 |
| `/users` | 用户管理 | 增删改查、批量启停/删除、文件上传导入、导出、创建管理员 |
| `/tasks` | 签到任务 | 任务列表、详情+统计、强制结束、删除 |
| `/records` | 打卡记录 | 多条件筛选（任务/学号/状态/时间）、导出 |
| `/login-logs` | 登录日志 | 登录时间 / IP / 设备追溯 |

## 目录结构

```
src/
├── api/index.js        # 接口封装（auth/user/task/record/stats）
├── utils/
│   ├── request.js      # axios 实例：token 注入、{code,message,data} 统一处理、401 拦截
│   └── format.js       # 枚举映射、时间格式化、CSV 下载
├── store/user.js       # Pinia：登录态与用户信息
├── router/index.js     # 路由 + 登录守卫
├── components/StatCard.vue
├── views/              # 各页面
└── styles/main.scss    # 全局样式
```

## 接口约定

所有接口 `POST` + JSON，返回 `{ code, message, data }`，`code === 0` 为成功；分页接口附带 `totalNum` / `totalPage`。请求自动携带登录 token。

## 健壮性说明

后端真实字段名可能与文档略有出入，本项目在展示层对常见别名做了兼容（如 `title/name`、`checkin_time/created_at`、`code/checkin_code`），联调时如有字段对不上，改对应 `views/*.vue` 的取值即可。导出/导入在后端未就绪时有前端兜底。
