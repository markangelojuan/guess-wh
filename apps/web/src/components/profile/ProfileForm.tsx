import { useState, type ReactNode } from "react";
import { LIMITS } from "@guess-wh/shared";
import { AVATARS } from "../../avatars";
import AvatarPicker from "./AvatarPicker";
import MagneticButton from "../ui/MagneticButton";
import TextField from "../ui/TextField";

interface Props {
  submitLabel: string;
  busy?: boolean;
  error?: string | null;
  children?: ReactNode;
  onSubmit: (nickname: string, avatar: string) => void;
  ready?: boolean; 
}

export default function ProfileForm({ submitLabel, busy, error, ready = true, children, onSubmit }: Props) {
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready && nickname.trim()) onSubmit(nickname.trim(), avatar);
      }}
    >
      {children}

      <AvatarPicker value={avatar} onChange={setAvatar} />

      <TextField
        label="Nickname"
        autoComplete="nickname"
        maxLength={LIMITS.NICKNAME_MAX}
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
      />

      {error && (
        <p role="alert" className="text-center text-sm font-bold text-red-400">
          {error}
        </p>
      )}

      <MagneticButton disabled={busy || !ready || !nickname.trim()}>
        {busy ? "Please wait…" : submitLabel}
      </MagneticButton>
    </form>
  );
}