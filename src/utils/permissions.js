// 后台模块权限码：与后端 AdminPermissions 一一对应，顺序即菜单顺序
export const ADMIN_PERMS = [
  { code: 'dashboard', name: '数据看板', desc: '查看全站统计、待办与趋势', path: '/admin/dashboard' },
  { code: 'review', name: '内容审核', desc: '审核帖子与回复、撤回 AI 回复、删除内容、重新生成 AI 回复', path: '/admin/review' },
  { code: 'users', name: '用户管理', desc: '管理用户状态、标识、密码，以及管理员角色与权限', path: '/admin/users' },
  { code: 'ai_logs', name: 'AI 交互日志', desc: '查看 AI 调用记录、撤回/恢复论坛 AI 回复', path: '/admin/ai-logs' },
  { code: 'bottles', name: '漂流瓶审核', desc: '审核漂流瓶瓶身与匿名对话、处置举报、下架/恢复内容', path: '/admin/bottles' },
  { code: 'announcements', name: '公告管理', desc: '发布、编辑、上下架与删除全站公告', path: '/admin/announcements' },
  // 贡献区管理：仅超级管理员专属（后端不将该码纳入可分配权限集，普通管理员永远无法获得）
  { code: 'contributors', name: '贡献区管理', desc: '维护社区贡献人物、其外部平台账号与贡献内容，控制对外展示', path: '/admin/contributors' },
]

export function permName(code) {
  return ADMIN_PERMS.find((p) => p.code === code)?.name || code
}
