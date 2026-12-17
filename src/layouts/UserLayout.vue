<template>
  <div
    class="app-shell"
    :class="{ 'has-tabbar': auth.isLoggedIn, 'minimal-mode': minimal.enabled }"
    style="min-height: 100vh; display: flex; flex-direction: column"
  >
    <header class="nav-header">
      <div class="mhop-container nav-inner">
        <router-link to="/" class="brand">
          <span class="brand-mark"><BrandMark :size="34" /></span>
          <span>
            <strong>心光 MHOP</strong>
            <small>公益心理辅助平台</small>
          </span>
        </router-link>
        <nav class="nav-links">
          <router-link to="/">首页</router-link>
          <router-link
            v-if="auth.isLoggedIn"
            to="/companion"
            class="bottle-link"
            :class="{ active: isCompanion }"
          >
            陪伴
            <span v-if="bottleStore.unreadTotal > 0" class="bottle-badge">
              {{ bottleStore.unreadTotal > 99 ? '99+' : bottleStore.unreadTotal }}
            </span>
          </router-link>
          <router-link v-if="auth.isLoggedIn" to="/assessment">测评</router-link>
          <router-link v-if="auth.isLoggedIn" to="/regulate">调节</router-link>
          <router-link v-if="auth.isLoggedIn" to="/journal">记录</router-link>
          <router-link to="/rescue" class="rescue-link">求助</router-link>
        </nav>
        <div class="nav-right">
          <!-- 极简模式入口：页面最顶部（桌面与移动端顶栏均可见） -->
          <button
            class="minimal-toggle"
            type="button"
            title="进入极简模式（仅保留论坛区域）"
            aria-label="进入极简模式"
            @click="toggleMinimal"
          >
            <el-icon :size="17"><Hide /></el-icon>
            <span class="minimal-toggle-text">极简</span>
          </button>
          <button
            class="theme-toggle"
            type="button"
            :title="isDark ? '切换到白天模式' : '切换到黑夜模式'"
            :aria-label="isDark ? '切换到白天模式' : '切换到黑夜模式'"
            @click="toggleTheme"
          >
            <el-icon :size="20"><Moon v-if="!isDark" /><Sunny v-else /></el-icon>
          </button>
          <el-tag type="success" effect="light" round class="online-tag">
            <el-icon style="vertical-align: -2px"><Connection /></el-icon>
            {{ online.count }} 人在线
          </el-tag>
          <template v-if="auth.isLoggedIn">
            <el-dropdown @command="onCommand" class="user-dropdown">
              <span class="user-trigger">
                <img v-if="auth.user?.avatar" :src="assetUrl(auth.user.avatar)" class="nav-avatar" />
                <el-icon v-else><UserFilled /></el-icon>
                {{ auth.displayName }}
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">
                    <el-icon><User /></el-icon>个人主页
                  </el-dropdown-item>
                  <el-dropdown-item command="guide">
                    <el-icon><Guide /></el-icon>新手引导
                  </el-dropdown-item>
                  <el-dropdown-item v-if="auth.isAdmin" command="admin">
                    <el-icon><Setting /></el-icon>管理后台
                  </el-dropdown-item>
                  <el-dropdown-item command="logout">
                    <el-icon><SwitchButton /></el-icon>退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <router-link to="/login" class="login-link"><el-button text>登录</el-button></router-link>
            <router-link to="/register" class="register-link"><el-button type="primary" round>注册</el-button></router-link>
          </template>
          <span class="nav-burger" @click="drawer = true" role="button" aria-label="打开菜单">
            <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor"
              stroke-width="2.2" stroke-linecap="round">
              <line x1="3.5" y1="6.5" x2="20.5" y2="6.5" />
              <line x1="3.5" y1="12" x2="20.5" y2="12" />
              <line x1="3.5" y1="17.5" x2="20.5" y2="17.5" />
            </svg>
          </span>
        </div>
      </div>
    </header>

    <!-- 极简模式退出条：极简下唯一保留的顶部控件，随时可退出 -->
    <div v-if="minimal.enabled" class="minimal-bar">
      <span class="minimal-bar-label">极简模式 · 仅显示论坛</span>
      <button type="button" class="minimal-bar-exit" @click="toggleMinimal">退出极简模式</button>
    </div>

    <!-- 移动端抽屉菜单 -->
    <el-drawer v-model="drawer" title="菜单" direction="rtl" size="72%" class="nav-drawer">
      <div class="drawer-online">
        <el-icon style="color: #4e9e5f"><Connection /></el-icon>
        {{ online.count }} 人在线
      </div>
      <nav class="drawer-links" @click="drawer = false">
        <router-link to="/"><el-icon><HomeFilled /></el-icon> 首页</router-link>
        <router-link v-if="auth.isLoggedIn" to="/companion">
          <el-icon><ChatLineSquare /></el-icon> 陪伴
          <span v-if="bottleStore.unreadTotal > 0" class="drawer-badge">
            {{ bottleStore.unreadTotal > 99 ? '99+' : bottleStore.unreadTotal }}
          </span>
        </router-link>
        <router-link v-if="auth.isLoggedIn" to="/assessment"><el-icon><DataAnalysis /></el-icon> 测评</router-link>
        <router-link v-if="auth.isLoggedIn" to="/regulate"><el-icon><WindPower /></el-icon> 调节</router-link>
        <router-link v-if="auth.isLoggedIn" to="/journal"><el-icon><Notebook /></el-icon> 记录</router-link>
        <router-link to="/rescue" class="drawer-rescue"><el-icon><PhoneFilled /></el-icon> 求助</router-link>
        <router-link v-if="auth.isLoggedIn" to="/profile"><el-icon><User /></el-icon> 我的</router-link>
        <router-link v-if="auth.isAdmin" to="/admin/dashboard" class="drawer-admin">
          <el-icon><Setting /></el-icon> 管理后台
        </router-link>
      </nav>
      <div class="drawer-actions">
        <template v-if="auth.isLoggedIn">
          <el-button round @click="openGuide">
            <el-icon><Guide /></el-icon> 新手引导
          </el-button>
          <el-button v-if="auth.isAdmin" round @click="go('/admin/dashboard')">
            <el-icon><Setting /></el-icon> 管理后台
          </el-button>
          <el-button type="danger" plain round @click="logoutMobile">
            <el-icon><SwitchButton /></el-icon> 退出登录
          </el-button>
          <p class="drawer-user">当前账号：{{ auth.displayName }}</p>
        </template>
        <template v-else>
          <el-button type="primary" round style="width: 100%" @click="go('/login')">登 录</el-button>
          <el-button round style="width: 100%" @click="go('/register')">注 册</el-button>
        </template>
      </div>
    </el-drawer>

    <main class="mhop-container" style="flex: 1; width: 100%; padding-top: 22px; padding-bottom: 40px">
      <router-view v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <footer class="site-footer">
      <div class="mhop-container">
        <p>心光 MHOP · 全国性匿名优先公益心理辅助平台</p>
        <p class="text-sub" style="font-size: 12.5px; line-height: 1.8">
          本平台提供的 AI 评估与回复仅供心理自助参考，不能替代专业医学诊断与治疗。若症状持续或加重，请及时前往正规医疗机构就诊。
          <br />紧急情况请立即拨打 12356 / 010-82951332 / 110 / 120
        </p>
      </div>
      <!-- 紧急热线横幅：从顶部移至页脚最底部，限宽收窄，不干扰正常浏览 -->
      <div class="mhop-container footer-hotline">
        <EmergencyBanner />
      </div>
    </footer>

    <!-- 移动端底部导航：≤760px 且已登录时显示；4 个主导航 + 居中发帖 FAB，左右各 2 个对称排布。
         测评/记录/调节 同属自我觉察与调节工具域，已合并至首页功能区与抽屉菜单，不再占用底部高频位 -->
    <nav class="mobile-tabbar" v-if="auth.isLoggedIn" aria-label="主导航">
      <div class="tb-side">
        <router-link to="/" class="tb-item" :class="{ active: tabActive('/') }">
          <el-icon :size="21"><HomeFilled /></el-icon>
          <span>首页</span>
        </router-link>
        <router-link to="/companion" class="tb-item" :class="{ active: tabActive('/companion') }"
          @click="(e) => goAuthTab(e, '/companion')">
          <span class="tb-icon">
            <el-icon :size="21"><ChatDotSquare /></el-icon>
            <span v-if="bottleStore.unreadTotal > 0" class="tb-badge">
              {{ bottleStore.unreadTotal > 99 ? '99+' : bottleStore.unreadTotal }}
            </span>
          </span>
          <span>陪伴</span>
        </router-link>
      </div>
      <button type="button" class="tb-fab" @click="triggerCompose" aria-label="发帖">
        <el-icon :size="26"><Plus /></el-icon>
      </button>
      <div class="tb-side">
        <router-link to="/rescue" class="tb-item tb-rescue" :class="{ active: tabActive('/rescue') }">
          <el-icon :size="21"><PhoneFilled /></el-icon>
          <span>求助</span>
        </router-link>
        <router-link to="/profile" class="tb-item" :class="{ active: tabActive('/profile') }">
          <el-icon :size="21"><User /></el-icon>
          <span>我的</span>
        </router-link>
      </div>
    </nav>

    <!-- 新用户首次注册后的全平台引导 -->
    <OnboardingTour />
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import EmergencyBanner from '../components/EmergencyBanner.vue'
import OnboardingTour from '../components/OnboardingTour.vue'
import BrandMark from '../components/BrandMark.vue'
import { useAuthStore } from '../stores/auth'
import { useOnlineStore } from '../stores/online'
import { useBottleStore } from '../stores/bottles'
import { useMinimalStore } from '../stores/minimal'
import { assetUrl } from '../utils/asset'
import { useTheme } from '../utils/theme'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const online = useOnlineStore()
const bottleStore = useBottleStore()
const minimal = useMinimalStore()
const { isDark, toggleTheme } = useTheme()
const drawer = ref(false)
let bottleTimer = null

