<template>
  <div class="auth-wrap">
    <div v-if="checking" class="auth-card mhop-card checking-card" aria-live="polite">
      <h2>正在检查注册状态…</h2>
      <p class="text-sub">请稍候</p>
    </div>
    <RegistrationPausedNotice v-else-if="registrationPaused" :resume-at="auth.registrationPolicy.resumeAt" />
    <div v-else class="auth-card mhop-card">
      <h2>创建账号</h2>
      <p class="text-sub">平台匿名优先，即使登录，发布时仍可随时选择匿名</p>
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top" @submit.prevent>
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" size="large" placeholder="2-32 个字符" :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" size="large" type="password" show-password placeholder="至少 6 位"
            :prefix-icon="Lock" @input="(v) => form.password = sanitizePassword(v)" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirm">
          <el-input v-model="form.confirm" size="large" type="password" show-password placeholder="再次输入密码"
            :prefix-icon="Lock" @input="(v) => form.confirm = sanitizePassword(v)" @keyup.enter="submit" />
        </el-form-item>
        <LegalAgreements v-model="agreed" />
        <el-button type="primary" size="large" style="width: 100%" :loading="loading" round @click="submit">注 册</el-button>
      </el-form>
      <div class="auth-foot">
        已有账号？<router-link to="/login">去登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Lock, User } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { sanitizePassword, PASSWORD_REGEX, PASSWORD_HINT } from '../../utils/password'
import LegalAgreements from '../../components/LegalAgreements.vue'
import RegistrationPausedNotice from '../../components/RegistrationPausedNotice.vue'
import { isRegistrationPausedError } from '../../utils/registrationPause'

const router = useRouter()
const auth = useAuthStore()
const formRef = ref()
const loading = ref(false)
const checking = ref(true)
const agreed = ref(false)
const form = ref({ username: '', password: '', confirm: '' })
const registrationPaused = computed(() => auth.registrationPolicy.enabled === false)

onMounted(async () => {
  await auth.refreshRegistrationPolicy(true)
  checking.value = false
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 32, message: '长度为 2-32 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { pattern: PASSWORD_REGEX, message: PASSWORD_HINT, trigger: 'blur' },
  ],
  confirm: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (_r, v, cb) => (v === form.value.password ? cb() : cb(new Error('两次输入的密码不一致'))),
      trigger: 'blur',
    },
  ],
}

async function submit() {
  if (!agreed.value) {
    ElMessage.warning('请先阅读并同意《用户协议》和《隐私政策》')
    return
  }
  await formRef.value.validate()
  loading.value = true
  try {
    const user = await auth.register(form.value.username.trim(), form.value.password)
    const id = user?.id ?? user?.username ?? form.value.username.trim()
    localStorage.setItem(`mhop_onboarding_pending_${id}`, '1')
    ElMessage.success('注册成功，已自动登录')
    router.push('/forum')
  } catch (e) {
    // 提交瞬间刚好遇到暂停开关生效：立即切换为带恢复时间的提示页（拦截器已弹出带时间的说明）。
    if (isRegistrationPausedError(e)) {
      auth.markRegistrationPaused()
      await auth.refreshRegistrationPolicy(true)
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap {
  max-width: 430px;
  margin: 40px auto;
  padding: 0 16px;
}
.auth-card {
  padding: 36px;
}
.checking-card {
  min-height: 210px;
}
.auth-card h2 {
  margin: 0 0 6px;
}
.auth-card > p {
  margin: 0 0 22px;
  font-size: 13.5px;
}
.auth-foot {
  margin-top: 16px;
  font-size: 13.5px;
}
.auth-foot a {
  color: var(--mhop-link);
  font-weight: 600;
}
@media (max-width: 640px) {
  .auth-wrap {
    margin: 20px auto;
  }
  .auth-card {
    padding: 26px 20px 22px;
  }
}
</style>
