import * as React from 'react'
import { X, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { Badge } from '@/components/ui/badge'

interface PageHeaderProps {
  onClear: () => void
  onSettingsClick: () => void
  showClearButton?: boolean
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  onClear,
  onSettingsClick,
  showClearButton = true
}) => {
  return (
    <header className='flex items-center justify-between px-4 py-2 border-b'>
      <h1 className='text-lg font-semibold text-foreground flex items-center'>
        Swift Code
        {/* beta 标签 */}
        <Badge variant='outline' className='text-xs text-muted-foreground ml-2'>
          Beta
        </Badge>
      </h1>
      <div className='flex items-center gap-2'>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              {showClearButton && (
                <Button variant='ghost' size='icon' className='h-8 w-8' onClick={onClear}>
                  <X className='h-4 w-4' />
                </Button>
              )}
            </TooltipTrigger>
            <TooltipContent>
              <p>清除当前生成内容</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Button variant='ghost' size='icon' className='h-8 w-8' onClick={onSettingsClick}>
          <Settings className='h-4 w-4' />
        </Button>
      </div>
    </header>
  )
}
