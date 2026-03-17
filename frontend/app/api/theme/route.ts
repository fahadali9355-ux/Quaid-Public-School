import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST() {
  const baseDir = process.cwd();
  
  function getFiles(dir: string) {
    if (!fs.existsSync(dir)) return [];
    let files: string[] = [];
    fs.readdirSync(dir).forEach(file => {
      const fullPath = path.join(dir, file);
      if (fs.statSync(fullPath).isDirectory()) {
        files = files.concat(getFiles(fullPath));
      } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
        files.push(fullPath);
      }
    });
    return files;
  }

  const allFiles = getFiles(path.join(baseDir, 'app')).concat(getFiles(path.join(baseDir, 'components')));
  
  let count = 0;
  allFiles.forEach(file => {
      if(file.includes('route.ts')) return;
      
      let content = fs.readFileSync(file, 'utf8');
      let original = content;
      content = content.replace(/teal-/g, 'rose-');
      content = content.replace(/teal/g, 'rose');
      content = content.replace(/emerald-/g, 'red-');
      content = content.replace(/emerald/g, 'red');
      
      if (content !== original) {
          fs.writeFileSync(file, content, 'utf8');
          count++;
      }
  });

  return NextResponse.json({ success: true, count, totalFilesScanned: allFiles.length });
}
