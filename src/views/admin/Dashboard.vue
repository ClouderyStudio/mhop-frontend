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
            <span class="emergency-item-desc">关闭后，所有注册入口（账号密码 / 邮箱验证码 / 统一身份认证）将拒绝新用户注册，已有用户不受影响</span>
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
import { Warning } from '@element-plus/icons-vue'

const auth = useAuthStore()
const isMobile = useIsMobile()
const stats = ref({})
const loading = ref(false)
let timer = null

// 应急功能
const registrationEnabled = ref(true)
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
  } catch { /* 忽略加载失败 */ }
}

async function toggleRegistration(val) {
  const action = val ? '恢复' : '停止'
  try {
    await ElMessageBox.confirm(
      val
        ? '确定恢复新用户注册？'
        : '确定停止新用户注册？停止后所有注册入口将拒绝新用户，已有用户不受影响。',
      `${action}新用户注册`,
      { confirmButtonText: '确定', cancelButtonText: '取消', type: val ? 'info' : 'warning' }
    )
  } catch {
    // 用户取消，回滚开关
    registrationEnabled.value = !val
    return
  }
  savingRegistration.value = true
  try {
    await http.put('/admin/emergency/registration', { enabled: val })
    ElMessage.success(val ? '已恢复新用户注册' : '已停止新用户注册')
  } catch {
    registrationEnabled.value = !val
    ElMessage.error('操作失败，请重试')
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
</style>
