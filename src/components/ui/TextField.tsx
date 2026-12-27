import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/utils/theme'
import { dangerText, field } from '@/utils/ui'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  /** Sits inside the right edge of the input, e.g. a show-password button. */
  trailing?: ReactNode
}

export default function TextField({ label, error, hint, trailing, className, ...props }: TextFieldProps) {
  const id = useId()
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(field, trailing && 'pr-12', className)}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div>}
      </div>
      {error ? (
        <p id={`${id}-error`} className={cn('mt-1 text-xs', dangerText)}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-xs text-[var(--theme-text-muted)]">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
