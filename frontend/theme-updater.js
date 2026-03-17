const fs = require('fs');
const path = require('path');

const SRC_DIRS = [
  path.join(process.cwd(), 'app'),
  path.join(process.cwd(), 'components')
];

console.log("Starting theme replacement in:", SRC_DIRS);

function walkSync(dir, filelist = []) {
  if (!fs.existsSync(dir)) {
    console.log("Directory does not exist:", dir);
    return filelist;
  }
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    try {
      if (fs.statSync(dirFile).isDirectory()) {
         filelist = walkSync(dirFile, filelist);
      } else {
        if (dirFile.endsWith('.tsx') || dirFile.endsWith('.ts') || dirFile.endsWith('.css')) {
            filelist.push(dirFile);
        }
      }
    } catch (err) {
      if (err.code === 'ENOENT' || err.code === 'EACCES' || err.code === 'EPERM') return;
      throw err;
    }
  });
  return filelist;
}

let files = [];
for (const dir of SRC_DIRS) {
  files = files.concat(walkSync(dir));
}

console.log(`Found ${files.length} files to process.`);

let changedCount = 0;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  let newContent = content;
  
  // Replace teal with rose
  newContent = newContent.replace(/teal-/g, 'rose-');
  newContent = newContent.replace(/teal/g, 'rose'); 
  
  // Replace emerald with red
  newContent = newContent.replace(/emerald-/g, 'red-');
  
  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    changedCount++;
  }
}

console.log(`\nTheme replacement complete! Modified ${changedCount} files.`);
