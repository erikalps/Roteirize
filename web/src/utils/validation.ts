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

export function isValidDateRange(startDate: string, endDate: string): boolean {
    return endDate >= startDate
}