// tab 激活态：首页精确匹配，其余前缀匹配；陪伴聚合了论坛/漂流瓶/陪伴页
function tabActive(prefix) {
  if (prefix === '/') return route.path === '/'
  if (prefix === '/companion') {
    return ['/companion', '/forum', '/bottles'].some((p) => route.path.startsWith(p))
  }
  return route.path.startsWith(prefix)
}

const isCompanion = computed(() => tabActive('/companion'))

// 极简模式：仅保留论坛区域。开启时若不在论坛页则强制回到论坛；期间访问其他路由也会被拉回。
function toggleMinimal() {
  minimal.toggle()
  if (minimal.enabled && !route.path.startsWith('/forum')) router.replace('/forum')
}
watch(
  () => route.path,
  (path) => {
    if (minimal.enabled && !path.startsWith('/forum')) router.replace('/forum')
  },
  { immediate: true }
)

// 论坛/漂流瓶/评估的路由守卫对未登录是弹回首页；底栏场景改为主动引导去登录
function goAuthTab(e, path) {
  if (!auth.isLoggedIn) {
    e.preventDefault()
    router.push('/login')
  }
}

// 居中 FAB 触发发帖：已在论坛页则派发事件即时打开，否则先跳转到论坛再带参打开
function triggerCompose() {
  if (route.path.startsWith('/forum')) {
    window.dispatchEvent(new Event('mhop:compose'))
  } else {
    router.push({ path: '/forum', query: { compose: '1' } })
  }
}

