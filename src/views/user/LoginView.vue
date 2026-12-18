<template>
  <div class="auth-wrap">
    <div class="auth-card mhop-card">
      <h2>欢迎回来</h2>
      <p class="text-sub">登录后可选择实名发布、云端保存评估记录</p>

      <div v-if="registrationPaused" class="pause-note" role="status">
        <span class="pause-note-dot" aria-hidden="true"></span>
        <div>
          <strong>新用户注册暂停中</strong>
          <p>{{ pauseDescription }}</p>
        </div>
      </div>

      <el-radio-group v-model="mode" class="mode-switch">
        <el-radio-button value="password">密码登录</el-radio-button>
        <el-radio-button value="email">邮箱验证码</el-radio-button>
      </el-radio-group>

      <LegalAgreements v-model="agreed" />

      <!-- 密码登录 -->
      <el-form v-if="mode === 'password'" :model="form" :rules="rules" ref="formRef" label-position="top" @submit.prevent>
        <el-form-item label="登录名" prop="username">
          <el-input v-model="form.username" size="large" placeholder="用户名 / 编号 / 邮箱" :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" size="large" type="password" show-password placeholder="请输入密码"
            :prefix-icon="Lock" @input="(v) => form.password = sanitizePassword(v)" @keyup.enter="submit" />
        </el-form-item>
        <el-button type="primary" size="large" style="width: 100%" :loading="loading" round @click="submit">登 录</el-button>
      </el-form>

      <!-- 邮箱验证码登录 -->
      <el-form v-else :model="mailForm" :rules="mailRules" ref="mailFormRef" label-position="top" @submit.prevent>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="mailForm.email" size="large" placeholder="请输入邮箱地址" :prefix-icon="Message"
            @keyup.enter="sendCode" />
        </el-form-item>
        <el-form-item label="验证码" prop="code">
          <div class="code-row">
            <el-input v-model="mailForm.code" size="large" maxlength="6" placeholder="6 位验证码" :prefix-icon="Key"
              @keyup.enter="submitEmail" />
            <el-button size="large" :disabled="countdown > 0" :loading="sending" class="code-btn"
              @click="sendCode">
              {{ countdown > 0 ? `${countdown}s 后重发` : '发送验证码' }}
            </el-button>
          </div>
        </el-form-item>
        <el-alert v-if="devCode" type="warning" :closable="false" class="dev-tip"
          title="开发模式：SMTP 未配置，本次验证码直接显示"
          :description="`验证码为 ${devCode}（10 分钟内有效）。配置 SMTP 后将发送到真实邮箱。`" />
        <el-button type="primary" size="large" style="width: 100%" :loading="loading" round @click="submitEmail">
          {{ registrationPaused ? '登 录' : '登录 / 注册' }}
        </el-button>
        <p class="mail-note">
          {{ registrationPaused ? '已注册邮箱可正常登录；新用户注册暂不可用' : '未注册过的邮箱验证通过后将自动创建账号' }}
        </p>
      </el-form>

      <template v-if="identityEnabled">
        <div class="identity-sep"><span>或</span></div>
        <el-button size="large" round style="width: 100%" :loading="identityLoading" @click="submitIdentity">
          使用统一身份认证登录
        </el-button>
      </template>

      <div class="auth-foot">
        <template v-if="registrationPaused">
          <span class="pause-foot-note">新用户注册暂停中</span>
        </template>
        <template v-else>
          还没有账号？<router-link to="/register">立即注册</router-link>
        </template>
        <span style="float: right"><router-link to="/admin/login">管理员入口</router-link></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Key, Lock, Message, User } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { sanitizePassword, PASSWORD_REGEX, PASSWORD_HINT } from '../../utils/password'
import LegalAgreements from '../../components/LegalAgreements.vue'
import { formatBeijingDateTime, isRegistrationPausedError } from '../../utils/registrationPause'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const agreed = ref(false)
const registrationPaused = computed(() => auth.registrationPolicy.enabled === false)
const pauseDescription = computed(() => {
  const resumeLabel = formatBeijingDateTime(auth.registrationPolicy.resumeAt)
  return resumeLabel
    ? `预计 ${resumeLabel}（北京时间）恢复；已注册用户仍可正常登录。`
    : '恢复时间请留意平台后续公告；已注册用户仍可正常登录。'
})

function ensureAgreed() {
  if (agreed.value) return true
  ElMessage.warning('请先阅读并同意《用户协议》和《隐私政策》')
  return false
}

function markNewUser(user) {
  const id = user?.id ?? user?.username
  if (id) localStorage.setItem(`mhop_onboarding_pending_${id}`, '1')
}

const mode = ref('password')
const identityEnabled = ref(false)
const identityLoading = ref(false)

onMounted(async () => {
  auth.refreshRegistrationPolicy(true)
  try {
    const cfg = await auth.identityConfig()
    identityEnabled.value = !!cfg.enabled
  } catch {
    identityEnabled.value = false
  }
})

