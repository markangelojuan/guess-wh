export const LIMITS = {
  PLAYERS_MIN: 2,
  PLAYERS_MAX: 30,
  ROUNDS_MIN: 2,
  ROUNDS_MAX: 5,
  NICKNAME_MAX: 16,
  CLUE_MAX: 120,
  ANSWER_MAX: 40,
  ROOM_CODE_LENGTH: 5,
  UPLOAD_MAX_BYTES: 25 * 1024 * 1024,
  PHOTO_MAX_SIDE_PX: 1024,
} as const;

export const TIMERS = {
  TURN_SECONDS_MIN: 15,
  TURN_SECONDS_MAX: 60,
  SETUP_SECONDS_DEFAULT: 45,
  GUESS_SECONDS_DEFAULT: 45,
  CARD_PREP_MS: 120_000,
  DEAL_MS: 3_000,
  REVEAL_MS: 7_000,
  REJOIN_GRACE_MS: 60_000,
} as const;

// Hints unlock at these fractions of elapsed guess time
export const HINTS = {
  LETTER_REVEAL_AT: [0.4, 0.7],
  PHOTO_STAGES: 4, // stage 0 = most blurred, last = sharp (sent only when unlocked)
  PHOTO_UNLOCK_AT: [0, 0.3, 0.55, 0.8], // one entry per stage
} as const;

export const SCORING = {
  GUESSER_MIN: 100,
  GUESSER_MAX: 500, // scaled by time left
  FINAL_ROUND_MULTIPLIER: 1.5,
  SETTER_MAX: 300,
  SETTER_IDEAL_MIN: 0.3, // solve ratio band that earns full points
  SETTER_IDEAL_MAX: 0.7,
  SETTER_PENALTY_NOBODY_SOLVED: -50, // too hard
  SETTER_PENALTY_TOO_EASY: -50, // reached when everyone solves it
  SETTER_PENALTY_TIMEOUT: -100,
  BANDS_MIN_GUESSERS: 3, // below this, ratios are meaningless
  WHEN_PARTIAL_CREDIT: true,
} as const;

export const MATCHING = {
  CLOSE_MAX_DISTANCE: 1, // edit distance that triggers "so close!"
  CLOSE_MIN_LENGTH: 4,
} as const;

// Letters (any language) and spaces only
export const ANSWER_CHARS_REGEX = /^[\p{L} ]+$/u

export const WHEN = {
  YEAR_MIN: 1000,
  // distance at which closeness hits 0, in years / months / days
  ZERO_AT: { year: 10, month: 24, day: 365 },
  SOLVED_MIN_CLOSENESS: 0.5,
} as const;

export const UPLOAD_PATH = "/upload";
