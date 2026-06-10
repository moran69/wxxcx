const {
  mealTypes,
  getInitialRecipes,
  saveRecipes,
  resetDefaultRecipes,
  withRecipeSteps
} = require('../../utils/recipe-store')
const {
  getCloudRecipes,
  saveCloudRecipe,
  replaceCloudRecipes,
  deleteCloudRecipe
} = require('../../utils/cloud-sync')

Page({
  data: {
    mealTypes,
    formMealTypeIndex: 2,
    recipes: [],
    syncing: false,
    form: {
      name: '',
      mealType: '午餐',
      note: '',
      stepsText: '',
      detailStepsText: ''
    }
  },

  onLoad() {
    this.loadRecipes()
  },

  async loadRecipes() {
    const localRecipes = getInitialRecipes()
    this.setData({ recipes: localRecipes, syncing: true })

    try {
      const cloudRecipes = (await getCloudRecipes()).map(withRecipeSteps)
      if (cloudRecipes.length) {
        saveRecipes(cloudRecipes)
        this.setData({ recipes: cloudRecipes, syncing: false })
        return
      }

      await replaceCloudRecipes(localRecipes)
      this.setData({ syncing: false })
    } catch (err) {
      this.setData({ syncing: false })
      wx.showToast({
        title: err.message || '云端菜单加载失败',
        icon: 'none'
      })
    }
  },

  onFormMealTypeChange(event) {
    const formMealTypeIndex = Number(event.detail.value)
    const mealType = mealTypes[formMealTypeIndex] === '全部' ? '午餐' : mealTypes[formMealTypeIndex]

    this.setData({
      formMealTypeIndex: mealTypes.indexOf(mealType),
      'form.mealType': mealType
    })
  },

  onNameInput(event) {
    this.setData({
      'form.name': event.detail.value
    })
  },

  onNoteInput(event) {
    this.setData({
      'form.note': event.detail.value
    })
  },

  onStepsInput(event) {
    this.setData({
      'form.stepsText': event.detail.value
    })
  },

  onDetailStepsInput(event) {
    this.setData({
      'form.detailStepsText': event.detail.value
    })
  },

  async addRecipe() {
    const name = this.data.form.name.trim()
    const note = this.data.form.note.trim()
    const steps = this.data.form.stepsText
      .split(/\n+/)
      .map((step) => step.trim())
      .filter(Boolean)
    const detailSteps = this.data.form.detailStepsText
      .split(/\n+/)
      .map((step) => step.trim())
      .filter(Boolean)

    if (!name) {
      wx.showToast({
        title: '请输入食谱名称',
        icon: 'none'
      })
      return
    }

    const nextRecipes = [
      withRecipeSteps({
        id: `r${Date.now()}`,
        name,
        mealType: this.data.form.mealType,
        note,
        steps,
        detailSteps
      }),
      ...this.data.recipes
    ]

    saveRecipes(nextRecipes)
    this.setData({
      recipes: nextRecipes,
      form: {
        name: '',
        mealType: this.data.form.mealType,
        note: '',
        stepsText: '',
        detailStepsText: ''
      }
    })

    try {
      await saveCloudRecipe(nextRecipes[0])
      wx.showToast({
        title: '已同步添加',
        icon: 'success'
      })
    } catch (err) {
      wx.showToast({
        title: err.message || '本地已添加，云端失败',
        icon: 'none'
      })
    }
  },

  async deleteRecipe(event) {
    const id = event.currentTarget.dataset.id
    const nextRecipes = this.data.recipes.filter((recipe) => recipe.id !== id)

    saveRecipes(nextRecipes)
    this.setData({
      recipes: nextRecipes
    })

    try {
      await deleteCloudRecipe(id)
      wx.showToast({ title: '已同步删除', icon: 'success' })
    } catch (err) {
      wx.showToast({
        title: err.message || '本地已删除，云端失败',
        icon: 'none'
      })
    }
  },

  resetRecipes() {
    wx.showModal({
      title: '恢复默认食谱',
      content: '这会覆盖当前常用食谱，是否继续？',
      confirmText: '恢复',
      success: (res) => {
        if (!res.confirm) return

        const recipes = resetDefaultRecipes()
        this.setData({ recipes, syncing: true })
        replaceCloudRecipes(recipes)
          .then(() => {
            this.setData({ syncing: false })
            wx.showToast({ title: '已恢复并同步', icon: 'success' })
          })
          .catch((err) => {
            this.setData({ syncing: false })
            wx.showToast({ title: err.message || '云端同步失败', icon: 'none' })
          })
      }
    })
  }
})
