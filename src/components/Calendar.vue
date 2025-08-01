<template>
  <div class="calendar">
    <!-- カレンダーヘッダー -->
    <div class="calendar-header">
      <button class="nav-button" @click="previousMonth">‹</button>
      <h2 class="month-title">{{ formatMonth(currentMonth) }}</h2>
      <button class="nav-button" @click="nextMonth">›</button>
    </div>

    <!-- not Todoリストが未設定の場合 -->
    <div v-if="currentNotTodos.length === 0" class="no-todos-message">
      <p>📋 まずは「設定」タブでnot Todoリストを作成してください</p>
    </div>

    <!-- カレンダー本体 -->
    <div v-else>
      <!-- カレンダーグリッド -->
      <div class="calendar-grid">
        <!-- 曜日ヘッダー -->
        <div 
          v-for="day in dayHeaders" 
          :key="day" 
          class="day-header"
        >
          {{ day }}
        </div>
        
        <!-- 日付セル -->
        <div 
          v-for="day in calendarDays" 
          :key="day.date"
          class="calendar-day"
          :class="getDayClasses(day)"
          @click="selectDay(day)"
        >
          <span class="day-number">{{ day.day }}</span>
        </div>
      </div>

      <!-- 凡例 -->
      <div class="legend">
        <div class="legend-item">
          <div class="legend-color achievement-100"></div>
          <span>全達成</span>
        </div>
        <div class="legend-item">
          <div class="legend-color achievement-partial"></div>
          <span>一部達成</span>
        </div>
        <div class="legend-item">
          <div class="legend-color achievement-0"></div>
          <span>未達成</span>
        </div>
      </div>

      <!-- 日次チェックセクション -->
      <div v-if="selectedDate" class="daily-check-section">
        <div class="check-header">
          <h3>{{ formatDate(selectedDate) }}の記録</h3>
          <button class="close-button" @click="closeCheck">×</button>
        </div>
        
        <div class="check-description">
          <p>今日守れたnot Todoにチェックを入れてください</p>
        </div>

        <div class="todo-check-list">
          <div 
            v-for="todo in currentNotTodos" 
            :key="todo.id" 
            class="todo-check-item"
          >
            <input 
              :id="`check-${todo.id}`"
              type="checkbox" 
              v-model="dailyCheck[todo.id]"
              class="todo-checkbox"
            />
            <label :for="`check-${todo.id}`" class="todo-label">
              {{ todo.label }}
            </label>
          </div>
        </div>

        <div class="check-actions">
          <button class="save-button" @click="saveDailyRecord">
            保存
          </button>
        </div>

        <!-- 達成率表示 -->
        <div class="achievement-status">
          <p>達成率: {{ currentAchievementRate }}%</p>
          <div class="achievement-bar">
            <div 
              class="achievement-fill" 
              :style="{ width: currentAchievementRate + '%' }"
              :class="getAchievementColorClass(currentAchievementRate)"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStorage } from '../composables/useStorage.js'
import { useColorByRate } from '../composables/useColorByRate.js'

// リアクティブデータ
const currentMonth = ref('')
const selectedDate = ref(null)
const currentNotTodos = ref([])
const dailyRecords = ref({})
const dailyCheck = ref({})

// ストレージ管理
const { loadMonthData, saveMonthData } = useStorage()

// 色分けロジック
const { getColorClass } = useColorByRate()

// 曜日ヘッダー
const dayHeaders = ['日', '月', '火', '水', '木', '金', '土']

// カレンダーの日付生成
const calendarDays = computed(() => {
  const [year, month] = currentMonth.value.split('-').map(Number)
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const startDate = new Date(firstDay)
  
  // 月の最初の日が何曜日かに基づいて、カレンダーの開始日を設定
  startDate.setDate(startDate.getDate() - firstDay.getDay())

  const days = []
  // 6週間分（42日）表示
  for (let i = 0; i < 42; i++) {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + i)
    
    days.push({
      date: date.toISOString().split('T')[0],
      day: date.getDate(),
      isCurrentMonth: date.getMonth() === month - 1,
      isToday: date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0]
    })
  }
  
  return days
})

