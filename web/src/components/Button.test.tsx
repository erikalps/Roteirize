import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Button from './Button'

describe('Button', () => {
  it('chama o onClick quando está habilitado', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Entrar</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('não chama o onClick quando está desabilitado', async () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Entrar</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('mostra o texto de carregamento e fica desabilitado', () => {
    render(<Button loading loadingText="Entrando...">Entrar</Button>)

    expect(screen.getByRole('button', { name: 'Entrando...' })).toBeDisabled()
  })
})
