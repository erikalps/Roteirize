import { describe, it, expect } from 'vitest'
import {
  isValidEmail,
  isValidPassword,
  isValidDateRange,
  validateTrip,
  hasErrors,
  emptyTripErrors,
} from './validation'

describe('isValidEmail', () => {
  it('aceita email com usuário, @ e domínio com ponto', () => {
    expect(isValidEmail('erika@roteirize.com')).toBe(true)
  })

  it('recusa email sem domínio', () => {
    expect(isValidEmail('erika@')).toBe(false)
  })

  it('recusa email com espaço', () => {
    expect(isValidEmail('erika @roteirize.com')).toBe(false)
  })
})

describe('isValidPassword', () => {
  it('recusa senha com menos de 8 caracteres', () => {
    expect(isValidPassword('erika12')).toBe(false)
  })

  it('recusa senha com 8 caracteres sem número', () => {
    expect(isValidPassword('erikalps')).toBe(false)
  })

  it('aceita senha com 8 caracteres e número', () => {
    expect(isValidPassword('erika123')).toBe(true)
  })
})

describe('isValidDateRange', () => {
  it('recusa quando a data de fim vem antes da de início', () => {
    expect(isValidDateRange('2026-12-11', '2026-12-10')).toBe(false)
  })

  it('aceita quando a data de fim vem depois da de início', () => {
    expect(isValidDateRange('2026-12-11', '2026-12-26')).toBe(true)
  })

  it('aceita viagem que começa e termina no mesmo dia', () => {
    expect(isValidDateRange('2026-12-11', '2026-12-11')).toBe(true)
  })
})

describe('validateTrip', () => {
  const validTrip = {
    title: 'Carnaval',
    destination: 'Rio de Janeiro',
    startDate: '2026-12-11',
    endDate: '2026-12-26',
  }

  it('não retorna erro para viagem válida', () => {
    expect(validateTrip(validTrip)).toEqual(emptyTripErrors)
  })

  it('recusa quando título é vazio', () => {
    const errors = validateTrip({ ...validTrip, title: '' })
    expect(errors.title).toBe('Título é obrigatório')
  })

  it('recusa título com 1 caractere', () => {
    const errors = validateTrip({ ...validTrip, title: 'a' })
    expect(errors.title).toBe('Título é obrigatório')
  })

  it('aceita título com 2 caracteres', () => {
    const errors = validateTrip({ ...validTrip, title: 'ab' })
    expect(errors.title).toBe('')
  })

  it('recusa título com mais de 120 caracteres', () => {
    const errors = validateTrip({ ...validTrip, title: 'a'.repeat(121) })
    expect(errors.title).toBe('Título deve ter no máximo 120 caracteres')
  })

  it('recusa quando destino é vazio', () => {
    const errors = validateTrip({ ...validTrip, destination: '' })
    expect(errors.destination).toBe('Destino é obrigatório')
  })

  it('recusa quando data de início é vazia', () => {
    const errors = validateTrip({ ...validTrip, startDate: '' })
    expect(errors.startDate).toBe('Data de início é obrigatória')
  })

  it('recusa quando data de fim é vazia', () => {
    const errors = validateTrip({ ...validTrip, endDate: '' })
    expect(errors.endDate).toBe('Data de fim é obrigatória')
  })

  it('recusa quando data de fim vem antes da de início', () => {
    const errors = validateTrip({ ...validTrip, endDate: '2026-12-10' })
    expect(errors.endDate).toBe('Data de fim não pode ser anterior à data de início')
  })
})

describe('hasErrors', () => {
  it('retorna false quando nenhum campo tem erro', () => {
    expect(hasErrors(emptyTripErrors)).toBe(false)
  })

  it('retorna true quando algum campo tem erro', () => {
    expect(hasErrors({ ...emptyTripErrors, title: 'Título é obrigatório' })).toBe(true)
  })
})