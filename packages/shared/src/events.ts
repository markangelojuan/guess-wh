export const C2S = {
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_REJOIN: 'room:rejoin',
  ROOM_KICK: 'room:kick',
  ROOM_CLOSE: 'room:close',
  SETTINGS_UPDATE: 'settings:update',
  GAME_START: 'game:start',
  CARD_READY: 'card:ready',
  CARD_SKIP: 'card:skip',
  TURN_SWAP_WHO: 'turn:swapWho',
  TURN_SUBMIT_SETUP: 'turn:submitSetup',
  GUESS_SUBMIT: 'guess:submit',
  ROOM_PLAY_AGAIN: 'room:playAgain',
} as const

export const S2C = {
  ROOM_STATE: 'room:state', // full snapshot, sent on join/rejoin and phase changes
  ROOM_KICKED: 'room:kicked',
  ROOM_CLOSED: 'room:closed',
  TURN_DEALT: 'turn:dealt', // private: sent to the setter only
  FEED_ENTRY: 'feed:entry',
  GUESS_CLOSE: 'guess:close', // private "so close!"
  HINT_UNLOCKED: 'hint:unlocked',
  TURN_RESULT: 'turn:result',
  ERROR: 'error',
} as const

export type C2SEvent = (typeof C2S)[keyof typeof C2S]
export type S2CEvent = (typeof S2C)[keyof typeof S2C]