onMounted(() => {
  if (!auth.isLoggedIn) return
  // 拉取我的瓶子摘要（导航未读角标），之后每 60 秒静默刷新
  bottleStore.refresh(true)
  bottleTimer = window.setInterval(() => bottleStore.refresh(true), 60000)
})

onUnmounted(() => {
  if (bottleTimer) window.clearInterval(bottleTimer)
})

function go(path) {
  drawer.value = false
  router.push(path)
}

function logoutMobile() {
  drawer.value = false
  auth.logout()
  router.push('/')
}

function openGuide() {
  drawer.value = false
  window.dispatchEvent(new Event('mhop:onboarding'))
}

function onCommand(cmd) {
  if (cmd === 'profile') router.push('/profile')
  if (cmd === 'guide') openGuide()
  if (cmd === 'admin') router.push('/admin/dashboard')
  if (cmd === 'logout') {
    ElMessageBox.confirm('确定退出登录吗？', '提示', { type: 'warning' })
      .then(() => {
        auth.logout()
        router.push('/')
      })
      .catch(() => {})
  }
}
</script>

<style scoped>
.nav-header {
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--mhop-border);
  position: sticky;
  top: 0;
  z-index: 100;
}
.nav-inner {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 28px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.brand strong {
  display: block;
  font-size: 17px;
  line-height: 1.2;
}
.brand small {
  color: var(--mhop-text-sub);
  font-size: 11.5px;
}
.nav-links {
  display: flex;
  gap: 24px;
  font-size: 15px;
}
.nav-links a {
  color: var(--mhop-text-sub);
  padding: 4px 2px;
  border-bottom: 2px solid transparent;
  transition: all 0.15s;
}
.nav-links a.router-link-exact-active,
.nav-links a.active {
  color: var(--mhop-link);
  font-weight: 600;
  border-bottom-color: var(--mhop-link);
}
.nav-links a.rescue-link,
.nav-links a.rescue-link.router-link-exact-active {
  color: var(--mhop-danger);
  border-bottom-color: var(--mhop-danger);
}
.drawer-rescue {
  color: var(--mhop-danger) !important;
}
.drawer-admin {
  color: var(--mhop-link) !important;
  font-weight: 600;
}
.bottle-link {
  position: relative;
}
.bottle-badge {
  position: absolute;
  top: -6px;
  right: -16px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 9px;
  background: #e26d5a;
  color: #fff;
  font-size: 10.5px;
  line-height: 17px;
  text-align: center;
  font-weight: 600;
}
.drawer-badge {
  margin-left: auto;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: #e26d5a;
  color: #fff;
  font-size: 11.5px;
  line-height: 20px;
  text-align: center;
}
.nav-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 14px;
}
/* 日夜模式切换按钮（桌面顶栏 + 移动端均可见） */
.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--mhop-text-sub);
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.theme-toggle:hover {
  background: var(--mhop-sand);
  color: var(--mhop-link);
}
/* 极简模式入口按钮：顶栏最顶部，桌面与移动端均可见 */
.minimal-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--mhop-border);
  border-radius: 16px;
  background: transparent;
  color: var(--mhop-text-sub);
  font-size: 12.5px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}
