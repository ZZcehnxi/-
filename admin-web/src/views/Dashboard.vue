<template>
  <div>
    <!-- 统计卡片 -->
    <el-row :gutter="20">
      <el-col :span="6" v-for="c in cards" :key="c.label">
        <div class="stat-card" :style="{ background: c.bg }">
          <div class="stat-icon"><el-icon :size="32"><component :is="c.icon" /></el-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{ c.value }}</div>
            <div class="stat-label">{{ c.label }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card header="用户角色分布">
          <div ref="pieRef" style="height: 320px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card header="出勤情况">
          <div ref="barRef" style="height: 320px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, markRaw } from 'vue'
import * as echarts from 'echarts'
import { User, UserFilled, Calendar, TrendCharts } from '@element-plus/icons-vue'
import { statsApi } from '../api'

const pieRef = ref()
const barRef = ref()
const cards = ref([
  { label: '总用户数', value: 0, icon: markRaw(User), bg: 'linear-gradient(135deg,#667eea,#764ba2)' },
  { label: '学生数', value: 0, icon: markRaw(UserFilled), bg: 'linear-gradient(135deg,#11998e,#38ef7d)' },
  { label: '签到任务', value: 0, icon: markRaw(Calendar), bg: 'linear-gradient(135deg,#fc4a1a,#f7b733)' },
  { label: '出勤率', value: '0%', icon: markRaw(TrendCharts), bg: 'linear-gradient(135deg,#2193b0,#6dd5ed)' },
])

onMounted(async () => {
  const res = await statsApi.overview()
  if (res.code === 0) {
    const d = res.data
    cards.value[0].value = d.total_users
    cards.value[1].value = d.total_students
    cards.value[2].value = d.total_tasks
    cards.value[3].value = d.checkin_rate + '%'

    // 饼图：角色分布
    echarts.init(pieRef.value).setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [{
        type: 'pie', radius: ['40%', '70%'],
        data: [
          { value: d.total_students, name: '学生' },
          { value: d.total_teachers, name: '教师' },
          { value: d.total_users - d.total_students - d.total_teachers, name: '管理员' },
        ],
      }],
    })

    // 柱图：签到 vs 任务
    echarts.init(barRef.value).setOption({
      tooltip: {},
      xAxis: { type: 'category', data: ['总任务', '进行中', '签到记录'] },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar', barWidth: '45%',
        itemStyle: { color: '#409eff', borderRadius: [6, 6, 0, 0] },
        data: [d.total_tasks, d.active_tasks, d.total_records],
      }],
    })
  }
})
</script>

<style scoped>
.stat-card {
  display: flex; align-items: center; gap: 16px; padding: 24px;
  border-radius: 12px; color: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
.stat-value { font-size: 30px; font-weight: 700; }
.stat-label { font-size: 14px; opacity: 0.9; margin-top: 4px; }
</style>
