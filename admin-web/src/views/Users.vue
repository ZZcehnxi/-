<template>
  <div>
    <!-- 工具栏 -->
    <el-card class="toolbar">
      <el-row :gutter="12">
        <el-col :span="5">
          <el-input v-model="query.keyword" placeholder="搜索用户名/姓名/学号" clearable @keyup.enter="load" :prefix-icon="Search" />
        </el-col>
        <el-col :span="3">
          <el-select v-model="query.role" placeholder="角色" clearable>
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select v-model="query.status" placeholder="状态" clearable>
            <el-option label="正常" value="active" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-col>
        <el-col :span="13" style="text-align:right">
          <el-button type="primary" :icon="Search" @click="load">查询</el-button>
          <el-button type="success" :icon="Plus" @click="openAdd">新增</el-button>
          <el-button :icon="Download" @click="onExport">导出</el-button>
          <el-button type="danger" :icon="Delete" :disabled="!selected.length" @click="onBatchDel">
            批量删除({{ selected.length }})
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 表格 -->
    <el-card style="margin-top:16px">
      <el-table :data="list" v-loading="loading" @selection-change="(v) => selected = v" stripe>
        <el-table-column type="selection" width="48" />
        <el-table-column prop="id" label="ID" width="64" />
        <el-table-column prop="username" label="账号" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column label="角色" width="90">
          <template #default="{ row }">
            <el-tag :type="roleTag(row.role)" size="small">{{ roleText(row.role) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="学号/工号" width="110">
          <template #default="{ row }">{{ row.student_id || row.teacher_id || '-' }}</template>
        </el-table-column>
        <el-table-column label="班级/部门">
          <template #default="{ row }">{{ row.class_name || row.department || '-' }}</template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
              {{ row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="onDel(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination class="pager" background layout="total, prev, pager, next, sizes"
        :total="total" v-model:current-page="query.pageNum" v-model:page-size="query.pageSize"
        :page-sizes="[10, 20, 50]" @current-change="load" @size-change="load" />
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialog" :title="form.id ? '编辑用户' : '新增用户'" width="520px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="账号"><el-input v-model="form.username" :disabled="!!form.id" /></el-form-item>
        <el-form-item label="密码" v-if="!form.id"><el-input v-model="form.password" type="password" placeholder="不少于6位" /></el-form-item>
        <el-form-item label="姓名"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role">
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <template v-if="form.role === 'student'">
          <el-form-item label="学号"><el-input v-model="form.student_id" /></el-form-item>
          <el-form-item label="班级"><el-input v-model="form.class_name" /></el-form-item>
        </template>
        <template v-else-if="form.role === 'teacher'">
          <el-form-item label="工号"><el-input v-model="form.teacher_id" /></el-form-item>
          <el-form-item label="部门"><el-input v-model="form.department" /></el-form-item>
        </template>
        <el-form-item label="手机号"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="邮箱"><el-input v-model="form.email" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button type="primary" @click="onSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Delete, Download } from '@element-plus/icons-vue'
import { userApi } from '../api'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const selected = ref([])
const dialog = ref(false)
const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', role: '', status: '' })
const form = reactive({})

const roleText = (r) => ({ student: '学生', teacher: '教师', admin: '管理员' }[r] || r)
const roleTag = (r) => ({ student: '', teacher: 'warning', admin: 'danger' }[r] || '')

async function load() {
  loading.value = true
  try {
    const res = await userApi.list(query)
    if (res.code === 0) { list.value = res.data; total.value = res.totalNum }
  } finally { loading.value = false }
}

function openAdd() {
  Object.keys(form).forEach((k) => delete form[k])
  Object.assign(form, { role: 'student', password: '' })
  dialog.value = true
}
function openEdit(row) {
  Object.keys(form).forEach((k) => delete form[k])
  Object.assign(form, { ...row })
  dialog.value = true
}

async function onSubmit() {
  const res = form.id ? await userApi.update(form) : await userApi.add(form)
  if (res.code === 0) { ElMessage.success(res.message); dialog.value = false; load() }
  else ElMessage.error(res.message)
}

function onDel(row) {
  ElMessageBox.confirm(`确定删除用户「${row.name}」？`, '提示', { type: 'warning' }).then(async () => {
    const res = await userApi.del(row.id)
    if (res.code === 0) { ElMessage.success('已删除'); load() }
  })
}

function onBatchDel() {
  ElMessageBox.confirm(`确定删除选中的 ${selected.value.length} 个用户？`, '提示', { type: 'warning' }).then(async () => {
    const res = await userApi.batchDel(selected.value.map((u) => u.id))
    if (res.code === 0) { ElMessage.success(res.message); load() }
  })
}

async function onExport() {
  const ids = selected.value.map((u) => u.id)
  const resp = await userApi.batchExport(ids)
  const blob = new Blob([resp.data], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'users.csv'; a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

onMounted(load)
</script>

<style scoped>
.pager { margin-top: 16px; justify-content: flex-end; }
</style>
