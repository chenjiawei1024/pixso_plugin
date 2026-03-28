# 通用页面模板（表格页/表单页/详情页，含典型字段与完整逻辑实现）

## 注意

1. 如果是新建页面，思考下是否需要在 `src/nav.config.js` 和 `router.config.js` 下新建本页面的逻辑。
2. 水库名称和水库类型请直接复用接口 listConfigResObj、queryChildrenList，其他未知接口需要自行 mock 数据。
3. 表单页中，所有 input 类型，必须有 tips 提示。
4. 表单页中，文件不支持必填校验，不要写在 rules 里
5. 当文件上传只支持 pdf 时，使用 PureUpload，否则使用 FileSelectByClick

```vue
<template>
  <div class="pageContainer" v-loading.fullscreen="loading">
    <h-page-container>
      <h-page-content>
        <!-- 搜索区 -->
        <h-page-search ref="searchRef" :model="searchModel">
          <h-page-search-item label="水库名称" prop="reservoirId">
            <el-select v-model="searchModel.reservoirId" placeholder="请选择水库">
              <el-option label="全部" value="" />
              <el-option v-for="item in resList" :key="item.id" :label="item.objName" :value="item.id" />
            </el-select>
          </h-page-search-item>
          <h-page-search-item label="水库类型" prop="reservoirType">
            <el-select v-model="searchModel.reservoirType" placeholder="请选择类型">
              <el-option label="全部" value="" />
              <el-option v-for="item in resTypeList" :key="item.dictValue" :label="item.dictName" :value="item.dictValue" />
            </el-select>
          </h-page-search-item>
          <h-page-search-item label="名称" prop="name">
            <el-input v-model="searchModel.name" placeholder="请输入名称" />
          </h-page-search-item>
          <h-page-search-item label="时间区间" prop="timeRange">
            <el-date-picker
              v-model="searchModel.timeRange"
              type="datetimerange"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="yyyy-MM-dd HH:mm:ss"
              format="yyyy-MM-dd HH:mm:ss"
            />
          </h-page-search-item>
          <h-page-search-item label="单位" prop="unit">
            <el-input v-model="searchModel.unit" placeholder="请输入单位" />
          </h-page-search-item>
          <h-page-search-item label="备注" prop="remark">
            <el-input v-model="searchModel.remark" placeholder="请输入备注" />
          </h-page-search-item>
          <template #pageSearchAction>
            <el-button type="primary" @click="doSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </template>
        </h-page-search>
        <!-- 操作区 -->
        <h-page-action>
          <el-button type="iconButton" icon="h-icon-add" @click="toAdd">添加</el-button>
          <el-button type="iconButton" icon="h-icon-delete" :disabled="multipleSelection.length === 0" @click="del">删除</el-button>
          <el-button type="iconButton" icon="h-icon-export" :disabled="tableData.length === 0" @click="exportData">导出</el-button>
        </h-page-action>
        <!-- 表格区 -->
        <h-page-table style="width: 100%; flex: 1; overflow: hidden">
          <el-table
            ref="multipleTable"
            :data="tableData"
            show-overflow-title
            force-scroll="vertical"
            stripe
            @selection-change="handleSelectionChange"
            @sort-change="handleSortChange"
          >
            <el-table-column type="selection" />
            <el-table-column type="index" width="80" label="序号" />
            <el-table-column prop="reservoirTypeName" label="水库类型" />
            <el-table-column prop="reservoirName" label="水库名称" />
            <el-table-column prop="name" label="名称" />
            <el-table-column prop="unit" label="单位" />
            <el-table-column prop="remark" label="备注" />
            <el-table-column prop="startTime" label="开始时间" />
            <el-table-column prop="endTime" label="结束时间" />
            <!-- 【典型补充2】自定义渲染状态标签示例 -->
            <el-table-column label="鉴定结果">
              <template #default="{ row }">
                <el-tag
                  :type="row.execResult === '一类坝' ? 'success' : row.execResult === '二类坝' ? 'info' : 'warning'"
                >
                  {{ row.execResult }}
                </el-tag>
              </template>
            </el-table-column>
            <!-- // 可根据实际业务字段，灵活调整渲染逻辑和颜色 -->
            <el-table-column fixed="right" label="操作" width="180">
              <template #default="{ row }">
                <!-- 新增：PDF预览按钮，仅支持pdf文件 -->
                <el-button v-if="row.fileUrl" type="link" size="small" @click="toPreview(row)">预览</el-button>
                <!-- 新增：下载按钮，所有有文件的行都可下载 -->
                <el-button v-if="row.fileUrl" type="link" size="small" @click="toDownload(row)">下载</el-button>
                <el-button type="link" size="small" @click="toDetail(row)">详情</el-button>
                <el-button type="link" size="small" @click="toEdit(row)">编辑</el-button>
                <el-button type="link" size="small" @click="toDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            slot="pagination"
            :current-page="pageNo"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </h-page-table>
      </h-page-content>
      <!-- 抽屉：添加/编辑表单 -->
      <el-drawer
        :visible.sync="showDrawer"
        :title="drawerMode === 'detail' ? drawerTitle + '详情' : (drawerMode === 'edit' ? '编辑' + drawerTitle : '添加' + drawerTitle)"
        append-to-body
        direction="rtl"
        :wrapper-closable="false"
        :header-style="{ 'border-bottom': '1px solid rgba(0, 0, 0, 0.12)', padding: '8px 16px' }"
        :footer-style="{ 'border-top': '1px solid rgba(0, 0, 0, 0.12)', padding: '8px 16px' }"
        size="480px"
        @closed="closed"
      >
        <div class="formContainer">
          <el-form
            v-if="showDrawer"
            ref="formRef"
            label-position="top"
            class="add-form"
            :model="form"
            :rules="rules"
          >
            <el-form-item label="水库类型" prop="reservoirType">
              <el-select v-model="form.reservoirType" placeholder="请选择水库类型">
                <el-option v-for="item in resTypeList" :key="item.dictValue" :label="item.dictName" :value="item.dictValue" />
              </el-select>
            </el-form-item>
            <el-form-item label="水库名称" prop="reservoirId">
              <el-select v-model="form.reservoirId" placeholder="请选择水库名称">
                <el-option v-for="item in resList" :key="item.id" :label="item.objName" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="名称" prop="name">
              <el-input 
                v-model="form.name" 
                :maxlength="32" 
                :tips="nameTips"
                placeholder="请输入名称"
              />
            </el-form-item>
            <el-form-item label="单位" prop="unit">
              <el-input v-model="form.unit" :maxlength="64" tips="64个字符以内" placeholder="请输入单位" />
            </el-form-item>
            <el-form-item label="时间区间" prop="timeRange">
              <el-date-picker
                v-model="form.timeRange"
                type="datetimerange"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="yyyy-MM-dd HH:mm:ss"
                format="yyyy-MM-dd HH:mm:ss"
              />
            </el-form-item>
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" :rows="3" maxlength="256" placeholder="请输入备注" />
            </el-form-item>
            <!-- 文件上传示例：仅支持pdf时，推荐用PureUpload -->
            <el-form-item label="附件" prop="file">
              <div class="upload-desc">支持pdf格式，单文件100MB内</div>
              <PureUpload
                ref="fileUploadRef"
                :support-file-types="'.pdf'"
                :file-count="1"
                :file-limit-size="100"
                :show-file-list="false"
                @uploadFile="fileUploadSuccess"
              >
                <template #triggerView>
                  <el-button icon="h-icon-upload" style="margin-top: 8px">上传文件</el-button>
                </template>
              </PureUpload>
              <div v-show="form.fileName" class="upload-file-block">
                <div class="left" @click="filedonwload">
                  <i class="h-icon-attach"></i><span>{{ form.fileName }}</span>
                </div>
                <i class="h-icon-close" @click="removeFile"></i>
              </div>
            </el-form-item>

          </el-form>
        </div>
        <template #footer>
          <div style="padding: 4px 0">
            <el-button :disabled="saving" :loading="saving" type="primary" @click="confirm">确定</el-button>
            <el-button @click="cancel">取消</el-button>
          </div>
        </template>
      </el-drawer>
      <!-- 抽屉：详情 -->
      <el-drawer
        :visible.sync="showDetailDrawer"
        :title="drawerTitle + '详情'"
        append-to-body
        direction="rtl"
        :wrapper-closable="false"
        :header-style="{ 'border-bottom': '1px solid rgba(0, 0, 0, 0.12)', padding: '8px 16px' }"
        :footer-style="{ 'border-top': '1px solid rgba(0, 0, 0, 0.12)', padding: '8px 16px' }"
        size="480px"
        @closed="closedDetail"
      >
        <div class="detailContainer">
          <div class="singleRow"><span class="firstCol">水库类型</span><span class="secondCol">{{ detailData.reservoirTypeName }}</span></div>
          <div class="singleRow"><span class="firstCol">水库名称</span><span class="secondCol">{{ detailData.reservoirName }}</span></div>
          <div class="singleRow"><span class="firstCol">名称</span><span class="secondCol">{{ detailData.name }}</span></div>
          <div class="singleRow"><span class="firstCol">单位</span><span class="secondCol">{{ detailData.unit }}</span></div>
          <div class="singleRow"><span class="firstCol">备注</span><span class="secondCol">{{ detailData.remark }}</span></div>
          <div class="singleRow"><span class="firstCol">开始时间</span><span class="secondCol">{{ detailData.startTime }}</span></div>
          <div class="singleRow"><span class="firstCol">结束时间</span><span class="secondCol">{{ detailData.endTime }}</span></div>
        </div>
        <template #footer>
          <div style="padding: 4px 0">
            <el-button @click="cancelDetail">关闭</el-button>
          </div>
        </template>
      </el-drawer>
      <!-- 新增：PDF预览弹窗组件（如有PDF预览需求时可用） -->
      <DialogOfPDF :visiable="pdfVisible" @closeBigDialog="closePdfDialog">
        <template #content>
          <PdfPreview ref="pdfEL" :style="{ height: '846px' }" @pdfViewerMounted="onPdfViewerMounted" />
        </template>
      </DialogOfPDF>
    </h-page-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Message, MessageBox } from 'hui'
import PureUpload from '@/pages/dangerManagement/PureUpload.vue'
import { listConfigResObj, queryChildrenList } from '@/api/common'
import { queryPage, queryPlanPage, add, batchDelete, updateDetail } from '@/api/practicalExercises'
import DialogOfPDF from '@/components/common/DialogOfPDF.vue'
import PdfPreview from '@/components/common/PdfPreview.vue'

const resList = ref([])
const resTypeList = ref([])
const searchModel = reactive({
  reservoirId: '',
  reservoirType: '',
  name: '',
  timeRange: [],
  unit: '',
  remark: ''
})
const pageNo = ref(1)
const pageSize = ref(20)
const total = ref(0)
const tableData = ref([])
const multipleSelection = ref([])
const showDrawer = ref(false)
const isEdit = ref(false)
const form = ref({
  reservoirId: '',
  reservoirType: '',
  name: '',
  timeRange: [],
  unit: '',
  remark: '',
  // 文件字段，单文件可用file，多文件可用fileList
  file: null,
  fileName: '', // 新增：用于存储文件名
  fileUrl: '' // 新增：用于存储文件URL
})
const rules = {
  reservoirId: [{ required: true, message: '请选择水库名称', trigger: 'change,blur' }],
  reservoirType: [{ required: true, message: '请选择水库类型', trigger: 'change,blur' }],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { pattern: /^[^'\/\\:\*\?"<>\|]{1,32}$/, message: "1-32个字符，不能包含 ' / \\ : * ? \" < > | 这些特殊字符。", trigger: 'blur' }
  ],
  timeRange: [{ type: 'array', required: true, message: '请选择时间区间', trigger: 'change,blur' }],
  // 文件不支持必填校验，不要写在 rules 里
  // file: [{ required: true, message: '请上传附件', trigger: 'change,blur' }],
  unit: [
    { max: 64, message: '单位最多64个字符', trigger: 'blur' }
  ]
}
const formRef = ref(null)
const saving = ref(false)
const drawerTitle = ref('记录')
const showDetailDrawer = ref(false)
const detailData = ref({})
const drawerMode = ref('add') // 【典型补充8】'add' | 'edit' | 'detail'

// 文件上传相关参数
const fileUploadRef = ref(null)
const fileUploadSuccess = (file) => {
  form.value.fileName = file.fileName
  form.value.fileUrl = transfileUrl(file.fileUrl)
}
const removeFile = () => {
  fileUploadRef.value.removeFile({ name: form.value.fileName })
  form.value.fileName = ''
  form.value.fileUrl = ''
}
const filedonwload = () => {
  const link = document.createElement('a')
  link.href = form.value.fileUrl
  link.download = form.value.fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
function transfileUrl(fileUrl) {
  return `/vrevb-web/basic/file/downloadPic?url=${encodeURIComponent(fileUrl)}`
}

// 新增：PDF预览相关逻辑
const pdfVisible = ref(false)
const pdfUrl = ref('')
const pdfEL = ref(null)
const toPreview = (row) => {
  if (row.fileUrl && row.fileName.endsWith('.pdf')) {
    pdfUrl.value = row.fileUrl
    pdfVisible.value = true
    nextTick(() => {
      pdfEL.value?.toPreview(pdfUrl.value)
    })
  } else {
    Message({ type: 'warning', message: '当前文件不可预览，请下载查看' })
  }
}
const closePdfDialog = () => {
  pdfVisible.value = false
}
const onPdfViewerMounted = () => {}

// 新增：下载方法，表格和表单区都可复用
const toDownload = (row) => {
  loading.value = true // 开始loading
  const link = document.createElement('a')
  link.href = row.fileUrl
  link.download = row.fileName || (row.fileUrl && row.fileUrl.split('/').pop())
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  // 模拟下载过程，1秒后关闭loading
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

const loading = ref(false)
const nameTips = `1-32个字符，不能包含 ' / \\ : * ? \" < > | 这些特殊字符。`

