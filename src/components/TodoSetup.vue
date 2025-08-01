<template>
  <div class="todo-setup">
    <!-- 月選択 -->
    <div class="month-selector">
      <label for="month">対象月</label>
      <input 
        id="month"
        type="month" 
        v-model="currentMonth" 
        @change="loadMonthData"
        class="month-input"
      />
    </div>

    <!-- テンプレート選択セクション -->
    <div class="template-section">
      <h3>📋 テンプレートから選択</h3>
      <div class="category-tabs">
        <button 
          v-for="category in categories" 
          :key="category.key"
          class="category-tab"
          :class="{ active: activeCategory === category.key }"
          @click="activeCategory = category.key"
        >
          {{ category.icon }} {{ category.name }}
        </button>
      </div>
      
      <div class="template-list">
        <div 
          v-for="template in filteredTemplates" 
          :key="template.id"
          class="template-item"
          :class="{ selected: isTemplateSelected(template.id) }"
          @click="toggleTemplate(template)"
        >
          <span class="template-label">{{ template.label }}</span>
          <span v-if="isTemplateSelected(template.id)" class="selected-mark">✓</span>
        </div>
      </div>
      
      <div class="template-help">
        <p>💡 {{ getCategoryDescription(activeCategory) }}</p>
      </div>
    </div>

    <!-- カスタム入力セクション -->
    <div class="custom-section">
      <h3>✏️ カスタムnot Todo</h3>
      <div class="custom-input">
        <input 
          type="text" 
          v-model="customTodo" 
          placeholder="やらないことを入力してください"
          @keyup.enter="addCustomTodo"
          class="custom-input-field"
        />
        <button 
          class="add-button" 
          @click="addCustomTodo"
          :disabled="!customTodo.trim() || currentNotTodos.length >= 5"
        >
          追加
        </button>
      </div>
    </div>

    <!-- 選択されたnot Todoリスト -->
    <div v-if="currentNotTodos.length > 0" class="selected-section">
      <h3>📝 今月のnot Todoリスト ({{ currentNotTodos.length }}/5)</h3>
      <div class="selected-list">
        <div 
          v-for="todo in currentNotTodos" 
          :key="todo.id" 
          class="selected-item"
        >
          <span class="todo-text">{{ todo.label }}</span>
          <span class="todo-source">{{ todo.source === 'template' ? 'テンプレート' : 'カスタム' }}</span>
          <button 
            class="remove-button" 
            @click="removeTodo(todo.id)"
          >
            削除
          </button>
        </div>
      </div>
    </div>

    <!-- 制限メッセージ -->
    <div v-if="currentNotTodos.length >= 5" class="limit-message">
      <p>⚠️ not Todoは最大5件までです</p>
    </div>

    <!-- 空状態メッセージ -->
    <div v-if="currentNotTodos.length === 0" class="empty-message">
      <p>🎯 テンプレートから選ぶか、カスタムでnot Todoを追加してください</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStorage } from '../composables/useStorage.js'

// リアクティブデータ
const currentMonth = ref('')
const customTodo = ref('')
const currentNotTodos = ref([])
const activeCategory = ref('がんばりすぎ回避')

// ストレージ管理
const { saveMonthData, loadMonthData: loadStorageData } = useStorage()

// カテゴリ定義
const categories = ref([
  { key: 'がんばりすぎ回避', name: 'がんばりすぎ回避', icon: '🌟' },
  { key: '空気を読みすぎ防止', name: '気遣い疲れ防止', icon: '💭' },
  { key: '自己否定ストップ', name: '自己否定ストップ', icon: '💪' },
  { key: '日々のリズム', name: '日々のリズム', icon: '🕰️' },
  { key: 'なんとなく防止', name: 'なんとなく防止', icon: '🎯' }
])

