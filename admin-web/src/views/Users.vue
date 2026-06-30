<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">用户管理</h2>
        <p class="page-desc">管理全平台学生、教师与管理员账号</p>
      </div>
    </div>

    <!-- 筛选工具栏 -->
    <div class="tq-card filter-card">
      <div class="toolbar">
      <el-input
        v-model="query.keyword"
        placeholder="搜索账号 / 姓名 / 学号"
        :prefix-icon="Search"
        clearable
        style="width: 240px"
        @keyup.enter="reload"
        @clear="reload"
      />
      <el-select v-model="query.role" placeholder="角色" clearable style="width: 130px" @change="reload">
        <el-option label="学生" value="student" />
        <el-option label="老师" value="teacher" />
        <el-option label="管理员" value="admin" />
      </el-select>
      <el-select v-model="query.status" placeholder="状态" clearable style="width: 120px" @change="reload">
        <el-option label="正常" value="active" />
        <el-option label="禁用" value="disabled" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
      <el-button :icon="Refresh" @click="resetQuery">重置</el-button>

      <div class="spacer" />

      <el-button type="primary" :icon="Plus" @click="openAdd">新增用户</el-button>
      <el-button :icon="Upload" @click="importVisible = true">导入</el-button>
      <el-button :icon="Download" @click="onExport">导出</el-button>
      </div>
    </div>

    <!-- 批量操作条 -->
    <transition name="el-fade-in">
      <div v-if="selection.length" class="batch-bar tq-card">
        <span>已选 <b>{{ selection.length }}</b> 项</span>
        <el-button size="small" type="success" plain @click="onBatchStatus('active')">批量启用</el-button>
        <el-button size="small" type="info" plain @click="onBatchStatus('disabled')">批量禁用</el-button>
        <el-button size="small" type="danger" plain :icon="Delete" @click="onBatchDel">批量删除</el-button>
      </div>
    </transition>

    <!-- 表格 -->
    <div class="tq-card table-wrap">
      <el-table
        :data="list"
        v-loading="loading"
        stripe
        @selection-change="(v) => (selection = v)"
        empty-text="暂无用户数据"
      >
        <el-table-column type="selection" width="48" />
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="账号" min-width="120" />
        <el-table-column prop="name" label="姓名" min-width="100" />
        <el-table-column label="角色" width="90">
          <template #default="{ row }">
            <el-tag :type="ROLE_MAP[row.role]?.type" effect="light">
              {{ roleLabel(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="student_id" label="学号" min-width="110">
          <template #default="{ row }">{{ row.student_id || '-' }}</template>
        </el-table-column>
        <el-table-column prop="class_name" label="班级" min-width="110">
          <template #default="{ row }">{{ row.class_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" min-width="120">
          <template #default="{ row }">{{ row.phone || '-' }}</template>
        </el-table-column>
        <el-table-column label="人脸状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.face_status && row.face_status !== 'none'" :type="FACE_STATUS_MAP[row.face_status]?.type" effect="light" size="small">
              {{ enumLabel(FACE_STATUS_MAP, row.face_status) }}
            </el-tag>
            <span v-else class="muted">未录入</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 'active'"
              @change="(v) => toggleStatus(row, v)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="onDel(row)">删除</el-button>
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

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="520px"
      @close="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="84px">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" :disabled="isEdit" placeholder="登录账号" />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="初始密码" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="真实姓名" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-radio-group v-model="form.role">
            <el-radio value="student">学生</el-radio>
            <el-radio value="teacher">老师</el-radio>
            <el-radio value="admin">管理员</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 学生专属字段 -->
        <template v-if="form.role === 'student'">
          <el-form-item label="学号">
            <el-input v-model="form.student_id" placeholder="学号" />
          </el-form-item>
          <el-form-item label="班级">
            <el-input v-model="form.class_name" placeholder="如 软件2101" />
          </el-form-item>
        </template>
        <!-- 老师专属字段 -->
        <template v-if="form.role === 'teacher'">
          <el-form-item label="工号">
            <el-input v-model="form.teacher_id" placeholder="教师工号" />
          </el-form-item>
          <el-form-item label="院系">
            <el-input v-model="form.department" placeholder="所属院系" />
          </el-form-item>
        </template>

        <el-form-item label="手机号">
          <el-input v-model="form.phone" placeholder="选填" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="选填" />
        </el-form-item>
        <el-form-item v-if="isEdit" label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="active">正常</el-radio>
            <el-radio value="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="onSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 导入弹窗（文件上传） -->
    <el-dialog v-model="importVisible" title="导入用户（CSV）" width="520px">
      <el-alert
        type="info"
        :closable="false"
        show-icon
        title="CSV 表头示例：username,password,name,role,student_id,class_name,phone,email"
        style="margin-bottom: 14px"
      />
      <el-upload
        drag
        action="#"
        :auto-upload="false"
        :limit="1"
        accept=".csv,.txt"
        :on-change="onFileChange"
        :on-exceed="onExceed"
      >
        <el-icon class="upload-icon"><UploadFilled /></el-icon>
        <div class="el-upload__text">将 CSV 文件拖到此处，或<em>点击选择</em></div>
        <template #tip>
          <div class="el-upload__tip">仅支持 .csv 文件，第一行为表头</div>
        </template>
      </el-upload>

      <el-input
        v-if="importCsv"
        v-model="importCsv"
        type="textarea"
        :rows="5"
        style="margin-top: 12px"
        placeholder="文件内容预览（可手动编辑）"
      />

      <template #footer>
        <el-button @click="importVisible = false">取消</el-button>
        <el-button type="primary" :loading="importing" :disabled="!importCsv" @click="onImport">
          开始导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Refresh, Plus, Upload, Download, Edit, Delete, UploadFilled
} from '@element-plus/icons-vue'
import { userApi } from '@/api'
import { ROLE_MAP, FACE_STATUS_MAP, roleLabel, enumLabel, downloadText } from '@/utils/format'

// ---------- 列表 ----------
const loading = ref(false)
const list = ref([])
const total = ref(0)
const selection = ref([])
const query = reactive({
  pageNum: 1,
  pageSize: 10,
  keyword: '',
  role: '',
  status: ''
})

async function loadList() {
  loading.value = true
  try {
    const res = await userApi.list({ ...query })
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
  query.keyword = ''
  query.role = ''
  query.status = ''
  reload()
}

// ---------- 新增 / 编辑 ----------
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()
const defaultForm = () => ({
  id: null,
  username: '',
  password: '',
  name: '',
  role: 'student',
  student_id: '',
  class_name: '',
  teacher_id: '',
  department: '',
  phone: '',
  email: '',
  status: 'active'
})
const form = reactive(defaultForm())

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入初始密码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

function openAdd() {
  isEdit.value = false
  Object.assign(form, defaultForm())
  dialogVisible.value = true
}
function openEdit(row) {
  isEdit.value = true
  Object.assign(form, defaultForm(), row)
  dialogVisible.value = true
}
function resetForm() {
  formRef.value?.clearValidate()
}

async function onSubmit() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      if (isEdit.value) {
        await userApi.update({ ...form })
        ElMessage.success('修改成功')
      } else {
        await userApi.add({ ...form })
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      loadList()
    } finally {
      submitting.value = false
    }
  })
}

