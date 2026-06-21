const https = require('https');
const fs = require('fs');

const url = 'https://api.github.com/repos/haixuchi80-sketch/22222222/git/trees/main?recursive=1';

const options = {
  headers: {
    'User-Agent': 'Mozilla/5.0'
  }
};

https.get(url, options, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    try {
      const data = JSON.parse(body);
      if (data.tree) {
        const files = data.tree.map(item => `${item.path} (${item.type})`);
        fs.writeFileSync('all_sketch_files.txt', files.join('\n'), 'utf8');
        console.log('Successfully wrote sketch files to all_sketch_files.txt');
      } else {
        console.error('No tree found!');
      }
    } catch (e) {
      console.error('Error parsing JSON:', e);
    }
  });
}).on('error', err => {
  console.error('Error fetching tree:', err);
});
