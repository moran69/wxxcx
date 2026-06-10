const STORAGE_KEYS = {
  recipes: 'daily_menu_picker_recipes',
  history: 'daily_menu_picker_history',
  recipeVersion: 'daily_menu_picker_recipe_version'
}

const mealTypes = ['全部', '早餐', '午餐', '晚餐', '夜宵']
const DEFAULT_RECIPE_VERSION = 5

const defaultRecipes = [
  { id: 'r001', name: '番茄鸡蛋面', mealType: '早餐', note: '快手热汤面' },
  { id: 'r002', name: '小米南瓜粥', mealType: '早餐', note: '老乡鸡类早餐' },
  { id: 'r003', name: '皮蛋瘦肉粥', mealType: '早餐', note: '早餐粥品' },
  { id: 'r004', name: '白米粥', mealType: '早餐', note: '清淡基础款' },
  { id: 'r005', name: '茶叶蛋', mealType: '早餐', note: '早餐加蛋白' },
  { id: 'r006', name: '包子', mealType: '早餐', note: '中式早餐' },
  { id: 'r007', name: '手工烧麦', mealType: '早餐', note: '糯米主食' },
  { id: 'r008', name: '蔬菜鸡蛋卷饼', mealType: '早餐', note: '有菜有蛋' },
  { id: 'r009', name: '阳春面', mealType: '早餐', note: '清汤面' },
  { id: 'r010', name: '鸡蛋羹', mealType: '早餐', note: '蒸菜，适合早晚' },
  { id: 'r011', name: '西红柿炒鸡蛋', mealType: '午餐', note: '经典家常菜' },
  { id: 'r012', name: '酸辣土豆丝', mealType: '午餐', note: '快手素菜' },
  { id: 'r013', name: '手撕包菜', mealType: '午餐', note: '下饭素菜' },
  { id: 'r014', name: '鱼香肉丝', mealType: '午餐', note: '经典下饭菜' },
  { id: 'r015', name: '宫保鸡丁', mealType: '午餐', note: '鸡肉小炒' },
  { id: 'r016', name: '麻婆豆腐', mealType: '午餐', note: '川味豆腐菜' },
  { id: 'r017', name: '回锅肉', mealType: '午餐', note: '川味家常肉菜' },
  { id: 'r018', name: '青椒土豆炒肉', mealType: '午餐', note: '家常小炒' },
  { id: 'r019', name: '芹菜香干炒肉丝', mealType: '午餐', note: '香干肉丝类' },
  { id: 'r020', name: '农家小炒肉', mealType: '午餐', note: '湘味家常' },
  { id: 'r021', name: '外婆菜炒鸡蛋', mealType: '午餐', note: '快手下饭' },
  { id: 'r022', name: '包菜炒鸡蛋粉丝', mealType: '午餐', note: '一盘菜够吃' },
  { id: 'r023', name: '扬州炒饭', mealType: '午餐', note: '主食类' },
  { id: 'r024', name: '豆角焖面', mealType: '午餐', note: '面食正餐' },
  { id: 'r025', name: '台式卤肉饭', mealType: '午餐', note: '盖饭类' },
  { id: 'r026', name: '鱼香肉丝盖饭', mealType: '午餐', note: '便当友好' },
  { id: 'r027', name: '西红柿炒鸡蛋盖饭', mealType: '午餐', note: '快手盖饭' },
  { id: 'r028', name: '家常土豆片', mealType: '午餐', note: '老乡鸡类炒菜' },
  { id: 'r029', name: '小炒花菜', mealType: '午餐', note: '家常蔬菜' },
  { id: 'r030', name: '香菇青菜', mealType: '午餐', note: '清爽素菜' },
  { id: 'r061', name: '地三鲜', mealType: '午餐', note: '东北下饭素菜' },
  { id: 'r062', name: '红烧茄子', mealType: '午餐', note: '浓油赤酱下饭菜' },
  { id: 'r063', name: '虎皮青椒', mealType: '午餐', note: '快手素菜' },
  { id: 'r064', name: '蚝油三鲜菇', mealType: '午餐', note: '菌菇类下饭菜' },
  { id: 'r065', name: '榄菜肉末四季豆', mealType: '午餐', note: '便当友好' },
  { id: 'r066', name: '肉末茄子', mealType: '午餐', note: '拌饭很合适' },
  { id: 'r067', name: '木须肉', mealType: '午餐', note: '肉蛋菜搭配' },
  { id: 'r068', name: '京酱肉丝', mealType: '午餐', note: '酱香肉丝' },
  { id: 'r069', name: '糖醋里脊', mealType: '午餐', note: '酸甜口硬菜' },
  { id: 'r070', name: '水煮牛肉', mealType: '午餐', note: '川味重口下饭' },
  { id: 'r071', name: '辣椒炒肉', mealType: '午餐', note: '湘味家常小炒' },
  { id: 'r072', name: '黄焖鸡米饭', mealType: '午餐', note: '一人食盖饭' },
  { id: 'r073', name: '咖喱鸡肉饭', mealType: '午餐', note: '适合提前备菜' },
  { id: 'r074', name: '照烧鸡腿饭', mealType: '午餐', note: '便当盖饭' },
  { id: 'r075', name: '土豆牛腩盖饭', mealType: '午餐', note: '汤汁拌饭' },
  { id: 'r076', name: '青椒炒鸡蛋', mealType: '午餐', note: '快手蛋菜' },
  { id: 'r077', name: '胡萝卜炒肉片', mealType: '午餐', note: '家常肉菜' },
  { id: 'r078', name: '西兰花炒鸡胸肉', mealType: '午餐', note: '清爽高蛋白' },
  { id: 'r079', name: '蚕豆炒鸡蛋', mealType: '午餐', note: '时令快手菜' },
  { id: 'r080', name: '小炒藕丁', mealType: '午餐', note: '脆爽素菜' },
  { id: 'r081', name: '白灼菜心', mealType: '午餐', note: '清爽绿叶菜' },
  { id: 'r082', name: '青椒炒豆芽', mealType: '午餐', note: '便宜快手菜' },
  { id: 'r083', name: '酸辣大白菜', mealType: '午餐', note: '开胃素菜' },
  { id: 'r084', name: '菠萝咕咾肉', mealType: '午餐', note: '酸甜肉菜' },
  { id: 'r085', name: '咸肉菜饭', mealType: '午餐', note: '主食一锅出' },
  { id: 'r086', name: '猪油拌饭', mealType: '午餐', note: '简单主食' },
  { id: 'r087', name: '老友猪肉粉', mealType: '午餐', note: '粉面类正餐' },
  { id: 'r088', name: '陕西油泼面', mealType: '午餐', note: '面食正餐' },
  { id: 'r089', name: '韩式拌饭', mealType: '午餐', note: '蔬菜拌饭' },
  { id: 'r090', name: '空气炸锅照烧鸡饭', mealType: '午餐', note: '省油便当饭' },
  { id: 'r031', name: '清蒸鲈鱼', mealType: '晚餐', note: '清淡鱼菜' },
  { id: 'r032', name: '白灼虾', mealType: '晚餐', note: '简单水产' },
  { id: 'r033', name: '油焖大虾', mealType: '晚餐', note: '水产硬菜' },
  { id: 'r034', name: '糖醋排骨', mealType: '晚餐', note: '家常硬菜' },
  { id: 'r035', name: '红烧肉', mealType: '晚餐', note: '经典肉菜' },
  { id: 'r036', name: '土豆炖排骨', mealType: '晚餐', note: '炖菜正餐' },
  { id: 'r037', name: '西红柿牛腩', mealType: '晚餐', note: '汤汁拌饭' },
  { id: 'r038', name: '小鸡炖蘑菇', mealType: '晚餐', note: '东北家常' },
  { id: 'r039', name: '白菜炖豆腐', mealType: '晚餐', note: '清淡炖菜' },
  { id: 'r040', name: '红烧冬瓜', mealType: '晚餐', note: '素菜也下饭' },
  { id: 'r041', name: '蒜蓉西兰花', mealType: '晚餐', note: '清爽蔬菜' },
  { id: 'r042', name: '蚝油生菜', mealType: '晚餐', note: '快手青菜' },
  { id: 'r043', name: '蒜蓉空心菜', mealType: '晚餐', note: '绿叶菜' },
  { id: 'r044', name: '玉米排骨汤', mealType: '晚餐', note: '汤菜搭配' },
  { id: 'r045', name: '排骨山药玉米汤', mealType: '晚餐', note: '家常汤' },
  { id: 'r046', name: '菌菇鸡汤', mealType: '晚餐', note: '老乡鸡类汤品' },
  { id: 'r047', name: '梅菜扣肉', mealType: '晚餐', note: '下饭硬菜' },
  { id: 'r048', name: '啤酒鸭', mealType: '晚餐', note: '重口味晚餐' },
  { id: 'r049', name: '香菇滑鸡', mealType: '晚餐', note: '鸡肉蒸炒皆可' },
  { id: 'r050', name: '剁椒鱼头', mealType: '晚餐', note: '湘味鱼菜' },
  { id: 'r051', name: '凉拌黄瓜', mealType: '夜宵', note: '清爽小菜' },
  { id: 'r052', name: '凉拌木耳', mealType: '夜宵', note: '冷盘小菜' },
  { id: 'r053', name: '皮蛋豆腐', mealType: '夜宵', note: '不用开火' },
  { id: 'r054', name: '酸辣蕨根粉', mealType: '夜宵', note: '酸辣凉食' },
  { id: 'r055', name: '特色鸡汤馄饨', mealType: '夜宵', note: '热汤夜宵' },
  { id: 'r056', name: '银耳莲子粥', mealType: '夜宵', note: '甜汤粥品' },
  { id: 'r057', name: '小馄饨', mealType: '夜宵', note: '暖胃' },
  { id: 'r058', name: '酒酿醪糟', mealType: '夜宵', note: '甜口夜宵' },
  { id: 'r059', name: '凉拌莴笋丝', mealType: '夜宵', note: '爽口小菜' },
  { id: 'r060', name: '酸梅汤', mealType: '夜宵', note: '饮品搭配' }
].map(withRecipeSteps)

