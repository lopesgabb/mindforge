const fs = require('fs');
const path = require('path');

const map = {
    '🧠': '<i class="ph ph-brain"></i>',
    '🧩': '<i class="ph ph-puzzle-piece"></i>',
    '⚡': '<i class="ph ph-lightning"></i>',
    '🎯': '<i class="ph ph-target"></i>',
    '🔍': '<i class="ph ph-magnifying-glass"></i>',
    '🧬': '<i class="ph ph-dna"></i>',
    '🎵': '<i class="ph ph-music-note"></i>',
    '🚀': '<i class="ph-bold ph-arrow-right"></i>',
    '✅': '<i class="ph ph-check-circle"></i>',
    '📅': '<i class="ph ph-calendar-blank"></i>',
    '▶️': '<i class="ph-fill ph-play-circle"></i>',
    '⬜': '<i class="ph ph-circle"></i>',
    '💪': '<i class="ph ph-barbell"></i>',
    '🧘': '<i class="ph ph-lotus"></i>',
    '🔥': '<i class="ph ph-fire"></i>',
    '😴': '<i class="ph ph-moon"></i>',
    '🎉': '<i class="ph ph-confetti"></i>',
    '👍': '<i class="ph ph-thumbs-up"></i>',
    '⏱️': '<i class="ph ph-stopwatch"></i>',
    '🔄': '<i class="ph ph-arrows-clockwise"></i>',
    '🏆': '<i class="ph ph-trophy"></i>',
    '📊': '<i class="ph ph-chart-bar"></i>',
    '⭐': '<i class="ph-fill ph-star"></i>',
    '✏️': '<i class="ph ph-pencil-simple"></i>',
    '📦': '<i class="ph ph-package"></i>',
    '🗑️': '<i class="ph ph-trash"></i>',
    '📝': '<i class="ph ph-file-text"></i>',
    '🧪': '<i class="ph ph-flask"></i>',
    '📈': '<i class="ph ph-trend-up"></i>',
    '⏳': '<i class="ph ph-hourglass-high"></i>',
    '🌬️': '<i class="ph ph-wind"></i>',
    '🌱': '<i class="ph ph-plant"></i>',
    '🌿': '<i class="ph-fill ph-leaf"></i>',
    '🌳': '<i class="ph-fill ph-tree"></i>',
    '⛰️': '<i class="ph-fill ph-mountains"></i>',
    '🏔️': '<i class="ph-fill ph-mountain"></i>',
    '🗻': '<i class="ph-fill ph-hands-clapping"></i>', // metaphor
    '🌌': '<i class="ph-fill ph-galaxy"></i>',
    '✨': '<i class="ph-fill ph-sparkle"></i>',
    '👁️': '<i class="ph ph-eye"></i>',
    '🥁': '<i class="ph ph-drum"></i>',
    '🎹': '<i class="ph ph-piano-keys"></i>',
    '👀': '<i class="ph ph-eyes"></i>',
    '👉': '<i class="ph ph-hand-pointing"></i>',
    '👇': '<i class="ph ph-hand-pointing-down"></i>'
};

function exploreStrictly(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            exploreStrictly(fullPath);
        } else if (fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;
            for (const [emoji, replacement] of Object.entries(map)) {
                if (content.includes(emoji)) {
                    content = content.replaceAll(emoji, replacement);
                    modified = true;
                }
            }
            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Replaced emojis in ${fullPath}`);
            }
        }
    }
}

exploreStrictly(path.join(__dirname, 'js'));
console.log('Emoji replacement complete.');
