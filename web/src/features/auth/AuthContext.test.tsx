import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AuthProvider, useAuth } from './AuthContext'
import api from '../../services/api'


vi.mock('../../services/api', () => ({
    default: {
        get: vi.fn(),
        interceptors: { response: { use: vi.fn(), eject: vi.fn() } },
    },
}))


function ShowUser() {
    const { user, loading } = useAuth()
    if (loading) return <p>Carregando...</p>
    return <p>{user ? user.name : 'Sem usuário'}</p>
}


describe('AuthContext', () => {
    it('faz logout quando GET auth/me responde 401', async () => {
        localStorage.setItem('roteirize_token', 'token-expirado')
        vi.mocked(api.get).mockRejectedValue({ response: { status: 401 } })

        render(
            <MemoryRouter>
                <AuthProvider>
                    <ShowUser />
                </AuthProvider>
            </MemoryRouter>
        )
        expect(await screen.findByText('Sem usuário')).toBeInTheDocument()
        expect(api.get).toHaveBeenCalledWith('/auth/me')
        expect(localStorage.getItem('roteirize_token')).toBeNull()
    })
})