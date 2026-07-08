import fs from 'fs';
import path from 'path';

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (!file.endsWith('.js')) continue;
        const filepath = path.join(dir, file);
        let content = fs.readFileSync(filepath, 'utf-8');
        
        // Remove window.MindForge initializers
        content = content.replace(/window\.MindForge = window\.MindForge \|\| {};\n/g, '');
        content = content.replace(/window\.MindForge\.Exercises = window\.MindForge\.Exercises \|\| {};\n/g, '');
        
        // Replace window.MindForge.Exercises.<cat> =
        const categoryName = path.basename(file, '.js');
        const regex1 = new RegExp(`window\\.MindForge\\.Exercises\\.${categoryName}\\s*=\\s*`, 'g');
        content = content.replace(regex1, `export const ${categoryName} = `);
        
        // Mindfulness
        const regex2 = new RegExp(`window\\.MindForge\\.Mindfulness\\.${categoryName}\\s*=\\s*`, 'g');
        content = content.replace(regex2, `export const ${categoryName} = `);
        content = content.replace(/window\.MindForge\.Mindfulness = window\.MindForge\.Mindfulness \|\| {};\n/g, '');

        // Physical
        const regex3 = new RegExp(`window\\.MindForge\\.Physical\\.${categoryName}\\s*=\\s*`, 'g');
        content = content.replace(regex3, `export const ${categoryName} = `);
        content = content.replace(/window\.MindForge\.Physical = window\.MindForge\.Physical \|\| {};\n/g, '');

        fs.writeFileSync(filepath, content);
    }
}

processDir('./src/exercises');
processDir('./src/mindfulness');
processDir('./src/physical');

console.log('Conversion complete');
