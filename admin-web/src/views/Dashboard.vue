<template>
  <div class="dashboard" v-loading="loading">
    <div class="bento">
      <!-- ─── 焦点英雄卡：平台签到率（水位填充，紧凑横向） ─── -->
      <div class="cell hero">
        <div class="water" :style="{ height: rateValue + '%' }">
          <span class="wave"></span>
          <span class="wave wave2"></span>
        </div>
        <div class="hero-body">
          <div class="hero-main">
            <div class="hero-top">
              <span class="hero-label">平台签到率</span>
              <el-icon class="hero-ic"><PieChart /></el-icon>
            </div>
            <div class="hero-value">
              {{ rateValue }}<span class="unit">%</span>
            </div>
          </div>
          <div class="hero-sub">
            <el-icon><TrendCharts /></el-icon>
            <span>全平台累计签到表现</span>
          </div>
        </div>
      </div>

      <!-- ─── 出勤趋势（大图表卡，跨 2 行） ─── -->
      <div class="cell trend">
        <div class="cell-head">
          <span class="cell-title">近 7 天出勤趋势</span>
        </div>
        <div ref="trendRef" class="chart trend-chart"></div>
      </div>

      <!-- ─── 用户概览（Bento 内部网格：总用户大卡 + 学生/教师小卡） ─── -->
      <div class="cell group group-users">
        <div class="group-title">
          <el-icon><User /></el-icon>
          <span>用户概览</span>
        </div>
        <div class="group-bento">
          <!-- 总用户数：大卡，占左侧跨 2 行 -->
          <div
            class="mini mini-hero clickable"
            :style="{ '--c': '#0f766e' }"
            @click="router.push('/users')"
          >
            <div class="mini-ic lg"><el-icon><User /></el-icon></div>
            <div class="mini-info">
              <div class="mini-value lg">{{ overview.total_users }}</div>
              <div class="mini-label">总用户数</div>
            </div>
            <div class="mini-bottom-bar"></div>
            <div class="mini-cta">
              <span>查看全部</span>
              <el-icon class="mini-arrow"><ArrowRight /></el-icon>
            </div>
          </div>
          <!-- 学生 + 教师：右侧上下两小卡 -->
          <div class="mini" :style="{ '--c': '#0d9488' }">
            <div class="mini-ic"><el-icon><UserFilled /></el-icon></div>
            <div class="mini-info">
              <div class="mini-value">{{ overview.total_students }}</div>
              <div class="mini-label">学生人数</div>
            </div>
          </div>
          <div class="mini" :style="{ '--c': '#14b8a6' }">
            <div class="mini-ic"><el-icon><Avatar /></el-icon></div>
            <div class="mini-info">
              <div class="mini-value">{{ overview.total_teachers }}</div>
              <div class="mini-label">教师人数</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── 任务概览（Bento 内部网格：签到任务大卡 + 进行中小卡） ─── -->
      <div class="cell group group-tasks">
        <div class="group-title">
          <el-icon><Calendar /></el-icon>
          <span>任务概览</span>
        </div>
        <div class="group-bento group-bento--tasks">
          <!-- 签到任务：大卡，跨 2 行 -->
          <div
            class="mini mini-hero clickable"
            :style="{ '--c': '#0891b2' }"
            @click="router.push('/tasks')"
          >
            <div class="mini-ic lg"><el-icon><Calendar /></el-icon></div>
            <div class="mini-info">
              <div class="mini-value lg">{{ overview.total_tasks }}</div>
              <div class="mini-label">签到任务</div>
            </div>
            <div class="mini-bottom-bar"></div>
            <div class="mini-cta">
              <span>查看全部</span>
              <el-icon class="mini-arrow"><ArrowRight /></el-icon>
            </div>
          </div>
          <!-- 进行中：小卡 -->
          <div class="mini" :style="{ '--c': '#2dd4bf' }">
            <div class="mini-ic"><el-icon><Promotion /></el-icon></div>
            <div class="mini-info">
              <div class="mini-value">{{ overview.active_tasks }}</div>
              <div class="mini-label">进行中任务</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── 签到记录（独立可点击卡，3 列 × 1 行） ─── -->
      <div
        class="cell mini-record"
        :style="{ '--c': '#0e7490' }"
      >
        <div class="mini-ic"><el-icon><Document /></el-icon></div>
        <div class="mini-info">
          <div class="mini-value">{{ overview.total_records }}</div>
          <div class="mini-label">签到记录</div>
        </div>
        <div class="mini-bottom-bar"></div>
      </div>

      <!-- ─── 饼图（5 列 × 2 行） ─── -->
      <div class="cell pie">
        <div class="cell-head">
          <span class="cell-title">签到状态分布</span>
        </div>
        <div ref="pieRef" class="chart pie-chart"></div>
      </div>

      <!-- ─── 柱状图（7 列 × 2 行） ─── -->
      <div class="cell bar">
        <div class="cell-head">
          <span class="cell-title">班级出勤率对比</span>
        </div>
        <div ref="barRef" class="chart bar-chart"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { PieChart, TrendCharts, ArrowRight, User, Calendar, Document } from '@element-plus/icons-vue'
