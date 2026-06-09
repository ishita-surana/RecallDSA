import { cn } from '../../utils/helpers'

export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div className={cn(hover ? 'card-hover' : 'card', className)} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return <div className={cn('px-5 py-4 border-b border-surface-100 dark:border-surface-800', className)}>{children}</div>
}

export function CardBody({ children, className = '' }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return <div className={cn('px-5 py-3 border-t border-surface-100 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-900/50 rounded-b-xl', className)}>{children}</div>
}
