import { useState } from 'react'
import { useGame } from '../store/game'

export default function SwapWho() {
  const { turnPrivate, swapWho } = useGame()
  const [error, setError] = useState<string | null>(null)
  if (!turnPrivate?.canSwapWho) return null

  const swap = async () => {
    const res = await swapWho()
    if (!res.ok) setError(res.error)
  }

  return (
    <div className="mb-4 space-y-2 rounded-xl bg-amber-900/40 p-3 text-center ring-1 ring-amber-500/50">
      <p className="text-sm">
        You have a WHO card. Play it now instead of this puzzle? You can only do this
        on your first turn.
      </p>
      <button
        onClick={swap}
        className="rounded-lg bg-amber-600 px-4 py-2 font-semibold hover:bg-amber-500"
      >
        Swap to WHO
      </button>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  )
}