import http from './index'

// 前台：获取已上架的贡献人物（论坛页"社区贡献区"卡片，无需登录）
export function listPublicContributors() {
  return http.get('/contributors')
}

// 后台：获取全部贡献人物（含未上架），仅超级管理员
export function listAllContributors() {
  return http.get('/admin/contributors')
}

// 后台：新增贡献人物，仅超级管理员
export function createContributor(data) {
  return http.post('/admin/contributors', data)
}

// 后台：更新贡献人物，仅超级管理员
export function updateContributor(id, data) {
  return http.put(`/admin/contributors/${id}`, data)
}

// 后台：删除贡献人物，仅超级管理员
export function deleteContributor(id) {
  return http.delete(`/admin/contributors/${id}`)
}
