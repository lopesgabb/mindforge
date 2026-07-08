/**
 * MindForge — Web Audio API Engine
 * Shared audio utilities for musical exercises, Dual N-Back, and feedback
 */

let ctx = null;
let muted = false;

export function setMuted(value) {
    muted = Boolean(value);
    if (muted && window.speechSynthesis) window.speechSynthesis.cancel();
}

export function isMuted() {
    return muted;
}

export const NOTES = {
    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13,
    'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00,
    'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46,
    'G5': 783.99, 'A5': 880.00, 'B5': 987.77
};

export const NOTE_NAMES_PT = {
    'C': 'Dó', 'D': 'Ré', 'E': 'Mi', 'F': 'Fá',
    'G': 'Sol', 'A': 'Lá', 'B': 'Si'
};

export function getContext() {
    if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
}

/**
 * Play a tone at a specific frequency
 */
export function playTone(freq, duration = 0.3, type = 'sine', volume = 0.4) {
    if (muted) return;
    const audio = getContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);

    gain.gain.setValueAtTime(0, audio.currentTime);
    gain.gain.linearRampToValueAtTime(volume, audio.currentTime + 0.02);
    gain.gain.setValueAtTime(volume, audio.currentTime + duration - 0.05);
    gain.gain.linearRampToValueAtTime(0, audio.currentTime + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(audio.currentTime);
    osc.stop(audio.currentTime + duration);
}

/**
 * Play a musical note by name
 */
export function playNote(noteName, duration = 0.4) {
    const freq = NOTES[noteName];
    if (freq) playTone(freq, duration, 'triangle', 0.5);
}

/**
 * Play a beat/click sound
 */
export function playBeat(freq = 800, duration = 0.08) {
    if (muted) return;
    const audio = getContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, audio.currentTime);

    gain.gain.setValueAtTime(0.3, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(audio.currentTime);
    osc.stop(audio.currentTime + duration);
}

/**
 * Play a sequence of notes with timing
 */
export function playSequence(notes, intervalMs = 500) {
    return new Promise((resolve) => {
        notes.forEach((note, i) => {
            setTimeout(() => {
                playNote(note, 0.4);
                if (i === notes.length - 1) {
                    setTimeout(resolve, 500);
                }
            }, i * intervalMs);
        });
    });
}

/**
 * Speak a letter using SpeechSynthesis (for Dual N-Back)
 */
export function speakLetter(letter) {
    if (muted) return;
    if (!window.speechSynthesis) {
        const baseFreq = 200 + (letter.charCodeAt(0) - 65) * 40;
        playTone(baseFreq, 0.3, 'triangle', 0.4);
        return;
    }
    const utterance = new SpeechSynthesisUtterance(letter);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.2;
    utterance.volume = 0.8;
    window.speechSynthesis.speak(utterance);
}

/**
 * Play a metronome tick at specific time
 */
export function playMetronomeTick(strong = false) {
    playBeat(strong ? 1000 : 600, strong ? 0.1 : 0.06);
}

/**
 * Get note frequency
 */
export function getNoteFreq(name) {
    return NOTES[name] || 440;
}

/**
 * Vibrate device (mobile)
 */
export function vibrate(pattern = 100) {
    if (navigator.vibrate) navigator.vibrate(pattern);
}
