export default [
  {
    name: 'Vue版本',
    id: 'vueVersion',
    type: 'select',
    description: '用户选择的 Vue 版本',
    required: true,
    options: ['2.6.x', '2.7.x', '3.x'],
    default: '2.6.x',
  },
  {
    name: '组件编写方式',
    id: 'componentWriteWay',
    type: 'select',
    description: '用户选择的组件编写方式',
    required: true,
    options: ['options 选项式', 'setup 组合式'],
    default: 'options 选项式',
  },
];