// 現在の達成率
const currentAchievementRate = computed(() => {
  if (!selectedDate.value || currentNotTodos.value.length === 0) return 0
  
  const completedCount = Object.values(dailyCheck.value).filter(Boolean).length
  const totalCount = currentNotTodos.value.length
  
  return Math.round((completedCount / totalCount) * 100)
})

// 日付の表示クラスを取得
const getDayClasses = (day) => {
  const classes = ['calendar-day']
  
  if (!day.isCurrentMonth) {
    classes.push('other-month')
  }
  
  if (day.isToday) {
    classes.push('today')
  }
  
  if (selectedDate.value === day.date) {
    classes.push('selected')
  }

  // 当月の日付で、not Todoが設定されている場合のみ色付け
  if (day.isCurrentMonth && currentNotTodos.value.length > 0) {
    const record = dailyRecords.value[day.date]
    if (record) {
      const completedCount = record.completed_ids.length
      const totalCount = currentNotTodos.value.length
      const achievementRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0
      
      classes.push(getColorClass(achievementRate))
    }
  }

  return classes
}

// 達成率による色クラス（プログレスバー用）
const getAchievementColorClass = (rate) => {
  return getColorClass(rate)
}

// 日付選択
const selectDay = (day) => {
  if (!day.isCurrentMonth) return
  
  selectedDate.value = day.date
  
  // その日の記録を読み込み
  const record = dailyRecords.value[day.date]
  dailyCheck.value = {}
  
  currentNotTodos.value.forEach(todo => {
    dailyCheck.value[todo.id] = record ? record.completed_ids.includes(todo.id) : false
  })
}

// チェック画面を閉じる
const closeCheck = () => {
  selectedDate.value = null
  dailyCheck.value = {}
}

// 日々の記録保存
const saveDailyRecord = () => {
  const completedIds = Object.keys(dailyCheck.value).filter(id => dailyCheck.value[id])
  
  dailyRecords.value[selectedDate.value] = {
    completed_ids: completedIds
  }
  
  // データを保存
  const data = {
    month: currentMonth.value,
    not_todo_list: currentNotTodos.value,
    daily_records: dailyRecords.value
  }
  
  saveMonthData(currentMonth.value, data)
  
  // 保存完了メッセージ
  const rate = currentAchievementRate.value
  let message = '保存しました！'
  
  if (rate === 100) {
    message += ' 素晴らしい、全て守れました！🎉'
  } else if (rate > 50) {
    message += ' 良いペースです！👍'
  } else if (rate > 0) {
    message += ' 少しずつでも大丈夫です 💪'
  } else {
    message += ' 明日は頑張りましょう 😊'
  }
  
  alert(message)
}

// 月移動
const previousMonth = () => {
  const [year, month] = currentMonth.value.split('-').map(Number)
  const newDate = new Date(year, month - 2, 1)
  currentMonth.value = `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`
}

const nextMonth = () => {
  const [year, month] = currentMonth.value.split('-').map(Number)
  const newDate = new Date(year, month, 1)
  currentMonth.value = `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`
}

// 月データの読み込み
const loadCurrentMonthData = () => {
  const data = loadMonthData(currentMonth.value)
  
  if (data) {
    currentNotTodos.value = data.not_todo_list || []
    dailyRecords.value = data.daily_records || {}
  } else {
    currentNotTodos.value = []
    dailyRecords.value = {}
  }
  
  // 選択状態をリセット
  selectedDate.value = null
  dailyCheck.value = {}
}

// フォーマット関数
const formatMonth = (monthStr) => {
  const [year, month] = monthStr.split('-')
  return `${year}年${parseInt(month)}月`
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekdays = ['日', '月', '火', '水', '木', '金', '土']
  const weekday = weekdays[date.getDay()]
  
  return `${month}月${day}日（${weekday}）`
}

// 月変更を監視
watch(currentMonth, () => {
  loadCurrentMonthData()
})

// 初期化
onMounted(() => {
  const today = new Date()
  currentMonth.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  loadCurrentMonthData()
})
</script>

<style scoped>
.calendar {
  max-width: 100%;
}

/* カレンダーヘッダー */
.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.nav-button {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  color: #002159;
  transition: background 0.3s;
}

.nav-button:hover {
  background: #f16f8b;
  color: white;
}

.month-title {
  font-size: 20px;
  font-weight: bold;
  color: #002159;
  margin: 0;
}

