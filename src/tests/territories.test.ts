import { describe, expect, it } from 'vitest'
import {
  communes,
  normalizeTerritory,
  prices,
  referenceContribution,
  referencePrice,
  regions,
} from '../domain/geography/territories'
import { readSimulation, simulationUrl } from '../features/simulator/state'

const territory = { region: '13', province: '131', commune: '13115' }
describe('referencias territoriales', () => {
  it('usa el CUT oficial y referencias con códigos válidos', () => {
    expect(regions).toHaveLength(16)
    expect(regions.flatMap((region) => region.provinces)).toHaveLength(56)
    expect(communes).toHaveLength(346)
    for (const row of prices.filter((item) => item.level === 'commune')) {
      expect(communes.find((commune) => commune.code === row.code)?.name).toBe(row.name)
    }
  })
  it('prioriza comuna, región y país en ese orden', () => {
    expect(referencePrice(territory).price).toBe(676067)
    expect(referencePrice({ ...territory, commune: '13101' }).price).toBe(544260)
    expect(referencePrice({ region: '02', province: '021', commune: '02101' }).price).toBe(532162)
    expect(referenceContribution('13')).toEqual({ amount: 376000, source: null })
  })
  it('descarta selecciones territoriales incompatibles', () => {
    expect(normalizeTerritory({ region: '02', province: '131', commune: '13115' })).toEqual({
      region: '02',
      province: '',
      commune: '',
    })
  })
  it('reconstruye enlaces compartibles sin publicar valores en la ruta al servidor', () => {
    const initial = readSimulation(
      'region=13&provincia=131&comuna=13115&aporte=400000&matricula=50000&rsh=60',
    )
    const url = new URL(simulationUrl(initial, 'https://example.test/'))
    expect(url.search).toBe('')
    expect(readSimulation(url.hash.split('?')[1])).toEqual(initial)
  })
  it('recupera valores de referencia si los parámetros son inválidos', () => {
    expect(readSimulation('precio=-9&aporte=Infinity&rsh=61').price).toBe(532162)
    expect(readSimulation('precio=-9&aporte=Infinity&rsh=61').rsh).toBe(40)
  })
})
