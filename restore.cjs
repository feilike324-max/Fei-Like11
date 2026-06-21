const fs = require('fs');
const https = require('https');
const path = require('path');
const { execSync } = require('child_process');

const url = 'https://codeload.github.com/ddffgweww/2222222222/zip/refs/heads/main';
const dest = path.join(__dirname, 'repo.zip');

console.log('Downloading ZIP from:', url);

const file = fs.createWriteStream(dest);

https.get(url, {
  headers: {
    'User-Agent': 'Mozilla/5.0'
  }
}, (response) => {
  if (response.statusCode !== 200) {
    console.error(`Failed to download: Status Code ${response.statusCode}`);
    process.exit(1);
  }
  response.pipe(file);
  file.on('finish', () => {
    file.close();
    console.log('ZIP download complete. Saved to:', dest);
    console.log('Size:', fs.statSync(dest).size, 'bytes');

    console.log('Installing adm-zip dynamically...');
    execSync('npm install --no-save adm-zip');

    console.log('Extracting ZIP archive...');
    const AdmZip = require('adm-zip');
    const zip = new AdmZip(dest);
    zip.extractAllTo(__dirname, true);
    console.log('Extraction complete!');

    // Let's copy files from 2222222222-main/src/shopify_merchant/ to src/shopify_merchant/
    // Let's check if 2222222222-main directory exists and see what directories it has!
    const sourceBase = path.join(__dirname, '2222222222-main');
    if (fs.existsSync(sourceBase)) {
      console.log('Source directory 2222222222-main exists!');
      // List contents of 2222222222-main/src/shopify_merchant/
      const sub = path.join(sourceBase, 'src', 'shopify_merchant');
      if (fs.existsSync(sub)) {
        console.log('shopify_merchant folder in zip contains:', fs.readdirSync(sub));
        const subDirs = fs.readdirSync(sub);
        for (const dir of subDirs) {
          const dirPath = path.join(sub, dir);
          if (fs.statSync(dirPath).isDirectory()) {
             console.log(`Contents of ${dir}:`, fs.readdirSync(dirPath));
          }
        }
      } else {
        console.log('No shopify_merchant folder found in zip src/');
      }
    } else {
       console.log('Source base 2222222222-main does not exist!');
    }
  });
}).on('error', (err) => {
  if (fs.existsSync(dest)) fs.unlinkSync(dest);
  console.error('Error during download:', err.message);
  process.exit(1);
});
