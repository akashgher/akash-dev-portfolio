const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\akash\\Downloads\\sky-portfolio-navbar-responsive-final\\sky-portfolio-filebased\\content\\products';
const files = fs.readdirSync(dir);

console.log('Files in directory:', files);

files.forEach(file => {
  const content = fs.readFileSync(path.join(dir, file), 'utf8');
  try {
    const json = JSON.parse(content);
    console.log(`${file}: VALID JSON, slug: ${json.slug}`);
  } catch (e) {
    console.log(`${file}: INVALID JSON`);
  }
});