// テンプレートデータ（日本人忙しいアラサー女性向け特化版）
const templates = ref([
  // 🌟 がんばりすぎ回避系
  { id: 'tpl01', label: '無理して全部終わらせようとしない', category: 'がんばりすぎ回避' },
  { id: 'tpl02', label: 'やる気ないのに予定入れない', category: 'がんばりすぎ回避' },
  { id: 'tpl03', label: '感謝されたいから無理に引き受けない', category: 'がんばりすぎ回避' },
  { id: 'tpl04', label: '休まず詰め込まない', category: 'がんばりすぎ回避' },
  
  // 💭 空気を読みすぎ防止
  { id: 'tpl05', label: '嫌でも「いいよ」って言わない', category: '空気を読みすぎ防止' },
  { id: 'tpl06', label: '疲れてるのに誘いを断らない', category: '空気を読みすぎ防止' },
  { id: 'tpl07', label: '相手の機嫌を勝手に想像しない', category: '空気を読みすぎ防止' },
  { id: 'tpl08', label: '本音じゃないLINEを送らない', category: '空気を読みすぎ防止' },
  
  // 💪 自己否定ストップ
  { id: 'tpl09', label: '「どうせ私なんて」と思わない', category: '自己否定ストップ' },
  { id: 'tpl10', label: 'SNSと自分を比べない', category: '自己否定ストップ' },
  { id: 'tpl11', label: '小さな失敗を引きずらない', category: '自己否定ストップ' },
  { id: 'tpl12', label: '感情を押し込めすぎない', category: '自己否定ストップ' },
  
  // 🕰️ 日々のリズムを崩さない
  { id: 'tpl13', label: '寝る前にスマホ見ない', category: '日々のリズム' },
  { id: 'tpl14', label: '寝る直前に仕事のことを考えない', category: '日々のリズム' },
  { id: 'tpl15', label: '家に帰ってからも仕事しない', category: '日々のリズム' },
  { id: 'tpl16', label: '朝ごはん抜かない', category: '日々のリズム' },
  
  // 🎯 "なんとなく"を減らす
  { id: 'tpl17', label: 'なんとなくSNS開かない', category: 'なんとなく防止' },
  { id: 'tpl18', label: 'なんとなくコンビニ寄らない', category: 'なんとなく防止' },
  { id: 'tpl19', label: 'なんとなくでOKしない', category: 'なんとなく防止' },
  { id: 'tpl20', label: 'なんとなくテレビつけない', category: 'なんとなく防止' }
])

// 選択されたテンプレートを管理
const selectedTemplateIds = computed(() => 
  currentNotTodos.value
    .filter(todo => todo.source === 'template')
    .map(todo => todo.template_id)
)

// フィルタリングされたテンプレート
const filteredTemplates = computed(() => 
  templates.value.filter(template => template.category === activeCategory.value)
)

// テンプレートが選択されているかチェック
const isTemplateSelected = (templateId) => {
  return selectedTemplateIds.value.includes(templateId)
}

// カテゴリ説明を取得
const getCategoryDescription = (categoryKey) => {
  const descriptions = {
    'がんばりすぎ回避': '真面目すぎる人こそ要注意！無理しすぎを防いで心の余裕を作りましょう',
    '空気を読みすぎ防止': '気遣い疲れを防止！断ることも大切な自分ケアです',
    '自己否定ストップ': '自分に優しく！ネガティブ思考のクセを手放しましょう',
    '日々のリズム': '生活リズムの基盤を整えて、疲れにくい毎日を作りましょう',
    'なんとなく防止': '惰性をストップ！意識的な選択で時間と心にゆとりを'
  }
  return descriptions[categoryKey] || ''
}

