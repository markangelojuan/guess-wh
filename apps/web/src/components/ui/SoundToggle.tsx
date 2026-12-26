import { useState } from 'react'
import { isMuted, setMuted } from '../../sound'

export default function SoundToggle() {
  const [off, setOff] = useState(isMuted)
  return (
    <button
      type="button"
      aria-label={off ? 'Turn sound on' : 'Turn sound off'}
      onClick={() => {
        setMuted(!off)
        setOff(!off)
      }}
      className="fixed right-3 bottom-3 z-30 size-11 rounded-full border-2 border-slate-600 bg-slate-800 text-xl"
    >
      {off ? '🔇' : '🔊'}
    </button>
  )
}