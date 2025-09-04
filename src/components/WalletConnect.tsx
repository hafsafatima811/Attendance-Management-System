import { useCallback, useEffect, useMemo, useState } from "react"
import { ethers, formatEther } from "ethers"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { getContractInstance } from "../lib/utils"

declare global {
  interface Window {
    ethereum?: any;
  }
}

type WalletState = {
  accountAddress: string | null
  balanceEth: string | null
}

export default function WalletConnect() {
  const [walletState, setWalletState] = useState<WalletState>({ accountAddress: null, balanceEth: null })
  const [isConnecting, setIsConnecting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [contractReady, setContractReady] = useState(false)

  const isConnected = useMemo(() => Boolean(walletState.accountAddress), [walletState.accountAddress])

  const refreshBalance = useCallback(async (account: string) => {
    const provider = new ethers.BrowserProvider(window.ethereum as any)
    const balance = await provider.getBalance(account)
    setWalletState((prev) => ({ ...prev, balanceEth: formatEther(balance) }))
  }, [])

  const handleConnect = useCallback(async () => {
    try {
      setIsConnecting(true)
      setErrorMessage(null)
      if (!window.ethereum) {
        throw new Error("MetaMask not detected. Please install it.")
      }
      const accounts: string[] = await window.ethereum.request({ method: "eth_requestAccounts" })
      const selected = accounts[0]
      setWalletState({ accountAddress: selected, balanceEth: null })
      await refreshBalance(selected)

      // Prepare contract instance on connect
      await getContractInstance()
      setContractReady(true)
    } catch (err: any) {
      setErrorMessage(err?.message ?? "Failed to connect wallet")
    } finally {
      setIsConnecting(false)
    }
  }, [refreshBalance])

  const handleDisconnect = useCallback(() => {
    // MetaMask doesn't expose a programmatic disconnect; clear app state
    setWalletState({ accountAddress: null, balanceEth: null })
    setContractReady(false)
    setErrorMessage(null)
  }, [])

  useEffect(() => {
    if (!window.ethereum) return
    const handleAccountsChanged = (accs: string[]) => {
      const next = accs && accs.length > 0 ? accs[0] : null
      setWalletState({ accountAddress: next, balanceEth: null })
      if (next) {
        refreshBalance(next)
      } else {
        setContractReady(false)
      }
    }
    const handleChainChanged = () => {
      if (walletState.accountAddress) refreshBalance(walletState.accountAddress)
    }
    window.ethereum.on?.("accountsChanged", handleAccountsChanged)
    window.ethereum.on?.("chainChanged", handleChainChanged)
    return () => {
      window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged)
      window.ethereum?.removeListener?.("chainChanged", handleChainChanged)
    }
  }, [refreshBalance, walletState.accountAddress])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet</CardTitle>
        <CardDescription>Connect MetaMask to view address and balance.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {!isConnected ? (
          <Button onClick={handleConnect} disabled={isConnecting}>
            {isConnecting ? "Connecting..." : "Connect Wallet"}
          </Button>
        ) : (
          <div className="space-5-2">
            <div className="text-sm">Address: {walletState.accountAddress}</div>
            <div className="text-sm">Balance: {walletState.balanceEth ?? "-"} ETH</div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => walletState.accountAddress && refreshBalance(walletState.accountAddress)}>
                Refresh Balance
              </Button>
              <Button variant="destructive" onClick={handleDisconnect}>Disconnect</Button>
            </div>
            {contractReady && <div className="text-xs text-green-600">Contract ready via Remix config</div>}
          </div>
        )}
        {errorMessage && <div className="text-sm text-red-600">{errorMessage}</div>}
      </CardContent>
    </Card>
  )
}


