/**
 * 達成率による色分けロジック用のComposable
 * not Todoの達成状況を視覚的に表現
 */

export function useColorByRate() {
  
    /**
     * 色の定義
     * カレンダー達成率は信号機カラー、その他は新カラーパレット
     */
    const colorConfig = {
      // 100%達成: 青（安全・成功）
      achievement_100: {
        className: 'achievement-100',
        backgroundColor: '#4BB543', // グリーン
        textColor: '#FFFFFF',
        description: '全達成'
      },
      
      // 一部達成: 黄（注意・進行中）
      achievement_partial: {
        className: 'achievement-partial',
        backgroundColor: '#FFD447', // イエロー
        textColor: '#333333',
        description: '一部達成'
      },
      
      // 未達成: 赤（警告・要注意）
      achievement_0: {
        className: 'achievement-0',
        backgroundColor: '#E74C3C', // レッド
        textColor: '#FFFFFF',
        description: '未達成'
      },
      
      // 記録なし: 新カラーパレットの鮮やかピンク
      no_record: {
        className: 'no-record',
        backgroundColor: '#f16f8b', // 鮮やかピンク
        textColor: '#FFFFFF', // 白文字
        description: '未記録'
      }
    }
  
    /**
     * 達成率に基づいてCSSクラス名を返す
     * @param {number} achievementRate - 達成率（0-100）
     * @param {boolean} hasRecord - 記録が存在するか
     * @returns {string} CSSクラス名
     */
    const getColorClass = (achievementRate, hasRecord = true) => {
      // 記録がない場合
      if (!hasRecord) {
        return colorConfig.no_record.className
      }
  
      // 達成率による分類
      if (achievementRate === 100) {
        return colorConfig.achievement_100.className
      } else if (achievementRate > 0) {
        return colorConfig.achievement_partial.className
      } else {
        return colorConfig.achievement_0.className
      }
    }
  
    /**
     * 達成率に基づいて背景色を返す
     * @param {number} achievementRate - 達成率（0-100）
     * @param {boolean} hasRecord - 記録が存在するか
     * @returns {string} 背景色（HEX）
     */
    const getBackgroundColor = (achievementRate, hasRecord = true) => {
      const className = getColorClass(achievementRate, hasRecord)
      
      switch (className) {
        case colorConfig.achievement_100.className:
          return colorConfig.achievement_100.backgroundColor
        case colorConfig.achievement_partial.className:
          return colorConfig.achievement_partial.backgroundColor
        case colorConfig.achievement_0.className:
          return colorConfig.achievement_0.backgroundColor
        case colorConfig.no_record.className:
          return colorConfig.no_record.backgroundColor
        default:
          return colorConfig.no_record.backgroundColor
      }
    }
  
    /**
     * 達成率に基づいてテキスト色を返す
     * @param {number} achievementRate - 達成率（0-100）
     * @param {boolean} hasRecord - 記録が存在するか
     * @returns {string} テキスト色（HEX）
     */
    const getTextColor = (achievementRate, hasRecord = true) => {
      const className = getColorClass(achievementRate, hasRecord)
      
      switch (className) {
        case colorConfig.achievement_100.className:
          return colorConfig.achievement_100.textColor
        case colorConfig.achievement_partial.className:
          return colorConfig.achievement_partial.textColor
        case colorConfig.achievement_0.className:
          return colorConfig.achievement_0.textColor
        case colorConfig.no_record.className:
          return colorConfig.no_record.textColor
        default:
          return colorConfig.no_record.textColor
      }
    }
  
    /**
     * 達成率に基づいて色情報オブジェクトを返す
     * @param {number} achievementRate - 達成率（0-100）
     * @param {boolean} hasRecord - 記録が存在するか
     * @returns {Object} 色情報オブジェクト
     */
    const getColorInfo = (achievementRate, hasRecord = true) => {
      const className = getColorClass(achievementRate, hasRecord)
      
      switch (className) {
        case colorConfig.achievement_100.className:
          return { ...colorConfig.achievement_100, achievementRate }
        case colorConfig.achievement_partial.className:
          return { ...colorConfig.achievement_partial, achievementRate }
        case colorConfig.achievement_0.className:
          return { ...colorConfig.achievement_0, achievementRate }
        case colorConfig.no_record.className:
          return { ...colorConfig.no_record, achievementRate: null }
        default:
          return { ...colorConfig.no_record, achievementRate: null }
      }
    }
  
    /**
     * 達成率を計算する
     * @param {Array<string>} completedIds - 完了したnot TodoのIDリスト
     * @param {Array<Object>} totalTodos - 全not Todoリスト
     * @returns {number} 達成率（0-100）
     */
    const calculateAchievementRate = (completedIds = [], totalTodos = []) => {
      if (totalTodos.length === 0) {
        return 0
      }
      
      const completedCount = completedIds.length
      const totalCount = totalTodos.length
      
      return Math.round((completedCount / totalCount) * 100)
    }
  
    /**
     * 月間の達成率統計を計算する
     * @param {Object} dailyRecords - 日次記録オブジェクト
     * @param {Array<Object>} totalTodos - 全not Todoリスト
     * @returns {Object} 統計オブジェクト
     */
    const calculateMonthlyStats = (dailyRecords = {}, totalTodos = []) => {
      const stats = {
        totalDays: 0,
        recordedDays: 0,
        achievement100Days: 0,
        achievementPartialDays: 0,
        achievement0Days: 0,
        averageAchievementRate: 0,
        bestStreak: 0,
        currentStreak: 0
      }
  
      if (totalTodos.length === 0) {
        return stats
      }
  
      const dates = Object.keys(dailyRecords).sort()
      stats.recordedDays = dates.length
  
      if (dates.length === 0) {
        return stats
      }
  
      let totalAchievement = 0
      let currentStreak = 0
      let maxStreak = 0
  
      dates.forEach((date, index) => {
        const record = dailyRecords[date]
        const rate = calculateAchievementRate(record.completed_ids, totalTodos)
        
        totalAchievement += rate
  
        // カテゴリ別カウント
        if (rate === 100) {
          stats.achievement100Days++
          currentStreak++
          maxStreak = Math.max(maxStreak, currentStreak)
        } else if (rate > 0) {
          stats.achievementPartialDays++
          currentStreak = 0
        } else {
          stats.achievement0Days++
          currentStreak = 0
        }
      })
  
      stats.averageAchievementRate = Math.round(totalAchievement / dates.length)
      stats.bestStreak = maxStreak
      
      // 現在のストリークを計算（最新の日付から遡って100%達成が続いている日数）
      let streak = 0
      for (let i = dates.length - 1; i >= 0; i--) {
        const record = dailyRecords[dates[i]]
        const rate = calculateAchievementRate(record.completed_ids, totalTodos)
        
        if (rate === 100) {
          streak++
        } else {
          break
        }
      }
      stats.currentStreak = streak
  
      return stats
    }
  
    /**
     * 達成率に基づいた励ましメッセージを取得
     * @param {number} achievementRate - 達成率（0-100）
     * @returns {string} 励ましメッセージ
     */
    const getEncouragementMessage = (achievementRate) => {
      if (achievementRate === 100) {
        const messages = [
          '素晴らしい！完璧に守れました！🎉',
          'パーフェクト！この調子で続けましょう！✨',
          '全て達成！あなたは素晴らしいです！👏',
          '完璧な一日でした！おめでとうございます！🌟'
        ]
        return messages[Math.floor(Math.random() * messages.length)]
      } else if (achievementRate >= 80) {
        const messages = [
          'とても良いペースです！👍',
          'ほぼ完璧！素晴らしい努力です！💪',
          '順調に進んでいますね！😊',
          'この調子で頑張りましょう！🌈'
        ]
        return messages[Math.floor(Math.random() * messages.length)]
      } else if (achievementRate >= 50) {
        const messages = [
          '良いスタートです！😊',
          '半分以上達成！頑張っていますね！💪',
          '着実に進歩しています！🌱',
          'この調子で続けていきましょう！✨'
        ]
        return messages[Math.floor(Math.random() * messages.length)]
      } else if (achievementRate > 0) {
        const messages = [
          '少しずつでも大丈夫です！🌱',
          'スタートが肝心！続けましょう！💪',
          '小さな一歩も大切です！😊',
          '明日はもっと良くなりますよ！🌈'
        ]
        return messages[Math.floor(Math.random() * messages.length)]
      } else {
        const messages = [
          '明日は新しいチャンス！😊',
          '大丈夫、誰にでもある日です！💪',
          'リセットして再チャレンジ！🌱',
          '明日からまた頑張りましょう！✨'
        ]
        return messages[Math.floor(Math.random() * messages.length)]
      }
    }
  
    /**
     * 全ての色設定を取得
     * @returns {Object} 色設定オブジェクト
     */
    const getColorConfig = () => {
      return { ...colorConfig }
    }
  
    // 公開するメソッド
    return {
      getColorClass,
      getBackgroundColor,
      getTextColor,
      getColorInfo,
      calculateAchievementRate,
      calculateMonthlyStats,
      getEncouragementMessage,
      getColorConfig
    }
  }