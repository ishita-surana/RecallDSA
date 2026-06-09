import { forwardRef } from 'react'
import { cn } from '../../utils/helpers'

const Input = forwardRef(function Input(
  { label, error, hint, className = '', containerClassName = '', leftIcon, rightIcon, ...props },
  ref
) {
  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {label && <label className="input-label">{label}</label>}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400 dark:text-surface-500">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            'input',
            leftIcon && 'pl-9',
            rightIcon && 'pr-9',
            error && 'border-red-400 dark:border-red-600 focus:ring-red-500/30 focus:border-red-500',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 dark:text-surface-500">
            {rightIcon}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-surface-400 dark:text-surface-500">{hint}</p>}
    </div>
  )
})

export default Input
