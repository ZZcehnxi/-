<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <div class="brand">
        <span class="brand-icon">📋</span>
        <span class="brand-text">考勤管理平台</span>
      </div>
      <el-menu :default-active="$route.path" router class="menu" background-color="#001529"
               text-color="#b0b8c4" active-text-color="#fff">
        <el-menu-item index="/dashboard"><el-icon><DataLine /></el-icon><span>仪表盘</span></el-menu-item>
        <el-menu-item index="/users"><el-icon><User /></el-icon><span>用户管理</span></el-menu-item>
        <el-menu-item index="/tasks"><el-icon><Calendar /></el-icon><span>签到任务</span></el-menu-item>
        <el-menu-item index="/records"><el-icon><Document /></el-icon><span>打卡记录</span></el-menu-item>
        <el-menu-item index="/login-logs"><el-icon><Key /></el-icon><span>登录日志</span></el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <span class="page-title">{{ $route.name }}</span>
        <el-dropdown @command="onCommand">
          <span class="user-info">
            <el-avatar :size="32" style="background:#409eff">{{ user.name?.[0] }}</el-avatar>
            <span class="user-name">{{ user.name }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const user = ref(JSON.parse(localStorage.getItem('user') || '{}'))

function onCommand(cmd) {
  if (cmd === 'logout') {
    ElMessageBox.confirm('确定退出登录？', '提示', { type: 'warning' }).then(() => {
      localStorage.clear()
      router.push('/login')
    })
  }
}
</script>

<style scoped>
.layout { height: 100%; }
.aside { background: #001529; }
.brand {
  height: 60px; display: flex; align-items: center; gap: 10px;
  padding: 0 20px; color: #fff; font-size: 17px; font-weight: 600;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}
.brand-icon { font-size: 22px; }
.menu { border: none; }
.header {
  background: #fff; display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08); padding: 0 24px;
}
.page-title { font-size: 18px; font-weight: 600; color: #303133; }
.user-info { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.user-name { font-size: 14px; color: #303133; }
.main { background: #f0f2f5; padding: 20px; }
</style>
