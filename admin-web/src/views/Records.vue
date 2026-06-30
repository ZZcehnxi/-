<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">打卡记录</h2>
        <p class="page-desc">按任务、学号、状态与时间多维筛选全平台签到记录</p>
      </div>
    </div>

    <!-- 多条件筛选 -->
    <div class="tq-card filter-card">
      <div class="toolbar">
      <el-select
        v-model="query.task_id"
        placeholder="选择签到任务"
        clearable
        filterable
        style="width: 220px"
        @change="reload"
      >
        <el-option
          v-for="t in taskOptions"
          :key="t.id"
          :label="t.title || t.name || `任务#${t.id}`"
          :value="t.id"
        />
      </el-select>
      <el-input
        v-model="query.student_id"
        placeholder="学号"
        clearable
        style="width: 150px"
        @keyup.enter="reload"
        @clear="reload"
      />
      <el-select v-model="query.status" placeholder="签到状态" clearable style="width: 130px" @change="reload">
        <el-option label="已签" value="checked" />
        <el-option label="迟到" value="late" />
        <el-option label="缺勤" value="absent" />
        <el-option label="请假" value="leave" />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 240px"
        @change="reload"
      />
      <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
      <el-button :icon="Refresh" @click="resetQuery">重置</el-button>

      <div class="spacer" />
      <el-button :icon="Download" @click="onExport">导出 Excel</el-button>
      </div>
    </div>

    <div class="tq-card table-wrap">
      <el-table :data="filteredList" v-loading="loading" stripe empty-text="暂无打卡记录">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="学生" min-width="110">
          <template #default="{ row }">{{ row.student_name || row.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="student_id" label="学号" min-width="110">
          <template #default="{ row }">{{ row.student_id || '-' }}</template>
        </el-table-column>
        <el-table-column label="班级" min-width="110">
          <template #default="{ row }">{{ row.class_name || '-' }}</template>
        </el-table-column>
        <el-table-column label="签到任务" min-width="150">
          <template #default="{ row }">{{ row.task_title || row.task_name || `任务#${row.task_id}` }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="RECORD_STATUS_MAP[row.status]?.type">
              {{ enumLabel(RECORD_STATUS_MAP, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签到时间" min-width="160">
          <template #default="{ row }">{{ formatTime(row.checkin_time || row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="文字内容" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.text_content">{{ row.text_content }}</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.method === 'manual' || row.verify_method === 'manual'"
              link
              type="danger"
              size="small"
              @click="revokeRecord(row)"
            >撤销</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="loadList"
          @size-change="reload"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import { recordApi, taskApi } from '@/api'
import { RECORD_STATUS_MAP, enumLabel, formatTime, downloadText } from '@/utils/format'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const taskOptions = ref([])
const dateRange = ref([])

const query = reactive({
  pageNum: 1,
  pageSize: 10,
  task_id: '',
  student_id: '',
  status: ''
})

// 时间筛选后端若不支持，则前端兜底过滤
const filteredList = computed(() => {
  if (!dateRange.value || dateRange.value.length !== 2) return list.value
  const [start, end] = dateRange.value
  return list.value.filter((r) => {
    const t = (r.checkin_time || r.created_at || '').slice(0, 10)
    return t && t >= start && t <= end
  })
})

async function loadList() {
  loading.value = true
  try {
    const params = { ...query }
    if (dateRange.value?.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    const res = await recordApi.list(params)
    const data = res.data
    if (Array.isArray(data)) {
      list.value = data
    } else if (data && typeof data === 'object') {
      list.value = data.list || data.records || []
    } else {
      list.value = []
    }
    total.value = res.totalNum ?? res.total ?? list.value.length
  } catch (e) {
    console.error('Load records failed:', e)
    ElMessage.error('加载签到记录失败')
    list.value = []
  } finally {
    loading.value = false
  }
}
function reload() {
  query.pageNum = 1
  loadList()
}
function resetQuery() {
  query.task_id = ''
  query.student_id = ''
  query.status = ''
  dateRange.value = []
  reload()
}

async function loadTaskOptions() {
  try {
    const res = await taskApi.list({ pageNum: 1, pageSize: 100 })
    taskOptions.value = res.data || []
  } catch (e) {
    /* ignore */
  }
}

function onExport() {
  const data = filteredList.value
  if (!data.length) {
    ElMessage.warning('当前无可导出的记录')
    return
  }
  const header = ['ID', '学生', '学号', '班级', '签到任务', '状态', '签到时间', '文字内容']
  const rows = data.map((r) =>
    [
      r.id,
      r.student_name || r.name,
      r.student_id,
      r.class_name,
      r.task_title || r.task_name || `任务#${r.task_id}`,
      enumLabel(RECORD_STATUS_MAP, r.status),
      formatTime(r.checkin_time || r.created_at),
      r.text_content || ''
    ]
      .map((v) => `"${v ?? ''}"`)
      .join(',')
  )
  // CSV 用 .xls 后缀，Excel 可直接打开；BOM 已在 downloadText 内处理
  downloadText([header.join(','), ...rows].join('\n'), `打卡记录_${stamp()}.csv`)
  ElMessage.success('导出成功')
}

function stamp() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`
}

async function revokeRecord(row) {
  try {
    await ElMessageBox.confirm('确定要撤销该条手动标记吗？', '撤销确认', {
      type: 'warning',
      confirmButtonText: '确定撤销',
      cancelButtonText: '取消'
    })
    await recordApi.revoke({ record_id: row.id })
    ElMessage.success('撤销成功')
    loadList()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('撤销失败')
  }
}

onMounted(() => {
  loadTaskOptions()
  loadList()
})
</script>

<style scoped lang="scss">
.table-wrap {
  padding: 12px 16px 16px;
}
.text-muted { color: #999; }
</style>
