<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">请假管理</h2>
        <p class="page-desc">审核学生提交的提前请假申请</p>
      </div>
    </div>

    <div class="tq-card filter-card">
      <div class="toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="搜索学生姓名"
          :prefix-icon="Search"
          clearable
          style="width: 200px"
          @keyup.enter="reload"
          @clear="reload"
        />
        <el-select v-model="query.status" placeholder="审核状态" clearable style="width: 140px" @change="reload">
          <el-option label="待审核" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已驳回" value="rejected" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </div>

    <div class="tq-card table-wrap">
      <el-table :data="list" v-loading="loading" stripe empty-text="暂无请假申请">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="学生" min-width="100">
          <template #default="{ row }">{{ row.student_name || '-' }}</template>
        </el-table-column>
        <el-table-column label="开始时间" min-width="160">
          <template #default="{ row }">{{ formatTime(row.start_time) }}</template>
        </el-table-column>
        <el-table-column label="结束时间" min-width="160">
          <template #default="{ row }">{{ formatTime(row.end_time) }}</template>
        </el-table-column>
        <el-table-column label="请假理由" min-width="200">
          <template #default="{ row }">{{ row.reason || '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="LEAVE_STATUS_MAP[row.status]?.type" effect="light">
              {{ enumLabel(LEAVE_STATUS_MAP, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核意见" min-width="130">
          <template #default="{ row }">{{ row.review_note || '-' }}</template>
        </el-table-column>
        <el-table-column label="提交时间" min-width="150">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="openDetail(row)">详情</el-button>
            <template v-if="row.status === 'pending'">
              <el-button link type="success" :icon="CircleCheck" @click="onReview(row, true)">通过</el-button>
              <el-button link type="danger" :icon="CircleClose" @click="onReview(row, false)">驳回</el-button>
            </template>
            <span v-else class="muted">已审核</span>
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

    <!-- 审核弹窗 -->
    <el-dialog v-model="reviewVisible" :title="reviewApprove ? '通过请假' : '驳回请假'" width="420px">
      <el-input
        v-model="reviewNote"
        type="textarea"
        :rows="3"
        :placeholder="reviewApprove ? '审核意见（选填）' : '请填写驳回原因'"
      />
      <template #footer>
        <el-button @click="reviewVisible = false">取消</el-button>
        <el-button
          :type="reviewApprove ? 'success' : 'danger'"
          :loading="reviewing"
          @click="submitReview"
        >
          {{ reviewApprove ? '确认通过' : '确认驳回' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="请假详情" width="520px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="学生姓名">{{ detailData.student_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="班级ID">{{ detailData.classroom_id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请假开始">{{ formatTime(detailData.start_time) }}</el-descriptions-item>
        <el-descriptions-item label="请假结束">{{ formatTime(detailData.end_time) }}</el-descriptions-item>
        <el-descriptions-item label="请假理由">{{ detailData.reason || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag :type="LEAVE_STATUS_MAP[detailData.status]?.type">
            {{ enumLabel(LEAVE_STATUS_MAP, detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核意见">{{ detailData.review_note || '-' }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ formatTime(detailData.created_at) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, CircleCheck, CircleClose, View } from '@element-plus/icons-vue'
import { leaveApi } from '@/api'
import { formatTime, enumLabel } from '@/utils/format'

const LEAVE_STATUS_MAP = {
  pending: { label: '待审核', type: 'warning' },
  approved: { label: '已通过', type: 'success' },
  rejected: { label: '已驳回', type: 'danger' }
}

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, status: '', keyword: '' })

async function loadList() {
  loading.value = true
  try {
    const res = await leaveApi.teacherList({ ...query })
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
    console.error('Load leave list failed:', e)
    ElMessage.error('加载请假列表失败')
    list.value = []
  } finally {
    loading.value = false
  }
}
function reload() { query.pageNum = 1; loadList() }
function resetQuery() { query.status = ''; query.keyword = ''; reload() }

const reviewVisible = ref(false)
const reviewApprove = ref(true)
const reviewNote = ref('')
const reviewing = ref(false)
let reviewRow = null

function onReview(row, approve) {
  reviewRow = row
  reviewApprove.value = approve
  reviewNote.value = ''
  reviewVisible.value = true
}

async function submitReview() {
  if (!reviewApprove.value && !reviewNote.value) {
    ElMessage.warning('请填写驳回原因')
    return
  }
  reviewing.value = true
  try {
    await leaveApi.review({ id: reviewRow.id, approve: reviewApprove.value, note: reviewNote.value })
    ElMessage.success(reviewApprove.value ? '已通过' : '已驳回')
    reviewVisible.value = false
    loadList()
  } catch (e) {
    console.error('Leave review failed:', e)
    ElMessage.error('审核操作失败')
  } finally {
    reviewing.value = false
  }
}

// ─── 详情 ───
const detailVisible = ref(false)
const detailData = ref({})

async function openDetail(row) {
  detailVisible.value = true
  detailData.value = {}
  try {
    const res = await leaveApi.detail({ id: row.id })
    detailData.value = res.data || row
  } catch {
    detailData.value = row
  }
}

onMounted(loadList)
</script>

<style scoped lang="scss">
.table-wrap { padding: 12px 16px 16px; }
.muted { color: #b5bec6; }
</style>
