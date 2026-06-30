<template>
  <div class="login">
    <!-- 左：品牌展示区 -->
    <aside class="brand-side">
      <div class="brand-bg">
        <span class="orb orb-1"></span>
        <span class="orb orb-2"></span>
        <span class="grid"></span>
      </div>

      <div class="brand-content">
        <div class="brand-logo">
          <div class="logo-mark">
            <el-icon><Select /></el-icon>
          </div>
          <span class="logo-word">同勤 TongQin</span>
        </div>

        <div class="brand-headline">
          <h1>课堂考勤<br />智能管理平台</h1>
          <p>一处掌握全平台签到、用户与统计，<br />让每一次出勤都清晰可溯。</p>
        </div>

        <div class="brand-foot">© 2026 同勤 · 课堂考勤系统</div>
      </div>
    </aside>

    <!-- 右：表单区 -->
    <main class="form-side">
      <div class="form-wrap">
        <!-- 窄屏时顶部显示的小 logo -->
        <div class="mini-logo">
          <div class="logo-mark sm"><el-icon><Select /></el-icon></div>
          <span>同勤</span>
        </div>

        <header class="form-head">
          <h2>欢迎回来</h2>
          <p>请使用管理员账号登录后台</p>
        </header>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          size="large"
          class="login-form"
          @keyup.enter="onSubmit"
        >
          <el-form-item prop="username">
            <label class="field-label">账号</label>
            <el-input
              v-model="form.username"
              placeholder="请输入管理员账号"
              :prefix-icon="User"
              clearable
            />
          </el-form-item>

          <el-form-item prop="password">
            <label class="field-label">密码</label>
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
            />
          </el-form-item>

          <div class="form-row">
            <el-checkbox v-model="form.remember">记住密码</el-checkbox>
          </div>

          <el-button
            type="primary"
            class="submit-btn"
            :loading="loading"
            @click="onSubmit"
          >
            <span class="btn-text">{{ loading ? '登录中…' : '登 录' }}</span>
          </el-button>
        </el-form>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Select } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref()
const loading = ref(false)
const REMEMBER_KEY = 'tongqin_remember'

const form = reactive({
  username: '',
  password: '',
  remember: false
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

onMounted(() => {
  // 回填记住的账号密码
  const saved = localStorage.getItem(REMEMBER_KEY)
  if (saved) {
    try {
      const { username, password } = JSON.parse(saved)
      form.username = username
      form.password = password
      form.remember = true
    } catch (e) {
      /* ignore */
    }
  }
})

async function onSubmit() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await userStore.login({ ...form })
      if (form.remember) {
        localStorage.setItem(
          REMEMBER_KEY,
          JSON.stringify({ username: form.username, password: form.password })
        )
      } else {
        localStorage.removeItem(REMEMBER_KEY)
      }
      ElMessage.success('登录成功')
      router.replace('/dashboard')
    } catch (e) {
      // request.js 已弹错误提示
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped lang="scss">
/* ---------- 设计令牌（深青墨绿专业感配色） ---------- */
$ink: #0f766e; // 主品牌深青
$ink-deep: #115e59; // 更深一档
$ink-darker: #0b4d47; // 渐变收尾
$accent: #14b8a6; // 交互高亮 teal
$text-main: #1f2933;
$text-sub: #6b7785;

.login {
  height: 100%;
  display: flex;
  background: #fff;
}

/* ============ 左侧品牌区 ============ */
.brand-side {
  position: relative;
  flex: 0 0 44%;
  max-width: 560px;
  overflow: hidden;
  background: linear-gradient(150deg, $ink 0%, $ink-deep 55%, $ink-darker 100%);
  color: #fff;
}

/* 背景装饰：两个柔光球 + 极淡网格，克制不花哨 */
.brand-bg {
  position: absolute;
  inset: 0;
}
.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
}
.orb-1 {
  width: 420px;
  height: 420px;
  top: -130px;
  right: -150px;
  background: radial-gradient(circle, rgba(20, 184, 166, 0.45), transparent 68%);
}
.orb-2 {
  width: 340px;
  height: 340px;
  bottom: -110px;
  left: -110px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.14), transparent 70%);
}
.grid {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 38px 38px;
  mask-image: radial-gradient(circle at 30% 40%, #000 0%, transparent 75%);
}

.brand-content {
  position: relative;
  z-index: 1;
  height: 100%;
  padding: 52px 50px 36px;
  display: flex;
  flex-direction: column;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo-mark {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
}
.logo-word {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 1px;
}

.brand-headline {
  margin: auto 0;
}
.brand-headline h1 {
  font-size: 36px;
  line-height: 1.28;
  font-weight: 700;
  margin: 0 0 16px;
  letter-spacing: 1px;
}
.brand-headline p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.78);
}

