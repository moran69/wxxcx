const { STORAGE_KEYS } = require('../../utils/recipe-store')
const { request: syncRequest, isSyncEnabled, API_BASE, getProfile } = require('../../utils/cloud-sync')

const AVATAR_COLORS = ['#e8553a','#d97706','#10b981','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#f97316']

function hashColor(name) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length]
}

Page({
  data: {
    groups: [],
    totalCount: 0
  },

  onShow() {
    this.loadHistory()
  },

  loadHistory() {
    if (isSyncEnabled()) {
      syncRequest('/v1/global/draws')
        .then((data) => {
          const myUserId = getProfile().userId
          const allHistory = (data.draws || []).map(item => {
            let avatarUrl = item.avatarUrl || ''
            if (avatarUrl.startsWith('/v1/')) avatarUrl = API_BASE + avatarUrl
            return {
              ...item,
              avatarUrl,
              avatarColor: hashColor(item.displayName || '用户'),
              isMine: item.userId === myUserId
            }
          })
          this.applyHistory(allHistory)
        })
        .catch(() => {
          const allHistory = wx.getStorageSync(STORAGE_KEYS.history) || []
          this.applyHistory(allHistory)
        })
      return
    }

    const allHistory = wx.getStorageSync(STORAGE_KEYS.history) || []
    this.applyHistory(allHistory)
  },

  deleteDraw(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '撤回点菜',
      content: `确定撤回「${name}」？`,
      confirmText: '撤回',
      confirmColor: '#c84d34',
      success: async (res) => {
        if (!res.confirm) return
        try {
          await syncRequest(`/v1/global/draws/${id}`, { method: 'DELETE' })
          wx.showToast({ title: '已撤回', icon: 'success' })
          this.loadHistory()
        } catch (err) {
          wx.showToast({ title: err.message || '撤回失败', icon: 'none' })
        }
      }
    })
  },

  applyHistory(allHistory) {
    const groupMap = {}

    allHistory.forEach((item) => {
      if (!groupMap[item.date]) {
        groupMap[item.date] = []
      }
      groupMap[item.date].push(item)
    })

    const today = this.getDateKey(new Date())

    const groups = Object.keys(groupMap)
      .sort((a, b) => b.localeCompare(a))
      .map((date) => ({
        date,
        label: this.formatDateLabel(date),
        isToday: date === today,
        items: groupMap[date]
      }))

    this.setData({
      groups,
      totalCount: allHistory.length
    })
  },

  clearAll() {
    wx.showModal({
      title: '清空本地记录',
      content: '仅清空本地缓存，云端记录不受影响。',
      confirmText: '清空',
      confirmColor: '#c84d34',
      success: (res) => {
        if (!res.confirm) return
        wx.setStorageSync(STORAGE_KEYS.history, [])
        this.loadHistory()
      }
    })
  },

  formatDateLabel(dateStr) {
    const today = this.getDateKey(new Date())
    const yesterday = this.getDateKey(new Date(Date.now() - 86400000))

    if (dateStr === today) return '今天'
    if (dateStr === yesterday) return '昨天'

    const [, month, day] = dateStr.split('-')
    return `${Number(month)} 月 ${Number(day)} 日`
  },

  getDateKey(date) {
    const pad = (v) => String(v).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  }
})
