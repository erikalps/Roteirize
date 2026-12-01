import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import axios from "axios";
import { useAuth } from "../features/auth/AuthContext";
import api from "../services/api";
import "./Dashboard.css";
import { formatDate } from "../utils/format";

import {
    isValidDateRange,
    TRIP_TITLE_MIN_LENGTH,
    TRIP_TITLE_MAX_LENGTH,
    TRIP_DESTINATION_MIN_LENGTH,
    TRIP_DESTINATION_MAX_LENGTH,
} from "../utils/validation";


interface Trip {
    id: string,
    title: string,
    destination: string,
    startDate: string,
    endDate: string
}


function Dashboard() {
    const { user, logout } = useAuth();
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true)
    const [generalError, setGeneralError] = useState('')
    const [title, setTitle] = useState('')
    const [destination, setDestination] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [errors, setErrors] = useState({
        title: '',
        destination: '',
        startDate: '',
        endDate: '',
    })
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')

    useEffect(() => {
        async function loadTrips() {
            try {
                const response = await api.get('/trips')
                setTrips(response.data)
            } catch {
                setGeneralError('Não foi possível carregar suas viagens')
            } finally {
                setLoading(false)
            }
        }

        loadTrips()
    }, [])


    function validate() {
        const newErrors = { title: '', destination: '', startDate: '', endDate: '' }
        let valid = true

        if (title.length < TRIP_TITLE_MIN_LENGTH) {
            newErrors.title = 'Título é obrigatório'
            valid = false
        } else if (title.length > TRIP_TITLE_MAX_LENGTH) {
            newErrors.title = `Título deve ter no máximo ${TRIP_TITLE_MAX_LENGTH} caracteres`
            valid = false
        }

        if (destination.length < TRIP_DESTINATION_MIN_LENGTH) {
            newErrors.destination = 'Destino é obrigatório'
            valid = false
        } else if (destination.length > TRIP_DESTINATION_MAX_LENGTH) {
            newErrors.destination = `Destino deve ter no máximo ${TRIP_DESTINATION_MAX_LENGTH} caracteres`
            valid = false
        }

        if (!startDate) {
            newErrors.startDate = 'Data de início é obrigatória'
            valid = false
        }

        if (!endDate) {
            newErrors.endDate = 'Data de fim é obrigatória'
            valid = false
        }

        if (startDate && endDate && !isValidDateRange(startDate, endDate)) {
            newErrors.endDate = 'Data de fim não pode ser anterior à data de início'
            valid = false
        }

        setErrors(newErrors)
        return valid
    }


    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!validate()) return

        setSubmitting(true)
        setSubmitError('')

        try {
            const response = await api.post('/trips', {
                title,
                destination,
                start_date: startDate,
                end_date: endDate,
            })

            setTrips(prev =>
                [...prev, response.data].sort((a, b) => a.startDate.localeCompare(b.startDate))
            )

            setTitle('')
            setDestination('')
            setStartDate('')
            setEndDate('')
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 400 && err.response.data.fields) {
                const fields = err.response.data.fields
                setErrors(prev => ({
                    ...prev,
                    ...(fields.title && { title: fields.title[0] }),
                    ...(fields.destination && { destination: fields.destination[0] }),
                    ...(fields.start_date && { startDate: fields.start_date[0] }),
                    ...(fields.end_date && { endDate: fields.end_date[0] }),
                }))
            } else {
                setSubmitError('Não foi possível criar a viagem')
            }
        } finally {
            setSubmitting(false)
        }
    }


    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div>
                    <span className="dashboard-brand">roteirize</span>
                    <h1>Olá, {user?.name}</h1>
                </div>
                <button className="logout-button" onClick={logout}>Sair</button>
            </header>

            <section className="trip-list">
                <h2>Minhas viagens</h2>

                {loading ? (
                    <p className="trip-list-status">Carregando viagens...</p>
                ) : generalError ? (
                    <p className="general-error">{generalError}</p>
                ) : trips.length === 0 ? (
                    <p className="empty-state">Você ainda não tem viagens. Crie a primeira!</p>
                ) : (
                    <ul className="trip-cards">
                        {trips.map(trip => (
                            <li key={trip.id} className="trip-card">
                                <strong className="trip-title">{trip.title}</strong>
                                <span className="trip-destination">{trip.destination}</span>
                               <span className="trip-dates">{formatDate(trip.startDate)} → {formatDate(trip.endDate)}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="trip-form">
                <form onSubmit={handleSubmit}>
                    <h2>Qual sua próxima viagem?</h2>

                    {submitError && <p className="general-error">{submitError}</p>}

                    <div className="trip-form-grid">
                        <div className="input-container">
                            <label htmlFor="title">Título</label>
                            <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} />
                            {errors.title && <p className="field-error">{errors.title}</p>}
                        </div>

                        <div className="input-container">
                            <label htmlFor="destination">Destino</label>
                            <input type="text" id="destination" value={destination} onChange={e => setDestination(e.target.value)} />
                            {errors.destination && <p className="field-error">{errors.destination}</p>}
                        </div>

                        <div className="input-container">
                            <label htmlFor="startDate">Data de início</label>
                            <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} />
                            {errors.startDate && <p className="field-error">{errors.startDate}</p>}
                        </div>

                        <div className="input-container">
                            <label htmlFor="endDate">Data de fim</label>
                            <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} />
                            {errors.endDate && <p className="field-error">{errors.endDate}</p>}
                        </div>
                    </div>

                    <button type="submit" className="submit-button" disabled={submitting}>
                        {submitting ? 'Criando...' : 'Criar viagem'}
                    </button>
                </form>
            </section>
        </div>
    )
}

export default Dashboard;