onMounted(() => {
  // 查询水库列表
  getResList()
  // 查询水库类型
  getResTypeList()
  doSearch()
})

async function getResList() {
  const { data } = await listConfigResObj()
  resList.value = data || []
}
async function getResTypeList() {
  const { data } = await queryChildrenList({
    dictCode: 'dict_reservoir_type',
  })
  resTypeList.value = data || []
}

function doSearch() {
  pageNo.value = 1
  queryTableList()
}
function handleReset() {
  Object.keys(searchModel).forEach(k => (searchModel[k] = Array.isArray(searchModel[k]) ? [] : ''))
  doSearch()
}
function handleSizeChange(size) {
  pageSize.value = size
  queryTableList()
}
function handleCurrentChange(page) {
  pageNo.value = page
  queryTableList()
}
function handleSelectionChange(val) {
  multipleSelection.value = val
}
function handleSortChange({ column, prop, order }) {
  // 【典型补充7】排序处理逻辑，可根据prop和order实现后端/前端排序
  // 例如：order为'ascending'或'descending'
  queryTableList()
}
function toAdd() {
  drawerMode.value = 'add' // 【典型补充8】
  isEdit.value = false
  showDrawer.value = true
  form.value = {
    reservoirId: '',
    reservoirType: '',
    name: '',
    timeRange: [],
    unit: '',
    remark: '',
    file: null,
    fileName: '',
    fileUrl: ''
  }
}
function toEdit(row) {
  drawerMode.value = 'edit' // 【典型补充8】
  isEdit.value = true
  showDrawer.value = true
  form.value = { ...row, timeRange: [row.startTime, row.endTime], fileName: row.fileUrl ? row.fileUrl.split('/').pop() : '', fileUrl: row.fileUrl }
}
function toDetail(row) {
  drawerMode.value = 'detail' // 【典型补充8】
  showDetailDrawer.value = true
  detailData.value = { ...row }
}
function toDelete(row) {
  MessageBox.confirm('此操作将永久删除该数据，是否继续执行？', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  })
    .then(async () => {
      loading.value = true
      // await batchDelete({ ids: [row.id] })
      loading.value = false
      Message.success('删除成功')
      doSearch()
    })
}
function del() {
  if (!multipleSelection.value.length) {
    Message({ type: 'warning', message: '请先选择需要删除的数据' })
    return
  }
  MessageBox.confirm(`此操作将永久删除选中的${multipleSelection.value.length}条数据，是否继续执行?`, {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  })
    .then(async () => {
      loading.value = true
      // await batchDelete({ ids: multipleSelection.value.map(i => i.id) })
      loading.value = false
      Message.success('批量删除成功')
      doSearch()
    })
}
// 导出功能增加loading和异常处理
function exportData() {
  loading.value = true
  try {
    // 参考实际接口和参数调整
    let a = document.createElement('a')
    let startTime = (searchModel.timeRange[0]) || ''
    let endTime = (searchModel.timeRange[1]) || ''
    const params = encodeURIComponent(
      JSON.stringify({
        name: searchModel.name,
        reservoirId: searchModel.reservoirId ? [searchModel.reservoirId] : '',
        reservoirType: searchModel.reservoirType,
        startTime: startTime,
        endTime: endTime,
        unit: searchModel.unit,
        remark: searchModel.remark
      })
    )
    let url = `/api/export?param=${params}` // 请根据实际后端接口调整
    a.download = true
    a.href = url
    a.click()
    setTimeout(() => {
      loading.value = false
      Message.success('导出成功！')
    }, 2000)
  } catch (e) {
    loading.value = false
    Message.error('导出失败，请重试！')
  }
}
function confirm() {
  formRef.value.validate(async valid => {
    if (valid) {
      loading.value = true
      saving.value = true
      try {
        // 提交表单数据，包含文件信息
        // await addOrUpdate({ ...form.value })
        Message.success('保存成功')
        showDrawer.value = false
        doSearch()
      } finally {
        saving.value = false
        loading.value = false
      }
    }
  })
}
function cancel() {
  showDrawer.value = false
}
function closed() {
  // 【典型补充9】关闭弹窗时重置表单内容
  form.value = {
    reservoirId: '',
    reservoirType: '',
    name: '',
    timeRange: [],
    unit: '',
    remark: '',
    file: null,
    fileName: '',
    fileUrl: ''
  }
  // 其他需要重置的内容也可在此处补充
}
function cancelDetail() {
  showDetailDrawer.value = false
}
function closedDetail() {}
function queryTableList() {
  // const params = { ...searchModel, pageNo: pageNo.value, pageSize: pageSize.value }
  // const { data } = await fetchTableData(params)
  // tableData.value = data.list || []
  // total.value = data.total
  // 示例数据：
  tableData.value = [
    {
      id: '1',
      reservoirTypeName: '大型',
      reservoirName: '水库A',
      name: '演练1',
      unit: '单位A',
      remark: '备注A',
      startTime: '2024-01-01 10:00:00',
      endTime: '2024-01-01 12:00:00',
      fileUrl: 'http://example.com/file1.pdf', // 示例文件URL
      execResult: '一类坝' // 新增：用于自定义渲染
    },
    {
      id: '2',
      reservoirTypeName: '中型',
      reservoirName: '水库B',
      name: '演练2',
      unit: '单位B',
      remark: '备注B',
      startTime: '2024-02-01 10:00:00',
      endTime: '2024-02-01 12:00:00',
      fileUrl: 'http://example.com/file2.pdf', // 示例文件URL
      execResult: '二类坝' // 新增：用于自定义渲染
    },
  ]
  total.value = 2
}
</script>

<style lang="less" scoped>
.pageContainer {
  width: 100%;
  height: 100%;
}
.formContainer {
  width: 100%;
  height: 100%;
  padding-bottom: 24px;
}
.detailContainer {
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: #fff;
  .singleRow {
    min-height: 40px;
    display: flex;
    .firstCol {
      width: 120px;
      padding-left: 16px;
      display: flex;
      align-items: center;
      background: #f5f5f5;
      color: rgba(0,0,0,0.7);
      font-size: 14px;
      font-weight: 400;
    }
    .secondCol {
      flex: 1;
      padding-left: 16px;
      display: flex;
      align-items: center;
      color: rgba(0,0,0,0.7);
      font-size: 14px;
      font-weight: 400;
      line-height: 24px;
      background: #fff;
    }
  }
}
</style>
