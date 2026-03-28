import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'
import { Button } from '@/components/ui/button'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background">
        <nav className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold">Swift Code Admin</h1>
              <div className="flex gap-2">
                <Link to="/">
                  <Button variant="ghost">首页</Button>
                </Link>
                <Link to="/demo">
                  <Button variant="ghost">Demo</Button>
                </Link>
                <Link to="/about">
                  <Button variant="ghost">关于</Button>
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="container mx-auto px-4 py-8">
          <Outlet />
        </main>
      </div>
    </QueryClientProvider>
  )
}