.minimal-toggle:hover {
  background: var(--mhop-sand);
  color: var(--mhop-link);
  border-color: var(--mhop-link);
}
/* 极简模式退出条：固定视口顶部，极简下唯一保留的页面级控件 */
.minimal-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 300;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px;
  padding-top: env(safe-area-inset-top);
  background: var(--mhop-card);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--mhop-border);
}
.minimal-bar-label {
  font-size: 12.5px;
  color: var(--mhop-text-sub);
}
.minimal-bar-exit {
  height: 28px;
  padding: 0 12px;
  border: none;
  border-radius: 14px;
  background: var(--mhop-link);
  color: #fff;
  font-size: 12.5px;
  cursor: pointer;
}
/* 极简模式：仅保留论坛区域，隐藏顶栏/页脚/底部导航等非必要元素 */
.app-shell.minimal-mode .nav-header,
.app-shell.minimal-mode .site-footer,
.app-shell.minimal-mode .mobile-tabbar {
  display: none !important;
}
.app-shell.minimal-mode main.mhop-container {
  padding-top: 56px !important;
}
.app-shell.minimal-mode {
  padding-bottom: 0 !important;
}
.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  color: var(--mhop-text);
  outline: none;
}
.nav-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
}
.site-footer {
  background: var(--mhop-sand);
  border-top: 1px solid var(--mhop-border);
  padding: 22px 0;
  text-align: center;
  font-size: 13.5px;
}
.site-footer p {
  margin: 4px 0;
}
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.18s ease;
}
.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}

