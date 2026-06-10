const {
  API_BASE,
  getDisplayName,
  saveDisplayName,
  getProfile,
  loginWithWeChat,
  updateProfile,
  getNotifyConfig,
  saveNotifySubscriber,
  request: syncRequest
} = require('../../utils/cloud-sync')

Page({
  data: {
    apiBase: API_BASE,
    userId: '',
    displayName: '',
    avatarUrl: '',
    notifyTemplateId: '',
    notifyEnabled: false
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
        notifyEnabled: Boolean(config.enabled && config.templateId)
      })
    } catch (err) {
      this.setData({
        notifyTemplateId: '',
        notifyEnabled: false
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
    const templateId = this.data.notifyTemplateId

    if (!templateId) {
      wx.showModal({
        title: '还没配置模板',
        content: '订阅消息模板还没有加载成功，请稍后重进设置页再试。',
        showCancel: false
      })
      return
    }

    wx.requestSubscribeMessage({
      tmplIds: [templateId],
      success: async (res) => {
        if (res[templateId] !== 'accept') {
          wx.showToast({ title: '未授权通知', icon: 'none' })
          return
        }

        try {
          await loginWithWeChat()
          await saveNotifySubscriber()
          wx.showToast({ title: '已订阅通知', icon: 'success' })
        } catch (err) {
          wx.showToast({ title: err.message || '保存订阅失败', icon: 'none' })
        }
      },
      fail: (err) => {
        wx.showToast({ title: err.errMsg || '订阅失败', icon: 'none' })
      }
    })
  }
})
