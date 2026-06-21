const fs = require('fs');
const https = require('https');
const path = require('path');
const { execSync } = require('child_process');

const url = 'https://codeload.github.com/haixuchi80-sketch/22222222/zip/refs/heads/main';
const dest = path.join(__dirname, 'repo2.zip');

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

    const AdmZip = require('adm-zip');
    const zip = new AdmZip(dest);
    zip.extractAllTo(path.join(__dirname, 'sketch-main'), true);
    console.log('Extraction complete!');

    const sourceBase = path.join(__dirname, 'sketch-main');
    if (fs.existsSync(sourceBase)) {
      console.log('Source directory sketch-main exists!');
      // Find where src/shopify_merchant exists inside sketch-main
      function walk(dir) {
        let results = [];
        const list = fs.readdirSync(dir);
        list.forEach(file => {
          file = path.join(dir, file);
          const stat = fs.statSync(file);
          if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
          } else { 
            results.push(file);
          }
        });
        return results;
      }
      const allFiles = walk(sourceBase);
      console.log('Files list containing shopify_merchant or database:');
      const filtered = allFiles.filter(f => f.includes('shopify_merchant') || f.includes('database'));
      console.log(filtered.map(f => path.relative(sourceBase, f)));
    }
  });
}).on('error', (err) => {
  if (fs.existsSync(dest)) fs.unlinkSync(dest);
  console.error('Error during download:', err.message);
  process.exit(1);
});