function getInitialRecipes() {
  const storedRecipes = wx.getStorageSync(STORAGE_KEYS.recipes)
  const storedVersion = wx.getStorageSync(STORAGE_KEYS.recipeVersion) || 0

  if (!storedRecipes) {
    saveRecipes(defaultRecipes)
    wx.setStorageSync(STORAGE_KEYS.recipeVersion, DEFAULT_RECIPE_VERSION)
    return defaultRecipes
  }

  const normalizedRecipes = storedRecipes.map(withRecipeSteps)

  if (storedVersion >= DEFAULT_RECIPE_VERSION) {
    saveRecipes(normalizedRecipes)
    return normalizedRecipes
  }

  const storedNames = normalizedRecipes.map((recipe) => recipe.name)
  const newDefaults = defaultRecipes.filter((recipe) => !storedNames.includes(recipe.name))
  const mergedRecipes = [...normalizedRecipes, ...newDefaults]

  saveRecipes(mergedRecipes)
  wx.setStorageSync(STORAGE_KEYS.recipeVersion, DEFAULT_RECIPE_VERSION)
  return mergedRecipes
}

function saveRecipes(recipes) {
  wx.setStorageSync(STORAGE_KEYS.recipes, recipes.map(withRecipeSteps))
}

function resetDefaultRecipes() {
  saveRecipes(defaultRecipes)
  wx.setStorageSync(STORAGE_KEYS.recipeVersion, DEFAULT_RECIPE_VERSION)
  return defaultRecipes
}

