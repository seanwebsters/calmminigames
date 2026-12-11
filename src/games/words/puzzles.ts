/**
 * Curated Calm Words puzzles. Each is built around one word worth sitting
 * with; `words` lists every answer we accept (the layout picks which appear
 * in the crossword, the rest count as bonus words).
 */
export interface Puzzle {
  base: string;
  meaning: string;
  words: string[];
}

export const PUZZLES: Puzzle[] = [
  { base: 'CALMER', meaning: 'More at ease; settled, like water after the wind drops.', words: ['CALMER', 'CLEAR', 'CREAM', 'CAMEL', 'REALM', 'LACE', 'CARE', 'RACE', 'MALE', 'MEAL', 'LAME', 'REAL', 'EARL', 'CALM', 'CLAM', 'ACRE', 'MACE', 'CAME', 'MARE', 'RAM', 'ARM', 'ELM', 'EAR', 'ERA', 'MAR'] },
  { base: 'SILENT', meaning: 'Without sound. Notice that its letters also spell LISTEN.', words: ['SILENT', 'LISTEN', 'TINSEL', 'INLET', 'INLETS', 'ISLET', 'STEIN', 'LIST', 'NEST', 'LINT', 'TILE', 'SLIT', 'LENS', 'TINS', 'LIES', 'LENT', 'SENT', 'TIES', 'SITE', 'TEN', 'SIT', 'LET', 'NET', 'TIN', 'LIE', 'SIN', 'TIE'] },
  { base: 'GENTLE', meaning: 'Soft and kind in manner; mild, like early light.', words: ['GENTLE', 'GLEN', 'TEEN', 'GLEE', 'LENT', 'GENT', 'LEG', 'GEL', 'TEN', 'NET', 'LET', 'GET', 'EEL', 'TEE'] },
  { base: 'MEADOW', meaning: 'An open field of grass and wildflowers, often by water.', words: ['MEADOW', 'MEAD', 'MADE', 'DOME', 'MODE', 'WADE', 'OWED', 'MEOW', 'DEMO', 'MOW', 'DEW', 'DOE', 'MAD', 'ODE', 'AWE', 'OWE', 'WED', 'WOE'] },
  { base: 'STREAM', meaning: 'A small, steady flow of water — or of thought.', words: ['STREAM', 'MASTER', 'SMART', 'STEAM', 'MATES', 'TEAMS', 'TRAMS', 'MEAT', 'MATE', 'TEAM', 'STAR', 'RATS', 'ARTS', 'REST', 'SEAM', 'EAST', 'SEAT', 'TEAR', 'RATE', 'ARM', 'ART', 'EAT', 'SEA', 'TEA'] },
  { base: 'FOREST', meaning: 'A wide place of trees, where the air feels slower.', words: ['FOREST', 'FOSTER', 'SOFTER', 'FROST', 'STORE', 'FORTE', 'FORTS', 'SORE', 'ROSE', 'REST', 'SOFT', 'FORT', 'ROTE', 'TOES', 'ORES', 'FRET', 'TOE', 'ORE', 'SET', 'ROT', 'FOE'] },
  { base: 'GARDEN', meaning: 'A place where things are tended and allowed to grow.', words: ['GARDEN', 'DANGER', 'GANDER', 'RANGED', 'GRADE', 'RAGED', 'RANGE', 'ANGER', 'GRAND', 'DEAR', 'READ', 'DARE', 'EARN', 'NEAR', 'DRAG', 'AGED', 'RAG', 'DEN', 'END', 'AGE', 'AND', 'RAN', 'EAR'] },
  { base: 'SPRING', meaning: 'The season of beginning again.', words: ['SPRING', 'GRINS', 'RINGS', 'GRIP', 'RING', 'SPIN', 'SNIP', 'PINS', 'GRIN', 'SIGN', 'SING', 'GRIPS', 'PIG', 'NIP', 'RIP', 'SIP', 'PIN'] },
  { base: 'WINTER', meaning: 'The quiet season, when the world rests.', words: ['WINTER', 'TWINE', 'WRITE', 'TWIN', 'WIRE', 'WINE', 'REIN', 'TERN', 'RENT', 'TIRE', 'RITE', 'WREN', 'WET', 'WIN', 'NEW', 'TEN', 'TIN', 'NET', 'TIE'] },
  { base: 'OCEANS', meaning: 'The great waters; a reminder of how much room there is.', words: ['OCEANS', 'CANOES', 'OCEAN', 'CANOE', 'CONES', 'SCONE', 'CANES', 'CONE', 'ONCE', 'CANE', 'SANE', 'CONS', 'SONG', 'ONE', 'EONS', 'SEA', 'CAN'].filter((w) => w !== 'SONG') },
  { base: 'PETALS', meaning: 'The soft, coloured leaves of a flower.', words: ['PETALS', 'PLATES', 'PASTEL', 'STAPLE', 'PLEATS', 'LEAPT', 'SLEPT', 'PLATE', 'PETAL', 'LEAPS', 'PALE', 'PEAL', 'TALE', 'SALT', 'LAST', 'SLAP', 'PAST', 'STEP', 'PEST', 'PETS', 'TAPE', 'PET', 'SAP', 'APE'] },
  { base: 'CANDLE', meaning: 'A small, steady flame for the quiet hours.', words: ['CANDLE', 'LANCED', 'LANCE', 'CLEAN', 'DANCE', 'LACED', 'LACE', 'LANE', 'LEAN', 'LAND', 'DEAL', 'LEAD', 'CANE', 'DEAN', 'CLAD', 'AND', 'END', 'DEN', 'CAN'] },
  { base: 'NATURE', meaning: 'The living world, which asks nothing of us but attention.', words: ['NATURE', 'TUNER', 'TUNA', 'RENT', 'TURN', 'RUNE', 'TRUE', 'NEAR', 'EARN', 'TEAR', 'RATE', 'AUNT', 'TUNE', 'ANT', 'ART', 'URN', 'NUT', 'RUN', 'TAN', 'EAT'] },
  { base: 'SOOTHE', meaning: 'To gently ease or comfort.', words: ['SOOTHE', 'SHOOT', 'HOOTS', 'THOSE', 'ETHOS', 'SHOE', 'HOSE', 'HOST', 'SHOT', 'TOES', 'SHOO', 'HOOT', 'TOSH', 'HOT', 'TOE', 'SHE', 'THE', 'OOH'] },
  { base: 'CLOUDS', meaning: 'Water drifting in the sky, never in a hurry.', words: ['CLOUDS', 'COULD', 'CLOUD', 'SCOLD', 'COLDS', 'COLD', 'SOUL', 'LOUD', 'CODS', 'DUOS', 'CUDS', 'SOLD', 'OLD', 'SOD', 'COD'] },
  { base: 'WANDER', meaning: 'To move slowly without needing to arrive.', words: ['WANDER', 'WARNED', 'WARDEN', 'DRAWN', 'WANED', 'DARN', 'WAND', 'WARD', 'DRAW', 'WEAR', 'NEAR', 'DEAR', 'READ', 'DAWN', 'WREN', 'WANE', 'AND', 'NEW', 'RAW', 'WAR', 'AWE', 'END'] },
  { base: 'MOMENT', meaning: 'A brief point in time — the only place we ever live.', words: ['MOMENT', 'OMEN', 'MEMO', 'TOME', 'NOTE', 'TONE', 'MEN', 'TEN', 'NET', 'TOE', 'NOT', 'TON', 'MOM'] },
  { base: 'HARMONY', meaning: 'Different parts sounding well together.', words: ['HARMONY', 'MAYOR', 'HYMN', 'HORN', 'MORN', 'ROAM', 'MANY', 'NORM', 'MOAN', 'ROMAN', 'MANOR', 'RAY', 'MAY', 'HAY', 'YAM', 'ARM', 'MAN', 'MOAN', 'HAM', 'NAY'].filter((w, i, a) => a.indexOf(w) === i) },
  { base: 'SUNRISE', meaning: 'The first light of a new day.', words: ['SUNRISE', 'INSURE', 'RINSE', 'RISEN', 'SIREN', 'RUINS', 'NURSE', 'SUNS', 'RUSE', 'SURE', 'RISE', 'RUIN', 'SUN', 'SIR', 'URN', 'USE', 'SIN'] },
  { base: 'LANTERN', meaning: 'A gentle light you carry with you.', words: ['LANTERN', 'RENTAL', 'LEARNT', 'ANTLER', 'LATER', 'ALTER', 'LEARN', 'TERN', 'RENT', 'EARN', 'NEAR', 'LANE', 'LATE', 'TALE', 'RATE', 'ANT', 'TAN', 'ART'] },
  { base: 'BLOSSOM', meaning: 'A flower opening, in its own time.', words: ['BLOSSOM', 'BLOOMS', 'BLOOM', 'BOSS', 'LOSS', 'MOSS', 'SOLO', 'BOOM', 'BOOMS', 'LOBS', 'SLOB', 'SOB', 'MOB', 'LOB', 'BOO'] },
  { base: 'BREATHE', meaning: 'To take air in and let it go. Try one now.', words: ['BREATHE', 'BREATH', 'BATHE', 'HEART', 'EARTH', 'HATER', 'BEATER', 'BERTH', 'HEATER', 'BATH', 'HEAT', 'BEAT', 'BEAR', 'HEAR', 'RATE', 'TEAR', 'HARE', 'THERE', 'THREE', 'BEER', 'HERE', 'TREE'] },
  { base: 'PATIENCE', meaning: 'The quiet strength of letting things unfold.', words: ['PATIENCE', 'ENTICE', 'PANIC', 'PAINT', 'PIECE', 'NIECE', 'PANE', 'TAPE', 'PINE', 'CENT', 'NEAT', 'PITA', 'PEACE', 'PACE', 'CAPE', 'TINE', 'PINT', 'EPIC', 'NICE'] },
  { base: 'KINDNESS', meaning: 'Warmth offered freely — including to yourself.', words: ['KINDNESS', 'KINDS', 'DINES', 'SNIDE', 'SINK', 'SKIN', 'KIND', 'DISK', 'DESK', 'ENDS', 'SEND', 'SKINS', 'SINKS', 'KIN', 'INK', 'END', 'DEN'] },
  { base: 'SHELTER', meaning: 'A place that keeps you safe from the weather.', words: ['SHELTER', 'THERE', 'THREE', 'SHEET', 'STEER', 'RESET', 'TERSE', 'HERE', 'HEEL', 'REST', 'LETS', 'TREE', 'TREES', 'HERS', 'LEST', 'SHE', 'THE'] },
  { base: 'GRATEFUL', meaning: 'Noticing, with warmth, what you have been given.', words: ['GRATEFUL', 'FRUGAL', 'GREAT', 'GRATE', 'FLUTE', 'FLARE', 'ALTER', 'LATER', 'FATE', 'GATE', 'TRUE', 'LURE', 'FUEL', 'LEFT', 'RAFT', 'TEAR', 'RULE', 'GRUEL'] },
  { base: 'BALANCE', meaning: 'Steadiness, found again and again.', words: ['BALANCE', 'CABLE', 'CLEAN', 'LANCE', 'CANAL', 'BANAL', 'ABLE', 'BALE', 'LACE', 'CANE', 'BEAN', 'LANE', 'LEAN', 'CLAN', 'CAB', 'BAN', 'CAN'] },
  { base: 'HORIZON', meaning: 'The line where earth and sky meet, always a little further.', words: ['HORIZON', 'IRON', 'HORN', 'NOIR', 'ZOO', 'ION', 'NOR', 'RHINO', 'HOOR'].filter((w) => w !== 'HOOR') },
  { base: 'MINDFUL', meaning: 'Gently aware of what is happening, as it happens.', words: ['MINDFUL', 'FIND', 'MIND', 'FUND', 'MILD', 'FLU', 'FUN', 'FIN', 'DIM', 'MUD', 'NUDE'].filter((w) => w !== 'NUDE') },
  { base: 'STARLIT', meaning: 'Lit only by the stars.', words: ['STARLIT', 'TRAILS', 'TRIALS', 'START', 'TRAIL', 'TRIAL', 'STAIR', 'TILTS', 'STILT', 'TARTS', 'LIST', 'SALT', 'TAIL', 'RAIL', 'SLIT', 'STAR', 'TART', 'AIRS', 'ART', 'SIT', 'TAR'] },
];

export const DAILY_POOL = PUZZLES;
