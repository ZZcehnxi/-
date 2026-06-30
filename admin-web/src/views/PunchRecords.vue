<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">打卡明细</h2>
        <p class="page-desc">查看全平台签到记录明细</p>
      </div>
    </div>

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
      </div>
    </div>

    <div class="tq-card table-wrap">
      <el-table :data="filteredList" v-loading="loading" stripe empty-text="暂无打卡记录">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="学生" min-width="100">
          <template #default="{ row }">{{ row.student_name || row.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="学号" min-width="110">
          <template #default="{ row }">{{ row.student_no || row.student_id || '-' }}</template>
        </el-table-column>
        <el-table-column label="签到任务" min-width="150">
          <template #default="{ row }">{{ row.task_title || row.task_name || `任务#${row.task_id}` }}</template>
        </el-table-column>
        <el-table-column label="签到状态" width="100">
          <template #default="{ row }">
            <el-tag :type="RECORD_STATUS_MAP[row.status]?.type" effect="light">
              {{ enumLabel(RECORD_STATUS_MAP, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签到方式" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.method" type="info" effect="light" size="small">{{ row.method }}</el-tag>
            <span v-else class="muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="验证方式" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.verify_method" :type="VERIFY_METHOD_MAP[row.verify_method]?.type" effect="light" size="small">
              {{ enumLabel(VERIFY_METHOD_MAP, row.verify_method) }}
            </el-tag>
            <span v-else class="muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="定位" min-width="140">
          <template #default="{ row }">
            <template v-if="row.gps_lat && row.gps_lng">{{ row.gps_lat }}, {{ row.gps_lng }}</template>
            <span v-else class="muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="文字内容" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.text_content">{{ row.text_content }}</span>
            <span v-else class="muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="140">
          <template #default="{ row }">{{ row.note || '-' }}</template>
        </el-table-column>
        <el-table-column label="签到时间" min-width="160">
          <template #default="{ row }">{{ formatTime(row.checkin_time || row.created_at) }}</template>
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
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { recordApi, taskApi } from '@/api'
import { RECORD_STATUS_MAP, VERIFY_METHOD_MAP, enumLabel, formatTime } from '@/utils/format'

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
    console.error('Load punch records failed:', e)
    ElMessage.error('加载打卡记录失败')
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
    const data = res.data
    taskOptions.value = Array.isArray(data) ? data : (data?.list || data?.records || [])
  } catch (e) {
    /* ignore */
  }
}

onMounted(() => {
  loadTaskOptions()
  loadList()
})
</script>

<style scoped lang="scss">
.table-wrap { padding: 12px 16px 16px; }
.muted { color: #999; }
</style>