function withRecipeSteps(recipe) {
  const steps = normalizeSteps(recipe.steps, recipe)

  return {
    ...recipe,
    steps,
    detailSteps: normalizeDetailSteps(recipe.detailSteps, recipe, steps)
  }
}

function normalizeSteps(steps, recipe) {
  if (Array.isArray(steps) && steps.length) {
    return steps
  }

  if (typeof steps === 'string' && steps.trim()) {
    return steps.split(/\n+/).map((step) => step.trim()).filter(Boolean)
  }

  return inferSteps(recipe.name)
}

function normalizeDetailSteps(detailSteps, recipe, steps) {
  if (Array.isArray(detailSteps) && detailSteps.length) {
    return detailSteps
  }

  if (typeof detailSteps === 'string' && detailSteps.trim()) {
    return detailSteps.split(/\n+/).map((step) => step.trim()).filter(Boolean)
  }

  return inferDetailSteps(recipe.name, steps)
}

function inferSteps(name) {
  const rules = [
    [/粥|银耳|豆粥/, ['淘洗米或主料，提前浸泡更容易煮软。', '加足量清水，大火煮开后转小火慢煮。', '中途搅动防粘底，煮到软糯后按口味加盐或糖。']],
    [/茶叶蛋/, ['鸡蛋冷水下锅煮熟，轻敲出裂纹。', '锅中加茶叶、八角、桂皮、酱油、盐和清水。', '小火煮入味后浸泡一晚，味道更稳定。']],
    [/包子|烧麦|馄饨|饺|馒头|卷饼|饼/, ['准备面皮或现成半成品，馅料提前调味。', '蒸、煮或煎到外皮成熟，肉馅类确认完全熟透。', '搭配醋、辣椒油或清汤，趁热吃口感最好。']],
    [/面/, ['先处理配菜和浇头，肉类切薄片或丁更易熟。', '另起锅煮面，煮到适口后捞出。', '浇上热汤或炒好的浇头，最后加葱花、香油调味。']],
    [/油泼面/, ['面条煮熟后捞入碗中，铺葱蒜末、辣椒面和青菜。', '烧热油泼在辣椒面和葱蒜上激香。', '加入生抽、醋、盐拌匀，趁热吃。']],
    [/拌饭/, ['米饭提前煮好，蔬菜和肉类分别炒熟或焯熟。', '把配菜码在米饭上，加入煎蛋和拌饭酱。', '吃前充分拌匀，按口味补一点香油。']],
    [/饭|盖饭|炒饭|卤肉饭|菜饭/, ['米饭提前煮好，炒饭最好用隔夜饭。', '先炒香鸡蛋、肉类或配菜，再加入米饭或浇头。', '用酱油、盐、胡椒调味，盖饭类把汤汁收浓后淋在饭上。']],
    [/汤|鸡汤|排骨|牛腩|炖|啤酒鸭|红烧肉|扣肉/, ['肉类冷水下锅焯水，洗净浮沫。', '热锅炒香姜蒜和主料，加水或高汤没过食材。', '小火炖到软烂，最后加盐调味，红烧类再大火收汁。']],
    [/清蒸|剁椒鱼头/, ['鱼或鸡肉处理干净，用葱姜料酒去腥。', '水开后上锅蒸，按食材厚度控制时间。', '倒掉蒸出的腥水，淋热油、蒸鱼豉油或剁椒汁。']],
    [/白灼/, ['蔬菜或水产清洗处理，准备蒜末和白灼汁。', '水开后加少量盐和油，主料快速焯熟。', '装盘后淋生抽或蚝油汁，最后浇热油。']],
    [/虾|白灼|油焖/, ['虾剪须去虾线，冲洗干净。', '白灼用葱姜水快速煮熟；油焖先煎出虾油。', '按口味加盐、糖、酱油或料酒，收汁后出锅。']],
    [/凉拌|皮蛋|蕨根粉/, ['主料清洗处理，木耳、粉类按需焯水或泡发。', '调蒜末、生抽、醋、香油、辣椒油和少量糖。', '把料汁拌匀，静置几分钟更入味。']],
    [/鸡蛋羹/, ['鸡蛋打散，加入约1.5倍温水和少量盐。', '过滤蛋液后盖保鲜膜或盘子，水开上锅蒸。', '蒸到凝固后淋生抽和香油。']],
    [/鸡蛋|番茄|滑蛋/, ['鸡蛋先打散，热锅宽油快速炒到凝固后盛出。', '另炒配菜，番茄类炒出汁，青菜类保持大火快炒。', '倒回鸡蛋合炒，按口味加盐或少量生抽。']],
    [/地三鲜/, ['土豆、茄子、青椒切块，土豆和茄子先煎或炸到表面定型。', '锅中炒香蒜末，放入三样主料翻炒。', '加生抽、蚝油、糖和少量水淀粉，挂汁后出锅。']],
    [/土豆丝|包菜|青菜|生菜|空心菜|西兰花|花菜|香菇青菜|冬瓜|豆腐|茄子|青椒|豆芽|白菜|菜心|藕丁|三鲜菇/, ['蔬菜洗净切好，土豆丝可冲水去淀粉。', '热锅炒香蒜末或葱姜，放入主料大火翻炒。', '加盐、生抽或蚝油调味，断生后及时出锅。']],
    [/鱼香|宫保|麻婆|回锅|小炒|肉丝|鸡丁|牛肉|排骨|鸡|鸭|里脊|咕咾肉|木须肉|京酱|肉末|辣椒炒肉/, ['肉类切片或丁，用料酒、生抽、淀粉抓匀腌制。', '热锅先滑熟肉类，再炒香姜蒜、辣椒或酱料。', '加入配菜合炒，倒入调好的料汁，收浓后出锅。']]
  ]

  const matched = rules.find(([pattern]) => pattern.test(name))
  if (matched) {
    return matched[1]
  }

  return ['准备主料和配菜，提前切好并分开放。', '热锅下油，先处理不易熟的食材，再加入易熟配菜。', '用盐、生抽或蚝油调味，确认熟透后出锅。']
}

