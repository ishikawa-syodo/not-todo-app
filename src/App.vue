<template>
  <div class="app">
    <div class="container">
      <!-- ヘッダー -->
      <div class="header">
        <h1>not Todoリスト</h1>
        <p>やらないことを決めて、毎日チェック</p>
      </div>

      <!-- タブナビゲーション -->
      <div class="tab-nav">
        <button 
          class="tab-button" 
          :class="{ active: activeTab === 'setup' }" 
          @click="activeTab = 'setup'"
        >
          設定
        </button>
        <button 
          class="tab-button" 
          :class="{ active: activeTab === 'calendar' }" 
          @click="activeTab = 'calendar'"
        >
          カレンダー
        </button>
      </div>

      <!-- タブコンテンツ -->
      <div class="tab-content">
        <TodoSetup v-if="activeTab === 'setup'" />
        <Calendar v-if="activeTab === 'calendar'" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TodoSetup from './components/TodoSetup.vue'
import Calendar from './components/Calendar.vue'

const activeTab = ref('setup')
</script>

<style scoped>
.app {
  background: linear-gradient(135deg, #002159 0%, #526076 100%);
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.container {
  max-width: 400px;
  margin: 0 auto;
  background: white;
  min-height: 100vh;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
}

.header {
  background: linear-gradient(135deg, #002159 0%, #526076 100%);
  color: white;
  padding: 20px;
  text-align: center;
}

.header h1 {
  font-size: 24px;
  margin-bottom: 10px;
  margin: 0 0 10px 0;
}

.header p {
  margin: 0;
  opacity: 0.9;
}

.tab-nav {
  display: flex;
  background: #f16f8b;
  border-bottom: 1px solid #e9ecef;
}

.tab-button {
  flex: 1;
  padding: 15px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
  color: white;
}

.tab-button:hover {
  background: #e9ecef;
  color: #526076;
}

.tab-button.active {
  background: white;
  border-bottom: 2px solid #002159;
  color: #002159;
  font-weight: bold;
}

.tab-content {
  padding: 20px;
  min-height: calc(100vh - 140px);
}
</style>
