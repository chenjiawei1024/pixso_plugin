<template>
  <h-page-container>
    <!--内部注释：面包屑，必须存在 -->
    <h-page-header slot="pageHeader" :breadcrumb="i18nBreadcrumb" />
    <h-layout>
      <!--内部注释：左侧树，用户不需要的话可以删除 -->
      <h-page-sidebar width="300px">
        <!-- <TreeComponent @currentChange="handleTreeChange"></TreeComponent> -->
      </h-page-sidebar>
      <!--内部注释：右侧内容区，必须存在 -->
      <h-page-content flex>
        <h-layout>
          <!--内部注释：页面头部，一般用于页面的 tab 切换，可根据用户需求调整，用户没有指定需要就默认删除 -->
          <h-layout-header>
            <el-tabs v-model="activeTab" class="page-tabs" @tab-click="searchPage">
              <el-tab-pane name="1" label="待处理" />
              <el-tab-pane name="2" label="已完成" />
              <el-tab-pane name="3" label="已取消" />
            </el-tabs>
            <!--内部注释：搜索栏，用户不需要的话可以删除 -->
            <h-page-search ref="search" :model="search">
              <!--内部注释：搜索项，需要根据用户需求进行调整 -->
              <h-page-search-item label="名称" prop="name">
                <el-input v-model="search.name" placeholder="请输入名称" maxlength="32" clearable />
              </h-page-search-item>
              <h-page-search-item label="类型" prop="type">
                <el-select v-model="search.type" placeholder="请选择类型" clear>
                  <el-option
                    v-for="item in typeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </h-page-search-item>
              <h-page-search-item label="创建时间" prop="timeRange">
                <el-date-picker
                  clearable
                  v-model="search.timeRange"
                  type="datetimerange"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  format="yyyy-MM-dd HH:mm:ss"
                  :default-time="['00:00:00', '23:59:59']"
                />
              </h-page-search-item>
              <!--内部注释：搜索按钮 -->
              <template slot="pageSearchAction">
                <el-button type="primary" @click="getFirstPage">查询</el-button>
                <el-button @click="handleReset">重置</el-button>
              </template>
            </h-page-search>

            <!--内部注释：操作按钮，根据用户需求进行调整 -->
            <h-page-action>
              <!--内部注释：添加按钮 -->
              <el-button type="iconButton" icon="h-icon-add" @click="handleAdd">新增</el-button>
              <!--内部注释：删除按钮 -->
              <el-button
                type="iconButton"
                icon="h-icon-delete"
                @click="handleBatchDelete"
                :disabled="selectedList.length === 0"
              >
                删除
              </el-button>
              <!--内部注释：导入按钮 -->
              <el-upload
                class="import-btn"
                ref="upload"
                :action="uploadOption.action"
                :headers="uploadOption.headers"
                :before-upload="beforeUpload"
                :on-success="uploadSuccess"
                :on-error="uploadError"
                accept=".zip,.xlsx"
                name="file"
                :show-file-list="false"
              >
                <el-button type="iconButton" icon="h-icon-import" :loading="uploadLoading">
                  导入
                </el-button>
              </el-upload>
              <!--内部注释：导出按钮 -->
              <el-dropdown class="export-dropdown" @command="exportData">
                <el-button type="iconButton" icon="h-icon-export">导出</el-button>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item command="all">全部导出</el-dropdown-item>
                  <el-dropdown-item command="part" :disabled="!selectedList.length">
                    选中导出
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </h-page-action>
          </h-layout-header>
          <!--内部注释：页面内容区，必须存在 -->
          <h-page-content overflow style="padding: 0">
            <!--内部注释：表格区，必须存在 -->
            <h-page-table style="height: 100%" full class="custom-table" :scrollbar-affix="false">
              <el-table
                v-loading="loading"
                force-scroll
                stripe
                :data="tableData"
                @selection-change="handleSelectionChange"
              >
                <h-empty slot="empty" />
                <!--内部注释：表格项，需要根据用户需求进行调整 -->
                <el-table-column type="selection" width="55" />
                <el-table-column
                  v-for="column in tableColumns"
                  :key="column.prop"
                  :prop="column.prop"
                  :label="column.label"
                  :width="column.width"
                >
                  <template slot-scope="scope">
                    <!--内部注释：针对特殊列表项进行处理，根据用户需求进行调整 -->
                    <span v-if="column.prop === 'name'">
                      <span class="name-item">{{ scope.row.name }}</span>
                      <span v-if="scope.row.status === '1'" class="status-normal">正常</span>
                      <span v-else-if="scope.row.status === '2'" class="status-warning">警告</span>
                      <span v-else-if="scope.row.status === '3'" class="status-error">错误</span>
                    </span>
                    <span v-else-if="column.prop === 'type'">
                      {{ getTypeName(scope.row.type) }}
                    </span>
                    <el-tag
                      v-else-if="column.prop === 'status'"
                      :type="getStatusType(scope.row.status)"
                    >
                      {{ getStatusName(scope.row.status) }}
                    </el-tag>
                    <!--内部注释：默认显示 -->
                    <span v-else>
                      {{ scope.row[column.prop] || '--' }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column label="操作">
                  <template slot-scope="scope">
                    <!--内部注释：详情 -->
                    <el-tooltip content="详情" placement="top">
                      <el-button icon="h-icon-details" @click="handleDetail(scope.row)"></el-button>
                    </el-tooltip>
                    <!--内部注释：编辑 -->
                    <el-tooltip content="编辑" placement="top">
                      <el-button icon="h-icon-edit" @click="handleEdit(scope.row)"></el-button>
                    </el-tooltip>
                    <!--内部注释：删除 -->
                    <el-tooltip content="删除" placement="top">
                      <el-button
                        icon="h-icon-delete"
                        @click="handleDelete([scope.row])"
                      ></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
              <!--内部注释：分页组件，必须存在 -->
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                slot="pagination"
                :current-page="pageParams.pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="pageParams.pageSize"
                :total="pageParams.total"
                layout="total, sizes, prev, pager, next, jumper"
              />
            </h-page-table>
          </h-page-content>
        </h-layout>
      </h-page-content>
    </h-layout>
  </h-page-container>
</template>

<script>
// import { getToken } from '@/utils/common'

export default {
  name: 'DemoList',
  props: ['breadcrumbObj'],
  data() {
    return {
      activeTab: '1',
      tableData: [],
      search: {
        name: '',
        type: '',
        timeRange: ''
      },
      pageParams: {
        pageSize: 10,
        pageNum: 1,
        total: 0
      },
      loading: false,
      selectedList: [],
      currentNode: null,
      typeOptions: [
        { label: '类型一', value: '1' },
        { label: '类型二', value: '2' },
        { label: '类型三', value: '3' }
      ],
      statusOptions: [
        { label: '启用', value: '1' },
        { label: '禁用', value: '0' }
      ],
      // 内部注释：表格列，根据用户需求进行调整
      tableColumns: [
        {
          prop: 'name',
          label: '名称'
        },
        {
          prop: 'type',
          label: '类型',
          width: 120
        },
        {
          prop: 'status',
          label: '状态',
          width: 100
        },
        {
          prop: 'creator',
          label: '创建人',
          width: 120
        },
        {
          prop: 'department',
          label: '所属部门'
        },
        {
          prop: 'createTime',
          label: '创建时间'
        }
      ],
      // 导入相关配置
      uploadLoading: false,
      uploadOption: {
        // 内部注释：上传地址，根据用户需求进行调整
        action: process.env.NODE_ENV === 'development' ? '/api/test/import.do' : '/test/import.do',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          // 'X-CSRF-TOKEN': getToken(),
          responseType: 'blob'
        }
      }
    }
  },
  created() {
    // 内部注释：初始化时，加载第一页数据，必须存在
    this.getFirstPage()
  },
  methods: {
    // 内部注释：获取类型名称，根据用户需求以及列表项确定是否需要，可以删除
    getTypeName(type) {
      const find = this.typeOptions.find(item => item.value === type)
      return find ? find.label : ''
    },
    // 内部注释：获取状态名称，根据用户需求以及列表项确定是否需要，可以删除
    getStatusName(status) {
      const find = this.statusOptions.find(item => item.value === status)
      return find ? find.label : ''
    },
    // 内部注释：获取状态类型，根据用户需求以及列表项确定是否需要，可以删除
    getStatusType(status) {
      const statusMap = {
        1: 'success',
        0: 'danger'
      }
      return statusMap[status] || 'info'
    },
    // 内部注释：树节点变化操作，根据用户需求进行调整，客户未提供树组件，可以不使用
    handleTreeChange(data) {
      this.currentNode = data
      this.searchPage()
    },
    handleSelectionChange(selection) {
      this.selectedList = selection
    },
    // 内部注释：页码变化操作
    handleSizeChange(val) {
      this.pageParams.pageSize = val
      this.searchPage()
    },
    // 内部注释：页数变化操作
    handleCurrentChange(val) {
      this.pageParams.pageNum = val
      this.searchPage()
    },
    // 内部注释：获取参数
    getParams() {
      const params = {
        ...this.search,
        ...this.pageParams,
        status: this.activeTab
      }
      if (this.search.timeRange && this.search.timeRange.length) {
        params.startTime = this.search.timeRange[0]
        params.endTime = this.search.timeRange[1]
      } else {
        params.startTime = ''
        params.endTime = ''
      }
      params.timeRange = undefined
      return params
    },
    // 内部注释：获取第一页数据
    getFirstPage() {
      this.pageParams.pageNum = 1
      this.searchPage()
    },
    // 内部注释：搜索操作，注意加载load状态的控制和错误处理
    async searchPage() {
      this.loading = true
      try {
        // 这里调用接口获取数据
        const params = this.getParams()
        console.log('params', params)
        // 内部注释：API调用
        // const { data } = await api.getList(params)
        // this.tableData = data.records
        // this.pageParams.total = data.total
        // 内部注释：模拟API调用增加延时，需要删除
        await new Promise(resolve => setTimeout(resolve, 1000))
        // 内部注释：模拟加载数据，需要删除
        this.tableData = [
          {
            id: '1',
            name: '示例数据1',
            type: '1',
            status: '1',
            creator: '张三',
            department: '技术部',
            createTime: '2024-03-21 10:00:00'
          },
          {
            id: '2',
            name: '示例数据2',
            type: '2',
            status: '0',
            creator: '李四',
            department: '产品部',
            createTime: '2024-03-21 11:00:00'
          }
        ]
        this.pageParams.total = 2
      } catch (error) {
        // 内部注释：请求错误，清空列表数据
        this.tableData = []
        this.pageParams.total = 0
        window.console.error('获取数据失败', error)
      } finally {
        this.loading = false
      }
    },
    handleReset() {
      // 内部注释：重置搜索表单
      this.$refs.search.getForm().resetFields()
      this.getFirstPage()
    },
    handleAdd() {
      // 内部注释：跳转到新增页面
      this.$router.push({ name: 'DemoAdd' })
    },
    handleDetail(row) {
      // 内部注释：跳转到详情页面
      this.$router.push({ name: 'DemoDetail', query: { id: row.id } })
    },
    handleEdit(row) {
      // 内部注释：跳转到编辑页面
      this.$router.push({ name: 'DemoEdit', query: { id: row.id } })
    },
    // 内部注释：批量删除操作
    handleBatchDelete() {
      this.handleDelete(this.selectedList)
    },
    // 内部注释：删除操作
    async handleDelete(rows) {
      const items = rows || []
      const ids = items.map(item => item.id)
      const message = rows.length === 1 ? '确定删除该记录？' : '确定批量删除这些记录？'
      try {
        await this.$confirm(message, {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        // 这里调用删除接口
        // await api.delete({ ids: ids.join(',') })
        this.$message.success('删除成功')
        this.searchPage()
      } catch (error) {
        console.error(error)
      }
    },
    // 内部注释：导出操作
    exportData(command) {
      if (command === 'all') {
        // 调用导出接口成功后提示
        this.$message.success('全部导出成功')
      } else {
        // 调用导出接口成功后提示
        this.$message.success('选中导出成功')
      }
    },
    // 内部注释：导入文件校验，根据用户需求进行调整
    beforeUpload(file) {
      if (!file.name.endsWith('.zip') && !file.name.endsWith('.xlsx')) {
        this.$message.warning(`${file.name} 文件格式错误，上传失败`)
        return false
      }
      const size = file.size / (1024 * 1024)
      if (size > 5) {
        this.$message.error(`上传文件大小不能超过5M。`)
        return false
      }
      this.uploadLoading = true
      return true
    },
    // 内部注释：上传成功回调
    uploadSuccess(response) {
      this.uploadLoading = false
      const { code } = response
      if (code === '0') {
        this.$message.success('导入成功')
        // 刷新列表数据
        this.getFirstPage()
      } else {
        this.$message.warning(response.msg || '导入失败')
      }
      this.$refs.upload.clearFiles()
    },
    // 内部注释：上传失败回调
    uploadError(err) {
      this.uploadLoading = false
      this.$message.error('导入失败，请重试')
      this.$refs.upload.clearFiles()
    }
  }
}
</script>

<style lang="less" scoped>
::v-deep .h-page-button-group .el-button {
  vertical-align: bottom;
}

.import-btn {
  display: inline-block;
  margin-left: 8px;
}

.export-dropdown {
  margin-left: 8px;
}

.page-tabs {
  margin-bottom: 0;
}

.custom-table {
  .name-item {
    margin-right: 8px;
  }
  .status-normal {
    display: inline-block;
    height: 24px;
    line-height: 24px;
    padding: 0 8px;
    border-radius: 14px;
    margin-right: 8px;
    background: #acdbbe;
    color: #056c24;
    width: auto;
    vertical-align: bottom;
  }
  .status-warning {
    display: inline-block;
    height: 24px;
    line-height: 24px;
    padding: 0 8px;
    border-radius: 14px;
    margin-right: 8px;
    background: #ffe9c8;
    color: #ffa13c;
    width: auto;
    vertical-align: bottom;
  }
  .status-error {
    display: inline-block;
    height: 24px;
    line-height: 24px;
    padding: 0 8px;
    border-radius: 14px;
    margin-right: 8px;
    background: #ffebee;
    color: #f44336;
    width: auto;
    vertical-align: bottom;
  }
}
</style>
