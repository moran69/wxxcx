const {
  STORAGE_KEYS,
  mealTypes,
  getInitialRecipes,
  saveRecipes,
  withRecipeSteps
} = require('../../utils/recipe-store')
const {
  request: syncRequest,
  isSyncEnabled,
  getCloudRecipes,
  replaceCloudRecipes
} = require('../../utils/cloud-sync')

Page({
  data: {
    mealTypes,
    mealTypeIndex: 2,
    selectedMealType: '午餐',
    todayLabel: '',
    recipes: [],
    currentRecipe: {},
    displayedSteps: [],
    isRolling: false,
    hasPendingRecipe: false,
    confirmedRecipeId: '',
    lastDrawId: '',
    showDetailSteps: false
  },

  onLoad() {
    this.loadPageData()
  },

  onShow() {
    this.loadPageData()
  },

  async loadPageData() {
    const localRecipes = getInitialRecipes()
    this.setData({
      recipes: localRecipes,
      todayLabel: this.getTodayLabel()
    })

    try {
      const cloudRecipes = (await getCloudRecipes()).map(withRecipeSteps)
      if (cloudRecipes.length) {
        saveRecipes(cloudRecipes)
        this.setData({ recipes: cloudRecipes })
        return
      }
      await replaceCloudRecipes(localRecipes)
    } catch (err) {
      console.warn('云端菜单加载失败，使用本地缓存', err)
    }
  },

  onMealTypeChange(event) {
    const mealTypeIndex = Number(event.detail.value)
    this.setData({
      mealTypeIndex,
      selectedMealType: mealTypes[mealTypeIndex],
      currentRecipe: {},
      displayedSteps: [],
      hasPendingRecipe: false,
      confirmedRecipeId: '',
      lastDrawId: '',
      showDetailSteps: false
    })
  },

  drawRecipe() {
    const pool = this.getRecipePool()

    if (!pool.length) {
      wx.showToast({
        title: '当前餐别没有食谱',
        icon: 'none'
      })
      return
    }

    this.setData({ isRolling: true })

    const timer = setInterval(() => {
      this.setData({
        currentRecipe: this.pickOne(pool)
      })
    }, 80)

    setTimeout(() => {
      clearInterval(timer)
      const recipe = this.pickOne(pool)

      this.setData({
        currentRecipe: recipe,
        displayedSteps: recipe.steps || [],
        isRolling: false,
        hasPendingRecipe: true,
        confirmedRecipeId: '',
        lastDrawId: '',
        showDetailSteps: false
      })
    }, 900)
  },

  toggleDetailSteps() {
    const recipe = this.data.currentRecipe
    const showDetailSteps = !this.data.showDetailSteps

    this.setData({
      showDetailSteps,
      displayedSteps: showDetailSteps ? recipe.detailSteps || recipe.steps || [] : recipe.steps || []
    })
  },

  confirmRecipe() {
    const recipe = this.data.currentRecipe

    if (!recipe.name || this.data.confirmedRecipeId === recipe.id) {
      return
    }

    if (isSyncEnabled()) {
      syncRequest('/v1/global/draws', {
        method: 'POST',
        data: {
          mealType: this.data.selectedMealType === '全部' ? recipe.mealType : this.data.selectedMealType,
          name: recipe.name
        }
      })
        .then((data) => {
          this.setData({
            hasPendingRecipe: false,
            confirmedRecipeId: recipe.id,
            lastDrawId: data.id || ''
          })
          wx.showToast({ title: '已同步记录', icon: 'success' })
        })
        .catch((err) => {
          wx.showToast({ title: err.message || '同步失败', icon: 'none' })
        })
      return
    }

    this.saveHistory(recipe)
    this.setData({ hasPendingRecipe: false, confirmedRecipeId: recipe.id })
    wx.showToast({ title: '已加入记录', icon: 'success' })
  },

  undoConfirm() {
    const { lastDrawId, currentRecipe } = this.data
    if (!lastDrawId) return

    wx.showModal({
      title: '撤回点菜',
      content: `撤回「${currentRecipe.name}」？`,
      confirmText: '撤回',
      confirmColor: '#c84d34',
      success: async (res) => {
        if (!res.confirm) return
        try {
          await syncRequest(`/v1/global/draws/${lastDrawId}`, { method: 'DELETE' })
          this.setData({
            confirmedRecipeId: '',
            lastDrawId: '',
            hasPendingRecipe: true
          })
          wx.showToast({ title: '已撤回', icon: 'success' })
        } catch (err) {
          wx.showToast({ title: err.message || '撤回失败', icon: 'none' })
        }
      }
    })
  },

  getRecipePool() {
    if (this.data.selectedMealType === '全部') {
      return this.data.recipes
    }

    return this.data.recipes.filter((recipe) => recipe.mealType === this.data.selectedMealType)
  },

  pickOne(recipes) {
    return recipes[Math.floor(Math.random() * recipes.length)]
  },

  saveHistory(recipe) {
    const allHistory = wx.getStorageSync(STORAGE_KEYS.history) || []
    const now = new Date()
    const nextItem = {
      id: `h${Date.now()}`,
      date: this.getTodayKey(),
      time: `${this.pad(now.getHours())}:${this.pad(now.getMinutes())}`,
      mealType: this.data.selectedMealType === '全部' ? recipe.mealType : this.data.selectedMealType,
      name: recipe.name
    }
    wx.setStorageSync(STORAGE_KEYS.history, [nextItem, ...allHistory].slice(0, 80))
  },

  getTodayKey() {
    const now = new Date()
    return `${now.getFullYear()}-${this.pad(now.getMonth() + 1)}-${this.pad(now.getDate())}`
  },

  getTodayLabel() {
    const now = new Date()
    return `${now.getMonth() + 1}/${now.getDate()}`
  },

  pad(value) {
    return String(value).padStart(2, '0')
  }
})
