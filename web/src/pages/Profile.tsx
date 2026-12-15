import { useState } from "react";
import type { SubmitEvent } from "react";
import { Link } from "react-router";
import axios from "axios";
import { useAuth } from "../features/auth/AuthContext";
import api from "../services/api";
import { isValidEmail, isValidPassword, MIN_PASSWORD_LENGTH } from "../utils/validation";

const emptyPasswordErrors = { currentPassword: '', newPassword: '', confirmPassword: '' }

function Profile() {
    const { user, updateUser, logout } = useAuth()
    const [mode, setMode] = useState<'view' | 'editProfile' | 'changePassword'>('view')
    const [successMessage, setSuccessMessage] = useState('')

    // Formulário de nome e email
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [errors, setErrors] = useState({ name: '', email: '' })
    const [generalError, setGeneralError] = useState('')
    const [saving, setSaving] = useState(false)

    // Formulário de senha
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [passwordErrors, setPasswordErrors] = useState(emptyPasswordErrors)
    const [passwordGeneralError, setPasswordGeneralError] = useState('')
    const [savingPassword, setSavingPassword] = useState(false)

    if (!user) return null

    function startEditingProfile() {
        if (!user) return

        setName(user.name)
        setEmail(user.email)
        setSuccessMessage('')
        setMode('editProfile')
    }

    function cancelEditingProfile() {
        setErrors({ name: '', email: '' })
        setGeneralError('')
        setMode('view')
    }

    async function handleUpdateProfile(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        const newErrors = { name: '', email: '' }

        if (!name) {
            newErrors.name = 'Nome é obrigatório'
        }

        if (!email) {
            newErrors.email = 'Email é obrigatório'
        } else if (!isValidEmail(email)) {
            newErrors.email = 'Email inválido'
        }

        setErrors(newErrors)
        if (newErrors.name || newErrors.email) return

        setSaving(true)
        setGeneralError('')
        setSuccessMessage('')

        try {
            const response = await api.patch('/users/me', { name, email })
            updateUser(response.data)
            setMode('view')
            setSuccessMessage('Dados atualizados com sucesso')
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                setErrors(prev => ({ ...prev, email: 'Este email já está cadastrado' }))
            } else if (axios.isAxiosError(err) && err.response?.status === 400 && err.response.data.fields) {
                const fields = err.response.data.fields
                setErrors(prev => ({
                    ...prev,
                    ...(fields.name && { name: fields.name[0] }),
                    ...(fields.email && { email: fields.email[0] }),
                }))
            } else {
                setGeneralError('Não foi possível atualizar os dados')
            }
        } finally {
            setSaving(false)
        }
    }

    function startChangingPassword() {
        setSuccessMessage('')
        setMode('changePassword')
    }

    function clearPasswordForm() {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setPasswordErrors(emptyPasswordErrors)
        setPasswordGeneralError('')
    }

    function cancelChangingPassword() {
        clearPasswordForm()
        setMode('view')
    }

    async function handleChangePassword(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        const newErrors = { ...emptyPasswordErrors }

        if (!currentPassword) {
            newErrors.currentPassword = 'Senha atual é obrigatória'
        }

        if (!newPassword) {
            newErrors.newPassword = 'Nova senha é obrigatória'
        } else if (!isValidPassword(newPassword)) {
            newErrors.newPassword = `Nova senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres e pelo menos 1 número`
        } else if (newPassword === currentPassword) {
            newErrors.newPassword = 'A nova senha deve ser diferente da atual'
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Confirme a nova senha'
        } else if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = 'As senhas não coincidem'
        }

        setPasswordErrors(newErrors)
        if (newErrors.currentPassword || newErrors.newPassword || newErrors.confirmPassword) return

        setSavingPassword(true)
        setPasswordGeneralError('')
        setSuccessMessage('')

        try {
            await api.patch('/users/me/password', {
                current_password: currentPassword,
                new_password: newPassword,
            })
            clearPasswordForm()
            setMode('view')
            setSuccessMessage('Senha alterada com sucesso')
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 400 && err.response.data.fields) {
                const fields = err.response.data.fields
                setPasswordErrors(prev => ({
                    ...prev,
                    ...(fields.current_password && { currentPassword: fields.current_password[0] }),
                    ...(fields.new_password && { newPassword: fields.new_password[0] }),
                }))
            } else {
                setPasswordGeneralError('Não foi possível alterar a senha')
            }
        } finally {
            setSavingPassword(false)
        }
    }

    return (
        <div className="profile">
            <h1>Meu perfil</h1>
            <p role="status" className="success-message">{successMessage}</p>

            {mode === 'view' && (
                <div>
                    <dl>
                        <dt>Nome</dt>
                        <dd>{user.name}</dd>

                        <dt>Email</dt>
                        <dd>{user.email}</dd>

                        <dt>Membro desde</dt>
                        <dd>{new Date(user.createdAt).toLocaleDateString('pt-BR')}</dd>
                    </dl>

                    <button type="button" onClick={startEditingProfile}>Editar dados</button>
                    <button type="button" onClick={startChangingPassword}>Alterar senha</button>
                    <Link to="/dashboard" className="submit-button">Voltar</Link>
                    <button type="button" className="logout-button" onClick={logout}>Sair</button>
                </div>
            )}

            {mode === 'editProfile' && (
                <form onSubmit={handleUpdateProfile} noValidate>
                    {generalError && <p className="general-error" role="alert">{generalError}</p>}

                    <div className="input-container">
                        <label htmlFor="name">Nome</label>
                        <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} />
                        {errors.name && <p className="field-error">{errors.name}</p>}
                    </div>

                    <div className="input-container">
                        <label htmlFor="email">Email</label>
                        <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} />
                        {errors.email && <p className="field-error">{errors.email}</p>}
                    </div>

                    <button type="button" onClick={cancelEditingProfile}>Cancelar</button>
                    <button type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
                </form>
            )}

            {mode === 'changePassword' && (
                <form onSubmit={handleChangePassword} noValidate>
                    {passwordGeneralError && <p className="general-error" role="alert">{passwordGeneralError}</p>}

                    <div className="input-container">
                        <label htmlFor="currentPassword">Senha atual</label>
                        <input
                            type="password"
                            id="currentPassword"
                            autoComplete="current-password"
                            value={currentPassword}
                            onChange={e => setCurrentPassword(e.target.value)}
                        />
                        {passwordErrors.currentPassword && <p className="field-error">{passwordErrors.currentPassword}</p>}
                    </div>

                    <div className="input-container">
                        <label htmlFor="newPassword">Nova senha</label>
                        <input
                            type="password"
                            id="newPassword"
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                        />
                        {passwordErrors.newPassword && <p className="field-error">{passwordErrors.newPassword}</p>}
                    </div>

                    <div className="input-container">
                        <label htmlFor="confirmPassword">Confirme a nova senha</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                        />
                        {passwordErrors.confirmPassword && <p className="field-error">{passwordErrors.confirmPassword}</p>}
                    </div>

                    <button type="button" onClick={cancelChangingPassword}>Cancelar</button>
                    <button type="submit" disabled={savingPassword}>{savingPassword ? 'Salvando...' : 'Salvar'}</button>
                </form>
            )}
        </div>
    )
}

export default Profile;