import { statsApi, recordApi } from '@/api'

const router = useRouter()
const loading = ref(false)
const overview = reactive({
  total_users: 0,
  total_students: 0,
  total_teachers: 0,
  total_tasks: 0,
  active_tasks: 0,
  total_records: 0,
  checkin_rate: 0
})

// 分组小卡
const userCards = computed(() => [
  { label: '总用户数', value: overview.total_users, icon: 'User', color: '#0f766e', link: '/users' },
  { label: '学生人数', value: overview.total_students, icon: 'UserFilled', color: '#0d9488' },
  { label: '教师人数', value: overview.total_teachers, icon: 'Avatar', color: '#14b8a6' }
])
const taskCards = computed(() => [
  { label: '签到任务', value: overview.total_tasks, icon: 'Calendar', color: '#0891b2', link: '/tasks' },
  { label: '进行中任务', value: overview.active_tasks, icon: 'Promotion', color: '#2dd4bf' }
])

const trendRef = ref()
const pieRef = ref()
const barRef = ref()
let trendChart, pieChart, barChart

function formatRate(v) {
  if (v == null) return 0
  const num = v <= 1 ? v * 100 : v
  return Math.round(num * 10) / 10
}

const rateValue = computed(() => formatRate(overview.checkin_rate))

async function loadData() {
  loading.value = true
  try {
    const res = await statsApi.overview()
    Object.assign(overview, res.data || {})
  } catch (e) {
    /* request.js 已提示 */
  } finally {
    loading.value = false
    await nextTick()
    await renderCharts()
  }
}

async function fetchTrend() {
  try {
    const res = await statsApi.trend({ days: 7 })
    return res.data?.points || res.data || []
  } catch (e) {
    return []
  }
}

async function fetchPieData() {
  try {
    const res = await recordApi.list({ pageNum: 1, pageSize: 200 })
    const rows = res.data || []
    const counts = { checked: 0, late: 0, absent: 0, leave: 0 }
    rows.forEach((r) => {
      if (counts[r.status] !== undefined) counts[r.status]++
    })
    const total = Object.values(counts).reduce((a, b) => a + b, 0)
    return total > 0 ? counts : null
  } catch (e) {
    return null
  }
}

async function fetchClassDimension() {
  try {
    const today = new Date().toISOString().slice(0, 10)
    const d = new Date()
    d.setDate(d.getDate() - 30)
    const start = d.toISOString().slice(0, 10)
    const res = await statsApi.dimension({ dimension: 'class', start, end: today })
    return res.data?.rows || res.data || []
  } catch (e) {
    return []
  }
}

