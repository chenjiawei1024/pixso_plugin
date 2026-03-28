import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { useDemoStore } from '@/stores/useDemoStore'

export const Route = createFileRoute('/')({
  component: HomeComponent,
})

function HomeComponent() {
  const { count, userName, increment, decrement } = useDemoStore()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>欢迎使用 Swift Code Admin</CardTitle>
          <CardDescription>
            这是一个集成了 TanStack Router、TanStack Query 和 Zustand 的演示项目
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">当前状态（Zustand）:</h3>
            <p>用户名: {userName}</p>
            <p>计数: {count}</p>
            <div className="flex gap-2">
              <Button onClick={increment}>增加</Button>
              <Button onClick={decrement} variant="outline">减少</Button>
            </div>
          </div>
          <div className="pt-4 border-t">
            <Link to="/demo">
              <Button>查看完整 Demo</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

