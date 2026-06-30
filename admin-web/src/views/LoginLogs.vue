<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">登录日志</h2>
        <p class="page-desc">追溯管理员登录时间、IP 与设备信息</p>
      </div>
    </div>

    <div class="tq-card filter-card">
      <div class="toolbar">
        <el-input
          v-model="query.username"
          placeholder="按账号搜索"
          :prefix-icon="Search"
          clearable
          style="width: 220px"
          @keyup.enter="reload"
          @clear="reload"
        />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </div>

    <div class="tq-card table-wrap">
      <el-table :data="list" v-loading="loading" stripe empty-text="暂无登录日志">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="账号" min-width="120">
          <template #default="{ row }">{{ row.username || '-' }}</template>
        </el-table-column>
        <el-table-column label="姓名" min-width="100">
          <template #default="{ row }">{{ row.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="ip" label="登录 IP" min-width="130">
          <template #default="{ row }">{{ row.ip || row.login_ip || '-' }}</template>
        </el-table-column>
        <el-table-column label="设备 / 浏览器" min-width="220">
          <template #default="{ row }">
            <span class="ua">{{ row.device || row.user_agent || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="结果" width="90">
          <template #default="{ row }">
            <el-tag :type="isSuccess(row) ? 'success' : 'danger'" effect="light">
              {{ isSuccess(row) ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="登录时间" min-width="170">
          <template #default="{ row }">
            {{ formatTime(row.login_time || row.created_at || row.time) }}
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
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { authApi } from '@/api'
import { formatTime } from '@/utils/format'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, username: '' })

function isSuccess(row) {
  // 兼容多种字段：success 布尔 / status 字符串 / result
  if (typeof row.success === 'boolean') return row.success
  const s = row.status ?? row.result
  if (s == null) return true
  return s === 'success' || s === 1 || s === '1' || s === true
}

async function loadList() {
  loading.value = true
  try {
    const res = await authApi.logList({ ...query })
    list.value = res.data || []
    total.value = res.totalNum ?? list.value.length
  } finally {
    loading.value = false
  }
}
function reload() {
  query.pageNum = 1
  loadList()
}
function resetQuery() {
  query.username = ''
  reload()
}

onMounted(loadList)
</script>

<style scoped lang="scss">
.table-wrap {
  padding: 12px 16px 16px;
}
.ua {
  color: #6b7280;
  font-size: 13px;
  word-break: break-all;
}
</style>
