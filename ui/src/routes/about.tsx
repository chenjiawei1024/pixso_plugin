import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { useDemoStore } from '@/stores/useDemoStore'

export const Route = createFileRoute('/about')({
  component: AboutComponent,
})

function AboutComponent() {
  const { userName, count } = useDemoStore()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>关于页面</CardTitle>
          <CardDescription>这是一个关于页面，展示路由和状态管理的集成</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">技术栈:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>React 19</li>
              <li>TanStack Router - 路由管理</li>
              <li>TanStack Query - 请求管理</li>
              <li>Zustand - 全局状态管理</li>
              <li>shadcn/ui - UI 组件库</li>
              <li>Tailwind CSS - 样式框架</li>
            </ul>
          </div>
          <div className="pt-4 border-t">
            <h3 className="font-semibold mb-2">当前全局状态:</h3>
            <p className="text-sm">用户名: {userName}</p>
            <p className="text-sm">计数: {count}</p>
            <p className="text-sm text-muted-foreground mt-2">
              这些状态值来自 Zustand store，在页面间共享
            </p>
          </div>
          <div className="pt-4 border-t">
            <Link to="/">
              <Button>返回首页</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

