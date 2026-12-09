import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import SignUp from './SignUp'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: { post: vi.fn() },
}))

vi.mock('../features/auth/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false }),
}))

describe('SignUp', () => {
  it('barra senha curta antes do envio', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>
    )

    await user.type(screen.getByLabelText('Nome'), 'Erika')
    await user.type(screen.getByLabelText('Email'), 'erika@roteirize.com')
    await user.type(screen.getByLabelText('Senha'), 'erika12')
    await user.type(screen.getByLabelText('Confirmar senha'), 'erika12')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(screen.getByText('Senha deve ter no mínimo 8 caracteres')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })
})