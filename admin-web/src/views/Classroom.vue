<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h2 class="page-title">班级管理</h2>
        <p class="page-desc">管理全平台班级与成员</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新建班级</el-button>
    </div>

    <div class="tq-card filter-card">
      <div class="toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="搜索班级名称"
          :prefix-icon="Search"
          clearable
          style="width: 240px"
          @keyup.enter="reload"
          @clear="reload"
        />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </div>

    <div class="tq-card table-wrap">
      <el-table :data="list" v-loading="loading" stripe empty-text="暂无班级">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="班级名称" min-width="150" />
        <el-table-column prop="teacher_name" label="创建教师" min-width="110">
          <template #default="{ row }">{{ row.teacher_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="member_count" label="成员数" width="90" align="center">
          <template #default="{ row }">
            <el-tag type="primary" effect="plain">{{ row.member_count ?? 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="邀请码" min-width="120">
          <template #default="{ row }">
            <span v-if="row.invite_code" class="invite-code">{{ row.invite_code }}</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="150">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="User" @click="openMembers(row)">成员</el-button>
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="warning" :icon="RefreshRight" @click="refreshCode(row)">刷新邀请码</el-button>
            <el-button link type="danger" :icon="Delete" @click="deleteClassroom(row)">删除</el-button>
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

    <!-- 新建/编辑弹窗 -->
    <el-dialog
      v-model="formVisible"
      :title="isEdit ? '编辑班级' : '新建班级'"
      width="480px"
      destroy-on-close
    >
      <el-form :model="form" label-width="80px" label-position="right">
        <el-form-item label="班级名称" required>
          <el-input v-model="form.name" placeholder="请输入班级名称" maxlength="50" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="选填" maxlength="200" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 成员管理抽屉 -->
    <el-drawer v-model="memberVisible" :title="`成员管理 — ${memberClass.name || ''}`" size="520px">
      <div v-loading="memberLoading">
        <!-- 添加成员 -->
        <div class="member-add-bar">
          <el-input
            v-model="newStudentId"
            placeholder="输入学号添加成员"
            style="width: 260px"
            @keyup.enter="addMember"
          />
          <el-button type="primary" :icon="Plus" :loading="addingMember" @click="addMember">添加</el-button>
        </div>

        <el-table :data="memberList" stripe empty-text="暂无成员" size="small">
          <el-table-column prop="student_id" label="学号" min-width="120" />
          <el-table-column prop="name" label="姓名" min-width="100">
            <template #default="{ row }">{{ row.name || row.student_name || '-' }}</template>
          </el-table-column>
          <el-table-column label="加入时间" min-width="140">
            <template #default="{ row }">{{ formatTime(row.joined_at) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button link type="danger" size="small" @click="removeMember(row)">移除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, User, RefreshRight } from '@element-plus/icons-vue'
import { classroomApi, userApi } from '@/api'
import { formatTime } from '@/utils/format'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, keyword: '' })

async function loadList() {
  loading.value = true
  try {
    const res = await classroomApi.list({ ...query })
    list.value = res.data || []
    total.value = res.totalNum ?? list.value.length
  } finally {
    loading.value = false
  }
}
function reload() { query.pageNum = 1; loadList() }
function resetQuery() { query.keyword = ''; reload() }

// ─── 新建/编辑 ───
const formVisible = ref(false)
const isEdit = ref(false)
const editId = ref(null)
const submitting = ref(false)
const form = reactive({ name: '', description: '' })

function openCreate() {
  isEdit.value = false
  editId.value = null
  form.name = ''
  form.description = ''
  formVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  editId.value = row.id
  form.name = row.name || ''
  form.description = row.description || ''
  formVisible.value = true
}

async function submitForm() {
  if (!form.name.trim()) {
    ElMessage.warning('请输入班级名称')
    return
  }
  submitting.value = true
  try {
    if (isEdit.value) {
      await classroomApi.update({ id: editId.value, name: form.name.trim(), description: form.description.trim() })
      ElMessage.success('编辑成功')
    } else {
      await classroomApi.create({ name: form.name.trim(), description: form.description.trim() })
      ElMessage.success('创建成功')
    }
    formVisible.value = false
    loadList()
  } catch (e) {
    ElMessage.error(isEdit.value ? '编辑失败' : '创建失败')
  } finally {
    submitting.value = false
  }
}

async function deleteClassroom(row) {
  try {
    await ElMessageBox.confirm(`确定要删除班级「${row.name}」吗？删除后不可恢复。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确定删除',
      cancelButtonText: '取消'
    })
    await classroomApi.del({ id: row.id })
    ElMessage.success('删除成功')
    loadList()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('删除失败')
  }
}

async function refreshCode(row) {
  try {
    await classroomApi.refreshCode({ classroom_id: row.id })
    ElMessage.success('邀请码已刷新')
    loadList()
  } catch (e) {
    ElMessage.error('刷新失败')
  }
}

// ─── 成员管理 ───
const memberVisible = ref(false)
const memberLoading = ref(false)
const memberClass = reactive({ id: null, name: '' })
const memberList = ref([])
const newStudentId = ref('')
const addingMember = ref(false)

async function openMembers(row) {
  memberClass.id = row.id
  memberClass.name = row.name
  memberVisible.value = true
  memberLoading.value = true
  memberList.value = []
  try {
    const res = await classroomApi.detail({ id: row.id })
    const data = res.data || {}
    memberList.value = data.members || []
  } catch {
    memberList.value = []
  } finally {
    memberLoading.value = false
  }
}

async function addMember() {
  const sid = newStudentId.value.trim()
  if (!sid) {
    ElMessage.warning('请输入学号')
    return
  }
  addingMember.value = true
  try {
    // 先通过学号查用户主键ID
    const userRes = await userApi.list({ pageNum: 1, pageSize: 10, keyword: sid })
    const users = userRes.data || []
    const match = users.find(u => u.student_id === sid || u.username === sid)
    if (!match) {
      ElMessage.warning('未找到该学号的学生')
      return
    }
    await classroomApi.addMember({ classroom_id: memberClass.id, student_id: match.id })
    ElMessage.success(`已添加「${match.name || sid}」`)
    newStudentId.value = ''
    const res = await classroomApi.detail({ id: memberClass.id })
    memberList.value = (res.data || {}).members || []
    loadList()
  } catch (e) {
    console.error('Add member failed:', e)
    ElMessage.error('添加失败')
  } finally {
    addingMember.value = false
  }
}

async function removeMember(row) {
  const name = row.name || row.student_name || row.student_id
  try {
    await ElMessageBox.confirm(`确定要移除成员「${name}」吗？`, '移除确认', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    await classroomApi.removeMember({ classroom_id: memberClass.id, student_id: row.student_id })
    ElMessage.success('已移除')
    memberList.value = memberList.value.filter(m => m.student_id !== row.student_id)
    loadList()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('移除失败')
  }
}

onMounted(loadList)
</script>

<style scoped lang="scss">
.table-wrap { padding: 12px 16px 16px; }
.invite-code {
  font-family: monospace;
  font-size: 13px;
  background: #f0fdf9;
  padding: 2px 8px;
  border-radius: 4px;
  color: #0f766e;
}
.text-muted { color: #999; }
.member-add-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}
</style>