// テンプレート選択/解除
const toggleTemplate = (template) => {
  if (currentNotTodos.value.length >= 5 && !isTemplateSelected(template.id)) {
    alert('not Todoは最大5件までです')
    return
  }

  if (isTemplateSelected(template.id)) {
    // 選択解除
    currentNotTodos.value = currentNotTodos.value.filter(
      todo => todo.template_id !== template.id
    )
  } else {
    // 選択追加
    currentNotTodos.value.push({
      id: `nt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      label: template.label,
      source: 'template',
      template_id: template.id
    })
  }
  saveData()
}

// カスタムnot Todo追加
const addCustomTodo = () => {
  const trimmedTodo = customTodo.value.trim()
  
  if (!trimmedTodo) {
    alert('内容を入力してください')
    return
  }
  
  if (currentNotTodos.value.length >= 5) {
    alert('not Todoは最大5件までです')
    return
  }

  // 重複チェック
  const isDuplicate = currentNotTodos.value.some(
    todo => todo.label.toLowerCase() === trimmedTodo.toLowerCase()
  )
  
  if (isDuplicate) {
    alert('同じ内容のnot Todoが既に存在します')
    return
  }

  currentNotTodos.value.push({
    id: `nt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    label: trimmedTodo,
    source: 'custom'
  })
  
  customTodo.value = ''
  saveData()
}

// not Todo削除
const removeTodo = (todoId) => {
  currentNotTodos.value = currentNotTodos.value.filter(todo => todo.id !== todoId)
  saveData()
}

// データ保存
const saveData = () => {
  const data = {
    month: currentMonth.value,
    not_todo_list: currentNotTodos.value,
    daily_records: {} // 初期化時は空
  }
  saveMonthData(currentMonth.value, data)
}

// 月データ読み込み
const loadMonthData = () => {
  const data = loadStorageData(currentMonth.value)
  
  if (data) {
    currentNotTodos.value = data.not_todo_list || []
  } else {
    currentNotTodos.value = []
  }
}

// 初期化
onMounted(() => {
  const today = new Date()
  currentMonth.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  loadMonthData()
})
</script>

<style scoped>
.todo-setup {
  max-width: 100%;
}

/* 月選択 */
.month-selector {
  margin-bottom: 25px;
}

.month-selector label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
  color: #002159;
}

.month-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #f16f8b;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.month-input:focus {
  outline: none;
  border-color: #002159;
}

/* セクション共通 */
.template-section,
.custom-section,
.selected-section {
  margin-bottom: 25px;
}

.template-section h3,
.custom-section h3,
.selected-section h3 {
  margin-bottom: 15px;
  color: #002159;
  font-size: 16px;
}

/* カテゴリタブ */
.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 15px;
  justify-content: center;
}

.category-tab {
  padding: 8px 12px;
  background: #f16f8b;
  border: 2px solid #ffb8cd;
  border-radius: 20px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s;
  white-space: nowrap;
  color: white;
}

.category-tab:hover {
  background: #ffb8cd;
  color: white;
}

.category-tab.active {
  background: #002159;
  color: white;
  border-color: #002159;
}

/* テンプレートヘルプ */
.template-help {
  margin-top: 15px;
  padding: 12px;
  background: #f16f8b;
  border-radius: 8px;
  border-left: 4px solid #002159;
}

.template-help p {
  margin: 0;
  font-size: 13px;
  color: white;
  line-height: 1.4;
}

/* テンプレートリスト */
.template-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.template-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  background: #f16f8b;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
  color: white;
}

.template-item:hover {
  background: #ffb8cd;
  color: white;
}

.template-item.selected {
  background: white;
  border-color: #002159;
  color: #002159;
}

.template-label {
  flex: 1;
  font-size: 14px;
}

.selected-mark {
  color: #002159;
  font-weight: bold;
}

/* カスタム入力 */
.custom-input {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.custom-input-field {
  flex: 1;
  padding: 12px;
  border: 2px solid #f16f8b;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.custom-input-field:focus {
  outline: none;
  border-color: #002159;
}

.add-button {
  padding: 12px 20px;
  background: #002159;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
  white-space: nowrap;
}

.add-button:hover:not(:disabled) {
  background: #526076;
}

.add-button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

/* 選択されたリスト */
.selected-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-item {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  background: #f16f8b;
  border-radius: 8px;
  border: 1px solid #ffb8cd;
  color: white;
}

.todo-text {
  flex: 1;
  font-size: 14px;
  color: white;
}

.todo-source {
  font-size: 12px;
  color: #002159;
  margin-right: 10px;
  padding: 2px 6px;
  background: white;
  border-radius: 4px;
}

.remove-button {
  background: #ffb8cd;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.3s;
}

.remove-button:hover {
  background: #ff9bb3;
}

/* メッセージ */
.limit-message,
.empty-message {
  text-align: center;
  padding: 15px;
  border-radius: 8px;
  margin-top: 20px;
}

.limit-message {
  background: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

.empty-message {
  background: #f16f8b;
  color: white;
  border: 1px solid #ffb8cd;
}

.limit-message p,
.empty-message p {
  margin: 0;
  font-size: 14px;
}
</style>