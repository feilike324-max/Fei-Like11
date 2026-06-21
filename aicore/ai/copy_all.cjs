const fs = require('fs');
const path = require('path');

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats && stats.isDirectory();
  
  if (isDirectory) {
    if (path.basename(src) === '.git') {
      return;
    }
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    const files = fs.readdirSync(src);
    for (const file of files) {
      copyRecursiveSync(path.join(src, file), path.join(dest, file));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

async function main() {
  const sourceDir = path.join(process.cwd(), '22222222-main');
  const targetDir = process.cwd();

  console.log('Copying files from:', sourceDir, 'to:', targetDir);
  if (!fs.existsSync(sourceDir)) {
    console.error('Source directory does not exist!');
    process.exit(1);
  }

  copyRecursiveSync(sourceDir, targetDir);
  console.log('Files copied successfully.');

  // Clean up
  console.log('Cleaning up temporary files...');
  fs.rmSync(sourceDir, { recursive: true, force: true });
  
  const filesToDelete = [
    'repo2.zip',
    'download_direct.cjs',
    'download_zip.cjs',
    'download_zip.ts',
    'test_fetch.cjs',
    'check_headers.cjs',
    'copy_all.cjs'
  ];

  for (const file of filesToDelete) {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  console.log('Cleanup finished!');
}

main();
