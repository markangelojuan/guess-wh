import { MotionConfig } from 'motion/react'
import type { RoomSnapshot } from '@guess-wh/shared'
import { useGame } from '../../store/game'
import GuessPanel from './guess/GuessPanel'
import Reveal from './Reveal'
import Scoreboard from './Scoreboard'
import SetupWhat from './setup/SetupWhat'
import GuessWhen from './guess/GuessWhen'
import SetupWhen from './setup/SetupWhen'
import SwapWho from './setup/SwapWho'
import SetupWhere from './setup/SetupWhere'
import StageCard from './StageCard'
import TurnHeader from './TurnHeader'
import { MODES } from './modes'

export default function Game({ snapshot }: { snapshot: RoomSnapshot }) {
  const session = useGame((s) => s.session)
  const turn = snapshot.turn
  if (!turn) return <p className="p-6 text-center text-slate-400">Loading…</p>

  const { phase, settings } = snapshot
  const setter = snapshot.players.find((p) => p.id === turn.setterId)
  const isSetter = turn.setterId === session?.playerId
  const mode = MODES[turn.mode]

  const totalSeconds =
    phase === 'SETUP'
      ? settings.setupSeconds
      : phase === 'GUESSING'
        ? settings.guessSeconds
        : undefined

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto grid max-w-5xl items-start gap-4 px-4 py-4 md:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-4">
          <TurnHeader snapshot={snapshot} totalSeconds={totalSeconds} />

          <main>
            {phase === 'TURN_DEAL' && (
              <StageCard
                key={`deal-${turn.index}`}
                icon={setter?.avatar}
                title={isSetter ? "It's your turn!" : `${setter?.nickname} is up next`}
                subtitle={`Get ready for a ${mode.label} puzzle`}
              />
            )}

            {phase === 'SETUP' &&
              (isSetter ? (
                <div className="space-y-4">
                  <SwapWho />
                  {turn.mode === 'WHEN' ? (
                    <SetupWhen />
                  ) : turn.mode === 'WHERE' ? (
                    <SetupWhere />
                  ) : (
                    <SetupWhat />
                  )}
                </div>
              ) : (
                <StageCard
                  icon={setter?.avatar}
                  title={`${setter?.nickname} is preparing…`}
                  subtitle={`A ${mode.label} puzzle is on the way`}
                />
              ))}

            {phase === 'GUESSING' &&
              (turn.mode === 'WHEN' ? (
                <GuessWhen snapshot={snapshot} />
              ) : (
                <GuessPanel snapshot={snapshot} />
              ))}
            {phase === 'REVEAL' && <Reveal snapshot={snapshot} />}
          </main>
        </div>

        <Scoreboard snapshot={snapshot} />
      </div>
    </MotionConfig>
  )
}