/* 汉堡按钮：桌面端隐藏 */
.nav-burger {
  display: none;
  color: var(--mhop-text);
  cursor: pointer;
  padding: 4px;
  line-height: 0;
}
.nav-burger svg {
  display: block;
}

/* 抽屉菜单 */
.drawer-online {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  color: var(--mhop-text-sub);
  padding: 0 4px 14px;
  border-bottom: 1px solid var(--mhop-border);
}
.drawer-links {
  display: flex;
  flex-direction: column;
  padding: 10px 0;
}
.drawer-links a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 8px;
  font-size: 16px;
  color: var(--mhop-text);
  border-radius: 10px;
}
.drawer-links a:active,
.drawer-links a.router-link-exact-active {
  background: var(--mhop-link-light);
  color: var(--mhop-link-dark);
  font-weight: 600;
}
.drawer-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}
.drawer-user {
  text-align: center;
  font-size: 12.5px;
  color: var(--mhop-text-sub);
  margin: 4px 0 0;
}

/* ============ 移动端底部 tab 导航（桌面端隐藏） ============ */
.mobile-tabbar {
  display: none;
}
.tb-icon {
  position: relative;
  display: inline-flex;
  line-height: 0;
}
.tb-badge {
  position: absolute;
  top: -7px;
  right: -11px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #e26d5a;
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
  font-weight: 600;
}

@media (max-width: 760px) {
  /* 横屏时顶栏避开刘海/状态栏区域 */
  .nav-header {
    padding-top: env(safe-area-inset-top);
  }
  .nav-inner {
    height: 56px;
    gap: 12px;
  }
  .brand-mark {
    width: 34px;
    height: 34px;
    font-size: 18px;
  }
  .brand strong {
    font-size: 15.5px;
  }
  .brand small {
    display: none;
  }
  .nav-links,
  .online-tag,
  .user-dropdown,
  .login-link,
  .register-link,
  .nav-burger {
    display: none;
  }
  main.mhop-container {
    padding-top: 14px !important;
    padding-bottom: 20px !important;
  }
  /* 已登录才为固定底栏让出空间（含 iPhone 底部横条 + 居中 FAB 抬起高度），未登录移动端无死区 */
  .app-shell.has-tabbar {
    padding-bottom: calc(70px + env(safe-area-inset-bottom));
  }
  .site-footer {
    padding-bottom: 22px;
  }

  /* 底部导航 */
  .mobile-tabbar {
    display: flex;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 200;
    height: calc(60px + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(8px);
    border-top: 1px solid var(--mhop-border);
  }
  .tb-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    font-size: 11px;
    color: var(--mhop-text-sub);
    -webkit-tap-highlight-color: transparent;
  }
  .tb-item.active {
    color: var(--mhop-link);
    font-weight: 600;
  }
  .tb-side {
    flex: 1;
    display: flex;
    align-items: stretch;
  }
  .tb-fab {
    flex: none;
    width: 52px;
    height: 52px;
    margin: -18px 8px 0;
    border: none;
    border-radius: 50%;
    background: linear-gradient(135deg, #3F6991, #6D8AA8);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 18px rgba(63, 105, 145, 0.4);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.12s;
  }
  .tb-fab:active {
    transform: scale(0.92);
  }
  .tb-fab:focus-visible {
    outline: 2px solid var(--mhop-link);
    outline-offset: 2px;
  }
}
</style>