import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/login', component: () => import('../views/Login.vue') },
  {
    path: '/',
    component: () => import('../views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: '仪表盘', component: () => import('../views/Dashboard.vue') },
      { path: 'users', name: '用户管理', component: () => import('../views/Users.vue') },
      { path: 'tasks', name: '签到任务', component: () => import('../views/Tasks.vue') },
      { path: 'records', name: '打卡记录', component: () => import('../views/Records.vue') },
      { path: 'login-logs', name: '登录日志', component: () => import('../views/LoginLogs.vue') },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 登录守卫
const PUBLIC = ['/login']
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (!PUBLIC.includes(to.path) && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
