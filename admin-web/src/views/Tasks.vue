<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">签到任务</h2>
        <p class="page-desc">查看全平台签到任务、详情统计与状态管理</p>
      </div>
    </div>

    <div class="tq-card filter-card">
      <div class="toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="搜索任务名称 / 课程"
          :prefix-icon="Search"
          clearable
          style="width: 240px"
          @keyup.enter="reload"
          @clear="reload"
        />
        <el-select v-model="query.status" placeholder="任务状态" clearable style="width: 140px" @change="reload">
          <el-option label="未开始" value="pending" />
          <el-option label="进行中" value="active" />
          <el-option label="已结束" value="ended" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
        <div class="spacer" />
        <el-button type="primary" :icon="Plus" @click="openAdd">创建任务</el-button>
      </div>
    </div>

    <div class="tq-card table-wrap">
      <el-table :data="list" v-loading="loading" stripe empty-text="暂无签到任务">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="任务名称" min-width="160">
          <template #default="{ row }">{{ row.title || row.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="course" label="课程" min-width="120">
          <template #default="{ row }">{{ row.course || row.course_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="teacher_name" label="发布老师" min-width="110">
          <template #default="{ row }">{{ row.teacher_name || row.teacher || '-' }}</template>
        </el-table-column>
        <el-table-column label="签到码" width="110">
          <template #default="{ row }">
            <el-tag v-if="row.code || row.checkin_code" type="primary" effect="plain">
              {{ row.code || row.checkin_code }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="TASK_STATUS_MAP[row.status]?.type">
              {{ enumLabel(TASK_STATUS_MAP, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="160">
          <template #default="{ row }">{{ formatTime(row.created_at || row.create_time) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="warning" :icon="Stamp" @click="openMark(row)">标记</el-button>
            <el-button
              v-if="row.status === 'active'"
              link type="danger" :icon="CircleClose" @click="onEnd(row)"
            >结束</el-button>
            <el-button link type="danger" :icon="Delete" @click="onDel(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="loadList"
          @size-change="reload"
        />
      </div>
    </div>

    <!-- 创建/编辑任务弹窗 -->
    <el-dialog v-model="formVisible" :title="isEdit ? '编辑任务' : '创建签到任务'" width="560px" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="96px">
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="form.title" placeholder="如 第三周课前签到" />
        </el-form-item>
        <el-form-item label="课程名称" prop="course_name">
          <el-input v-model="form.course_name" placeholder="如 高等数学" />
        </el-form-item>
        <el-form-item label="任务类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="single">单次</el-radio>
            <el-radio value="course">课程系列</el-radio>
            <el-radio value="long">长期</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="签到方式" prop="checkin_method">
          <el-radio-group v-model="form.checkin_method">
            <el-radio value="code">签到码</el-radio>
            <el-radio value="gps">GPS定位</el-radio>
            <el-radio value="face">人脸识别</el-radio>
            <el-radio value="both">定位+人脸</el-radio>
            <el-radio value="text">文字打卡</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="form.checkin_method === 'code'" label="签到码">
          <el-input v-model="form.checkin_code" placeholder="自定义签到码" />
        </el-form-item>
        <el-form-item v-if="form.checkin_method === 'text'" label="打卡要求">
          <el-input v-model="form.checkin_requirement" type="textarea" :rows="3" placeholder="请输入打卡要求，如：描述今天学习的内容，不少于10个字" />
        </el-form-item>
        <el-form-item label="目标班级">
          <el-input v-model="form.target_class" placeholder="如 软件2101（选填）" />
        </el-form-item>
        <el-form-item label="关联教室">
          <el-select
            v-model="form.classroom_ids"
            multiple
            filterable
            placeholder="选择教室（可多选）"
            style="width: 100%"
          >
            <el-option
              v-for="item in classroomOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.checkin_method === 'gps' || form.checkin_method === 'both'" label="围栏范围">
          <el-select v-model="form.location_radius" style="width: 100%">
            <el-option :label="50" :value="50" />
            <el-option :label="100" :value="100" />
            <el-option :label="200" :value="200" />
            <el-option :label="300" :value="300" />
            <el-option :label="500" :value="500" />
          </el-select>
          <span style="color: #9ca3af; font-size: 12px; margin-left: 8px">米</span>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker v-model="form.start_time" type="datetime" placeholder="选择开始时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker v-model="form.end_time" type="datetime" placeholder="选择结束时间" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="onSubmit">{{ isEdit ? '保存' : '创建' }}</el-button>
      </template>
    </el-dialog>

    <!-- 手动标记弹窗 -->
    <el-dialog v-model="markVisible" title="手动标记签到状态" width="420px">
      <el-form :model="markForm" label-width="80px">
        <el-form-item label="学生ID">
          <el-input v-model.number="markForm.student_id" placeholder="输入学生ID" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="markForm.status" style="width: 100%">
            <el-option label="已签" value="checked" />
            <el-option label="迟到" value="late" />
            <el-option label="缺勤" value="absent" />
            <el-option label="请假" value="leave" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="markForm.note" type="textarea" :rows="2" placeholder="选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="markVisible = false">取消</el-button>
        <el-button type="primary" :loading="marking" @click="submitMark">确认标记</el-button>
      </template>
    </el-dialog>

    <!-- 任务详情 + 统计 -->
    <el-drawer v-model="detailVisible" title="签到任务详情" size="460px">
      <div v-loading="detailLoading">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="任务名称">
            {{ detail.title || detail.name || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="课程">{{ detail.course_name || detail.course || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发布老师">
            {{ detail.teacher_name || detail.teacher || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="签到码">
            {{ detail.code || detail.checkin_code || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="TASK_STATUS_MAP[detail.status]?.type">
              {{ enumLabel(TASK_STATUS_MAP, detail.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatTime(detail.created_at || detail.create_time) }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="stat-title">签到统计</div>
        <el-row :gutter="10">
          <el-col :span="6">
            <div class="mini-stat" style="--c: #22c55e">
              <div class="num">{{ realtimeStat.signed_count ?? stat.checked_count ?? 0 }}</div>
              <div class="lbl">已签</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="mini-stat" style="--c: #f59e0b">
              <div class="num">{{ realtimeStat.late_count ?? stat.late_count ?? 0 }}</div>
              <div class="lbl">迟到</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="mini-stat" style="--c: #ef4444">
              <div class="num">{{ realtimeStat.absent_count ?? stat.absent_count ?? 0 }}</div>
              <div class="lbl">缺勤</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="mini-stat" style="--c: #6366f1">
              <div class="num">{{ realtimeStat.leave_count ?? 0 }}</div>
              <div class="lbl">请假</div>
            </div>
          </el-col>
        </el-row>

        <div class="stat-info-row">
          <div class="stat-info-item">
            <span class="stat-info-label">总人数</span>
            <span class="stat-info-value">{{ realtimeStat.total_students ?? '-' }}</span>
          </div>
          <div class="stat-info-item">
            <span class="stat-info-label">已签到</span>
            <span class="stat-info-value" style="color: #22c55e">{{ realtimeStat.signed_count ?? '-' }}</span>
          </div>
          <div class="stat-info-item">
            <span class="stat-info-label">未签到</span>
            <span class="stat-info-value" style="color: #ef4444">{{ realtimeStat.unsigned_count ?? '-' }}</span>
          </div>
        </div>

        <div class="stat-actions">
          <el-button type="primary" :icon="Download" @click="onExportTask">导出签到明细</el-button>
          <el-button type="warning" :icon="Stamp" @click="openMarkFromDetail">补签</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Edit, Delete, CircleClose, Plus, Stamp, Download } from '@element-plus/icons-vue'
import { taskApi, statsApi, classroomApi } from '@/api'
import { TASK_STATUS_MAP, enumLabel, formatTime, downloadText } from '@/utils/format'

// ─── 教室选项 ───
const classroomOptions = ref([])
async function loadClassrooms() {
  try {
    const res = await classroomApi.list({ pageNum: 1, pageSize: 100 })
    classroomOptions.value = res.data || []
  } catch { /* ignore */ }
}

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, status: '', keyword: '' })

async function loadList() {
  loading.value = true
  try {
    const res = await taskApi.list({ ...query })
    list.value = res.data || []
    total.value = res.totalNum ?? list.value.length
  } finally {
    loading.value = false
  }
}
function reload() { query.pageNum = 1; loadList() }
function resetQuery() { query.keyword = ''; query.status = ''; reload() }

// ─── 创建/编辑任务 ───
const formVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()
const defaultForm = () => ({
  id: null, title: '', course_name: '', type: 'single',
  checkin_method: 'code', checkin_code: '', checkin_requirement: '', target_class: '',
  classroom_ids: [], location_radius: 200,
  start_time: '', end_time: ''
})
const form = reactive(defaultForm())
const formRules = {
  title: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  course_name: [{ required: true, message: '请输入课程名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
  checkin_method: [{ required: true, message: '请选择签到方式', trigger: 'change' }]
}

function openAdd() {
  isEdit.value = false
  Object.assign(form, defaultForm())
  formVisible.value = true
}
function openEdit(row) {
  isEdit.value = true
  Object.assign(form, defaultForm(), {
    id: row.id,
    title: row.title || row.name || '',
    course_name: row.course_name || row.course || '',
    checkin_code: row.checkin_code || row.code || '',
    end_time: row.end_time || '',
    classroom_ids: row.classroom_ids || [],
    location_radius: row.location_radius || 200
  })
  formVisible.value = true
}
function resetForm() { formRef.value?.clearValidate() }

async function onSubmit() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      if (isEdit.value) {
        await taskApi.update({ ...form })
        ElMessage.success('修改成功')
      } else {
        await taskApi.add({ ...form })
        ElMessage.success('创建成功')
      }
      formVisible.value = false
      loadList()
    } finally {
      submitting.value = false
    }
  })
}

// ─── 手动标记 ───
const markVisible = ref(false)
const marking = ref(false)
const markForm = reactive({ task_id: null, student_id: '', status: 'checked', note: '' })

function openMark(row) {
  markForm.task_id = row.id
  markForm.student_id = ''
  markForm.status = 'checked'
  markForm.note = ''
  markVisible.value = true
}

async function submitMark() {
  if (!markForm.student_id) {
    ElMessage.warning('请输入学生ID')
    return
  }
  marking.value = true
  try {
    await taskApi.mark({ ...markForm })
    ElMessage.success('标记成功')
    markVisible.value = false
  } finally {
    marking.value = false
  }
}

// ─── 详情 ───
const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = reactive({})
const stat = reactive({})
const realtimeStat = reactive({})
const detailRowId = ref(null)

async function openDetail(row) {
  detailVisible.value = true
  detailLoading.value = true
  detailRowId.value = row.id
  Object.keys(detail).forEach((k) => delete detail[k])
  Object.keys(stat).forEach((k) => delete stat[k])
  Object.keys(realtimeStat).forEach((k) => delete realtimeStat[k])
  try {
    const res = await taskApi.view({ id: row.id })
    Object.assign(detail, res.data?.task || res.data || row)
    const s = res.data?.stats || res.data
    if (s && (s.checked_count != null || s.absent_count != null)) {
      Object.assign(stat, s)
    } else {
      const ts = await statsApi.task({ id: row.id })
      Object.assign(stat, ts.data || {})
    }
    // Load realtime stats
    try {
      const rs = await taskApi.realtimeStats({ id: row.id })
      Object.assign(realtimeStat, rs.data || {})
    } catch { /* fallback to basic stat */ }
  } catch (e) {
    Object.assign(detail, row)
  } finally {
    detailLoading.value = false
  }
}

async function onExportTask() {
  if (!detailRowId.value) return
  try {
    const res = await taskApi.exportTask({ id: detailRowId.value })
    const csv = typeof res === 'string' ? res : res?.data || JSON.stringify(res)
    downloadText(csv, `task_${detailRowId.value}_records.csv`)
    ElMessage.success('导出成功')
  } catch { /* error already handled by request interceptor */ }
}

function openMarkFromDetail() {
  if (detailRowId.value) {
    markForm.task_id = detailRowId.value
    markForm.student_id = ''
    markForm.status = 'checked'
    markForm.note = ''
    markVisible.value = true
  }
}

// ─── 结束/删除 ───
function onEnd(row) {
  ElMessageBox.confirm(`确定强制结束任务「${row.title || row.name}」吗？`, '结束任务', { type: 'warning' })
    .then(async () => { await taskApi.end({ id: row.id }); ElMessage.success('任务已结束'); loadList() })
    .catch(() => {})
}
function onDel(row) {
  ElMessageBox.confirm(`确定删除任务「${row.title || row.name}」吗？`, '删除确认', { type: 'warning' })
    .then(async () => { await taskApi.del({ id: row.id }); ElMessage.success('已删除'); loadList() })
    .catch(() => {})
}

onMounted(() => { loadList(); loadClassrooms() })
</script>

<style scoped lang="scss">
.table-wrap { padding: 12px 16px 16px; }
.stat-title { margin: 22px 0 12px; font-size: 15px; font-weight: 600; }
.mini-stat {
  text-align: center; padding: 16px 0; border-radius: 10px;
  background: color-mix(in srgb, var(--c) 12%, #fff);
  .num { font-size: 24px; font-weight: 700; color: var(--c); }
  .lbl { font-size: 13px; color: #6b7280; margin-top: 4px; }
}
.stat-info-row {
  display: flex; gap: 12px; margin-top: 16px; padding: 14px 16px;
  background: #f9fafb; border-radius: 10px;
  .stat-info-item {
    flex: 1; text-align: center;
    .stat-info-label { display: block; font-size: 12px; color: #9ca3af; margin-bottom: 4px; }
    .stat-info-value { font-size: 18px; font-weight: 700; }
  }
}
.stat-actions {
  display: flex; gap: 10px; margin-top: 20px;
}
</style>
