/**
 * 心光 MHOP · 功能模块注册表（单一数据源）
 * ------------------------------------------------------------------
 * 命名规范：
 *   1. 业务域 category：单个英文词，全小写，如 companion / assessment
 *   2. 功能单元 module："<category>.<feature>"，全小写，多词用连字符，
 *      如 companion.forum / assessment.dass21 / regulate.breathing
 *   3. 关键词 features：数组，用于分类检索与模糊匹配，可不唯一
 *
 * 可扩展性：
 *   - 新增功能：在 FEATURE_MODULES 追加一条记录，首页卡片 / 筛选 / 检索会自动接入
 *   - 新增业务域：在 FEATURE_CATEGORIES 追加，home 导航与配色同步生效
 *   - 不改变任何路由 path、权限标识与业务逻辑，仅做信息架构与标签层的归并
 */

// —— 业务域（合并后的逻辑单元）——
export const FEATURE_CATEGORIES = [
  { tag: 'home', label: '发现入口', color: '#4e9e5f', desc: '首页公告、最新动态与全站导航', visibleOnHome: false, to: '/' },
  { tag: 'companion', label: '同伴支持', color: '#3c7fb0', desc: '互助论坛与匿名漂流瓶，被听见、被回应', visibleOnHome: true, to: '/companion' },
  { tag: 'assessment', label: '自我评估', color: '#7a6bd6', desc: '标准化心理量表，了解自身状态', visibleOnHome: true, to: '/assessment' },
  { tag: 'regulate', label: '情绪调节', color: '#2f9e8f', desc: '呼吸与接地练习，让身体先慢下来', visibleOnHome: true, to: '/regulate' },
  { tag: 'journal', label: '自我记录', color: '#c78a2e', desc: '情绪日记，看见变化轨迹', visibleOnHome: true, to: '/journal' },
  { tag: 'rescue', label: '危机援助', color: '#d83a2e', desc: '24 小时援助热线与即时指引', visibleOnHome: true, to: '/rescue' },
  { tag: 'account', label: '账号与设置', color: '#8a8f99', desc: '个人资料、登录注册与偏好', visibleOnHome: false, to: '/profile' },
]

