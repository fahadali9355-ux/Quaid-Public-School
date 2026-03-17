const fs = require('fs');
const glob = require('glob');

// Use hardcoded path
const baseDir = 'e:/quaid-public-school/frontend';

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = dir + '/' + file;
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            /* Recurse into a subdirectory */
            results = results.concat(walk(file));
        } else { 
            /* Is a file */
            if(file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.css')){
                results.push(file);
            }
        }
    });
    return results;
}

const appFiles = walk(baseDir + '/app');
const compFiles = walk(baseDir + '/components');

const allFiles = appFiles.concat(compFiles);
let count = 0;

allFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    content = content.replace(/teal-/g, 'rose-');
    content = content.replace(/teal/g, 'rose');
    content = content.replace(/emerald-/g, 'red-');
    if(original !== content){
        fs.writeFileSync(file, content, 'utf8');
        count++;
    }
});

fs.writeFileSync(baseDir + '/SUCCESS.txt', 'Modified ' + count + ' files.');
