<template>
  <h-page-container v-loading.fullscreen.lock="loading">
    <!--内部注释：面包屑，必须存在 -->
    <h-page-header slot="pageHeader" :breadcrumb="i18nBreadcrumb" return-icon></h-page-header>
    <!--内部注释：页面内容区，必须存在 -->
    <h-page-content
      flex
      align-center
      direction="horizontal"
      style="justify-content: center; align-items: flex-start"
    >
      <div style="width: 1000px; padding: 40px 0 40px 0" class="details-info">
        <!--内部注释：详情内容区，必须存在 -->
        <el-scrollbar wrap-class="demo-scrollbar-wrap">
          <!--内部注释：详情分组，必须存在 -->
          <h-page-group title="基础信息" style="margin-bottom: 0">
            <h-page-detail>
              <!-- 内部注释：详情项，需要根据用户需求进行调整，描述信息独占一行 -->
              <h-page-detail-item
                v-for="item in detailItems"
                :key="item.key"
                :label="item.label"
                :class="{ 'description-content': item.key === 'description' }"
              >
                {{ item.value }}
              </h-page-detail-item>
            </h-page-detail>
          </h-page-group>
        </el-scrollbar>
      </div>
    </h-page-content>
  </h-page-container>
</template>

<script>
export default {
  name: 'DemoDetail',
  props: ['breadcrumbObj'],
  data() {
    return {
      breadcrumb: ['demo', '详情'],
      loading: false,
      // 内部注释：详情信息，必须存在
      detailInfo: {}
    }
  },
  computed: {
    detailItems() {
      // 内部注释：详情项，需要根据用户需求进行调整，无值时应该有占位符，默认--
      return [
        {
          key: 'code',
          label: '测试编码',
          value: this.detailInfo.code || '--'
        },
        {
          key: 'typeName',
          label: '测试类型',
          value: this.detailInfo.typeName || '--'
        },
        {
          key: 'regionName',
          label: '所属区域',
          value: this.detailInfo.regionName || '--'
        },
        {
          key: 'address',
          label: '地址',
          value: this.detailInfo.address || '--'
        },
        {
          key: 'location',
          label: '经纬度',
          value: this.detailInfo.longitude
            ? `${this.detailInfo.longitude},${this.detailInfo.latitude}`
            : '--'
        },
        {
          key: 'timeRange',
          label: '时间范围',
          value: this.getTimeRange(this.detailInfo)
        },
        {
          key: 'quantity',
          label: '数量',
          value: this.detailInfo.quantity || '--'
        },
        {
          key: 'createTime',
          label: '创建时间',
          value: this.detailInfo.createTime || '--'
        },
        {
          key: 'creator',
          label: '创建人',
          value: this.detailInfo.creator || '--'
        },
        {
          key: 'description',
          label: '描述信息',
          value: this.detailInfo.description || '--'
        }
      ]
    }
  },
  created() {
    this.queryDetailById()
  },
  methods: {
    // 内部注释：获取详情，注意加载load状态的控制
    async queryDetailById() {
      this.loading = true
      try {
        const id = this.$route.query.id
        // 内部注释：API调用
        // const res = await getDetail({ id })
        // const res = await getDetail({ id })
        // 内部注释：模拟API调用增加延时，需要删除
        await new Promise(resolve => setTimeout(resolve, 1000))
        // 内部注释：模拟加载数据，需要删除
        const mockDetail = {
          id: this.$route.query.id,
          name: '测试数据详情',
          code: 'TEST_001',
          typeName: '类型一',
          regionName: '测试区域',
          address: '测试地址信息',
          longitude: '116.397128',
          latitude: '39.916527',
          timeRange: ['2024-12-19 10:00:00', '2024-12-20 18:00:00'],
          quantity: 100,
          description: '这是一个详细的测试数据描述，包含了各种重要信息和配置参数。',
          createTime: '2024-12-19 10:00:00',
          creator: '管理员'
        }
        this.detailInfo = mockDetail
        this.loading = false
      } catch (error) {
        window.console.error('获取数据失败', error)
      } finally {
        this.loading = false
      }
    },
    // 内部注释：特殊操作，根据用户需求进行调整
    getTimeRange(detail) {
      if (detail.timeRange && detail.timeRange.length === 2) {
        return `${detail.timeRange[0]} 至 ${detail.timeRange[1]}`
      }
      return '--'
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .demo-scrollbar-wrap {
  height: 100%;
  overflow-x: hidden;
  padding-right: 16px;
}

.page-wrap {
  height: 100%;
}

::v-deep .details-info {
  position: relative;
  height: 100%;

  .details-title {
    height: 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .details-name {
      font-size: 20px;
      color: rgba(0, 0, 0, 0.9);
      font-weight: 700;
      line-height: 30px;
    }
  }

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

  .description-content {
    width: 100% !important;
  }
}
</style>
