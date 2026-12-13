import { memory } from './memory.js';
import { logic } from './logic.js';
import { speed } from './speed.js';
import { attention } from './attention.js';
import { patterns } from './patterns.js';
import { mot } from './mot.js';
import { nback } from './nback.js';
import { ufov } from './ufov.js';
import { rhythm } from '../musical/rhythm.js';
import { melody } from '../musical/melody.js';
import { rotation, opSpan } from './spatial.js';

export const Exercises = {
    memory: [...memory, opSpan],
    logic,
    speed,
    attention,
    patterns: [...patterns, rotation],
    advanced: [nback, mot, ufov],
    musical: [rhythm, melody]
};
