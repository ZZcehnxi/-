<template>
  <div>
    <el-card class="toolbar">
      <el-row :gutter="12">
        <el-col :span="4">
          <el-input v-model="query.task_id" placeholder="任务ID" clearable @keyup.enter="load" />
        </el-col>
        <el-col :span="4">
          <el-select v-model="query.status" placeholder="签到状态" clearable>
            <el-option label="已签到" value="checked" />
            <el-option label="迟到" value="late" />
            <el-option label="缺勤" value="absent" />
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
        <el-table-column prop="task_id" label="任务ID" width="80" />
        <el-table-column prop="student_name" label="学生" width="100" />
        <el-table-column prop="student_no" label="学号" width="120" />
        <el-table-column label="签到状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTag(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkin_time" label="签到时间" width="180" />
        <el-table-column label="签到方式" width="100">
          <template #default="{ row }">{{ methodText(row.method) }}</template>
        </el-table-column>
        <el-table-column prop="note" label="备注" />
      </el-table>
      <el-pagination class="pager" background layout="total, prev, pager, next, sizes"
        :total="total" v-model:current-page="query.pageNum" v-model:page-size="query.pageSize"
        :page-sizes="[10, 20, 50]" @current-change="load" @size-change="load" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { recordApi } from '../api'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const query = reactive({ pageNum: 1, pageSize: 10, task_id: null, status: '' })

const statusText = (s) => ({ checked: '已签到', late: '迟到', absent: '缺勤' }[s] || s)
const statusTag = (s) => ({ checked: 'success', late: 'warning', absent: 'danger' }[s] || '')
const methodText = (m) => ({ code: '签到码', gps: 'GPS', photo: '拍照' }[m] || m || '-')

async function load() {
  loading.value = true
  try {
    const params = { ...query }
    if (params.task_id) params.task_id = Number(params.task_id)
    else params.task_id = null
    const res = await recordApi.list(params)
    if (res.code === 0) { list.value = res.data; total.value = res.totalNum }
  } finally { loading.value = false }
}

onMounted(load)
</script>

<style scoped>
.pager { margin-top: 16px; justify-content: flex-end; }
</style>
