<template>
  <div>
    <el-card class="toolbar">
      <el-row :gutter="12">
        <el-col :span="5">
          <el-input v-model="query.keyword" placeholder="搜索任务标题/课程" clearable @keyup.enter="load" :prefix-icon="Search" />
        </el-col>
        <el-col :span="3">
          <el-select v-model="query.status" placeholder="状态" clearable>
            <el-option label="未开始" value="pending" />
            <el-option label="进行中" value="active" />
            <el-option label="已结束" value="ended" />
          </el-select>
        </el-col>
        <el-col :span="16" style="text-align:right">
          <el-button type="primary" :icon="Search" @click="load">查询</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card style="margin-top:16px">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="64" />
        <el-table-column prop="title" label="任务标题" min-width="150" />
        <el-table-column prop="course_name" label="课程" width="100" />
        <el-table-column prop="teacher_name" label="发布老师" width="100" />
        <el-table-column label="类型" width="90">
          <template #default="{ row }">
            <el-tag size="small">{{ row.type === 'single' ? '单次' : '课程' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签到码" width="90">
          <template #default="{ row }">{{ row.allow_no_limit ? '无限制' : (row.checkin_code || '-') }}</template>
        </el-table-column>
        <el-table-column prop="start_time" label="开始时间" width="160" />
        <el-table-column prop="end_time" label="结束时间" width="160" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="statusTag(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="warning" v-if="row.status === 'active'" @click="onEnd(row)">结束</el-button>
            <el-button link type="danger" @click="onDel(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination class="pager" background layout="total, prev, pager, next"
        :total="total" v-model:current-page="query.pageNum" v-model:page-size="query.pageSize"
        @current-change="load" />
    </el-card>

    <!-- 任务详情 -->
    <el-dialog v-model="detailVisible" title="任务详情与签到统计" width="560px">
      <el-descriptions :column="2" border v-if="detail">
        <el-descriptions-item label="标题">{{ detail.title }}</el-descriptions-item>
        <el-descriptions-item label="课程">{{ detail.course_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发布老师">{{ detail.teacher_name }}</el-descriptions-item>
        <el-descriptions-item label="签到码">{{ detail.checkin_code || '无限制' }}</el-descriptions-item>
        <el-descriptions-item label="开始">{{ detail.start_time }}</el-descriptions-item>
        <el-descriptions-item label="结束">{{ detail.end_time }}</el-descriptions-item>
      </el-descriptions>
      <el-row :gutter="12" style="margin-top:20px" v-if="detail">
        <el-col :span="8"><el-statistic title="已签到" :value="detail.checked_count || 0" /></el-col>
        <el-col :span="8"><el-statistic title="迟到" :value="detail.late_count || 0" /></el-col>
        <el-col :span="8"><el-statistic title="签到总数" :value="detail.record_total || 0" /></el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { taskApi } from '../api'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const detailVisible = ref(false)
const detail = ref(null)
const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', status: '' })

const statusText = (s) => ({ pending: '未开始', active: '进行中', ended: '已结束' }[s] || s)
const statusTag = (s) => ({ pending: 'info', active: 'success', ended: '' }[s] || '')

async function load() {
  loading.value = true
  try {
    const res = await taskApi.list(query)
    if (res.code === 0) { list.value = res.data; total.value = res.totalNum }
  } finally { loading.value = false }
}

async function openDetail(row) {
  const res = await taskApi.view(row.id)
  if (res.code === 0) { detail.value = res.data; detailVisible.value = true }
}
function onEnd(row) {
  ElMessageBox.confirm(`强制结束任务「${row.title}」？`, '提示', { type: 'warning' }).then(async () => {
    const res = await taskApi.end(row.id)
    if (res.code === 0) { ElMessage.success('已结束'); load() }
  })
}
function onDel(row) {
  ElMessageBox.confirm(`删除任务「${row.title}」？`, '提示', { type: 'warning' }).then(async () => {
    const res = await taskApi.del(row.id)
    if (res.code === 0) { ElMessage.success('已删除'); load() }
  })
}

onMounted(load)
</script>

<style scoped>
.pager { margin-top: 16px; justify-content: flex-end; }
</style>
