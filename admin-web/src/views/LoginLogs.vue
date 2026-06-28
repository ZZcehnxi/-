<template>
  <div>
    <el-card class="toolbar">
      <el-row :gutter="12">
        <el-col :span="5">
          <el-input v-model="query.username" placeholder="按账号搜索" clearable @keyup.enter="load" :prefix-icon="Search" />
        </el-col>
        <el-col :span="19" style="text-align:right">
          <el-button type="primary" :icon="Search" @click="load">查询</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card style="margin-top:16px">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="64" />
        <el-table-column prop="username" label="账号" width="120" />
        <el-table-column label="角色" width="90">
          <template #default="{ row }">
            <el-tag size="small" v-if="row.role">{{ roleText(row.role) }}</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="登录IP" width="140" />
        <el-table-column prop="device" label="设备信息" show-overflow-tooltip />
        <el-table-column label="结果" width="90">
          <template #default="{ row }">
            <el-tag :type="row.success ? 'success' : 'danger'" size="small">
              {{ row.success ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="说明" width="180" />
        <el-table-column prop="login_time" label="登录时间" width="170" />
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
import { authApi } from '../api'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const query = reactive({ pageNum: 1, pageSize: 20, username: '' })

const roleText = (r) => ({ student: '学生', teacher: '教师', admin: '管理员' }[r] || r)

async function load() {
  loading.value = true
  try {
    const res = await authApi.logList(query)
    if (res.code === 0) { list.value = res.data; total.value = res.totalNum }
  } finally { loading.value = false }
}

onMounted(load)
</script>

<style scoped>
.pager { margin-top: 16px; justify-content: flex-end; }
</style>
