import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/request'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', public: true }
  },
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '仪表盘', icon: 'Odometer' }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/Users.vue'),
        meta: { title: '用户管理', icon: 'User' }
      },
      {
        path: 'tasks',
        name: 'Tasks',
        component: () => import('@/views/Tasks.vue'),
        meta: { title: '签到任务', icon: 'Calendar' }
      },
      {
        path: 'login-logs',
        name: 'LoginLogs',
        component: () => import('@/views/LoginLogs.vue'),
        meta: { title: '登录日志', icon: 'Clock' }
      },
      {
        path: 'classroom',
        name: 'Classroom',
        component: () => import('@/views/Classroom.vue'),
        meta: { title: '班级管理', icon: 'School' }
      },
      {
        path: 'audit',
        name: 'Audit',
        component: () => import('@/views/Audit.vue'),
        meta: { title: '审计日志', icon: 'Notebook' }
      },
      {
        path: 'leave',
        name: 'Leave',
        component: () => import('@/views/Leave.vue'),
        meta: { title: '请假管理', icon: 'Tickets' }
      },
      {
        path: 'appeals',
        name: 'Appeals',
        component: () => import('@/views/Appeals.vue'),
        meta: { title: '申诉审核', icon: 'DocumentChecked' }
      }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全局前置守卫：登录态校验
router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} · 同勤管理后台` : '同勤管理后台'
  const token = getToken()
  if (to.meta.public) {
    // 已登录访问登录页 → 直接进首页
    if (token && to.path === '/login') return next('/dashboard')
    return next()
  }
  if (!token) return next('/login')
  next()
})

export default router
