<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">审计日志</h2>
        <p class="page-desc">系统操作记录追溯与导出</p>
      </div>
    </div>

    <div class="tq-card filter-card">
      <div class="toolbar">
        <el-select v-model="query.module" placeholder="模块" clearable style="width: 130px" @change="reload">
          <el-option v-for="(v, k) in MODULE_MAP" :key="k" :label="v.label" :value="k" />
        </el-select>
        <el-select v-model="query.action" placeholder="操作" clearable style="width: 130px" @change="reload">
          <el-option v-for="(v, k) in ACTION_MAP" :key="k" :label="v.label" :value="k" />
        </el-select>
        <el-input
          v-model="query.operator_id"
          placeholder="操作人ID"
          clearable
          style="width: 130px"
          @keyup.enter="reload"
          @clear="reload"
        />
        <el-select v-model="query.result" placeholder="结果" clearable style="width: 120px" @change="reload">
          <el-option v-for="(v, k) in RESULT_MAP" :key="k" :label="v.label" :value="k" />
        </el-select>
        <el-date-picker
          v-model="query.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 260px"
          @change="reload"
        />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
        <div class="spacer" />
        <el-button type="success" :icon="Download" @click="onExport">导出</el-button>
      </div>
    </div>

    <div class="tq-card table-wrap">
      <el-table :data="list" v-loading="loading" stripe empty-text="暂无审计日志">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="operator_name" label="操作人" min-width="100">
          <template #default="{ row }">{{ row.operator_name || '-' }}</template>
        </el-table-column>
        <el-table-column label="角色" width="80">
          <template #default="{ row }">
            <el-tag v-if="row.operator_role" :type="ROLE_MAP[row.operator_role]?.type || 'info'" effect="light">
              {{ ROLE_MAP[row.operator_role]?.label || row.operator_role }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP" width="130">
          <template #default="{ row }">{{ row.ip || '-' }}</template>
        </el-table-column>
        <el-table-column label="模块" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.module" :type="MODULE_MAP[row.module]?.type || 'info'" effect="plain">
              {{ MODULE_MAP[row.module]?.label || row.module }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.action" type="info" effect="plain">
              {{ ACTION_MAP[row.action]?.label || row.action }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="目标" width="120">
          <template #default="{ row }">
            {{ row.target_type ? `${row.target_type}#${row.target_id ?? ''}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="结果" width="80">
          <template #default="{ row }">
            <el-tag
              v-if="row.result"
              :type="RESULT_MAP[row.result]?.type || 'info'"
              effect="light"
            >{{ RESULT_MAP[row.result]?.label || row.result }}</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="时间" min-width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看详情</el-button>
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

    <!-- 审计日志详情 -->
    <el-dialog v-model="detailVisible" :title="`审计日志详情 #${detail.id || ''}`" width="640px">
      <div v-loading="detailLoading">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="操作人">{{ detail.operator_name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="时间">{{ formatTime(detail.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="IP">{{ detail.ip || '-' }}</el-descriptions-item>
          <el-descriptions-item label="接口">{{ detail.api_path || '-' }}</el-descriptions-item>
          <el-descriptions-item label="模块">
            <el-tag v-if="detail.module" :type="MODULE_MAP[detail.module]?.type || 'info'" effect="plain">
              {{ MODULE_MAP[detail.module]?.label || detail.module }}
            </el-tag>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="操作">
            <el-tag v-if="detail.action" type="info" effect="plain">
              {{ ACTION_MAP[detail.action]?.label || detail.action }}
            </el-tag>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="结果" :span="2">
            <el-tag
              v-if="detail.result"
              :type="RESULT_MAP[detail.result]?.type || 'info'"
              effect="light"
            >{{ RESULT_MAP[detail.result]?.label || detail.result }}</el-tag>
            <span v-if="detail.message" style="margin-left: 8px; color: #6b7280">{{ detail.message }}</span>
            <span v-if="!detail.result">-</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider />
        <div class="json-section">
          <div class="json-label">变更前数据</div>
          <el-input
            type="textarea"
            :model-value="formatJson(detail.before_data)"
            :rows="6"
            readonly
          />
        </div>
        <div class="json-section">
          <div class="json-label">变更后数据</div>
          <el-input
            type="textarea"
            :model-value="formatJson(detail.after_data)"
            :rows="6"
            readonly
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import { auditApi } from '@/api'
import { formatTime, downloadText } from '@/utils/format'
import { ROLE_MAP } from '@/utils/format'

const MODULE_MAP = {
  user: { label: '用户', type: 'primary' },
  task: { label: '任务', type: 'success' },
  mark: { label: '标记', type: 'warning' },
  appeal: { label: '申诉', type: 'info' },
  config: { label: '配置', type: 'warning' },
  face: { label: '人脸', type: 'danger' },
  classroom: { label: '班级', type: 'primary' }
}

const ACTION_MAP = {
  create: { label: '创建', type: 'success' },
  update: { label: '更新', type: 'primary' },
  delete: { label: '删除', type: 'danger' },
  review: { label: '审核', type: 'warning' },
  mark: { label: '标记', type: 'info' },
  finalize: { label: '终结', type: 'info' }
}

const RESULT_MAP = {
  success: { label: '成功', type: 'success' },
  fail: { label: '失败', type: 'danger' },
  error: { label: '异常', type: 'warning' }
}

function formatJson(obj) {
  if (!obj) return ''
  try {
    return JSON.stringify(obj, null, 2)
  } catch {
    return String(obj)
  }
}

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({
  pageNum: 1, pageSize: 10,
  module: '', action: '', operator_id: '', result: '',
  dateRange: null
})

function buildParams() {
  const p = {
    pageNum: query.pageNum,
    pageSize: query.pageSize,
    module: query.module,
    action: query.action,
    operator_id: query.operator_id,
    result: query.result
  }
  if (query.dateRange && query.dateRange.length === 2) {
    p.start = query.dateRange[0]
    p.end = query.dateRange[1]
  }
  return p
}

async function loadList() {
  loading.value = true
  try {
    const res = await auditApi.list(buildParams())
    list.value = res.data || []
    total.value = res.totalNum ?? list.value.length
  } finally {
    loading.value = false
  }
}
function reload() { query.pageNum = 1; loadList() }
function resetQuery() {
  query.module = ''
  query.action = ''
  query.operator_id = ''
  query.result = ''
  query.dateRange = null
  reload()
}

// ─── 详情 ───
const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = reactive({})

async function openDetail(row) {
  detailVisible.value = true
  detailLoading.value = true
  Object.keys(detail).forEach((k) => delete detail[k])
  try {
    const res = await auditApi.detail({ id: row.id })
    Object.assign(detail, res.data || row)
  } catch {
    Object.assign(detail, row)
  } finally {
    detailLoading.value = false
  }
}

// ─── 导出 ───
async function onExport() {
  try {
    const res = await auditApi.export(buildParams())
    const csv = typeof res === 'string' ? res : res?.data || JSON.stringify(res)
    downloadText(csv, `audit_logs_${Date.now()}.csv`)
  } catch { /* error already handled */ }
}

onMounted(loadList)
</script>

<style scoped lang="scss">
.table-wrap { padding: 12px 16px 16px; }
.json-section { margin-bottom: 16px; }
.json-label {
  font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #374151;
}
</style>
