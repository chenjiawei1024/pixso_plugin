<template>
  <h-page-container v-loading.fullscreen.lock="loading">
    <!--内部注释：面包屑，必须存在 -->
    <h-page-header slot="pageHeader" :breadcrumb="i18nBreadcrumb" return-icon></h-page-header>
    <!--内部注释：页面内容区 -->
    <h-page-content flex align-center>
      <el-scrollbar wrap-class="demo-scrollbar-wrap">
        <div class="forms-wrap">
          <!--内部注释：表单 -->
          <el-form
            ref="form"
            :model="form"
            label-position="top"
            style="width: 984px; margin-top: 24px"
            :rules="rules"
          >
            <h-page-group title="基础信息">
              <div class="layout-wrapper">
                <div class="layout-li">
                  <!--内部注释：表单项输入框，需要根据用户需求进行调整 -->
                  <el-form-item label="测试名称" prop="name">
                    <el-input
                      v-model="form.name"
                      placeholder="请输入测试名称"
                      :maxlength="50"
                      clearable
                    />
                  </el-form-item>
                  <!--内部注释：表单项输入框，需要根据用户需求进行调整 -->
                  <el-form-item label="测试编码" prop="code">
                    <el-input
                      v-model="form.code"
                      placeholder="请输入测试编码"
                      :maxlength="32"
                      clearable
                    />
                  </el-form-item>
                  <!--内部注释：表单项时间选择器，需要根据用户需求进行调整 -->
                  <el-form-item label="时间范围" prop="timeRange">
                    <el-date-picker
                      v-model="form.timeRange"
                      type="datetimerange"
                      range-separator="至"
                      start-placeholder="开始时间"
                      end-placeholder="结束时间"
                      value-format="yyyy-MM-dd HH:mm:ss"
                      format="yyyy-MM-dd HH:mm:ss"
                      style="width: 100%"
                      clearable
                    />
                  </el-form-item>
                </div>
                <div class="layout-li">
                  <!--内部注释：表单项选择器，需要根据用户需求进行调整 -->
                  <el-form-item label="测试类型" prop="type">
                    <el-select v-model="form.type" placeholder="请选择测试类型" clear>
                      <el-option
                        v-for="item in typeOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                  <!--内部注释：表单项输入框，需要根据用户需求进行调整 -->
                  <el-form-item label="地址">
                    <el-input
                      v-model="form.address"
                      placeholder="请输入地址"
                      :maxlength="64"
                      clearable
                    ></el-input>
                  </el-form-item>
                  <!--内部注释：表单数字输入框，需要根据用户需求进行调整 -->
                  <el-form-item label="数量" prop="quantity">
                    <el-input-number
                      v-model="form.quantity"
                      placeholder="请输入数量"
                      :min="0"
                      :max="100"
                      style="width: 100%"
                    />
                  </el-form-item>
                </div>
              </div>
              <!--内部注释：表单项文本域，需要根据用户需求进行调整 -->
              <el-form-item label="详细描述" prop="description">
                <el-input
                  v-model="form.description"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入详细描述"
                  :maxlength="256"
                  show-word-limit
                />
              </el-form-item>
            </h-page-group>
          </el-form>
        </div>
      </el-scrollbar>
    </h-page-content>
    <h-page-footer inner-center>
      <!--内部注释：操作按钮，根据用户需求进行调整，保存取消必须存在 -->
      <el-button type="primary" @click="handleSubmit">保存</el-button>
      <el-button @click="handleCancel">取消</el-button>
    </h-page-footer>
  </h-page-container>
</template>

