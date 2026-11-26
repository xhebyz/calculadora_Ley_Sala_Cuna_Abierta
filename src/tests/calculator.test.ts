import { describe, expect, it } from 'vitest'
import { calculate, compareScenario, parameters } from '../domain/calculator/model'

const base = { price: 532162, contribution: 376000, enrollment: 0, rsh: 40 }

describe('simulación mensual', () => {
  it.each([100000, 376000])('cubre un precio de %i íntegramente', (price) => {
    expect(calculate({ ...base, price })).toMatchObject({
      base: price,
      supplement: 0,
      fundShare: 1,
      monthly: 0,
    })
  })
  it('aplica el tope del suplemento cuando la mensualidad lo supera', () => {
    expect(calculate(base)).toMatchObject({ supplement: 28200, monthly: 127962, fund: 404200 })
  })
  it.each([
    [39, 10000],
    [40, 10000],
    [41, 6000],
    [60, 6000],
    [61, 0],
    [100, 0],
  ])('aplica el tramo RSH %i', (rsh, supplement) => {
    expect(calculate({ ...base, price: 396000, rsh }).supplement).toBe(supplement)
  })
  it('utiliza el aporte ingresado y parámetros configurados', () => {
    const result = calculate(
      { ...base, price: 500000, contribution: 400000 },
      { ...parameters, supplementCap: 0.1 },
    )
    expect(result).toMatchObject({
      base: 400000,
      supplement: 20000,
      monthly: 80000,
      capStartsAt: 440000,
    })
  })
  it.each([NaN, Infinity, -1, 0.5, 1_000_000_001])('rechaza un monto inválido (%s)', (price) => {
    expect(() => calculate({ ...base, price })).toThrow()
  })
  it.each([0, 100.2, 101])('rechaza un tramo inválido (%s)', (rsh) => {
    expect(() => calculate({ ...base, rsh })).toThrow()
  })
  it('anualiza el copago y agrega la matrícula por separado', () => {
    expect(calculate({ ...base, enrollment: 150000 })).toMatchObject({
      annual: 1535544,
      annualWithEnrollment: 1685544,
      grossAnnual: 6535944,
    })
  })
  it('utiliza denominadores seguros cuando la mensualidad es cero', () => {
    expect(calculate({ ...base, price: 0 })).toMatchObject({
      fundShare: 0,
      familyShare: 0,
      monthly: 0,
    })
  })
  it('limita el copago hipotético al 20% y calcula la diferencia', () => {
    expect(compareScenario(base)).toEqual({
      monthly: 106432,
      annual: 1277184,
      monthlyDifference: 21530,
      annualDifference: 258360,
    })
    expect(compareScenario({ ...base, price: 396000 }).monthlyDifference).toBe(0)
  })
})
