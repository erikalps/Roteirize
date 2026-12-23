import { useId } from 'react'
import type { ComponentProps } from 'react'

interface FormFieldProps extends ComponentProps<'input'> {
  label: string
  error?: string
  hideLabel?: boolean
}

function FormField({ label, error, hideLabel = false, id, ...inputProps }: FormFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className="input-container">
      <label htmlFor={inputId} className={hideLabel ? 'visually-hidden' : undefined}>
        {label}
      </label>
      <input
        {...inputProps}
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <p id={errorId} className="field-error">{error}</p>}
    </div>
  )
}

export default FormField
