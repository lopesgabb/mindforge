import os

replacement_map = {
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
    '🗻': '<i class="ph-fill ph-hands-clapping"></i>',
    '🌌': '<i class="ph-fill ph-galaxy"></i>',
    '✨': '<i class="ph-fill ph-sparkle"></i>',
    '👁️': '<i class="ph ph-eye"></i>',
    '🥁': '<i class="ph ph-drum"></i>',
    '🎹': '<i class="ph ph-piano-keys"></i>',
    '👀': '<i class="ph ph-eyes"></i>',
    '👉': '<i class="ph ph-hand-pointing"></i>',
    '👇': '<i class="ph ph-hand-pointing-down"></i>'
}

def explore_strictly(directory):
    for root, _, files in os.walk(directory):
        for file in files:
            if file.endswith('.js'):
                full_path = os.path.join(root, file)
                with open(full_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                modified = False
                for emoji, repl in replacement_map.items():
                    if emoji in content:
                        content = content.replace(emoji, repl)
                        modified = True
                
                if modified:
                    with open(full_path, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f'Replaced emojis in {full_path}')

if __name__ == '__main__':
    explore_strictly(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js'))
    print('Emoji replacement complete.')
