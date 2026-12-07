import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { ConfirmDialog } from '@/components/shared/confirm'
import { Sheet } from '@/components/shared/sheet'

afterEach(cleanup)

function ConfirmHarness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Sair
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Sair da sua conta?"
        description="Você precisará entrar novamente."
        confirmLabel="Confirmar saída"
        cancelLabel="Cancelar"
        onConfirm={() => setOpen(false)}
      />
    </>
  )
}

function SheetHarness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir filtros
      </button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Filtros"
        label="Filtros do catálogo"
        contentId="mobile-catalog-filters"
        footer={<button type="button">Ver resultados</button>}
      >
        <p>Conteúdo dos filtros</p>
      </Sheet>
    </>
  )
}

describe('ConfirmDialog', () => {
  it('opens as an alertdialog labelled by its title and keeps focus inside', async () => {
    render(<ConfirmHarness />)
    const trigger = screen.getByRole('button', { name: 'Sair' })
    trigger.focus()
    fireEvent.click(trigger)

    const dialog = await screen.findByRole('alertdialog')
    const title = screen.getByRole('heading', { name: 'Sair da sua conta?' })
    expect(dialog.getAttribute('aria-labelledby')).toBe(title.id)
    expect(dialog.textContent).toContain('Sair da sua conta?')
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('closes on cancel and restores focus to the trigger', async () => {
    render(<ConfirmHarness />)
    const trigger = screen.getByRole('button', { name: 'Sair' })
    trigger.focus()
    fireEvent.click(trigger)
    await screen.findByRole('alertdialog')

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('alertdialog')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('runs the confirmation action', async () => {
    render(<ConfirmHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }))
    await screen.findByRole('alertdialog')

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar saída' }))

    expect(screen.queryByRole('alertdialog')).toBeNull()
  })
})

describe('Sheet', () => {
  it('exposes a dialog with the requested accessible name and id', async () => {
    render(<SheetHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir filtros' }))

    const dialog = await screen.findByRole('dialog', { name: 'Filtros do catálogo' })
    expect(dialog.getAttribute('id')).toBe('mobile-catalog-filters')
    expect(screen.getByRole('heading', { name: 'Filtros' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ver resultados' })).toBeTruthy()
  })

  it('closes on Escape and restores focus to the trigger', async () => {
    render(<SheetHarness />)
    const trigger = screen.getByRole('button', { name: 'Abrir filtros' })
    trigger.focus()
    fireEvent.click(trigger)
    const dialog = await screen.findByRole('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })
})
