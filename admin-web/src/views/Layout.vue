<template>
  <div class="layout">
    <!-- 顶部水平导航栏 -->
    <header class="topbar">
      <div class="topbar-inner">
        <!-- 品牌 -->
        <div class="brand" @click="router.push('/dashboard')">
          <div class="brand-mark"><el-icon><Select /></el-icon></div>
          <span class="brand-name">同勤</span>
        </div>

        <!-- 菜单（水平一排，胶囊高亮） -->
        <nav class="nav">
          <router-link
            v-for="m in menus"
            :key="m.path"
            :to="m.path"
            class="nav-item"
            :class="{ active: isActive(m.path) }"
          >
            <el-icon class="nav-icon"><component :is="m.icon" /></el-icon>
            <span>{{ m.title }}</span>
          </router-link>
        </nav>

        <!-- 右侧用户 -->
        <div class="topbar-right">
          <el-dropdown @command="onCommand">
            <span class="user">
              <el-avatar :size="32" :src="userStore.avatar" class="avatar">
                {{ userStore.name.charAt(0) }}
              </el-avatar>
              <span class="uname">{{ userStore.name }}</span>
              <el-icon class="caret"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="info" :icon="UserFilled">
                  {{ userStore.userInfo?.username || '管理员' }}
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided :icon="SwitchButton">
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <!-- 内容区 -->
    <main class="content">
      <router-view v-slot="{ Component }">
        <transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  Select, ArrowDown, UserFilled, SwitchButton
} from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const menus = [
  { path: '/dashboard', title: '仪表盘', icon: 'Odometer' },
  { path: '/users', title: '用户管理', icon: 'User' },
  { path: '/tasks', title: '签到任务', icon: 'Calendar' },
  { path: '/appeals', title: '申诉审核', icon: 'DocumentChecked' },
  { path: '/leave', title: '请假管理', icon: 'Tickets' },
  { path: '/login-logs', title: '登录日志', icon: 'Clock' },
  { path: '/classroom', title: '班级管理', icon: 'School' },
  { path: '/audit', title: '审计日志', icon: 'Notebook' }
]

function isActive(path) {
  return route.path === path || route.path.startsWith(path + '/')
}

onMounted(() => {
  if (!userStore.userInfo) {
    userStore.fetchInfo().catch(() => {})
  }
})

function onCommand(cmd) {
  if (cmd === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      type: 'warning',
      confirmButtonText: '退出',
      cancelButtonText: '取消'
    })
      .then(() => {
        userStore.logout()
        ElMessage.success('已退出登录')
        router.replace('/login')
      })
      .catch(() => {})
  }
}
</script>

<style scoped lang="scss">
/* ---- 配色：淡青绿渐变（与登录页同色系，整体偏淡） ---- */
$ink: #0f766e;
$accent: #14b8a6;

.layout {
  min-height: 100%;
  background: var(--tq-bg);
}

/* ============ 顶部导航栏 ============ */
.topbar {
  height: 56px;
  /* 淡青绿 → 白的横向渐变，清爽不厚重 */
  background: linear-gradient(100deg, #0f766e 0%, #14b8a6 42%, #5eead4 100%);
  box-shadow: 0 4px 20px rgba(15, 118, 110, 0.18);
  position: sticky;
  top: 0;
  z-index: 100;
}
.topbar-inner {
  max-width: 1440px;
  height: 100%;
  margin: 0 auto;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 品牌 */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;
}
.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 20px;
}
.brand-name {
  color: #fff;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 1px;
}

/* 水平菜单 */
.nav {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}
.nav::-webkit-scrollbar {
  display: none;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 36px;
  padding: 0 10px;
  border-radius: 18px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: 0.3px;
  white-space: nowrap;
  transition: all 0.22s ease;
}
.nav-item .nav-icon {
  font-size: 15px;
}
.nav-item:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
}
/* 选中态：白色胶囊（借鉴参考图） */
.nav-item.active {
  color: $ink;
  background: #fff;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

/* 右侧用户 */
.topbar-right {
  flex-shrink: 0;
}
.user {
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  outline: none;
  padding: 5px 12px 5px 5px;
  border-radius: 22px;
  transition: background 0.2s;
}
.user:hover {
  background: rgba(255, 255, 255, 0.16);
}
.avatar {
  background: rgba(255, 255, 255, 0.95);
  color: $ink;
  font-weight: 600;
}
.uname {
  font-size: 14.5px;
  color: #fff;
  font-weight: 500;
}
.caret {
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
}

/* ============ 内容区 ============ */
.content {
  max-width: 1440px;
  margin: 0 auto;
  padding: 4px 8px 24px;
}

/* 路由切换过渡 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.22s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* 窄屏：菜单文字收起，仅留图标，避免拥挤 */
@media (max-width: 920px) {
  .topbar-inner {
    gap: 16px;
    padding: 0 16px;
  }
  .nav-item {
    padding: 0 12px;
  }
  .nav-item span {
    display: none;
  }
  .uname {
    display: none;
  }
}
</style>
