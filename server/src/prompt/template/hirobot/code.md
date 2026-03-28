### 代码目录

首先你要根据用户需求生成一个语义化的组件名，例如用户想要生成展示植物生长趋势的组件，你可以取名为 `VegetationTrend`。组件名应当使用大驼峰命名法。

然后你需要生成以下四个文件：

1. `index.js` - 作为组件的入口文件，需要导出组件和配置组件
2. `setting.json` - 组件的配置文件，包含组件的基础配置项
3. `[组件名].vue(例如：VegetationTrend.vue)` - 组件的主要实现文件，包含组件的模板、逻辑和样式
4. `[组件名]Setting.vue(例如：VegetationTrendSetting.vue)` - 组件的配置面板文件，用于配置组件的各项参数

### 代码示例

以植物生长趋势组件 `VegetationTrend` 为例，该组件功能为：
根据 地块、设备、最近天数三个筛选条件，获取当前植物多光谱的生长数据趋势。并且支持配置 最近天数字段（regionField） 和 地块字段（recentField）。

四个文件的示例代码如下：

#### index.js

该文件需要引入 VegetationTrend.vue 和 VegetationTrendSetting.vue，并抛出 install

```javascript
import VegetationTrend from './VegetationTrend.vue';
import VegetationTrendSetting from './VegetationTrendSetting.vue';

const getVersion = () => {
  return 'v1.0.0';
};

const getCustomConfig = () => {
  // 预留的文件，里面是组件设置项，目前仅支持 输入框与下拉选项
  return [];
};

const install = function (Vue) {
  Vue.component(VegetationTrend.name, VegetationTrend);
  Vue.component(VegetationTrendSetting.name, VegetationTrendSetting);
};
export default { install, getVersion, getCustomConfig };
```

#### setting.json

请根据实际情况，完善 components 字段里的内容，
props中，`component`是配置组件名，是必填的。
`regionField`和`recentField`是该组件支持的配置项字段，这里可填写默认值。
请根据用户需求不同自行定义，如果用户没有提及到需要配置项，则无需生成。

```json
{
  "type": "cuscomponent",
  "typeName": "自定义开发组件",
  "components": [
    {
      "name": "VegetationTrend",
      "nameCh": "植被趋势",
      "icon": "h-icon-capture",
      "props": {
        "component": "VegetationTrendSetting",
        "regionField": "regionName",
        "recentField": "recentDay"
      }
    }
  ]
}
```

#### VegetationTrendSetting.vue

该文件是组件的配置面板文件，例如示例代码中，该组件支持配置 地块字段 `regionField` 和 最近天数字段 `recentField`，请根据用户实际需求定义。

请结合 setting.json ，如果用户没有提及到需要配置项，则无需生成相关逻辑，只保留个 字段配置 的标题就好。

