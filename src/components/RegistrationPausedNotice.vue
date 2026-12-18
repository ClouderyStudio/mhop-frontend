<template>
  <div class="auth-card mhop-card paused-card">
    <div class="paused-icon" aria-hidden="true">
      <el-icon :size="28"><Lock /></el-icon>
    </div>
    <p class="paused-eyebrow">新用户注册暂停</p>
    <h2>注册通道暂时关闭</h2>
    <p class="text-sub paused-lead">
      为了保障社区的安全与秩序，平台暂时停止新用户注册，网站其他功能正常运行。
    </p>

    <div class="resume-box" role="status">
      <span class="resume-label">预计恢复注册时间（北京时间）</span>
      <strong class="resume-time">{{ resumeLabel || '请留意平台后续公告' }}</strong>
    </div>

    <p class="paused-hint">
      已注册用户不受影响，仍可正常登录。给你带来不便，敬请谅解。
    </p>

    <div class="paused-actions">
      <el-button type="primary" size="large" round @click="router.push('/login')">已有账号，去登录</el-button>
      <el-button size="large" round @click="router.push('/')">返回首页</el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Lock } from '@element-plus/icons-vue'
import { formatBeijingDateTime } from '../utils/registrationPause'

const props = defineProps({
  resumeAt: { type: String, default: '' },
})

const router = useRouter()
const resumeLabel = computed(() => formatBeijingDateTime(props.resumeAt))
</script>

<style scoped>
.paused-card {
  padding: 38px 36px 32px;
}
.paused-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: 16px;
  border-radius: 16px;
  color: var(--mhop-amber);
  background: var(--mhop-amber-light);
}
.paused-eyebrow {
  margin: 0 0 6px;
  color: var(--mhop-amber);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.paused-card h2 {
  margin: 0 0 10px;
  font-size: 24px;
  line-height: 1.35;
}
.paused-lead {
  margin: 0;
  font-size: 14px;
  line-height: 1.8;
}
.resume-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 22px 0 18px;
  padding: 18px 20px;
  border: 1px solid var(--mhop-border);
  border-radius: 12px;
  background: var(--mhop-sand);
}
.resume-label {
  color: var(--mhop-text-sub);
  font-size: 12.5px;
}
.resume-time {
  color: var(--mhop-text);
  font-size: 21px;
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: 0.01em;
}
.paused-hint {
  margin: 0 0 24px;
  color: var(--mhop-text-sub);
  font-size: 13.5px;
  line-height: 1.75;
}
.paused-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.paused-actions :deep(.el-button) {
  width: 100%;
  margin-left: 0;
}
@media (max-width: 640px) {
  .paused-card {
    padding: 28px 20px 24px;
  }
  .resume-box {
    padding: 16px;
  }
  .resume-time {
    font-size: 19px;
  }
  .paused-card h2 {
    font-size: 22px;
  }
}
</style>
