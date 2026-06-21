const fs = require('fs');
const path = require('path');
const https = require('https');
const AdmZip = require('adm-zip');

const directUrl = 'https://codeload.github.com/haixuchi80-sketch/22222222/zip/refs/heads/main';
const zipPath = path.join(process.cwd(), 'repo2.zip');

console.log('Downloading directly from codeload...', directUrl);

const req = https.get(directUrl, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  }
}, (res) => {
  console.log('Status code:', res.statusCode);
  console.log('Headers:', JSON.stringify(res.headers, null, 2));
  
  const file = fs.createWriteStream(zipPath);
  res.pipe(file);
  
  let size = 0;
  res.on('data', d => {
    size += d.length;
    console.log(`Received data chunk: ${d.length} bytes (Total: ${size} bytes)`);
  });
  
  file.on('finish', () => {
    file.close();
    console.log('Finished downloading repo2.zip! Total bytes:', size);
    if (size > 0) {
      console.log('Extracting ZIP...');
      try {
        const zip = new AdmZip(zipPath);
        zip.extractAllTo(process.cwd(), true);
        console.log('Extraction done to workspace root.');
      } catch (e) {
        console.error('Extraction error:', e);
      }
    }
  });
});

req.on('error', (err) => {
  console.error('Request error:', err);
});
