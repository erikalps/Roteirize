export const MIN_PASSWORD_LENGTH = 8

export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function hasPasswordNumber(password: string): boolean {
    return /\d/.test(password)
}

export function isValidPassword(password: string): boolean {
    return password.length >= MIN_PASSWORD_LENGTH && hasPasswordNumber(password)
}
export const TRIP_TITLE_MIN_LENGTH = 2
export const TRIP_TITLE_MAX_LENGTH = 120
export const TRIP_DESTINATION_MIN_LENGTH = 2
export const TRIP_DESTINATION_MAX_LENGTH = 300
export const NAME_MAX_LENGTH = 50




export function isValidDateRange(startDate: string, endDate: string): boolean {
    return endDate >= startDate
}

export interface TripFormErrors{
    title:string,
    destination:string,
    startDate: string,
    endDate: string
}

export const emptyTripErrors: TripFormErrors ={
    title:'',
    destination:'',
    startDate:'',
    endDate:''
}

export function validateTrip(data: {
    title: string,
    destination: string,
    startDate: string,
    endDate: string,
}): TripFormErrors {
    const errors = { ...emptyTripErrors }

    if (data.title.length < TRIP_TITLE_MIN_LENGTH) {
        errors.title = 'Título é obrigatório'
    } else if (data.title.length > TRIP_TITLE_MAX_LENGTH) {
        errors.title = `Título deve ter no máximo ${TRIP_TITLE_MAX_LENGTH} caracteres`
    }

    if (data.destination.length < TRIP_DESTINATION_MIN_LENGTH) {
        errors.destination = 'Destino é obrigatório'
    } else if (data.destination.length > TRIP_DESTINATION_MAX_LENGTH) {
        errors.destination = `Destino deve ter no máximo ${TRIP_DESTINATION_MAX_LENGTH} caracteres`
    }

    if (!data.startDate) {
        errors.startDate = 'Data de início é obrigatória'
    }

    if (!data.endDate) {
        errors.endDate = 'Data de fim é obrigatória'
    }

    if (data.startDate && data.endDate && !isValidDateRange(data.startDate, data.endDate)) {
        errors.endDate = 'Data de fim não pode ser anterior à data de início'
    }


    return errors
}

export function hasErrors(errors: TripFormErrors): boolean {
    return Object.values(errors).some(message => message !== '')
}