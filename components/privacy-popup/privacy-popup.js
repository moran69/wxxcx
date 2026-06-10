Component({
  data: {
    show: false
  },

  lifetimes: {
    attached() {
      this.listenPrivacy()
    }
  },

  methods: {
    listenPrivacy() {
      wx.onNeedPrivacyAuthorization((resolve) => {
        this._resolve = resolve
        this.setData({ show: true })
      })
    },

    agree() {
      this.setData({ show: false })
      if (this._resolve) {
        this._resolve({ event: 'agree' })
        this._resolve = null
      }
    },

    disagree() {
      this.setData({ show: false })
      if (this._resolve) {
        this._resolve({ event: 'disagree' })
        this._resolve = null
      }
    },

    openPrivacy() {
      wx.openPrivacyContract()
    }
  }
})
