import type { ComponentProps } from 'react'

interface ButtonProps extends ComponentProps<'button'> {
  loading?: boolean
  loadingText?: string
}

function Button({
  loading = false,
  loadingText = 'Carregando...',
  disabled,
  type = 'button',
  children,
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      {...buttonProps}
      type={type}
      className="submit-button"
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading ? loadingText : children}
    </button>
  )
}

export default Button