// ---------- 单行操作 ----------
async function toggleStatus(row, val) {
  const status = val ? 'active' : 'disabled'
  try {
    await userApi.update({ id: row.id, status })
    row.status = status
    ElMessage.success(val ? '已启用' : '已禁用')
  } catch (e) {
    /* 失败不改本地状态 */
  }
}
function onDel(row) {
  ElMessageBox.confirm(`确定删除用户「${row.name || row.username}」吗？`, '删除确认', {
    type: 'warning'
  })
    .then(async () => {
      await userApi.del({ id: row.id })
      ElMessage.success('已删除')
      loadList()
    })
    .catch(() => {})
}

// ---------- 批量操作 ----------
function selectedIds() {
  return selection.value.map((r) => r.id)
}
function onBatchDel() {
  ElMessageBox.confirm(`确定删除选中的 ${selection.value.length} 个用户吗？`, '批量删除', {
    type: 'warning'
  })
    .then(async () => {
      await userApi.batchDel({ ids: selectedIds() })
      ElMessage.success('批量删除成功')
      loadList()
    })
    .catch(() => {})
}
async function onBatchStatus(status) {
  await userApi.batchUpdate({ ids: selectedIds(), status })
  ElMessage.success(status === 'active' ? '已批量启用' : '已批量禁用')
  loadList()
}

// ---------- 导出 ----------
async function onExport() {
  const ids = selectedIds()
  // 后端要求 ids 至少 1 项；未选中时直接前端全量导出，不发会 422 的空请求
  if (!ids.length) {
    fallbackExport()
    return
  }
  try {
    const res = await userApi.batchExport({ ids })
    // 后端可能返回 { csv } 或直接字符串
    const csv = res?.data?.csv ?? res?.data ?? res
    if (typeof csv === 'string') {
      downloadText(csv, `用户导出_${stamp()}.csv`)
      ElMessage.success('导出成功')
    } else {
      fallbackExport()
    }
  } catch (e) {
    fallbackExport()
  }
}
function fallbackExport() {
  const useSelection = selection.value.length > 0
  const data = useSelection ? selection.value : list.value
  const header = ['ID', '账号', '姓名', '角色', '学号', '班级', '手机号', '邮箱', '状态']
  const rows = data.map((u) =>
    [u.id, u.username, u.name, roleLabel(u.role), u.student_id, u.class_name, u.phone, u.email, u.status]
      .map((v) => `"${v ?? ''}"`)
      .join(',')
  )
  downloadText([header.join(','), ...rows].join('\n'), `用户导出_${stamp()}.csv`)
  ElMessage.success(useSelection ? '已导出选中用户' : '已导出当前页用户')
}

// ---------- 导入（文件上传） ----------
const importVisible = ref(false)
const importing = ref(false)
const importCsv = ref('')

function onFileChange(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    importCsv.value = e.target.result
  }
  reader.readAsText(file.raw, 'utf-8')
}
function onExceed() {
  ElMessage.warning('只能上传一个文件，请先移除已选文件')
}
async function onImport() {
  importing.value = true
  try {
    const res = await userApi.batchInport({ csv: importCsv.value })
    ElMessage.success(res?.message || '导入成功')
    importVisible.value = false
    importCsv.value = ''
    reload()
  } finally {
    importing.value = false
  }
}

function stamp() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`
}

onMounted(loadList)
</script>

<style scoped lang="scss">
.batch-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #5b6478;
}
.batch-bar b {
  color: var(--tq-primary);
}
.table-wrap {
  padding: 12px 16px 16px;
}
.upload-icon {
  font-size: 46px;
  color: #c0c4cc;
}
</style>