```vue
<template>
  <div class="pagination-set-wrap">

    <div class="item-list">
      <div class="item">
        <div class="item-title" title="字段配置">字段配置</div>
      </div>
      <div class="item">
        <span class="item-title">地块字段</span>
        <el-select v-model="props.regionField" placeholder="请选择">
          <el-option v-for="item in paramList" :key="item.key" :label="`${item.desc}`" :value="item.key"></el-option>
        </el-select>
      </div>
      <div class="item">
        <span class="item-title">最近天数</span>
        <el-select v-model="props.recentField" placeholder="请选择">
          <el-option v-for="item in paramList" :key="item.key" :label="`${item.desc}`" :value="item.key"></el-option>
        </el-select>
      </div>
    </div>

  </div>
</template>
<script>
export default {
  name: 'VegetationTrendSetting',
  // 实现双向绑定
  model: {
    prop: 'props', // 指向props的参数名
    event: 'input' // 事件名称
  },
  props: {
    // 编辑和预览状态下获取到为true
    preview: {
      type: Boolean,
      default: false
    },
    // vm编辑器可以修改的样式
    styles: {
      type: Object,
      default: function () {
        return {
          fullSize: false
        };
      }
    },
    // 用于存储获取组件的环境状态
    extraData: {
      type: Object,
      default: function () {
        return {
          results: [],
          targetResults: []
        };
      }
    },
    props: {
      type: Object,
      default: function () {
        return {
          regionField: 'regionName', // 默认值
          recentField: 'recentDay'// 默认值
        };
      }
    }
  },
  data() {
    return {
      paramList: [],
    };
  },
  computed: {
    showQuote() {
      return this.props.iconList && Array.isArray(this.props.iconList) && this.props.iconList.map(v => v.key).includes('quote');
    },
    configData() {
      console.log('===configData', this.$store.state.configData)
      return this.$store.state.configData || {};
    }
  },
  watch: {
    // 实现双向绑定
    props: {
      handler(value) {
        // 这里消息的接收者是hiDraggable
        // eslint-disable-next-line
        this.$emit('input', value);
      },
      immediate: true,
      deep: true
    }
  },
  created() {
    this.filterParam(this.configData)
  },
  methods: {
    filterParam(val) {
      console.log('===val', val)
      if (!val.responseBody) return;
      let param = [];
      function getRespData(res, prefix) {
        if (res.properties) {
          const resp = res.properties
          for (const key in resp) {
            if (Object.prototype.hasOwnProperty.call(resp, key)) {
              const element = resp[key];
              // key值 先用别名，然后key
              const fieldVal = element.aliasName ? element.aliasName : key;
              const desc = element.description ? `${fieldVal}-${element.description}` : fieldVal;
              param.push({ key: prefix ? prefix + '.' + fieldVal : fieldVal, desc: desc || '', type: element.type, realKey: fieldVal })
              if (element.type === 'array' || element.type === 'object') {
                if (element.type === 'array' && element.items) {
                  getRespData(element.items);
                }
                if (element.type === 'object') {
                  getRespData(element, key);
                }
              }
            }
          }
        }
      }
      getRespData(JSON.parse(val.responseBody));
      this.paramList = param;
    }
  }
};
</script>
<style lang="scss" scoped></style>

</style>
```

#### VegetationTrend.vue

该文件是组件的主要实现文件，请记住以下实现规范

1. 仅支持 vue2 的 options选项式语法
2. 组件库是 element-ui
3. 不支持 import 任何依赖，所以很多工具类或者各种库，都不能用，例如 moment 之类的，想办法自己实现。
4. 当然也不能用 axios，建议用原生的 fetch 来请求，示例代码中有写
5. 如果用户的需求有图表，echart 可以用 ​​window.Echarts​​​​ 调用，例如 ​​window.Echarts.init(xxxx)​​。
6. 结合 `VegetationTrendSetting.vue` 中的逻辑，如果用户有生成配置项的需求，则需要补充相关逻辑，如果不需要，则无需生成。

