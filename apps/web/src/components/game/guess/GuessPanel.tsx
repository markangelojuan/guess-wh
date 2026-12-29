import { useState, type FormEvent } from "react";
import { LIMITS, type RoomSnapshot } from "@guess-wh/shared";
import { useGame } from "../../../store/game";
import { photoSrc } from "../../../socket";
import Blanks from "../Blanks";
import Flag from "../Flag";
import Clue from "./Clue";
import Frame from "../Frame";
import GuessLayout from "./GuessLayout";
import MagneticButton from "../../ui/MagneticButton";
import TextField from "../../ui/TextField";
import SmartImage from "../../ui/SmartImage";

export default function GuessPanel({ snapshot }: { snapshot: RoomSnapshot }) {
  const { feed, submitGuess } = useGame();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const turn = snapshot.turn!;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const guess = text.trim();
    if (!guess) return;
    const res = await submitGuess(guess);
    if (res.ok) {
      setText("");
      setError(null);
    } else {
      setError(res.error);
    }
  }

  return (
    <GuessLayout
      snapshot={snapshot}
      question={
        turn.mode === "WHO"
          ? "Who is it?"
          : turn.mode === "WHERE"
            ? "Where is this flag from?"
            : "What is it?"
      }
      stage={
        <>
          {turn.photoUrl && (
            <Frame>
              <SmartImage
                src={photoSrc(turn.photoUrl)}
                alt="Mystery"
                loadingClassName="size-56"
                imgClassName="max-h-72 max-w-full"
              />
            </Frame>
          )}
          {turn.flagCode && (
            <Frame>
              <Flag code={turn.flagCode} size="8rem" />
            </Frame>
          )}
          {turn.clue && <Clue text={turn.clue} />}
          {turn.wordLengths && (
            <Blanks
              lengths={turn.wordLengths}
              revealed={turn.revealedLetters ?? {}}
            />
          )}
        </>
      }
      items={feed.map((e) => ({
        key: e.id,
        playerId: e.playerId,
        correct: e.kind === "correct",
        text: e.kind === "correct" ? undefined : e.text,
      }))}
      error={error}
    >
      <form onSubmit={submit} className="space-y-3">
        <TextField
          label="Your guess"
          autoFocus
          autoComplete="off"
          value={text}
          maxLength={LIMITS.ANSWER_MAX}
          onChange={(e) => setText(e.target.value.replace(/[^\p{L} ]/gu, ""))}
        />
        <MagneticButton disabled={!text.trim()}>Guess</MagneticButton>
      </form>
    </GuessLayout>
  );
}
