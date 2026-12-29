import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import SmartImage from "./SmartImage";

interface Props {
  preview: string | null;
  saved: boolean;
  disabled?: boolean;
  onPick: (file: File) => void;
  children?: ReactNode; // caption area
}

const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** A polaroid you can tap or drop a photo onto. */
export default function PhotoPicker({
  preview,
  saved,
  disabled,
  onPick,
  children,
}: Props) {
  const [over, setOver] = useState(false);

  function take(file?: File) {
    if (file && !disabled && TYPES.includes(file.type)) onPick(file);
  }

  return (
    <motion.div
      animate={{ rotate: over ? 0 : -2, scale: over ? 1.03 : 1 }}
      className="mx-auto w-full max-w-64 rounded-lg border-2 border-slate-700 bg-white p-3 shadow-[0_8px_0_var(--color-slate-600)]"
    >
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files[0]);
        }}
        className={`relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded border-2 focus-within:border-brand-500 ${
          preview ? "border-transparent" : "border-dashed border-slate-600"
        } ${over ? "border-brand-500 bg-brand-400/15" : "bg-slate-900"}`}
      >
        <input
          type="file"
          accept={TYPES.join(",")}
          disabled={disabled}
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = ""; // lets the same file be picked again
          }}
          className="sr-only"
        />
        {preview ? (
          <>
            <SmartImage
              key={preview} // a new pick shows the skeleton again
              src={preview}
              alt="Your chosen photo"
              className="size-full"
              imgClassName="size-full object-cover"
            />
            <span className="absolute right-2 bottom-2 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">
              Change photo
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2 p-3 text-center">
            <motion.span
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="text-5xl"
            >
              📸
            </motion.span>
            <span className="font-display text-lg font-semibold">
              {saved ? "Replace your photo" : "Add a photo"}
            </span>
            <span className="text-xs text-slate-500">
              Tap or drop · JPG, PNG, WebP
            </span>
          </span>
        )}
        <AnimatePresence>
          {saved && (
            <motion.span
              initial={{ scale: 3, opacity: 0, rotate: -30 }}
              animate={{ scale: 1, opacity: 1, rotate: -12 }}
              exit={{ opacity: 0 }}
              className="absolute top-3 left-3 rounded-md border-4 border-green-400 bg-white/90 px-2 font-display text-xl font-bold text-green-400"
            >
              SAVED
            </motion.span>
          )}
        </AnimatePresence>
      </label>
      {children}
    </motion.div>
  );
}
