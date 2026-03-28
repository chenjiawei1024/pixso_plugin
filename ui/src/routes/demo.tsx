import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDemoStore } from '@/stores/useDemoStore'
import { useQuery } from '@tanstack/react-query'
// import { fetchUsers } from '@/lib/api' // 暂时注释，因为没有后端

export const Route = createFileRoute('/demo')({
  component: DemoComponent,
})

function DemoComponent() {
  const { count, userName, increment, decrement, setUserName, reset } = useDemoStore()

  // TanStack Query 示例（暂时注释，因为没有后端）
  // const { data, isLoading, error } = useQuery({
  //   queryKey: ['users'],
  //   queryFn: fetchUsers,
  // })

  // 模拟的查询示例（用于演示）
  const { data: mockData, isLoading: mockLoading } = useQuery({
    queryKey: ['mock-data'],
    queryFn: async () => {
      // 模拟 API 请求延迟
      await new Promise((resolve) => setTimeout(resolve, 1000))
      return {
        message: '这是模拟的数据',
        timestamp: new Date().toISOString(),
      }
    },
  })

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Zustand 状态管理 Demo</CardTitle>
          <CardDescription>演示全局状态管理功能</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">用户名</Label>
            <Input
              id="username"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="输入用户名"
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">当前计数: {count}</p>
            <div className="flex gap-2">
              <Button onClick={increment}>增加</Button>
              <Button onClick={decrement} variant="outline">减少</Button>
              <Button onClick={reset} variant="destructive">重置</Button>
            </div>
          </div>
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              状态值会在所有使用该 store 的组件中同步更新
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>TanStack Query 请求管理 Demo</CardTitle>
          <CardDescription>演示数据请求和缓存功能</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockLoading ? (
            <p className="text-muted-foreground">加载中...</p>
          ) : (
            <div className="space-y-2">
              <p className="text-sm">
                <strong>消息:</strong> {mockData?.message}
              </p>
              <p className="text-sm">
                <strong>时间戳:</strong> {mockData?.timestamp}
              </p>
            </div>
          )}
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              {/* 当有后端接口时，可以取消注释以下代码 */}
              {/* 
              {isLoading && <p>加载用户数据中...</p>}
              {error && <p className="text-destructive">错误: {error.message}</p>}
              {data && (
                <div>
                  <p>用户列表:</p>
                  <ul>
                    {data.data.map((user) => (
                      <li key={user.id}>{user.name} - {user.email}</li>
                    ))}
                  </ul>
                </div>
              )}
              */}
              <p>实际的后端请求代码已注释，可以在 src/lib/api.ts 中查看示例</p>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>路由导航 Demo</CardTitle>
          <CardDescription>使用 TanStack Router 进行页面导航</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Link to="/">
              <Button>返回首页</Button>
            </Link>
            <Link to="/about">
              <Button variant="outline">关于页面</Button>
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            当前路由: /demo
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

