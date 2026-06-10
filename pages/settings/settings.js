const {
  API_BASE,
  getDisplayName,
  saveDisplayName,
  getProfile,
  loginWithWeChat,
  updateProfile,
  getNotifyConfig,
  request: syncRequest
} = require('../../utils/cloud-sync')
const { requestMenuNotifyQuota } = require('../../utils/subscribe')

Page({
  data: {
    apiBase: API_BASE,
    userId: '',
    displayName: '',
    avatarUrl: '',
    notifyTemplateId: '',
    notifyEnabled: false,
    notifyRemain: 0
  },

  onShow() {
    const profile = getProfile()
    this.setData({
      userId: profile.userId,
      displayName: getDisplayName() || profile.displayName,
      avatarUrl: profile.avatarUrl || ''
    })
    this.loadNotifyConfig()
  },

  async loadNotifyConfig() {
    try {
      const config = await getNotifyConfig()
      this.setData({
        notifyTemplateId: config.templateId || '',
        notifyEnabled: Boolean(config.enabled && config.templateId),
        notifyRemain: Number(config.remain || 0)
      })
    } catch (err) {
      this.setData({
        notifyTemplateId: '',
        notifyEnabled: false,
        notifyRemain: 0
      })
    }
  },

  onChooseAvatar(e) {
    const tempPath = e.detail.avatarUrl
    if (!tempPath) return

    // Read file as base64
    const fs = wx.getFileSystemManager()
    fs.readFile({
      filePath: tempPath,
      encoding: 'base64',
      success: async (res) => {
        const base64 = `data:image/png;base64,${res.data}`
        try {
          // Ensure logged in
          await loginWithWeChat()
          // Upload avatar to server
          await syncRequest('/v1/auth/avatar', {
            method: 'POST',
            data: { avatarBase64: base64 }
          })
          // Save locally
          wx.setStorageSync('sync_avatar_url', base64)
          this.setData({ avatarUrl: base64 })
          wx.showToast({ title: '头像已更新', icon: 'success' })
        } catch (err) {
          wx.showToast({ title: err.message || '上传失败', icon: 'none' })
        }
      },
      fail: () => {
        wx.showToast({ title: '读取头像失败', icon: 'none' })
      }
    })
  },

  onNicknameChange(e) {
    const name = (e.detail.value || '').trim()
    if (!name) return

    this.setData({ displayName: name })
    saveDisplayName(name)

    // Sync to server
    loginWithWeChat().then(() => {
      return updateProfile({ displayName: name })
    }).then(() => {
      wx.showToast({ title: '昵称已同步', icon: 'success' })
    }).catch(() => {
      wx.showToast({ title: '同步失败', icon: 'none' })
    })
  },

  async subscribeMenuNotify() {
    if (!this.data.notifyTemplateId) {
      wx.showModal({
        title: '还没配置模板',
        content: '订阅消息模板还没有加载成功，请稍后重进设置页再试。',
        showCancel: false
      })
      return
    }

    try {
      await loginWithWeChat()
      const result = await requestMenuNotifyQuota()
      if (!result.accepted) {
        wx.showToast({ title: '未授权通知', icon: 'none' })
        return
      }
      this.setData({ notifyRemain: Number(result.remain || this.data.notifyRemain + result.accepted) })
      wx.showToast({ title: `已增加${result.accepted}次通知`, icon: 'success' })
    } catch (err) {
      wx.showToast({ title: err.message || '订阅失败', icon: 'none' })
    }
  }
})