/* メッセージ */
.no-todos-message {
  text-align: center;
  padding: 40px 20px;
  background: #f16f8b;
  border-radius: 8px;
  border: 1px solid #ffb8cd;
  color: white;
}

.no-todos-message p {
  margin: 0;
  color: white;
  font-size: 16px;
}

/* カレンダーグリッド */
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  margin-bottom: 20px;
  background: #f16f8b;
  border-radius: 8px;
  padding: 2px;
}

.day-header {
  text-align: center;
  padding: 12px 4px;
  font-size: 12px;
  font-weight: bold;
  color: white;
  background: #f16f8b;
}

.day-header:first-child {
  border-top-left-radius: 6px;
}

.day-header:last-child {
  border-top-right-radius: 6px;
}

.calendar-day {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.calendar-day:hover {
  transform: scale(1.05);
  z-index: 1;
  box-shadow: 0 2px 8px rgba(0, 33, 89, 0.15);
}

.day-number {
  font-size: 14px;
  font-weight: 500;
}

.calendar-day.other-month {
  color: #ccc;
  background: #f16f8b;
  opacity: 0.3;
}

.calendar-day.today {
  border: 2px solid #002159;
  font-weight: bold;
}

.calendar-day.selected {
  border: 2px solid #ffb8cd;
  box-shadow: 0 0 0 2px rgba(255, 184, 205, 0.2);
}

/* 達成率による色分け */
.achievement-100 { 
  background-color: #4BB543 !important; 
  color: white; 
}

.achievement-partial { 
  background-color: #FFD447 !important; 
  color: #333; 
}

.achievement-0 { 
  background-color: #E74C3C !important; 
  color: white; 
}

/* 凡例 */
.legend {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f16f8b;
  border-radius: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: white;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

/* 日次チェックセクション */
.daily-check-section {
  background: white;
  border: 2px solid #002159;
  border-radius: 12px;
  padding: 20px;
  margin-top: 20px;
  box-shadow: 0 4px 12px rgba(0, 33, 89, 0.1);
}

.check-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.check-header h3 {
  margin: 0;
  color: #002159;
  font-size: 18px;
}

.close-button {
  background: #526076;
  color: white;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;
}

.close-button:hover {
  background: #ffb8cd;
}

.check-description {
  margin-bottom: 20px;
  padding: 12px;
  background: #f16f8b;
  border-radius: 6px;
  border-left: 4px solid #002159;
  color: white;
}

.check-description p {
  margin: 0;
  color: white;
  font-size: 14px;
}

/* Todo チェックリスト */
.todo-check-list {
  margin-bottom: 20px;
}

.todo-check-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background: #f16f8b;
  border-radius: 8px;
  margin-bottom: 10px;
  transition: background 0.3s;
  color: white;
}

.todo-check-item:hover {
  background: #ffb8cd;
  color: white;
}

.todo-checkbox {
  margin-right: 12px;
  transform: scale(1.3);
  cursor: pointer;
}

.todo-label {
  flex: 1;
  cursor: pointer;
  font-size: 14px;
  color: white;
}

.todo-check-item:hover .todo-label {
  color: white;
}

/* アクションボタン */
.check-actions {
  margin-bottom: 15px;
}

.save-button {
  width: 100%;
  padding: 15px;
  background: #002159;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s;
}

.save-button:hover {
  background: #526076;
}

/* 達成率表示 */
.achievement-status {
  text-align: center;
}

.achievement-status p {
  margin: 0 0 10px 0;
  font-weight: bold;
  color: #002159;
}

.achievement-bar {
  width: 100%;
  height: 8px;
  background: #f16f8b;
  border-radius: 4px;
  overflow: hidden;
}

.achievement-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease-in-out;
}

.achievement-fill.achievement-100 {
  background: #4BB543;
}

.achievement-fill.achievement-partial {
  background: #FFD447;
}

.achievement-fill.achievement-0 {
  background: #E74C3C;
}

/* レスポンシブ対応 */
@media (max-width: 480px) {
  .legend {
    gap: 15px;
  }
  
  .legend-item {
    font-size: 11px;
  }
  
  .day-number {
    font-size: 13px;
  }
  
  .daily-check-section {
    padding: 15px;
  }
  
  .check-header h3 {
    font-size: 16px;
  }
}
</style>