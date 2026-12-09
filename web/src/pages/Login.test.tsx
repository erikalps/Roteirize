import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Login from './Login'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: { post: vi.fn() },
}))

vi.mock('../features/auth/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false, login: vi.fn() }),
}))

describe('Login', () => {
  it('mostra erro de email inválido e não chama a API', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    )

    await user.type(screen.getByLabelText('Email'), 'erika@')
    await user.type(screen.getByLabelText('Senha'), 'erika123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(screen.getByText('Email inválido!')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })
})