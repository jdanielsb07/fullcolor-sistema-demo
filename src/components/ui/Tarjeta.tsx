import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export const Tarjeta = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('rounded-xl border border-borde bg-white shadow-suave', className)} {...props} />
)
