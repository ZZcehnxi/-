<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <div class="logo">📋</div>
        <h1>考勤管理平台</h1>
        <p>Attendance Admin Console</p>
      </div>
      <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="onLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="账号" size="large" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" size="large"
                    :prefix-icon="Lock" show-password @keyup.enter="onLogin" />
        </el-form-item>
        <div class="login-options">
          <el-checkbox v-model="form.remember">记住账号密码</el-checkbox>
        </div>
        <el-button type="primary" size="large" style="width:100%" :loading="loading" @click="onLogin">
          登 录
        </el-button>
      </el-form>
      <div class="tip">管理员专用 · 老师/学生请使用小程序</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { authApi } from '../api'

const router = useRouter()
const formRef = ref()
const loading = ref(false)
const form = reactive({ username: '', password: '', remember: false })
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

// 记住密码：进页面时自动填充
onMounted(() => {
  const saved = localStorage.getItem('rememberLogin')
  if (saved) {
    const { username, password } = JSON.parse(saved)
    form.username = username
    form.password = password
    form.remember = true
  }
})

async function onLogin() {
  await formRef.value.validate()
  loading.value = true
  try {
    const res = await authApi.login({
      username: form.username,
      password: form.password,
      remember: form.remember,
    })
    if (res.code === 0) {
      const { token, user } = res.data
      if (user.role !== 'admin') {
        ElMessage.error('仅管理员可登录平台端，老师/学生请用小程序')
        return
      }
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      // 记住密码：存账号密码用于下次自动填充
      if (form.remember) {
        localStorage.setItem('rememberLogin', JSON.stringify({ username: form.username, password: form.password }))
      } else {
        localStorage.removeItem('rememberLogin')
      }
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } else {
      ElMessage.error(res.message)
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.login-card {
  width: 400px;
  padding: 48px 40px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}
.login-header { text-align: center; margin-bottom: 32px; }
.logo { font-size: 48px; }
.login-header h1 { font-size: 24px; color: #303133; margin: 12px 0 4px; }
.login-header p { font-size: 13px; color: #909399; }
.login-options {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;
}
.to-register { font-size: 14px; color: #409eff; cursor: pointer; }
.to-register:hover { text-decoration: underline; }
.tip { text-align: center; margin-top: 20px; font-size: 12px; color: #c0c4cc; }
</style>
