import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EditionPicker } from '@/features/nft-detail/components/edition-picker'
import type { NftEdition } from '@/shared/contracts/catalog'

afterEach(cleanup)

const editions: NftEdition[] = [
  {
    id: 'nft_01_ed_1',
    nftId: 'nft_01',
    label: 'Standard',
    priceEth: '1.19',
    availableQty: 12,
    maxPerOrder: 3,
  },
  {
    id: 'nft_01_ed_2',
    nftId: 'nft_01',
    label: 'Rare',
    priceEth: '2.4',
    availableQty: 0,
    maxPerOrder: 1,
  },
  {
    id: 'nft_01_ed_3',
    nftId: 'nft_01',
    label: 'Collector',
    priceEth: '3.1',
    availableQty: 2,
    maxPerOrder: 2,
  },
]

describe('EditionPicker', () => {
  it('keeps sold-out editions visible but disabled', () => {
    render(
      <EditionPicker
        nftId="nft_01"
        editions={editions}
        selectedEdition={editions[0]}
        onSelect={vi.fn()}
      />,
    )

    const standard = screen.getByRole('radio', {
      name: 'Standard',
    }) as HTMLInputElement
    const rare = screen.getByRole('radio', { name: 'Rare' }) as HTMLInputElement

    expect(standard.checked).toBe(true)
    expect(rare.disabled).toBe(true)
  })

  it('reports the selected edition and its purchase limits', () => {
    const onSelect = vi.fn()
    render(
      <EditionPicker
        nftId="nft_01"
        editions={editions}
        selectedEdition={editions[0]}
        onSelect={onSelect}
      />,
    )

    fireEvent.click(screen.getByRole('radio', { name: 'Collector' }))

    expect(onSelect).toHaveBeenCalledWith('nft_01_ed_3')
    expect(
      screen.getByText('12 disponíveis • até 3 por pedido'),
    ).toBeTruthy()
  })
})