```vue
<template>
  <div class="vegetation-trend-wrapper">
    <div class="filter-section">
      <el-select v-model="timeRange" size="small" @change="handleTimeRangeChange">
        <el-option v-for="item in timeRangeList" :key="item.value" :label="item.name" :value="item.value"></el-option>
      </el-select>

      <el-select v-model="selectedRegion" size="small" @change="handleRegionChange">
        <el-option v-for="item in selectedRegionList" :key="item.id" :label="item.name" :value="item.id"></el-option>
      </el-select>

      <el-select v-model="selectedIPdome" size="small" @change="handleIPdomeChange">
        <el-option v-for="item in selectedIPdomeList" :key="item.id" :label="item.name" :value="item.id"></el-option>
      </el-select>
    </div>

    <div ref="chartContainer" class="chart-container"></div>
  </div>
</template>

<script>
export default {
  name: 'VegetationTrend',
  props: {
    // 是否处于可编辑状态，预览时为false
    editable: {
      type: Boolean,
      default: false
    },
    // 编辑和预览状态下获取到位true
    preview: {
      type: Boolean,
      default: false
    },
    type: {
      default: '',
      type: String
    },
    data: {
      type: Object,
      default: () => {
      }
    },
    props: {
      type: Object,
      default: function () {
        return {
          component: 'VegetationTrendSetting', // 配置组件的Name
          regionField: 'regionName', // 地块字段，实际返回是 data.regionName
          recentField: 'recentDay' // 最近天数，实际返回是 data.recentDay
        };
      }
    },
    // vm布局类型，从编辑器获取
    layoutType: {
      type: String,
      default: ''
    },
    // 编辑器可以修改的样式
    styles: {
      type: Object,
      default: function () {
        return {
          fullSize: false
        };
      }
    },
    // 是宿主传递给组件的数据
    extraData: {
      type: Object,
      default: function () {
        return {};
      }
    }
  },
  data() {
    return {
      chart: null,
      timeRange: '7',
      selectedRegion: '',
      selectedRegionList: [],
      selectedIPdome: '',
      selectedIPdomeList: [],
      chartData: {
        GNDVI: [],
        OSAVI: [],
        LCI: [],
        NDRE: [],
        NDVI: []
      },
      infoData: []
    }
  },
  computed: {
    // 默认填写的地块名称
    defaultRegionName() {
      // regionField 实际返回是 data.regionName
      if (this.extraData && this.extraData) {
        // 从宿主中拿取传递来的 地块名称
        return this.get(this.extraData, this.props.regionField)
      }
      return ''
    },
    // 默认填写的最近天数
    defaultRecentDay() {
      // recentField 实际返回是 data.recentDay
      if (this.extraData && this.extraData) {
        // 从宿主中拿取传递来的 最近天数
        return this.get(this.extraData, this.props.recentField)
      }
      return ''
    },
    // 时间范围列表
    timeRangeList() {
      const list = [
        { name: '近7天', value: '7' },
        { name: '近30天', value: '30' },
      ]
      // 如果默认最近天数不为空并且不重复，则添加到列表中
      if (this.defaultRecentDay && !list.find(item => item.value === this.defaultRecentDay)) {
        list.push({ name: `近${this.defaultRecentDay}天`, value: this.defaultRecentDay })
      }
      return list
    }
  },
  async mounted() {
    console.info('props+extraData', this.props, this.extraData)
    console.info('defaultRegionName', this.defaultRegionName)
    console.info('defaultRecentDay', this.defaultRecentDay)

    // 如果默认最近天数不为空，则设置时间范围为默认最近天数
    if (this.defaultRecentDay) {
      this.timeRange = this.defaultRecentDay
    }

    await this.fetchIPdomeList()
    await this.fetchSelectedInfo()
    this.initChart()
    this.fetchChartData()
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    // 获取设备列表
    async fetchIPdomeList() {
      const response = await fetch('/wcug/service/rs/v1/hirobot/fetchSpectrumDeviceList', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      })
      const result = await response.json()
      this.selectedIPdomeList = result
      if (result.length > 0) {
        this.selectedIPdome = result[0].id
      }
    },
    // 获取地块列表
    async fetchSelectedInfo() {
      const response = await fetch('/wcug/service/rs/v1/hirobot/fetchSpectrumRegionList', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      })
      const result = await response.json()
      this.selectedRegionList = result
      if (result.length > 0) {
        // 优先使用默认地块,如果找不到则使用第一个地块
        this.selectedRegion = this.defaultRegionName
          ? (result.find(item => item.name === this.defaultRegionName)?.id || result[0].id)
          : result[0].id
      }
    },
    async fetchChartData() {
      try {
        // 计算开始和结束时间
        const endDate = new Date()
        const startDate = new Date()
        startDate.setDate(startDate.getDate() - parseInt(this.timeRange))

        const params = {
          regionId: this.selectedRegion,
          indexType: "", // 传空返回所有
          deviceId: this.selectedIPdome,
          userId: "admin",
          startTime: this.formatDate(startDate),
          endTime: this.formatDate(endDate)
        }

        const response = await fetch('/wcug/service/rs/v1/hirobot/querySpectrumTrend', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(params)
        })

        const result = await response.json()

        if (result.code === '0') {
          // 处理数据
          this.processChartData(result.data)
        } else {
          throw new Error(result.msg || '获取数据失败')
        }
      } catch (error) {
        console.error('获取数据失败:', error)
        // 可以添加错误提示
      }
    },

    /**
     * author: youjunkang
     * @date: 2024-08-19 10:32
     * @desc: 获取对象的值
     */
    get(obj, path, defaultValue) {
      if (!obj || !path) {
        return undefined
      }
      const keys = Array.isArray(path) ? path : path.split('.');
      const result = keys.reduce((accumulator, key) => {
        if (accumulator === null || accumulator === undefined) {
          return undefined;
        }
        return accumulator[key];
      }, obj);
      return result === undefined ? defaultValue : result;
    },

    processChartData(data) {
      // 重置数据
      Object.keys(this.chartData).forEach(key => {
        this.chartData[key] = []
      })

      // 处理数据
      data.forEach(item => {
        this.chartData.NDVI.push(item.NDVI ? parseFloat(item.NDVI.averValue) : 0)
        this.chartData.GNDVI.push(item.GNDVI ? parseFloat(item.GNDVI.averValue) : 0)
        this.chartData.OSAVI.push(item.OSAVI ? parseFloat(item.OSAVI.averValue) : 0)
        this.chartData.LCI.push(item.LCI ? parseFloat(item.LCI.averValue) : 0)
        this.chartData.NDRE.push(item.NDRE ? parseFloat(item.NDRE.averValue) : 0)
      })
      this.infoData = data

      this.updateChart()
    },

    formatDate(date) {
      const pad = (num) => String(num).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    },

    initChart() {
      this.chart = window.Echarts.init(this.$refs.chartContainer)
      this.updateChart()
    },
    updateChart() {
      // 如果chart没有初始化，则不更新
      if (!this.chart) {
        return
      }

      const dates = this.infoData.map(item => {
        const dateStr = item.dateStr
        // 如果item是2025-03-31，则返回 03.31，去掉年份
        return dateStr.split('-')[1] + '.' + dateStr.split('-')[2]
      })

      console.log('dates', dates)
      console.log('chartData', this.chartData)

      // 定义公共的线条样式
      const commonLineStyle = {
        type: 'line',
        smooth: true,
        areaStyle: {
          opacity: 0.3
        }
      }

      const option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['GNDVI', 'LCI', 'NDRE', 'NDVI', 'OSAVI']
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLine: {
            show: false
          },
          boundaryGap: false
        },
        yAxis: {
          type: 'value',
        },
        series: [
          {
            name: 'GNDVI',
            data: this.chartData.GNDVI,
            ...commonLineStyle
          },
          {
            name: 'LCI',
            data: this.chartData.LCI,
            ...commonLineStyle
          },
          {
            name: 'NDRE',
            data: this.chartData.NDRE,
            ...commonLineStyle
          },
          {
            name: 'NDVI',
            data: this.chartData.NDVI,
            ...commonLineStyle
          },
          {
            name: 'OSAVI',
            data: this.chartData.OSAVI,
            ...commonLineStyle
          }
        ]
      }

      this.chart && this.chart.setOption(option)

      this.chart.resize()
    },
    generateDates(days) {
      const dates = []
      const today = new Date()
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        dates.push(`${date.getMonth() + 1}.${date.getDate()}`)
      }
      return dates
    },
    handleTimeRangeChange() {
      this.fetchChartData()
    },
    handleRegionChange() {
      this.fetchChartData()
    },
    handleIPdomeChange() {
      this.fetchChartData()
    }
  }
}
</script>

<style scoped>
.vegetation-trend-wrapper {
  padding: 15px 0;
  background: #f6f9fd;
  border-radius: 4px;
  border: 1px solid #e3e9f1;
}

.filter-section {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  padding: 0 15px;
}

.filter-section .el-select {
  margin-right: 10px;
  width: 120px;
  /* 给select设置固定宽度，保证整齐 */
}

.filter-section .el-select:last-child {
  margin-right: 0;
  /* 最后一个select不需要右边距 */
}

.chart-container {
  height: 300px;
  width: 100%;
}
</style>
```
