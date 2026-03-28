import * as React from 'react'

const About: React.FC = () => {
  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      <div>
        <h2 className='text-lg font-semibold text-foreground'>关于</h2>
      </div>

      <div className='space-y-6'>
        <div>
          <h3 className='text-base font-semibold text-foreground mb-2'>Swift Code Beta</h3>
        </div>

        <div>
          <h3 className='text-sm font-semibold mb-2'>版本信息</h3>
          <p className='text-sm text-muted-foreground'>版本: 0.1.0-beta</p>
        </div>

        <div>
          <h3 className='text-sm font-semibold mb-2'>功能特性</h3>
          <ul className='text-sm text-muted-foreground space-y-1 list-disc list-inside'>
            <li>基于 Pixso 结构化数据和截图，生成高质量代码</li>
            <li>自定义多种功能模式</li>
            <li>支持多种代码生成方式</li>
          </ul>
        </div>

        {/* 反馈问题 */}
        <div>
          <h3 className='text-sm font-semibold mb-2'>反馈问题</h3>
          <p className='text-sm text-muted-foreground'>
            点击{' '}
            <a
              href='https://iris.hikvision.com.cn/swift-ai/swift-code-admin/-/issues'
              target='_blank'
              className='text-blue-500 hover:text-blue-600'
            >
              GitLab Issues
            </a>{' '}
            反馈问题或者提交需求。
          </p>
        </div>

        <div>
          <h3 className='text-sm font-semibold mb-2'>负责人</h3>
          <p className='text-sm text-muted-foreground'>刘梦6，赵铁军，邓先伟</p>
        </div>

        {/* <div>
          <h3 className='text-sm font-semibold mb-2'>使用说明</h3>
          <p className='text-sm text-muted-foreground'>
            Swift Code 是一个强大的 AI 代码助手，可以帮助您快速生成、优化和理解代码。
            通过配置不同的提示词和模型，您可以获得最适合您工作流程的 AI 支持。
          </p>
        </div> */}
      </div>
    </div>
  )
}

export default About
