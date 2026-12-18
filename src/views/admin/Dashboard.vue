<template>
  <div v-loading="loading">
    <h2 class="page-title">数据看板</h2>

    <el-row :gutter="16">
      <el-col v-for="c in cards" :key="c.label" :xs="12" :sm="8" :md="6" :lg="6" :xl="4">
        <div class="stat-card" :style="{ background: c.bg }">
          <el-icon :size="26"><component :is="c.icon" /></el-icon>
          <div class="stat-num">{{ c.value }}</div>
          <div class="stat-label">{{ c.label }}</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 18px">
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="panel">
          <template #header><strong>待办与活跃</strong></template>
          <ul class="todo-list">
            <li @click="$router.push('/admin/review')">
              <el-tag type="warning" effect="light">待巡检帖子</el-tag>
              <span class="num">{{ stats.pending_posts ?? 0 }}</span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </li>
            <li @click="$router.push('/admin/review')">
              <el-tag type="warning" effect="light">待审核人类回复</el-tag>
              <span class="num">{{ stats.pending_replies ?? 0 }}</span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </li>
            <li @click="$router.push('/admin/review')">
              <el-tag type="danger" effect="light">在线危机帖（未隐藏）</el-tag>
              <span class="num danger">{{ stats.crisis_posts ?? 0 }}</span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </li>
            <li @click="$router.push('/admin/review')">
              <el-tag type="info" effect="light">系统拦截回复</el-tag>
              <span class="num">{{ stats.rejected_replies ?? 0 }}</span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </li>
          </ul>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="panel">
          <template #header><strong>近 24 小时趋势</strong></template>
          <ul class="todo-list">
            <li>
              <el-tag type="success" effect="light">当前在线访客</el-tag>
              <span class="num">{{ stats.online ?? 0 }}</span>
            </li>
            <li>
              <el-tag type="success" effect="light">新增帖子</el-tag>
              <span class="num">{{ stats.new_posts_24h ?? 0 }}</span>
            </li>
            <li>
              <el-tag type="success" effect="light">新增注册</el-tag>
              <span class="num">{{ stats.new_users_24h ?? 0 }}</span>
            </li>
            <li>
              <el-tag type="success" effect="light">AI 调用累计</el-tag>
              <span class="num">{{ stats.ai_logs ?? 0 }}</span>
            </li>
          </ul>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" style="margin-top: 18px">
      <template #header><strong>累计数据</strong></template>
      <el-descriptions :column="isMobile ? 1 : 4" border>
        <el-descriptions-item label="注册用户">{{ stats.users ?? 0 }}</el-descriptions-item>
        <el-descriptions-item label="帖子总量">{{ stats.posts ?? 0 }}</el-descriptions-item>
        <el-descriptions-item label="回复总量">{{ stats.replies ?? 0 }}</el-descriptions-item>
        <el-descriptions-item label="云端测评记录">{{ stats.assessments ?? 0 }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 应急功能（仅超级管理员可见） -->
    <el-card v-if="auth.isSuperadmin" shadow="never" class="emergency-panel" style="margin-top: 18px">
      <template #header>
        <div class="emergency-header">
          <el-icon color="#b91c1c" :size="20"><Warning /></el-icon>
          <strong style="color: #b91c1c">应急功能</strong>
          <span class="emergency-sub">以下操作立即生效，请谨慎使用</span>
        </div>
      </template>
      <div class="emergency-row">
        <div class="emergency-item">
          <div class="emergency-item-info">
            <span class="emergency-item-title">新用户注册</span>
            <span class="emergency-item-desc">关闭后，所有注册入口（账号密码 / 邮箱验证码 / 统一身份认证）将仅允许已有用户使用；新用户会看到带恢复时间的暂停提示</span>
            <span v-if="!registrationEnabled" class="emergency-resume">
              <el-icon><Clock /></el-icon>
              暂停中<span v-if="registrationResumeAt"> · 预计 {{ formatBeijingDateTime(registrationResumeAt) }}（北京时间）恢复</span>
            </span>
          </div>
          <el-switch
            v-model="registrationEnabled"
            :loading="savingRegistration"
            active-text="开放"
            inactive-text="停止"
            inline-prompt
            style="--el-switch-on-color: #16a34a; --el-switch-off-color: #b91c1c"
            @change="toggleRegistration"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import http from '../../api'
import { useIsMobile } from '../../utils/useIsMobile'
import { useAuthStore } from '../../stores/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Clock, Warning } from '@element-plus/icons-vue'
import {
  formatBeijingDateTime,
  nextMondayMidnightBeijingInput,
  parseBeijingDateTimeInput,
} from '../../utils/registrationPause'

const auth = useAuthStore()
const isMobile = useIsMobile()
const stats = ref({})
const loading = ref(false)
let timer = null

// 应急功能
const registrationEnabled = ref(true)
const registrationResumeAt = ref('')
const savingRegistration = ref(false)

const cards = computed(() => [
  { label: '注册用户', value: stats.value.users, icon: 'UserFilled', bg: '#eaf1f8' },
  { label: '论坛帖子', value: stats.value.posts, icon: 'ChatLineSquare', bg: '#e8f1fb' },
  { label: '回复总数', value: stats.value.replies, icon: 'ChatDotRound', bg: '#fceef3' },
  { label: 'AI 测评记录', value: stats.value.assessments, icon: 'DocumentChecked', bg: '#efecfd' },
  { label: '待处理审核', value: (stats.value.pending_posts || 0) + (stats.value.pending_replies || 0), icon: 'Bell', bg: '#fbf2e3' },
  { label: '在线访客', value: stats.value.online, icon: 'Connection', bg: '#e9f6ee' },
])

async function load() {
  loading.value = true
  try {
    stats.value = await http.get('/admin/stats')
  } finally {
    loading.value = false
  }
}

async function loadEmergency() {
  if (!auth.isSuperadmin) return
  try {
    const data = await http.get('/admin/emergency')
    registrationEnabled.value = data.registration_enabled
    registrationResumeAt.value = data.registration_resume_at || ''
  } catch { /* 忽略加载失败 */ }
}

async function toggleRegistration(val) {
  let resumeAtIso = ''
  if (val) {
    try {
      await ElMessageBox.confirm(
        '确定恢复新用户注册？恢复后所有注册入口将重新对新用户开放。',
        '恢复新用户注册',
        { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }
      )
    } catch {
      registrationEnabled.value = !val
      return
    }
  } else {
    let input
    try {
      const result = await ElMessageBox.prompt(
        '停止后，账号密码、邮箱验证码与统一身份认证入口将仅允许已有用户使用，新用户会看到带恢复时间的暂停提示。\n请输入预计恢复注册的时间（北京时间）：',
        '停止新用户注册',
        {
          confirmButtonText: '停止注册',
          cancelButtonText: '取消',
          type: 'warning',
          inputValue: nextMondayMidnightBeijingInput(),
          inputPlaceholder: '例如 2026-12-21 00:00',
          inputPattern: /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/,
          inputErrorMessage: '格式示例：2026-12-21 00:00',
        }
      )
      input = result.value
    } catch {
      registrationEnabled.value = !val
      return
    }
    const parsed = parseBeijingDateTimeInput(input)
    if (!parsed) {
      ElMessage.warning('请输入有效的日期和时间')
      registrationEnabled.value = !val
      return
    }
    if (parsed.getTime() <= Date.now()) {
      ElMessage.warning('恢复时间必须晚于当前时间')
      registrationEnabled.value = !val
      return
    }
    resumeAtIso = parsed.toISOString()
  }
  savingRegistration.value = true
  try {
    const data = await http.put('/admin/emergency/registration',
      val ? { enabled: true } : { enabled: false, resume_at: resumeAtIso })
    registrationEnabled.value = data.registration_enabled
    registrationResumeAt.value = data.registration_resume_at || ''
    ElMessage.success(val
      ? '已恢复新用户注册'
      : `已停止新用户注册，预计 ${formatBeijingDateTime(registrationResumeAt.value)} 恢复`)
  } catch {
    // 请求拦截器已显示后端的具体原因（如恢复时间无效），这里只把开关恢复原状。
    registrationEnabled.value = !val
  } finally {
    savingRegistration.value = false
  }
}

onMounted(() => {
  load()
  loadEmergency()
  timer = setInterval(load, 30000)
})
onBeforeUnmount(() => timer && clearInterval(timer))
</script>

<style scoped>
.page-title {
  margin: 0 0 18px;
  font-size: 20px;
}
.stat-card {
  border-radius: 14px;
  padding: 18px;
  color: var(--mhop-text);
  margin-bottom: 16px;
}
.stat-num {
  font-size: 30px;
  font-weight: 800;
  margin: 6px 0 2px;
  color: var(--mhop-text);
}
.stat-label {
  font-size: 13px;
  color: var(--mhop-text-sub);
}
.panel {
  border-radius: 14px;
}
.todo-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.todo-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 6px;
  border-bottom: 1px dashed var(--mhop-border);
  cursor: pointer;
}
.todo-list li:last-child {
  border-bottom: none;
}
.todo-list .num {
  font-size: 18px;
  font-weight: 700;
  margin-left: auto;
}
.todo-list .num.danger {
  color: var(--mhop-danger);
}
.todo-list .arrow {
  color: var(--mhop-text-sub);
}
.emergency-panel {
  border: 1px solid #fecaca;
  border-radius: 14px;
}
.emergency-header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.emergency-sub {
  margin-left: auto;
  font-size: 12px;
  color: var(--mhop-text-sub);
  font-weight: 400;
}
.emergency-row {
  padding: 4px 0;
}
.emergency-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 0;
}
.emergency-item-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.emergency-item-title {
  font-size: 15px;
  font-weight: 600;
}
.emergency-item-desc {
  font-size: 13px;
  color: var(--mhop-text-sub);
  line-height: 1.5;
}
.emergency-resume {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--mhop-danger);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.5;
}
</style>
