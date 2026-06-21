const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const AdmZip = require('adm-zip');

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    console.log(`[HTTP GET] Requesting: ${url}`);
    
    const parsedUrl = new URL(url);
    const options = {
      protocol: parsedUrl.protocol,
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/zip, application/octet-stream, */*'
      }
    };

    const client = url.startsWith('https') ? https : http;
    
    const req = client.get(options, (response) => {
      console.log(`[HTTP STATUS] Received response with status code: ${response.statusCode}`);
      
      if (response.statusCode === 302 || response.statusCode === 301 || response.statusCode === 307 || response.statusCode === 308) {
        const redirectUrl = response.headers.location;
        console.log(`[REDIRECT] Following redirect to: ${redirectUrl}`);
        resolve(downloadFile(redirectUrl, dest));
        return;
      }
      
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download: Server returned status code ${response.statusCode}`));
        return;
      }
      
      const file = fs.createWriteStream(dest);
      let totalBytes = 0;
      
      response.on('data', (chunk) => {
        totalBytes += chunk.length;
        if (totalBytes % (1024 * 512) === 0 || totalBytes < 1024 * 1024) {
          // Log periodically
        }
      });
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        console.log(`[DOWNLOAD SUCCESS] File downloaded completely. Total size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
        resolve();
      });
      
      file.on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    });

    req.on('error', (err) => {
      console.error(`[REQUEST ERROR] GET failed: ${err.message}`);
      reject(err);
    });

    req.setTimeout(15000, () => {
      console.log('[TIMEOUT] Request timed out, aborting');
      req.destroy();
      reject(new Error('Request timed out'));
    });
  });
}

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
  const zipUrl = 'https://github.com/haixuchi80-sketch/22222222/archive/refs/heads/main.zip';
  const zipPath = path.join(process.cwd(), 'repo.zip');
  const extractDir = path.join(process.cwd(), 'temp_extract');

  console.log('--- STARTING GITHUB REPO DOWNLOAD ---');
  try {
    await downloadFile(zipUrl, zipPath);
    console.log('[ZIP ENGINE] Extracting ZIP using adm-zip...');
    
    if (fs.existsSync(extractDir)) {
      fs.rmSync(extractDir, { recursive: true, force: true });
    }
    fs.mkdirSync(extractDir, { recursive: true });

    const zip = new AdmZip(zipPath);
    zip.extractAllTo(extractDir, true);
    console.log('[ZIP ENGINE] Extraction complete. Finding directory structure...');

    const subdirs = fs.readdirSync(extractDir);
    console.log(`[ZIP ENGINE] Extracted contents list: ${JSON.stringify(subdirs)}`);
    const repoRootDirName = subdirs.find(name => name.startsWith('22222222'));
    if (!repoRootDirName) {
      throw new Error('Could not find repository root folder inside zip');
    }
    const repoRootDir = path.join(extractDir, repoRootDirName);
    console.log(`[FILE DISPATCHER] Root directory determined: ${repoRootDir}. Copying to workspace root...`);

    copyRecursiveSync(repoRootDir, process.cwd());

    // Clean up
    console.log('[CLEANUP] Removing temp files...');
    fs.rmSync(extractDir, { recursive: true, force: true });
    fs.rmSync(zipPath, { recursive: true, force: true });

    console.log('--- GITHUB PROCESS SUCCESSFUL ---');
  } catch (err) {
    console.error('[CRITICAL FAILURE] during download/extract:', err);
    process.exit(1);
  }
}

main();
