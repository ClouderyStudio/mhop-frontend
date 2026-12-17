<template>
  <div v-loading="loading">
    <div class="page-head">
      <div>
        <h2 class="page-title">贡献区管理</h2>
        <p class="page-sub">维护社区贡献人物、其外部平台账号与贡献内容；仅超级管理员可见</p>
      </div>
      <el-button type="primary" @click="openCreate"><el-icon><Plus /></el-icon> 添加人物</el-button>
    </div>

    <!-- 窄屏：卡片列表 -->
    <div v-if="isMobile" class="admin-mobile-list">
      <div v-for="row in list" :key="row.id" class="admin-mobile-card mhop-card">
        <div class="am-head">
          <el-tag :type="row.is_active ? 'success' : 'info'" effect="plain" size="small">
            {{ row.is_active ? '展示中' : '已隐藏' }}
          </el-tag>
          <span v-if="row.sort > 0" class="am-sort">权重 {{ row.sort }}</span>
          <span class="am-id">{{ fmtTime(row.updated_at) }}</span>
        </div>
        <div class="am-person">
          <span class="person-avatar">
            <img v-if="row.avatar" :src="assetUrl(row.avatar)" />
            <el-icon v-else><User /></el-icon>
          </span>
          <div>
            <h3 class="am-person-name">{{ row.name }}</h3>
            <p v-if="row.intro" class="am-person-intro">{{ row.intro }}</p>
          </div>
        </div>
        <div v-if="row.links?.length" class="am-links">
          <span v-for="(l, i) in row.links" :key="i" class="link-chip">{{ platformName(l.platform) }}: {{ l.label || l.url }}</span>
        </div>
        <p class="am-content">{{ row.contributions }}</p>
        <div class="am-actions">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" :type="row.is_active ? 'warning' : 'success'" plain @click="toggleActive(row)">
            {{ row.is_active ? '隐藏' : '展示' }}
          </el-button>
          <el-button size="small" type="danger" plain @click="remove(row)">删除</el-button>
        </div>
      </div>
      <el-empty v-if="!loading && list.length === 0" description="暂无贡献人物" />
    </div>

    <!-- 宽屏：表格 -->
    <el-card v-else shadow="never">
      <el-table :data="list" stripe>
        <el-table-column label="人物" min-width="200">
          <template #default="{ row }">
            <div class="cell-person">
              <span class="person-avatar">
                <img v-if="row.avatar" :src="assetUrl(row.avatar)" />
                <el-icon v-else><User /></el-icon>
              </span>
              <div>
                <span class="cell-strong">{{ row.name }}</span>
                <p v-if="row.intro" class="cell-intro">{{ row.intro }}</p>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="平台账号" min-width="200">
          <template #default="{ row }">
            <div class="am-links">
              <span v-for="(l, i) in row.links" :key="i" class="link-chip">{{ platformName(l.platform) }}: {{ l.label || l.url }}</span>
              <span v-if="!row.links?.length" class="cell-intro">—</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="贡献内容" min-width="240">
          <template #default="{ row }">
            <p class="cell-text">{{ row.contributions.length > 60 ? row.contributions.slice(0, 60) + '…' : row.contributions }}</p>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.is_active ? 'success' : 'info'" effect="plain" size="small">
              {{ row.is_active ? '展示中' : '已隐藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="权重" width="70" align="center">
          <template #default="{ row }">{{ row.sort }}</template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ fmtTime(row.updated_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" text @click="openEdit(row)">编辑</el-button>
            <el-button size="small" text :type="row.is_active ? 'warning' : 'success'" @click="toggleActive(row)">
              {{ row.is_active ? '隐藏' : '展示' }}
            </el-button>
            <el-button size="small" text type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && list.length === 0" description="暂无贡献人物，点击右上角添加第一位" />
    </el-card>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editing ? '编辑贡献人物' : '添加贡献人物'" width="640px">
      <el-form :model="form" label-width="88px">
        <el-form-item label="名称">
          <el-input v-model="form.name" maxlength="100" show-word-limit placeholder="展示名称，不超过 100 字" />
        </el-form-item>
        <el-form-item label="头像">
          <div class="avatar-row">
            <span class="person-avatar person-avatar-lg">
              <img v-if="form.avatar" :src="assetUrl(form.avatar)" />
              <el-icon v-else><User /></el-icon>
            </span>
            <button type="button" class="avatar-pick" :disabled="uploading" @click="pickAvatar">
              {{ uploading ? '上传中…' : form.avatar ? '更换头像' : '上传头像' }}
            </button>
            <el-button v-if="form.avatar" link type="danger" size="small" @click="form.avatar = ''">移除</el-button>
            <input ref="avatarInput" type="file" accept="image/jpeg,image/png,image/webp,image/gif" style="display: none" @change="onAvatarChange" />
          </div>
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="form.intro" maxlength="500" show-word-limit placeholder="一句话简介（可选）" />
        </el-form-item>
        <el-form-item label="平台账号">
          <div class="links-editor">
            <div v-for="(l, i) in form.links" :key="i" class="link-row">
              <el-select v-model="l.platform" style="width: 110px" size="small">
                <el-option v-for="p in PLATFORMS" :key="p.value" :label="p.name" :value="p.value" />
              </el-select>
              <el-input v-model="l.label" size="small" style="width: 130px" placeholder="展示名（可选）" />
              <el-input v-model="l.url" size="small" class="link-url" :placeholder="urlPlaceholder(l.platform)" />
              <el-button size="small" type="danger" plain @click="form.links.splice(i, 1)">删除</el-button>
            </div>
            <el-button size="small" plain :disabled="form.links.length >= 8" @click="addLink">
              <el-icon><Plus /></el-icon> 添加账号（{{ form.links.length }}/8）
            </el-button>
            <p class="form-tip-inline">支持哔哩哔哩 / QQ / GitHub / 网站主页等；QQ 可直接填账号数字</p>
          </div>
        </el-form-item>
        <el-form-item label="贡献内容">
          <el-input v-model="form.contributions" type="textarea" :rows="7" maxlength="10000" show-word-limit placeholder="在剪辑区记录 TA 的社区贡献：如长期回复陪伴、板块内容整理、危机干预支持等（支持换行）" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="999" controls-position="right" />
          <span class="form-tip">数字越大越靠前展示</span>
        </el-form-item>
        <el-form-item label="对外展示">
          <el-switch v-model="form.is_active" active-text="对外展示" inactive-text="暂不展示" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import http from '../../api'
import { fmtTime } from '../../utils/format'
import { useIsMobile } from '../../utils/useIsMobile'
import { assetUrl } from '../../utils/asset'
import {
  listAllContributors,
  createContributor,
  updateContributor,
  deleteContributor,
} from '../../api/contributors'

const PLATFORMS = [
  { value: 'bilibili', name: '哔哩哔哩' },
  { value: 'qq', name: 'QQ' },
  { value: 'github', name: 'GitHub' },
  { value: 'website', name: '网站主页' },
  { value: 'other', name: '其他' },
]
const PLATFORM_NAMES = Object.fromEntries(PLATFORMS.map((p) => [p.value, p.name]))

const isMobile = useIsMobile()
const list = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const saving = ref(false)
const editing = ref(false)
const uploading = ref(false)
const avatarInput = ref(null)
const emptyForm = () => ({
  id: 0,
  name: '',
  avatar: '',
  intro: '',
  links: [],
  contributions: '',
  is_active: true,
  sort: 0,
})
const form = reactive(emptyForm())

function platformName(p) {
  return PLATFORM_NAMES[p] || '其他'
}
function urlPlaceholder(platform) {
  if (platform === 'qq') return 'QQ 号 / 群号'
  if (platform === 'bilibili') return '主页链接或 UID'
  if (platform === 'github') return '主页链接或用户名'
  if (platform === 'website') return 'https://...'
  return '账号或链接'
}
function addLink() {
  form.links.push({ platform: 'bilibili', label: '', url: '' })
}

async function load() {
  loading.value = true
  try {
    list.value = await listAllContributors()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = false
  Object.assign(form, emptyForm())
  dialogVisible.value = true
}

function openEdit(row) {
  editing.value = true
  Object.assign(form, {
    id: row.id,
    name: row.name,
    avatar: row.avatar || '',
    intro: row.intro || '',
    links: (row.links || []).map((l) => ({ platform: l.platform, label: l.label || '', url: l.url || '' })),
    contributions: row.contributions || '',
    is_active: row.is_active,
    sort: row.sort,
  })
  dialogVisible.value = true
}

function pickAvatar() {
  avatarInput.value?.click()
}

async function onAvatarChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片不能超过 5MB')
    return
  }
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const data = await http.post('/upload/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    form.avatar = data.url
    ElMessage.success('头像已上传，保存后生效')
  } catch {
    /* 错误提示由拦截器统一处理 */
  } finally {
    uploading.value = false
    e.target.value = ''
  }
}

async function save() {
  const name = form.name.trim()
  if (!name) {
    ElMessage.warning('请填写名称')
    return
  }
  // 过滤掉平台或账号为空的行
  const links = form.links
    .map((l) => ({ platform: l.platform, label: (l.label || '').trim(), url: (l.url || '').trim() }))
    .filter((l) => l.platform && l.url)
  saving.value = true
  try {
    const payload = {
      name,
      avatar: (form.avatar || '').trim(),
      intro: (form.intro || '').trim(),
      links,
      contributions: (form.contributions || '').trim(),
      is_active: form.is_active,
      sort: form.sort,
    }
    if (editing.value) {
      await updateContributor(form.id, payload)
      ElMessage.success('贡献人物已更新')
    } else {
      await createContributor(payload)
      ElMessage.success('贡献人物已添加')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function toggleActive(row) {
  await updateContributor(row.id, {
    name: row.name,
    avatar: row.avatar || '',
    intro: row.intro || '',
    links: row.links || [],
    contributions: row.contributions || '',
    is_active: !row.is_active,
    sort: row.sort,
  })
  ElMessage.success(row.is_active ? '已隐藏（前台不再展示）' : '已开启对外展示')
  load()
}

async function remove(row) {
  try {
    await ElMessageBox.confirm(`确定删除贡献人物「${row.name}」？此操作不可恢复。`, '删除贡献人物', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
    await deleteContributor(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    // 用户取消
  }
}

onMounted(load)
</script>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.page-sub {
  margin: 4px 0 0;
  font-size: 12.5px;
  color: var(--el-text-color-secondary);
}
.am-person {
  display: flex;
  gap: 10px;
  align-items: center;
  margin: 8px 0;
}
.am-person-name {
  margin: 0;
  font-size: 15px;
}
.am-person-intro {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--el-text-color-secondary);
}
.person-avatar {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--mhop-sand, #f6f1e7);
  color: var(--el-text-color-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  overflow: hidden;
}
.person-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.person-avatar-lg {
  width: 48px;
  height: 48px;
  font-size: 21px;
}
.cell-person {
  display: flex;
  gap: 10px;
  align-items: center;
}
.cell-intro {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.am-links {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin: 6px 0;
}
.link-chip {
  font-size: 12px;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--mhop-sand, #f6f1e7);
  color: var(--mhop-link, #3c6ecb);
  border: 1px solid var(--el-border-color-lighter);
}
.cell-text {
  font-size: 13px;
  white-space: pre-wrap;
  margin: 0;
}
.am-sort {
  font-size: 12px;
  color: var(--mhop-link, #3c6ecb);
}
.avatar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.avatar-pick {
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: transparent;
  color: var(--el-text-color-regular);
  font-size: 12.5px;
  cursor: pointer;
}
.avatar-pick:hover {
  border-color: var(--mhop-link, #3c6ecb);
  color: var(--mhop-link, #3c6ecb);
}
.links-editor {
  width: 100%;
}
.link-row {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}
.link-url {
  flex: 1;
  min-width: 140px;
}
.form-tip {
  margin-left: 10px;
  font-size: 12.5px;
  color: var(--el-text-color-secondary);
}
.form-tip-inline {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
