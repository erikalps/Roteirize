import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('ambiente de teste', () => {
  it('desenha um componente no jsdom', () => {
    render(<p>Olá, Roteirize</p>)
    expect(screen.getByText('Olá, Roteirize')).toBeInTheDocument()
  })
})