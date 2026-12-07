import { useParams, Link, useNavigate } from "react-router";
import { useState, useEffect, useRef } from "react";
import type { SubmitEvent } from "react";
import axios from "axios";
import api from "../services/api";
import type { Trip } from "../types/trip";
import { formatDate } from "../utils/format";
import { validateTrip, hasErrors, emptyTripErrors } from "../utils/validation";
import './TripDetails.css'

function TripDetails() {
    const [trip, setTrip] = useState<Trip | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [generalError, setGeneralError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState('');
    const [destination, setDestination] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [errors, setErrors] = useState(emptyTripErrors);
    const [saveError, setSaveError] = useState('');
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const { id } = useParams();
    const navigate = useNavigate();
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        async function loadTrip() {
            setLoading(true)
            setNotFound(false)
            setGeneralError('')

            try {
                const response = await api.get(`/trips/${id}`)
                setTrip(response.data)
            } catch (err) {
                if (axios.isAxiosError(err) && err.response?.status === 404) {
                    setNotFound(true)
                } else {
                    setGeneralError('Não foi possível carregar a viagem')
                }
            } finally {
                setLoading(false)
            }
        }

        loadTrip()
    }, [id])

    if (loading) {
        return <p>Carregando viagem...</p>
    }

    if (notFound) {
        return (
            <div>
                <h1>Viagem não encontrada</h1>
                <p>Essa viagem não existe ou foi excluída.</p>
                <Link to="/dashboard">Voltar para minhas viagens</Link>
            </div>
        )
    }

    if (generalError || !trip) {
        return (
            <div>
                <p className="general-error">{generalError}</p>
                <Link to="/dashboard">Voltar para minhas viagens</Link>
            </div>
        )
    }

    function startEditing() {
        if (!trip) return

        setTitle(trip.title)
        setDestination(trip.destination)
        setStartDate(trip.startDate)
        setEndDate(trip.endDate)
        setErrors(emptyTripErrors)
        setSaveError('')
        setIsEditing(true)
    }

    function cancelEditing() {
        setIsEditing(false)
    }

    async function handleUpdate(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        const newErrors = validateTrip({ title, destination, startDate, endDate })
        setErrors(newErrors)
        if (hasErrors(newErrors)) return

        setSaving(true)
        setSaveError('')

        try {
            const response = await api.patch(`/trips/${id}`, {
                title,
                destination,
                start_date: startDate,
                end_date: endDate,
            })

            setTrip(response.data)
            setIsEditing(false)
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
            } else if (axios.isAxiosError(err) && err.response?.status === 404) {
                setNotFound(true)
            } else {
                setSaveError('Não foi possível salvar as alterações')
            }
        } finally {
            setSaving(false)
        }
    }

    function openDeleteDialog() {
        setDeleteError('')
        dialogRef.current?.showModal()
    }

    async function handleDelete() {
        setDeleting(true)
        setDeleteError('')

        try {
            await api.delete(`/trips/${id}`)
            navigate('/dashboard')
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                navigate('/dashboard')
            } else {
                setDeleteError('Não foi possível excluir a viagem')
            }
        } finally {
            setDeleting(false)
        }

    }


    return (
        <div className="details-container">
            <Link to="/dashboard">← Voltar</Link>

            {isEditing ? (
                <form onSubmit={handleUpdate}>
                    {saveError && <p className="general-error">{saveError}</p>}

                    <div className="input-container">
                        <label htmlFor="title">Título</label>
                        <input id="title" type="text" value={title} onChange={e => setTitle(e.target.value)} />
                        {errors.title && <p className="field-error">{errors.title}</p>}
                    </div>

                    <div className="input-container">
                        <label htmlFor="destination">Destino</label>
                        <input id="destination" type="text" value={destination} onChange={e => setDestination(e.target.value)} />
                        {errors.destination && <p className="field-error">{errors.destination}</p>}
                    </div>

                    <div className="input-container">
                        <label htmlFor="startDate">Data de início</label>
                        <input id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        {errors.startDate && <p className="field-error">{errors.startDate}</p>}
                    </div>

                    <div className="input-container">
                        <label htmlFor="endDate">Data de fim</label>
                        <input id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                        {errors.endDate && <p className="field-error">{errors.endDate}</p>}
                    </div>

                    <button type="button" onClick={cancelEditing}>Cancelar</button>
                    <button type="submit" className="submit-button" disabled={saving}>
                        {saving ? 'Salvando...' : 'Salvar'}
                    </button>
                </form>
            ) : (
                <>
                    <h1>{trip.title}</h1>
                    <p>{trip.destination}</p>
                    <p>{formatDate(trip.startDate)} → {formatDate(trip.endDate)}</p>
                    <button onClick={startEditing}>Editar</button>
                    <button type="button" onClick={openDeleteDialog}>Excluir</button>

                    <dialog
                        ref={dialogRef}
                        aria-labelledby="delete-dialog-title"
                        aria-describedby="delete-dialog-message"
                    >
                        <h2 id="delete-dialog-title">Excluir viagem</h2>
                        <p id="delete-dialog-message">
                            Excluir "{trip.title}"? Essa ação não pode ser desfeita.
                        </p>

                        {deleteError && <p className="general-error">{deleteError}</p>}

                        <button type="button" onClick={() => dialogRef.current?.close()}>Cancelar</button>
                        <button type="button" onClick={handleDelete} disabled={deleting}>
                            {deleting ? 'Excluindo...' : 'Excluir'}
                        </button>
                    </dialog>
                </>
            )}
        </div>
    )
}

export default TripDetails;