.brand-foot {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.55);
}

/* ============ 右侧表单区 ============ */
.form-side {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #fbfcfd;
}
.form-wrap {
  width: 100%;
  max-width: 340px;
}

.mini-logo {
  display: none;
  align-items: center;
  gap: 10px;
  margin-bottom: 26px;
  font-size: 18px;
  font-weight: 600;
  color: $ink;
}
.logo-mark.sm {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: $ink;
  border: none;
  color: #fff;
  font-size: 17px;
}

.form-head h2 {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  color: $text-main;
  letter-spacing: 0.5px;
}
.form-head p {
  margin: 0 0 30px;
  font-size: 13.5px;
  color: $text-sub;
}

/* ---- 表单字段：标签 + 输入框 ---- */
.login-form :deep(.el-form-item) {
  margin-bottom: 20px;
}
.field-label {
  display: block;
  width: 100%;
  font-size: 13px;
  font-weight: 600;
  color: #475563;
  margin-bottom: 7px;
  letter-spacing: 0.3px;
}

/* 输入框：更克制的描边、聚焦时柔和的 teal 光晕 + 轻微上浮 */
.login-form :deep(.el-input__wrapper) {
  border-radius: 11px;
  padding: 2px 14px;
  box-shadow: 0 0 0 1px #e3e8ed inset;
  background: #fff;
  transition: box-shadow 0.25s ease, transform 0.25s ease;
}
.login-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #bcc6ce inset;
}
.login-form :deep(.el-input.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 2px $accent inset, 0 6px 18px rgba(20, 184, 166, 0.16);
  transform: translateY(-1px);
}
.login-form :deep(.el-input__inner) {
  height: 46px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.5px;
  color: $text-main;
  font-family: 'DM Sans', 'Inter', 'PingFang SC', -apple-system, sans-serif;
}
.login-form :deep(.el-input__inner::placeholder) {
  font-weight: 400;
  letter-spacing: 0;
  color: #aab2bb;
}
.login-form :deep(.el-input__prefix) {
  color: #9aa4af;
  font-size: 17px;
  transition: color 0.25s;
}
.login-form :deep(.el-input.is-focus .el-input__prefix) {
  color: $accent;
}

/* ---- 记住密码：把勾选色从默认蓝改成品牌 teal ---- */
.form-row {
  margin: -2px 0 24px;
}
.form-row :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: $accent;
  border-color: $accent;
}
.form-row :deep(.el-checkbox__input.is-checked + .el-checkbox__label) {
  color: $ink;
}
.form-row :deep(.el-checkbox__inner:hover) {
  border-color: $accent;
}
.form-row :deep(.el-checkbox__label) {
  font-size: 13.5px;
  color: #5a6671;
}

/* ---- 主按钮：渐变 + 流光动效 + 按压反馈 ---- */
.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  letter-spacing: 8px;
  font-weight: 600;
  border: none;
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(120deg, $ink 0%, $accent 50%, $ink 100%);
  background-size: 220% 100%;
  background-position: 0% 0%;
  box-shadow: 0 8px 22px rgba(15, 118, 110, 0.3);
  transition: background-position 0.6s ease, transform 0.15s, box-shadow 0.25s;
}
.submit-btn:hover {
  background-position: 100% 0%;
  box-shadow: 0 12px 28px rgba(15, 118, 110, 0.4);
}
.submit-btn:active {
  transform: translateY(2px);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.32);
}
/* 划过按钮时的高光扫光 */
.submit-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -75%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    100deg,
    transparent,
    rgba(255, 255, 255, 0.35),
    transparent
  );
  transform: skewX(-20deg);
  transition: left 0.6s ease;
}
.submit-btn:hover::before {
  left: 130%;
}
.btn-text {
  position: relative;
  z-index: 1;
}

/* ============ 响应式：窄屏隐藏左侧品牌区 ============ */
@media (max-width: 860px) {
  .brand-side {
    display: none;
  }
  .form-side {
    background: linear-gradient(160deg, #eef6f5 0%, #fbfcfd 60%);
  }
  .mini-logo {
    display: flex;
  }
  .form-wrap {
    background: #fff;
    padding: 36px 30px;
    border-radius: 18px;
    box-shadow: 0 18px 50px rgba(15, 118, 110, 0.1);
  }
}
</style>
