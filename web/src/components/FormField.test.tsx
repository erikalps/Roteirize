import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import FormField from './FormField'

describe('FormField', () => {
  it('associa a label ao input', () => {
    render(<FormField label="Email" />)

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })

  it('associa a mensagem de erro ao input', () => {
    render(<FormField label="Email" error="Email inválido" />)

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAccessibleDescription('Email inválido')
    expect(input).toBeInvalid()
  })

  it('não marca o campo como inválido quando não há erro', () => {
    render(<FormField label="Email" error="" />)

    const input = screen.getByLabelText('Email')
    expect(input).not.toHaveAccessibleDescription()
    expect(input).toBeValid()
  })
})
