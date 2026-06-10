const { getNotifyConfig, saveNotifySubscriber } = require('./cloud-sync')

async function requestMenuNotifyQuota() {
  const config = await getNotifyConfig()
  const templateId = config.templateId || ''
  if (!config.enabled || !templateId) {
    return { accepted: 0, reason: 'missing_template' }
  }

  const accepted = await new Promise((resolve) => {
    wx.requestSubscribeMessage({
      tmplIds: [templateId],
      success(res) {
        resolve(res[templateId] === 'accept' ? 1 : 0)
      },
      fail() {
        resolve(0)
      }
    })
  })

  if (!accepted) return { accepted: 0, reason: 'not_accepted' }

  const saved = await saveNotifySubscriber(accepted)
  return {
    accepted,
    remain: saved.remain || accepted
  }
}

module.exports = {
  requestMenuNotifyQuota
}