function inferDetailSteps(name, steps) {
  const rules = [
    [/粥|银耳|豆粥/, ['食材准备：米类淘洗干净，南瓜、皮蛋、瘦肉或银耳莲子按菜名准备；银耳和莲子建议提前泡发。', '前期处理：肉类切丝后用少量盐和淀粉抓匀，南瓜切块，皮蛋切丁，银耳撕小朵。', '开始熬煮：锅里加足量清水，先下米类或耐煮食材，大火煮开后转小火。', '控制火候：保持小火慢煮，中途搅动防止粘底，米粒开花后再放易熟配料。', '最后调味：咸粥用盐和白胡椒，甜粥用冰糖或少量糖，关火后焖几分钟口感更稠。']],
    [/茶叶蛋/, ['食材准备：鸡蛋、红茶或茶包、八角、桂皮、香叶、生抽、老抽和盐。', '先煮鸡蛋：鸡蛋冷水下锅，水开后煮8到10分钟，捞出过凉。', '敲壳入味：用勺背轻轻敲出裂纹，不要把壳完全剥掉。', '卤汁熬煮：锅中加清水、茶叶、香料、生抽、老抽和盐，放入鸡蛋小火煮20分钟。', '浸泡完成：关火后继续浸泡数小时或过夜，颜色和味道会更均匀。']],
    [/包子|烧麦|馄饨|饺|馒头|卷饼|饼/, ['食材准备：准备面皮或现成半成品，肉馅、蔬菜、糯米或鸡蛋按菜名搭配。', '调味处理：肉馅加盐、生抽、胡椒、葱姜水搅拌上劲；素馅先挤掉多余水分。', '包制成型：按包子、烧麦、馄饨或卷饼的形态包好，接口处捏紧避免漏馅。', '加热成熟：蒸制类水开后上锅，煎饼类中小火煎到两面金黄，馄饨类沸水煮到浮起。', '出锅搭配：可配醋、辣椒油、香油或清汤，肉馅类要确认中心完全熟透。']],
    [/面/, ['食材准备：准备面条、青菜、鸡蛋或肉类浇头，葱姜蒜切好备用。', '处理浇头：肉类切薄片或丁，用生抽、料酒、淀粉简单腌制；番茄或青菜切块。', '制作汤底或浇头：热锅炒香配料，加水或高汤煮开，按口味加盐、生抽和胡椒。', '煮面控时：另起锅煮面，煮到无硬芯但不过软，捞出放入碗中。', '组合装碗：浇上汤底或炒好的浇头，放青菜、鸡蛋、葱花，最后滴少量香油。']],
    [/油泼面/, ['食材准备：准备面条、青菜、葱蒜末、辣椒面、生抽、醋和少量盐。', '煮面处理：水开下面条，快熟时放青菜一起烫熟，捞出控水放碗里。', '铺料调味：面上放葱蒜末、辣椒面和少量盐，沿碗边加入生抽和醋。', '热油激香：油烧到微微冒烟，分次泼在辣椒面和葱蒜上。', '拌匀食用：趁热把面条和调料充分拌开，按口味补醋或辣椒。']],
    [/拌饭/, ['食材准备：煮好米饭，准备胡萝卜、青菜、豆芽、香菇、鸡蛋和肉类。', '分别处理：蔬菜分别焯水或快炒，肉类切丝后用生抽和淀粉腌一下再炒熟。', '调制酱料：用韩式辣酱或生抽、香油、糖调成拌饭酱。', '码放装碗：米饭铺底，蔬菜、肉和煎蛋分区码在上面。', '吃前拌匀：淋酱和香油，充分拌匀后食用。']],
    [/饭|盖饭|炒饭|卤肉饭|菜饭/, ['食材准备：提前煮好米饭，炒饭建议用冷饭；盖饭类准备肉菜浇头。', '先炒配料：鸡蛋先炒散盛出，肉类或蔬菜按成熟难度分批下锅。', '调味成菜：炒饭加入米饭后压散翻炒，盖饭浇头用生抽、老抽、糖或蚝油调味。', '控制口感：炒饭保持大火快炒，盖饭浇头可加少量水淀粉让汤汁更浓。', '装盘完成：米饭铺底，盖上热浇头或炒匀出锅，撒葱花或芝麻提升香味。']],
    [/汤|鸡汤|排骨|牛腩|炖|啤酒鸭|红烧肉|扣肉/, ['食材准备：肉类切块，葱姜蒜和香料备好，土豆、山药、玉米或菌菇按菜名准备。', '焯水去腥：肉类冷水下锅，加姜片和料酒，煮出浮沫后捞出冲洗。', '炒香定味：热锅少油，放姜蒜和主料翻炒；红烧类加入冰糖或老抽上色。', '加水慢炖：加入热水、啤酒或高汤没过食材，大火烧开后转小火炖煮。', '收尾调味：肉软烂后加盐，红烧类大火收汁，汤类保持清爽不要过度调味。']],
    [/清蒸|剁椒鱼头/, ['食材准备：鱼或鱼头处理干净，准备葱姜、料酒、蒸鱼豉油，剁椒菜另备剁椒。', '去腥腌制：鱼身擦干后放葱姜料酒腌10分钟，厚处可划刀方便受热。', '上锅蒸制：水开后再放入鱼，按大小蒸8到15分钟，避免冷水上锅导致腥味重。', '处理汤汁：蒸好后倒掉盘中腥水，夹掉旧葱姜。', '热油激香：铺新葱丝，淋蒸鱼豉油或剁椒汁，再浇热油激发香味。']],
    [/白灼/, ['食材准备：准备菜心或水产，蒜末、葱丝、生抽或蚝油汁备用。', '处理主料：蔬菜洗净去老根，水产去腥处理并沥干。', '焯熟主料：水开后加少量盐和油，蔬菜快速焯到断生，水产焯到刚熟。', '调汁装盘：主料沥干摆盘，淋生抽、蚝油和少量糖调成的汁。', '热油收尾：烧热少量油淋在蒜末或葱丝上，激出香味。']],
    [/虾|白灼|油焖/, ['食材准备：虾剪须去虾线，冲洗后沥干，准备葱姜蒜和料酒。', '基础处理：白灼虾用葱姜水；油焖虾先用厨房纸吸干表面水分。', '开始烹饪：白灼水开后下虾煮到变红弯曲；油焖则热油煎虾，压出虾油。', '调味收汁：油焖加入料酒、生抽、糖和少量水，盖盖焖几分钟后开盖收汁。', '出锅判断：虾肉变紧实即可，不要久煮；白灼可配姜醋汁。']],
    [/凉拌|皮蛋|蕨根粉/, ['食材准备：准备黄瓜、木耳、皮蛋、豆腐或蕨根粉，蒜末、香菜和辣椒油备用。', '处理主料：木耳和粉类泡发后焯水，黄瓜拍裂切段，豆腐沥水，皮蛋切瓣。', '调拌料汁：碗中加生抽、醋、香油、蒜末、少量糖和盐，能吃辣就加辣椒油。', '混合入味：把主料和料汁拌匀，易碎食材最后轻轻翻拌。', '冷藏提升：放置5到10分钟更入味，夏天可短暂冷藏后食用。']],
    [/鸡蛋羹/, ['食材准备：鸡蛋、温水、盐、生抽、香油，可加虾仁或葱花。', '调蛋液：鸡蛋打散后加入约1.5倍温水和少量盐，充分搅匀。', '过滤去泡：用筛网过滤蛋液，表面浮沫撇掉，成品更细腻。', '蒸制控制：盖保鲜膜或盘子，水开上锅，中小火蒸8到12分钟。', '出锅调味：蛋羹凝固后淋生抽和香油，撒葱花即可。']],
    [/鸡蛋|番茄|滑蛋/, ['食材准备：鸡蛋打散，番茄、青椒、黄瓜或其他配菜洗净切好。', '先炒鸡蛋：热锅宽油，蛋液下锅后快速推散，刚凝固就盛出。', '炒配菜：番茄炒到出汁，青菜和瓜类保持大火快炒，避免出水太多。', '合炒调味：倒回鸡蛋，加盐、少量糖或生抽调味。', '出锅要点：鸡蛋回锅后不要久炒，保持嫩滑口感。']],
    [/地三鲜/, ['食材准备：土豆、茄子、青椒切滚刀块，蒜末备好。', '预处理主料：土豆先煎或炸到边缘金黄，茄子煎软，青椒快速过油或干煸断生。', '炒香料头：锅中留少量油，放蒜末炒香。', '合炒调味：放回土豆、茄子、青椒，加生抽、蚝油、糖和少量清水。', '收汁出锅：淋水淀粉让汁包住食材，翻匀后马上出锅。']],
    [/土豆丝|包菜|青菜|生菜|空心菜|西兰花|花菜|香菇青菜|冬瓜|豆腐|茄子|青椒|豆芽|白菜|菜心|藕丁|三鲜菇/, ['食材准备：蔬菜洗净切好，蒜末备好；土豆丝冲水，茄子可先用盐抓一下。', '预处理：西兰花、花菜可先焯水，豆腐可煎到表面定型，冬瓜切厚片。', '爆香下锅：热锅下油，先炒香蒜末或葱姜，再放入主料。', '调味成熟：加盐、生抽或蚝油，大火翻炒到断生；需要软烂的食材可加少量水焖。', '出锅判断：绿叶菜保持颜色翠绿，土豆丝保持脆感，豆腐和茄子吸汁后即可。']],
    [/鱼香|宫保|麻婆|回锅|小炒|肉丝|鸡丁|牛肉|排骨|鸡|鸭|里脊|咕咾肉|木须肉|京酱|肉末|辣椒炒肉/, ['食材准备：肉类切片、丝或丁，配菜切好，姜蒜、辣椒或豆瓣酱备好。', '腌制肉类：用料酒、生抽、淀粉和少量油抓匀，静置10分钟。', '先熟主料：热锅滑炒肉类到变色盛出；回锅肉类可先煮熟再切片煸油。', '炒香料头：锅中留底油，放姜蒜、豆瓣酱、干辣椒或花椒炒出香味。', '合炒收汁：放回主料和配菜，倒入生抽、糖、醋或水淀粉调成的料汁，翻炒到挂汁出锅。']]
  ]

  const matched = rules.find(([pattern]) => pattern.test(name))
  if (matched) {
    return matched[1]
  }

  return [
    '食材准备：按菜名准备主料和配菜，提前清洗并切成容易成熟的大小。',
    steps[0] || '前期处理：把不易熟的食材先焯水、腌制或切薄，调料提前放在手边。',
    steps[1] || '开始烹饪：热锅下油，先炒香葱姜蒜，再按成熟难度依次加入食材。',
    steps[2] || '调味收尾：用盐、生抽、蚝油或醋糖调味，确认熟透后出锅。',
    '小提示：第一次做时火别太大，尝味后再补盐，避免一次调得过咸。'
  ]
}

module.exports = {
  STORAGE_KEYS,
  mealTypes,
  defaultRecipes,
  getInitialRecipes,
  saveRecipes,
  resetDefaultRecipes,
  withRecipeSteps
}
