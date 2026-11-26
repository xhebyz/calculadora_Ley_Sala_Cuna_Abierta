import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { describe, expect, it } from 'vitest'
import { App } from '../app/App'
import { clp } from '../lib/format'

const simulator = () => within(screen.getByRole('region', { name: 'Calcula tu copago.' }))

describe('simulador ciudadano', () => {
  it('recalcula al cambiar región, provincia, comuna, tramo y montos', async () => {
    const user = userEvent.setup()
    render(<App />)
    const sim = simulator()
    expect(sim.getByText(clp(127962), { selector: '.result-main strong' })).toBeVisible()
    await user.selectOptions(sim.getByLabelText('Región'), '13')
    expect(sim.getByRole('spinbutton', { name: /Precio mensual/ })).toHaveValue(544260)
    await user.selectOptions(sim.getByLabelText('Provincia'), '131')
    await user.selectOptions(sim.getByLabelText('Comuna'), '13115')
    expect(sim.getByRole('spinbutton', { name: /Precio mensual/ })).toHaveValue(676067)
    await user.selectOptions(sim.getByLabelText('Tramo del Registro Social de Hogares'), '60')
    expect(sim.getByText(clp(283147), { selector: '.result-main strong' })).toBeVisible()
    fireEvent.change(sim.getByRole('spinbutton', { name: /Aporte base/ }), {
      target: { value: '500000' },
    })
    expect(sim.getByText(clp(153567), { selector: '.result-main strong' })).toBeVisible()
    expect(
      screen.getByText(clp(135213), { selector: '.scenario > strong', exact: false }),
    ).toBeVisible()
    fireEvent.change(sim.getByRole('spinbutton', { name: /Precio mensual/ }), {
      target: { value: '-2' },
    })
    expect(sim.getByRole('status')).toHaveTextContent('Revisa los montos')
    expect(sim.queryByRole('link', { name: 'WhatsApp' })).not.toBeInTheDocument()
  })
  it('tiene controles etiquetados y un menú accesible por teclado', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.tab()
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    expect(screen.getByRole('dialog', { name: 'Navegación' })).toBeVisible()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveFocus()
    const report = await axe.run(screen.getByRole('main'), {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(
      report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    ).toEqual([])
  })
})