<script>
export default {
  name: 'DemoForm',
  props: ['breadcrumbObj'],
  data() {
    return {
      breadcrumb: ['demo', this.$route.query.id ? '编辑' : '添加'],
      loading: false,
      isEdit: !!this.$route.query.id,
      // 内部注释：表单数据，根据用户需求进行调整
      form: {
        name: '',
        code: '',
        type: '',
        regionCode: '',
        address: '',
        regionPath: '',
        timeRange: [],
        quantity: 1,
        description: '',
      },
      typeOptions: [
        { label: '类型一', value: '1' },
        { label: '类型二', value: '2' },
        { label: '类型三', value: '3' },
      ],
      // 内部注释：表单验证规则，根据用户需求进行调整
      rules: {
        name: [{ required: true, message: '请输入测试名称', trigger: 'blur' }],
        code: [{ required: true, message: '请输入测试编码', trigger: 'blur' }],
        type: [{ required: true, message: '请选择测试类型', trigger: 'change' }],
        regionCode: [{ required: true, message: '请选择所属区域', trigger: 'change' }],
        timeRange: [
          { required: true, message: '请选择时间范围', trigger: 'change', type: 'array' },
        ],
      },
    };
  },
  created() {
    if (this.isEdit) {
      this.loadData();
    }
  },
  methods: {
    // 内部注释：加载数据，必须存在
    async loadData() {
      try {
        const id = this.$route.query.id;
        this.loading = true;
        // 根据id获取详情
        // const res = await getDetail({ id })
        // 内部注释：模拟API调用增加延时，需要删除
        await new Promise(resolve => setTimeout(resolve, 1000));
        // 内部注释：模拟加载数据，需要删除
        const mockData = {
          name: '编辑测试数据',
          code: 'TEST001',
          type: '1',
          regionCode: '110000',
          longitude: '116.397128',
          latitude: '39.916527',
          address: '北京市朝阳区',
          regionPath: '北京市/朝阳区',
          startTime: '2024-12-19 10:00:00',
          endTime: '2024-12-19 18:00:00',
          priority: 'high',
          status: '1',
          minValue: 10,
          maxValue: 100,
          quantity: 50,
          price: 99.99,
          score: 4,
          description: '这是一个编辑的测试数据，包含了各种信息',
          picUrls: [],
        };
        this.form = { ...mockData };
        this.form.timeRange = [mockData.startTime, mockData.endTime];
      } catch (error) {
        window.console.error('获取数据失败', error);
      } finally {
        this.loading = false;
      }
    },
    // 内部注释：提交表单，必须存在
    handleSubmit() {
      this.$refs.form.validate(async valid => {
        if (valid) {
          this.loading = true;
          try {
            if (this.isEdit) {
              // 内部注释：API调用
              // const res = await update({ id: this.$route.query.id, data: this.form })
              await new Promise(resolve => setTimeout(resolve, 1000));
              this.$message.success('更新成功');
            } else {
              // 内部注释：API调用
              // const res = await add(this.form)
              await new Promise(resolve => setTimeout(resolve, 1000));
              this.$message.success('保存成功');
            }
            this.$router.go(-1);
          } catch (error) {
            window.console.error(this.isEdit ? '更新失败' : '保存失败', error);
          } finally {
            this.loading = false;
          }
        }
      });
    },
    // 内部注释：取消操作，返回上一级，必须存在
    handleCancel() {
      this.$router.go(-1);
    },
  },
};
</script>

<style lang="less" scoped>
::v-deep .forms-wrap {
  position: relative;
  padding-bottom: 60px;
  .h-page-group__header {
    margin-bottom: 20px;
  }
  .h-page-group__title {
    font-size: 16px;
    color: rgba(0, 0, 0, 0.9);
    text-indent: 12px;
    position: relative;
    padding-left: 8px;
    &::before {
      content: '';
      display: block;
      position: absolute;
      left: 0;
      top: 3px;
      width: 4px;
      height: 18px;
      background: rgb(23, 108, 255);
    }
  }
}

/deep/.el-scrollbar {
  width: 100%;
  .demo-scrollbar-wrap {
    height: calc(~'100% - 52px');
    overflow-x: hidden;
    .forms-wrap {
      display: flex;
      justify-content: center;
    }
  }
}

.layout-wrapper {
  display: flex;
  justify-content: space-between;
  .layout-li {
    width: 480px;
  }
}
</style>
