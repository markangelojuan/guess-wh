import { useEffect, useState } from 'react'
import { LIMITS, UPLOAD_PATH } from '@guess-wh/shared'
import { SERVER_URL } from '../../socket'
import { useGame } from '../../store/game'
import { shrinkPhoto } from '../../compress'
import PhotoPicker from '../ui/PhotoPicker'
import ProgressButton from '../ui/ProgressButton'

// fetch can't report upload progress, XMLHttpRequest can
function send(form: FormData, onProgress: (p: number) => void) {
  return new Promise<{ ok: boolean; error?: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${SERVER_URL}${UPLOAD_PATH}`)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total)
    }
    xhr.onload = () => {
      let data: { ok?: boolean; error?: string } | null = null
      try {
        data = JSON.parse(xhr.responseText)
      } catch {
        // not JSON: treated as a failed upload below
      }
      const ok = xhr.status >= 200 && xhr.status < 300 && !!data?.ok
      resolve({ ok, error: data?.error })
    }
    xhr.onerror = () => reject(new Error('network'))
    xhr.send(form)
  })
}

export default function CardUpload() {
  const { snapshot, session, readyCard } = useGame()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [answer, setAnswer] = useState('')
  const [progress, setProgress] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  const me = snapshot?.players.find((p) => p.id === session?.playerId)
  if (!session || !me) return null

  const busy = progress !== null
  // a card is on the server and there are no unsaved changes
  const upToDate = !!me.hasCard && (saved || !file)

  const pick = (next: File) => {
    if (next.size > LIMITS.UPLOAD_MAX_BYTES) {
      return setError(`Photo is too large (max ${LIMITS.UPLOAD_MAX_BYTES / 1024 / 1024} MB)`)
    }
    setError(null)
    setSaved(false)
    setFile(next)
    setPreview(URL.createObjectURL(next))
  }

  const upload = async () => {
    if (!file || !answer.trim()) return
    setProgress(0)
    setError(null)
    try {
      const form = new FormData()
      form.append('code', session.code)
      form.append('playerId', session.playerId)
      form.append('token', session.token)
      form.append('answer', answer.trim())
      form.append('photo', await shrinkPhoto(file))
      const res = await send(form, setProgress)
      if (res.ok) setSaved(true)
      else setError(res.error ?? 'Upload failed')
    } catch {
      setError('Could not reach the server')
    } finally {
      setProgress(null)
    }
  }

  const ready = async () => {
    const res = await readyCard()
    if (!res.ok) setError(res.error)
  }

  return (
    <div className="space-y-5 rounded-3xl border-2 border-slate-700 bg-slate-800 p-4 shadow-[0_6px_0_var(--color-slate-600)] sm:p-5">
      <div className="text-center">
        <h2 className="text-lg font-semibold">Your WHO card (optional)</h2>
        <p className="mt-1 text-sm text-slate-400">
          Upload a photo of a person or thing and name it. You can swap it into your first turn,
          or it's played automatically in the last round.
        </p>
      </div>

      <PhotoPicker preview={preview} saved={upToDate} disabled={busy} onPick={pick}>
        <input
          aria-label="Who is it?"
          value={answer}
          disabled={busy}
          maxLength={LIMITS.ANSWER_MAX}
          onChange={(e) => {
            setAnswer(e.target.value.replace(/[^\p{L} ]/gu, ''))
            setSaved(false)
          }}
          placeholder="Who is it?"
          className="mt-3 w-full border-b-2 border-dashed border-slate-600 bg-transparent pb-1 text-center font-display text-lg font-semibold outline-none focus:border-brand-500"
        />
      </PhotoPicker>

      {error && <p role="alert" className="text-center text-sm font-bold text-red-400">{error}</p>}

      {upToDate && !busy ? (
        <button
          type="button"
          onClick={ready}
          className="h-14 w-full rounded-full bg-green-600 font-display text-lg font-semibold text-white shadow-[0_5px_0_#14532d]"
        >
          I'm ready
        </button>
      ) : (
        <ProgressButton progress={progress} disabled={!file || !answer.trim()} onClick={upload}>
          {me.hasCard ? 'Replace card' : 'Upload card'}
        </ProgressButton>
      )}
    </div>
  )
}