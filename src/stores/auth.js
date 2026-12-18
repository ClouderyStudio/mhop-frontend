import { defineStore } from 'pinia'
import http from '../api'
import { ADMIN_PERMS } from '../utils/permissions'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('mhop_token') || '',
    user: JSON.parse(localStorage.getItem('mhop_user') || 'null'),
    // 注册策略缓存：默认开放，后端明确返回暂停后才展示注册暂停提示。
    registrationPolicy: { loaded: false, enabled: true, resumeAt: null },
  }),
  getters: {
    isLoggedIn: (s) => !!s.token,
    // 后台人员：普通管理员或超级管理员
    isAdmin: (s) => ['admin', 'superadmin'].includes(s.user?.role),
    isSuperadmin: (s) => s.user?.role === 'superadmin',
    // 发帖 / 回帖与漂流瓶写操作的后端门槛：已绑定手机号且邮箱已通过验证码验证
    canPost: (s) => !!s.user?.phone && !!s.user?.email_verified,
    // 当前账号拥有的模块权限码（超管隐式全量）
    permissions: (s) => (s.user?.role === 'superadmin'
      ? ADMIN_PERMS.map((p) => p.code)
      : s.user?.permissions || []),
    displayName: (s) => s.user?.nickname || s.user?.username || '',
    // 登录后第一个可进入的后台模块路径；一个权限都没有时为 null
    firstAdminPath() {
      const hit = ADMIN_PERMS.find((p) => this.permissions.includes(p.code))
      return hit ? hit.path : null
    },
  },
  actions: {
    can(perm) {
      return this.permissions.includes(perm)
    },
    setAuth(token, user) {
      this.token = token
      this.user = user
      localStorage.setItem('mhop_token', token)
      localStorage.setItem('mhop_user', JSON.stringify(user))
    },
    async login(username, password) {
      const data = await http.post('/auth/login', { username, password })
      this.setAuth(data.access_token, data.user)
      return data.user
    },
    async sendEmailCode(email) {
      return await http.post('/auth/email-code', { email }, { timeout: 20000 })
    },
    async loginByEmail(email, code) {
      const data = await http.post('/auth/login-email', { email, code })
      this.setAuth(data.access_token, data.user)
      return { user: data.user, newAccount: !!data.new_account }
    },
    // 绑定并验证邮箱：验证码复用匿名接口 /auth/email-code
    async bindEmail(email, code) {
      const updated = await http.put('/auth/me/email', { email, code })
      this.user = { ...(this.user || {}), ...updated }
      localStorage.setItem('mhop_user', JSON.stringify(this.user))
      return updated
    },
    async register(username, password) {
      const data = await http.post('/auth/register', { username, password })
      this.setAuth(data.access_token, data.user)
      return data.user
    },
    async refreshRegistrationPolicy(force = false) {
      if (!force && this.registrationPolicy.loaded) return this.registrationPolicy
      try {
        const data = await http.get('/auth/registration-policy', { silent: true })
        this.registrationPolicy = {
          loaded: true,
          enabled: data.registration_enabled !== false,
          resumeAt: data.registration_resume_at || null,
        }
      } catch {
        // 旧版后端没有策略接口或网络暂时失败时保持默认开放，由提交接口做最终校验。
      }
      return this.registrationPolicy
    },
    markRegistrationPaused() {
      this.registrationPolicy = {
        ...this.registrationPolicy,
        loaded: true,
        enabled: false,
      }
    },
    async identityConfig() {
      return await http.get('/auth/identity/config')
    },
    // 跳转云术统一身份认证（自建身份中心，OAuth2 授权码）
    async loginWithIdentity(redirectUri) {
      const cfg = await this.identityConfig()
      if (!cfg.enabled) throw new Error('统一身份认证未启用')
      const state = (await http.get('/auth/identity/state')).state
      const target = redirectUri || cfg.redirect_uri
      sessionStorage.setItem('mhop_identity_redirect', target)
      const params = new URLSearchParams({
        client_id: cfg.client_id || '',
        response_type: 'code',
        redirect_uri: target,
        scope: cfg.scope || 'openid profile email',
        state,
      })
      const endpoint = String(cfg.endpoint || '').replace(/\/+$/, '')
      window.location.href = endpoint + '/login/oauth/authorize?' + params.toString()
    },
    // 身份中心回调：用授权码换 MHOP 自己的 JWT，后续请求方式与密码登录完全一致
    async completeIdentityLogin(code, state) {
      const redirectUri = sessionStorage.getItem('mhop_identity_redirect') ||
        window.location.origin + '/auth/identity/callback'
      const data = await http.post('/auth/identity/callback', {
        code,
        state,
        redirect_uri: redirectUri,
      })
      this.setAuth(data.access_token, data.user)
      sessionStorage.removeItem('mhop_identity_redirect')
      return data.user
    },
    async restore() {
      if (!this.token) return
      try {
        this.user = await http.get('/auth/me')
        localStorage.setItem('mhop_user', JSON.stringify(this.user))
      } catch {
        this.logout()
      }
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('mhop_token')
      localStorage.removeItem('mhop_user')
    },
  },
})
