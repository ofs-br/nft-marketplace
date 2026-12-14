import { useCallback, useEffect, useRef, useState } from 'react'
import type { WalletProvider } from '../lib/wallet-providers'

export type WalletConnectionStatus = 'idle' | 'connecting' | 'connected' | 'refused'

export interface WalletConnectionState {
  status: WalletConnectionStatus
  provider?: WalletProvider
  address?: string
  network?: WalletProvider['network']
}

const CONNECT_DELAY_MS = 450

export function useWalletConnection() {
  const [pendingProvider, setPendingProvider] = useState<WalletProvider | null>(null)
  const [state, setState] = useState<WalletConnectionState>({ status: 'idle' })
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const requestConnect = useCallback((provider: WalletProvider) => {
    setPendingProvider(provider)
  }, [])

  const approve = useCallback(() => {
    if (!pendingProvider) return
    const provider = pendingProvider
    setPendingProvider(null)
    clearTimer()
    setState({ status: 'connecting', provider })
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      setState({
        status: 'connected',
        provider,
        address: provider.address,
        network: provider.network,
      })
    }, CONNECT_DELAY_MS)
  }, [clearTimer, pendingProvider])

  const refuse = useCallback(() => {
    if (!pendingProvider) return
    setState({ status: 'refused', provider: pendingProvider })
    setPendingProvider(null)
  }, [pendingProvider])

  const cancelRequest = useCallback(() => {
    setPendingProvider(null)
  }, [])

  const disconnect = useCallback(() => {
    clearTimer()
    setState({ status: 'idle' })
  }, [clearTimer])

  return {
    ...state,
    pendingProvider,
    requestConnect,
    approve,
    refuse,
    cancelRequest,
    disconnect,
  }
}

export type WalletConnectionController = ReturnType<typeof useWalletConnection>
