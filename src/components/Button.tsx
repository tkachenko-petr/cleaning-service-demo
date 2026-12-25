import type { ComponentProps } from 'react'

type ButtonVariant = 'primary' | 'secondary'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
}

type ButtonLinkProps = ComponentProps<'a'> & {
  href: string
  variant?: ButtonVariant
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'border-accent bg-accent text-surface not-disabled:hover:border-accent-hover not-disabled:hover:bg-accent-hover not-disabled:active:border-accent-active not-disabled:active:bg-accent-active aria-pressed:bg-accent-active',
  secondary: 'border-field-border bg-surface text-heading not-disabled:hover:bg-accent-soft not-disabled:active:border-heading aria-pressed:bg-accent-soft',
}

function buttonClasses(variant: ButtonVariant, className: string) {
  return [
    'inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border px-5 py-3',
    'text-center text-button font-semibold',
    'cursor-pointer disabled:cursor-not-allowed disabled:opacity-55',
    'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heading',
    'motion-safe:transition-colors motion-safe:duration-150',
    variantClasses[variant],
    className,
  ].join(' ')
}

export function Button({ variant = 'primary', type = 'button', className = '', ...props }: ButtonProps) {
  return <button {...props} type={type} className={buttonClasses(variant, className)} />
}

export function ButtonLink({ variant = 'primary', className = '', ...props }: ButtonLinkProps) {
  return <a {...props} className={buttonClasses(variant, className)} />
}
