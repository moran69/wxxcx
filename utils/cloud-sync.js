const SYNC_KEYS = {
  userId: 'sync_user_id',
  displayName: 'sync_display_name'
}

const API_BASE = 'https://sync.7998888.xyz'

function getOrCreateUserId() {
  return wx.getStorageSync(SYNC_KEYS.userId) || ''
}

function getDisplayName() {
  return wx.getStorageSync(SYNC_KEYS.displayName) || ''
}

function saveDisplayName(name) {
  wx.setStorageSync(SYNC_KEYS.displayName, (name || '').trim())
}

function getProfile() {
  const userId = getOrCreateUserId()
  const displayName = getDisplayName() || `用户${userId.slice(-4)}`
  const avatarUrl = wx.getStorageSync('sync_avatar_url') || ''
  return { userId, displayName, avatarUrl }
}

function request(path, options = {}) {
  const profile = getProfile()
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE}${path}`,
      method: options.method || 'GET',
      data: options.data || {},
      timeout: 10000,
      header: {
        'content-type': 'application/json',
        'x-user-id': profile.userId,
        'x-display-name': profile.displayName,
        ...(options.header || {})
      },
      success: (res) => {
        const payload = res.data || {}
        if (res.statusCode >= 200 && res.statusCode < 300 && payload.ok) {
          resolve(payload.data || {})
          return
        }
        reject(new Error(payload.error || `请求失败(${res.statusCode})`))
      },
      fail: (err) => reject(err)
    })
  })
}

function loginWithWeChat() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (!res.code) return reject(new Error('获取登录code失败'))
        wx.request({
          url: `${API_BASE}/v1/auth/login`,
          method: 'POST',
          data: { code: res.code },
          header: { 'content-type': 'application/json' },
          success: (resp) => {
            const payload = resp.data || {}
            if (resp.statusCode >= 200 && resp.statusCode < 300 && payload.ok && payload.data?.openid) {
              wx.setStorageSync(SYNC_KEYS.userId, payload.data.openid)
              resolve(payload.data.openid)
              return
            }
            reject(new Error(payload.error || '微信登录失败'))
          },
          fail: (err) => reject(err)
        })
      },
      fail: (err) => reject(err)
    })
  })
}

function updateProfile(profile) {
  if (profile.avatarUrl) wx.setStorageSync('sync_avatar_url', profile.avatarUrl)
  return request('/v1/auth/profile', { method: 'POST', data: profile || {} })
}

function getCloudRecipes() {
  return request('/v1/global/recipes').then((data) => data.recipes || [])
}

function saveCloudRecipe(recipe) {
  return request('/v1/global/recipes', { method: 'POST', data: recipe })
}

function replaceCloudRecipes(recipes) {
  return request('/v1/global/recipes', { method: 'POST', data: { recipes } })
}

function deleteCloudRecipe(id) {
  return request(`/v1/global/recipes/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

function getNotifyConfig() {
  return request('/v1/notify/config')
}

function saveNotifySubscriber(count = 1) {
  return request('/v1/notify/subscribe', { method: 'POST', data: { count } })
}

module.exports = {
  API_BASE,
  getProfile,
  getDisplayName,
  saveDisplayName,
  loginWithWeChat,
  updateProfile,
  getCloudRecipes,
  saveCloudRecipe,
  replaceCloudRecipes,
  deleteCloudRecipe,
  getNotifyConfig,
  saveNotifySubscriber,
  request,
  isSyncEnabled: () => true
}