async function renderCharts() {
  // ─── 趋势图（真实 → 兜底） ───
  const trendData = await fetchTrend()
  let days, presentRate
  if (trendData.length) {
    days = trendData.map((d) => d.date)
    presentRate = trendData.map((d) => {
      const v = d.attend_rate ?? d.rate ?? 0
      return v <= 1 ? Math.round(v * 100) : Math.round(v)
    })
  } else {
    days = lastNDays(7)
    presentRate = days.map((_, i) => 70 + Math.round(Math.abs(Math.sin(i + 1)) * 25))
  }

  trendChart = echarts.init(trendRef.value)
  trendChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 42, right: 42, top: 24, bottom: 28 },
    xAxis: {
      type: 'category',
      data: days,
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#e2e8e7' } },
      axisLabel: { color: '#94a3a0' }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: { formatter: '{value}%', color: '#94a3a0' },
      splitLine: { lineStyle: { color: '#eef3f2' } }
    },
    series: [{
      name: '出勤率',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 7,
      data: presentRate,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(20,184,166,0.35)' },
          { offset: 1, color: 'rgba(20,184,166,0.02)' }
        ])
      },
      lineStyle: { width: 3, color: '#0f766e' },
      itemStyle: { color: '#0f766e', borderColor: '#fff', borderWidth: 2 }
    }]
  })

  // ─── 饼图（真实聚合 → 兜底） ───
  const pieCounts = await fetchPieData()
  const pieData = pieCounts
    ? [
        { value: pieCounts.checked, name: '已签', itemStyle: { color: '#0f766e' } },
        { value: pieCounts.late, name: '迟到', itemStyle: { color: '#2dd4bf' } },
        { value: pieCounts.absent, name: '缺勤', itemStyle: { color: '#5ec9bd' } },
        { value: pieCounts.leave, name: '请假', itemStyle: { color: '#b8d8d4' } }
      ]
    : [
        { value: 68, name: '已签', itemStyle: { color: '#0f766e' } },
        { value: 12, name: '迟到', itemStyle: { color: '#2dd4bf' } },
        { value: 14, name: '缺勤', itemStyle: { color: '#5ec9bd' } },
        { value: 6, name: '请假', itemStyle: { color: '#b8d8d4' } }
      ]

  pieChart = echarts.init(pieRef.value)
  pieChart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: { color: '#6b7785' } },
    series: [{
      type: 'pie',
      radius: ['52%', '74%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 3 },
      label: { show: false },
      data: pieData
    }]
  })

  // ─── 柱状图（真实 → 兜底） ───
  const classData = await fetchClassDimension()
  let classNames, classRates
  if (classData.length) {
    classNames = classData.map((d) => d.class_name || d.name || d.class || d.label || '未知')
    classRates = classData.map((d) => {
      const v = d.attend_rate ?? d.rate ?? d.value ?? 0
      return v <= 1 ? Math.round(v * 100) : Math.round(v)
    })
  } else {
    classNames = ['软件2101', '软件2102', '计科2101', '计科2102', '网工2101', '网工2102']
    classRates = [92, 86, 78, 95, 83, 88]
  }

  barChart = echarts.init(barRef.value)
  barChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 38, right: 18, top: 18, bottom: 28 },
    xAxis: {
      type: 'category',
      data: classNames,
      axisLine: { lineStyle: { color: '#e2e8e7' } },
      axisLabel: { color: '#94a3a0' }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: { formatter: '{value}%', color: '#94a3a0' },
      splitLine: { lineStyle: { color: '#eef3f2' } }
    },
    series: [{
      type: 'bar',
      barWidth: '46%',
      data: classRates,
      itemStyle: {
        borderRadius: [8, 8, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#2dd4bf' },
          { offset: 1, color: '#0f766e' }
        ])
      }
    }]
  })
}

function lastNDays(n) {
  const arr = []
  const today = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000)
    arr.push(`${d.getMonth() + 1}/${d.getDate()}`)
  }
  return arr
}