// —— 功能单元（叶子节点，归属于某个业务域）——
export const FEATURE_MODULES = [
  // 发现入口
  {
    tag: 'home.discovery',
    category: 'home',
    label: '首页发现',
    desc: '公告、最新倾诉与全站功能入口',
    scenario: '刚来到平台，想快速了解有什么可用',
    features: ['公告', '最新倾诉', '功能导航', '在线人数'],
    icon: 'HomeFilled',
    to: '/',
  },

  // 同伴支持（论坛 + 漂流瓶 合并归并）
  {
    tag: 'companion.forum',
    category: 'companion',
    label: '互助论坛',
    desc: '按感受选择板块，匿名说出困扰，AI 与社区一起回应',
    scenario: '想把心事说出来，寻找相似经历的人',
    features: ['匿名发帖', '7 大板块', 'AI 回应', '点赞举报', '危机关注'],
    icon: 'ChatLineSquare',
    to: '/forum',
  },
  {
    tag: 'companion.bottles',
    category: 'companion',
    label: '漂流瓶',
    desc: '把心事装进瓶子投入海里，等一位陌生人捞起',
    scenario: '想匿名倾诉，又不想发公开帖子',
    features: ['匿名投递', '随机捞取', '持续对话', '未读提醒'],
    icon: 'Promotion',
    to: '/bottles',
  },

  // 自我评估（DASS-21 + PANAS + 自由倾诉 合并归并）
  {
    tag: 'assessment.dass21',
    category: 'assessment',
    label: 'DASS-21',
    desc: '21 题量表，评估抑郁、焦虑、压力三个维度',
    scenario: '想了解近期抑郁 / 焦虑 / 压力水平',
    features: ['21 题', '三维度', '分档解读', '历史记录'],
    icon: 'DocumentChecked',
    to: '/assessment',
  },
  {
    tag: 'assessment.panas',
    category: 'assessment',
    label: 'PANAS',
    desc: '20 题量表，区分正性情绪与负性情绪',
    scenario: '想了解自己的正负情绪倾向',
    features: ['20 题', '正负情绪', '分档解读'],
    icon: 'DataAnalysis',
    to: '/assessment',
  },
  {
    tag: 'assessment.free-talk',
    category: 'assessment',
    label: '自由倾诉评估',
    desc: '用文字写下此刻感受，AI 给出个性化解读',
    scenario: '不想做题，只想写一写',
    features: ['文字倾诉', 'AI 解读', '匿名'],
    icon: 'ChatDotRound',
    to: '/assessment',
  },

  // 情绪调节（呼吸 + 接地 合并归并）
  {
    tag: 'regulate.breathing',
    category: 'regulate',
    label: '呼吸练习',
    desc: '4-4-6 舒缓节奏与 4-7-8 助眠节奏，跟着圆圈呼吸',
    scenario: '心慌、紧张、睡不着时快速平复',
    features: ['4-4-6', '4-7-8', '节奏引导'],
    icon: 'WindPower',
    to: '/regulate',
  },
  {
    tag: 'regulate.grounding',
    category: 'regulate',
    label: '接地练习',
    desc: '5-4-3-2-1 感官练习，把注意力带回此刻',
    scenario: '解离、情绪失控、头脑很乱时落地',
    features: ['5-4-3-2-1', '感官锚定'],
    icon: 'MagicStick',
    to: '/regulate',
  },

  // 自我记录
  {
    tag: 'journal.mood',
    category: 'journal',
    label: '情绪日记',
    desc: '每天一分钟记下心情，只保存在本机',
    scenario: '想长期观察自己的情绪变化',
    features: ['本机存储', '连续天数', '7 天轨迹', '可删除'],
    icon: 'Notebook',
    to: '/journal',
  },

  // 危机援助
  {
    tag: 'rescue.hotlines',
    category: 'rescue',
    label: '援助热线',
    desc: '24 小时心理援助热线，一键拨号与即时指引',
    scenario: '撑不住、有自伤念头或需要紧急帮助',
    features: ['12356', '危机干预', '一键拨号', '无需登录'],
    icon: 'PhoneFilled',
    to: '/rescue',
  },

  // 账号与设置
  {
    tag: 'account.profile',
    category: 'account',
    label: '个人主页',
    desc: '头像、昵称、邮箱绑定与修改密码',
    scenario: '管理账号信息与偏好',
    features: ['资料', '头像', '邮箱', '改密'],
    icon: 'User',
    to: '/profile',
  },
  {
    tag: 'account.auth',
    category: 'account',
    label: '登录注册',
    desc: '用户名密码、邮箱验证码与统一身份认证',
    scenario: '进入或创建账号',
    features: ['密码登录', '邮箱验证码', '统一身份认证'],
    icon: 'Lock',
    to: '/login',
  },
]

// —— 检索助手 ——
export function getCategoryByTag(tag) {
  return FEATURE_CATEGORIES.find((c) => c.tag === tag)
}

export function getModuleByTag(tag) {
  return FEATURE_MODULES.find((m) => m.tag === tag)
}

export function getModulesByCategory(category) {
  return FEATURE_MODULES.filter((m) => m.category === category)
}

// 首页展示的合并单元（业务域）
export function getHomeCategories() {
  return FEATURE_CATEGORIES.filter((c) => c.visibleOnHome)
}

/**
 * 模糊检索：在 tag / label / desc / scenario / features 中匹配
 * @param {string} query
 * @returns {Array} 匹配到的模块
 */
export function searchModules(query) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return FEATURE_MODULES
  return FEATURE_MODULES.filter((m) => {
    const haystack = [
      m.tag,
      m.label,
      m.desc,
      m.scenario,
      ...(m.features || []),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}

/**
 * 按业务域 + 关键词过滤首页合并单元
 * @param {string} category 'all' 或具体 category tag
 * @param {string} query
 * @returns {Array} 匹配到的业务域（含其下命中的模块）
 */
export function filterHomeCategories(category = 'all', query = '') {
  const q = (query || '').trim().toLowerCase()
  let cats = getHomeCategories()
  if (category !== 'all') cats = cats.filter((c) => c.tag === category)
  return cats
    .map((cat) => {
      let mods = getModulesByCategory(cat.tag)
      if (q) {
        mods = mods.filter((m) =>
          [m.tag, m.label, m.desc, m.scenario, ...(m.features || [])]
            .join(' ')
            .toLowerCase()
            .includes(q)
        )
        // 关键词也匹配业务域本身
        const catHit = [cat.tag, cat.label, cat.desc].join(' ').toLowerCase().includes(q)
        if (!catHit && mods.length === 0) return null
      }
      return { ...cat, modules: mods }
    })
    .filter(Boolean)
}