async function submitIdentity() {
  if (!ensureAgreed()) return
  identityLoading.value = true
  try {
    await auth.loginWithIdentity(window.location.origin + '/auth/identity/callback')
  } catch (e) {
    // 无响应时 axios 的 message 是英文（Network Error 等），这里统一回退到中文提示。
    ElMessage.error(e?.response?.data?.detail || (e?.response ? e?.message : '') || '统一身份认证暂不可用')
    identityLoading.value = false
  }
}
const loading = ref(false)
const formRef = ref()
const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { pattern: PASSWORD_REGEX, message: PASSWORD_HINT, trigger: 'blur' },
  ],
}

// ---- 邮箱验证码 ----
const mailFormRef = ref()
const sending = ref(false)
const countdown = ref(0)
const devCode = ref('')
let timer = null
const mailForm = reactive({ email: '', code: '' })
const mailRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码为 6 位数字', trigger: 'blur' },
  ],
}

function startCountdown(seconds) {
  countdown.value = seconds
  timer = setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0) {
      clearInterval(timer)
      timer = null
    }
  }, 1000)
}

onBeforeUnmount(() => { if (timer) clearInterval(timer) })

async function sendCode() {
  await mailFormRef.value.validateField('email')
  sending.value = true
  devCode.value = ''
  try {
    const res = await auth.sendEmailCode(mailForm.email.trim())
    ElMessage.success('验证码已发送，请查收邮箱（10 分钟内有效）')
    if (res.dev_mode && res.dev_code) devCode.value = res.dev_code
    startCountdown(res.resend_after || 60)
  } finally {
    sending.value = false
  }
}

async function submit() {
  if (!ensureAgreed()) return
  await formRef.value.validate()
  loading.value = true
  try {
    const user = await auth.login(form.username.trim(), form.password)
    ElMessage.success('登录成功')
    if (user.role === 'admin') router.push('/admin/dashboard')
    else router.push(route.query.redirect || '/forum')
  } finally {
    loading.value = false
  }
}

async function submitEmail() {
  if (!ensureAgreed()) return
  await mailFormRef.value.validate()
  loading.value = true
  try {
    const { newAccount, user } = await auth.loginByEmail(mailForm.email.trim().toLowerCase(), mailForm.code.trim())
    ElMessage.success(newAccount ? '验证通过，已为你自动注册并登录' : '登录成功')
    if (newAccount) markNewUser(user)
    router.push(route.query.redirect || '/forum')
  } catch (e) {
    // 未注册过的邮箱验证通过后才会走到这里的 403：和 /register 使用同一个友好提示页。
    if (isRegistrationPausedError(e)) {
      auth.markRegistrationPaused()
      await auth.refreshRegistrationPolicy(true)
      router.replace({ name: 'register', query: { paused: '1' } })
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap {
  max-width: 430px;
  margin: 50px auto;
  padding: 0 16px;
}
.auth-card {
  padding: 38px 36px 30px;
}
.auth-card h2 {
  margin: 0 0 6px;
}
.auth-card > p {
  margin: 0 0 20px;
  font-size: 13.5px;
}
.pause-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 0 0 18px;
  padding: 12px 14px;
  border: 1px solid var(--mhop-border);
  border-radius: 10px;
  background: var(--mhop-amber-light);
}
.pause-note-dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  margin-top: 6px;
  border-radius: 50%;
  background: var(--mhop-amber);
}
.pause-note strong {
  display: block;
  color: var(--mhop-text);
  font-size: 13.5px;
  line-height: 1.5;
}
.pause-note p {
  margin: 2px 0 0;
  color: var(--mhop-text-sub);
  font-size: 12.5px;
  line-height: 1.65;
}
.mode-switch {
  width: 100%;
  margin-bottom: 20px;
  display: flex;
}
.mode-switch :deep(.el-radio-button) {
  width: 50%;
}
.mode-switch :deep(.el-radio-button__inner) {
  width: 100%;
}
.code-row {
  display: flex;
  gap: 10px;
  width: 100%;
}
.code-btn {
  flex: 0 0 128px;
}
.dev-tip {
  margin: -6px 0 16px;
}
.mail-note {
  margin: 10px 0 0;
  font-size: 12.5px;
  color: var(--el-text-color-secondary);
  text-align: center;
}
.identity-sep {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 22px 0 16px;
  color: var(--el-text-color-secondary);
  font-size: 12.5px;
}
.identity-sep::before,
.identity-sep::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--el-border-color-lighter);
}
.auth-foot {
  margin-top: 18px;
  font-size: 13.5px;
}
.auth-foot a {
  color: var(--mhop-link);
  font-weight: 600;
}
.pause-foot-note {
  color: var(--mhop-text-sub);
}
@media (max-width: 640px) {
  .auth-wrap {
    margin: 20px auto;
  }
  .auth-card {
    padding: 26px 20px 22px;
  }
  .code-btn {
    flex-basis: 112px;
  }
}
</style>