function onResize() {
  trendChart?.resize()
  pieChart?.resize()
  barChart?.resize()
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  trendChart?.dispose()
  pieChart?.dispose()
  barChart?.dispose()
})
</script>

<style scoped lang="scss">
.dashboard {
  padding: 20px;
}

/* ════════════ Bento 网格（12 列） ════════════ */
.bento {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-auto-rows: 140px;
  gap: 16px;
}

/* 通用卡片 */
.cell {
  background: #fff;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 2px 14px rgba(15, 118, 110, 0.06);
  border: 1px solid rgba(15, 118, 110, 0.04);
  transition: transform 0.22s ease, box-shadow 0.22s ease;
  overflow: hidden;
}
.cell:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(15, 118, 110, 0.12);
}

.cell-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.cell-title {
  font-size: 15.5px;
  font-weight: 600;
  color: #1f2933;
}

/* ─── 英雄卡：5 列 × 2 行（内容紧凑，卡片更高） ─── */
.hero {
  grid-column: span 5;
  grid-row: span 2;
  position: relative;
  color: #fff;
  background: #0b4d47;
  border: none;
  padding: 0;
}
.water {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  background: linear-gradient(180deg, #2dd4bf 0%, #14b8a6 55%, #0f766e 100%);
  transition: height 1.1s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 1;
}
.wave, .wave2 {
  position: absolute;
  top: -10px; left: -50%;
  width: 200%; height: 18px;
  border-radius: 45%;
}
.wave { background: #2dd4bf; opacity: 0.45; animation: waveMove 7s linear infinite; }
.wave2 { top: -7px; background: #5eead4; opacity: 0.8; animation: waveMove 5s linear infinite reverse; }
@keyframes waveMove {
  from { transform: translateX(0) rotate(0deg); }
  to { transform: translateX(25%) rotate(6deg); }
}
.hero-body {
  position: relative; z-index: 2;
  height: 100%; padding: 16px 18px;
  display: flex; align-items: center; gap: 16px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.25);
}
.hero-main {
  flex: 1;
}
.hero-top {
  display: flex; align-items: center; justify-content: space-between;
}
.hero-label { font-size: 13px; color: rgba(255,255,255,0.9); font-weight: 600; }
.hero-ic { font-size: 18px; color: rgba(255,255,255,0.8); }
.hero-value { font-size: 40px; font-weight: 800; line-height: 1; color: #fff; }
.hero-value .unit { font-size: 18px; font-weight: 600; margin-left: 3px; opacity: 0.9; }
.hero-sub {
  display: flex; align-items: center; gap: 5px;
  font-size: 12px; color: rgba(255,255,255,0.82);
  margin-top: 4px;
}

/* ─── 趋势图：7 列 × 2 行 ─── */
.trend {
  grid-column: span 7;
  grid-row: span 2;
  display: flex; flex-direction: column;
}
.trend-chart { flex: 1; }

/* ─── 分组容器（用户概览 / 任务概览） ─── */
.group {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.group-users { grid-column: span 5; grid-row: span 2; }
.group-tasks { grid-column: span 4; grid-row: span 2; }

.group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14.5px;
  font-weight: 600;
  color: #3a524f;
  padding-bottom: 10px;
  border-bottom: 1px solid #eef3f2;
}
.group-title .el-icon {
  font-size: 17px;
  color: var(--tq-primary);
}

/* ─── Bento 内部网格：大卡 + 小卡参差排列 ─── */
.group-bento {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 10px;
}
/* 任务概览：大卡更宽 */
.group-bento--tasks {
  grid-template-columns: 1.2fr 0.8fr;
}

/* ─── 组内小卡基础样式 ─── */
.group-bento .mini {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #f7fbfa;
  border: 1px solid #eef3f2;
  position: relative;
  transition: background 0.2s, border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}
.group-bento .mini:hover {
  background: #f0f8f6;
  border-color: #d8eae7;
}

/* 大卡（左侧跨 2 行）：内容更松、数字更大 */
.group-bento .mini-hero {
  grid-row: span 2;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 16px 18px;
  gap: 10px;
}
.group-bento .mini-hero.clickable {
  cursor: pointer;
  padding-bottom: 44px;
}
.group-bento .mini-hero.clickable:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 22px rgba(15, 118, 110, 0.14);
  border-color: var(--tq-primary-light);
}

/* 大卡图标 + 数字放大 */
.mini-ic.lg {
  width: 48px; height: 48px;
  border-radius: 14px;
  font-size: 24px;
}
.mini-value.lg {
  font-size: 30px;
}

/* 独立签到记录卡 */
.mini-record {
  grid-column: span 3;
  grid-row: span 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  position: relative;
  cursor: pointer;
  padding-bottom: 36px;
}
.mini-record:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 26px rgba(15, 118, 110, 0.16);
}

/* ─── 小数据卡内元素 ─── */
.mini-ic {
  width: 40px; height: 40px; flex: 0 0 40px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: 20px;
  color: var(--c);
  background: color-mix(in srgb, var(--c) 13%, #fff);
}
.mini-info { flex: 1; min-width: 0; }
.mini-value { font-size: 22px; font-weight: 700; color: #1f2933; line-height: 1.1; }
.mini-label { font-size: 12px; color: #8a93a6; margin-top: 2px; }

/* ─── 可点击引导（底部高亮条 + CTA） ─── */
.mini-bottom-bar {
  position: absolute;
  left: 12px; right: 12px; bottom: 0;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(90deg, var(--c), color-mix(in srgb, var(--c) 50%, #2dd4bf));
  opacity: 0.45;
  transition: opacity 0.25s, height 0.25s;
}
.mini.clickable:hover .mini-bottom-bar,
.mini-record:hover .mini-bottom-bar {
  opacity: 1;
  height: 4px;
}
.mini-cta {
  position: absolute;
  left: 12px; right: 12px; bottom: 8px;
  display: flex; align-items: center; justify-content: space-between;
  font-size: 11.5px; font-weight: 500;
  color: #9aa7a4;
  transition: color 0.2s;
}
.mini.clickable:hover .mini-cta,
.mini-record:hover .mini-cta {
  color: var(--c);
}
.mini-arrow {
  font-size: 12px;
  transition: transform 0.2s;
}
.mini.clickable:hover .mini-arrow,
.mini-record:hover .mini-arrow {
  transform: translateX(3px);
}

/* ─── 饼图：5 列 × 2 行 ─── */
.pie {
  grid-column: span 5;
  grid-row: span 2;
  display: flex; flex-direction: column;
}
.pie-chart { flex: 1; }

/* ─── 柱状图：7 列 × 2 行 ─── */
.bar {
  grid-column: span 7;
  grid-row: span 2;
  display: flex; flex-direction: column;
}
.bar-chart { flex: 1; }

.chart { width: 100%; min-height: 0; }

/* ════════════ 响应式 ════════════ */
@media (max-width: 1100px) {
  .hero        { grid-column: span 6; grid-row: span 2; }
  .trend       { grid-column: span 6; grid-row: span 2; }
  .group-users { grid-column: span 6; grid-row: span 2; }
  .group-tasks { grid-column: span 6; grid-row: span 2; }
  .mini-record { grid-column: span 12; grid-row: span 1; }
  .pie         { grid-column: span 12; }
  .bar         { grid-column: span 12; }
}
@media (max-width: 680px) {
  .bento { grid-auto-rows: 120px; }
  .hero        { grid-column: span 12; }
  .trend       { grid-column: span 12; }
  .group-users { grid-column: span 12; }
  .group-tasks { grid-column: span 12; }
  .mini-record { grid-column: span 12; }
  .group-bento { grid-template-columns: 1fr; grid-template-rows: auto; }
  .group-bento .mini-hero { grid-row: span 1; }
  .mini-cta { display: none; }
  .mini-bottom-bar { display: none; }
}
</style>
