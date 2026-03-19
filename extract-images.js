const fs = require('fs');
const path = require('path');

// Leer el HTML
const html = fs.readFileSync('index.html', 'utf-8');

// Encontrar todas las imágenes base64
const regex = /<img[^>]*src="data:image\/(jpeg|jpg|png|webp);base64,([^"]+)"[^>]*>/g;
let match;
let imgCount = 0;
let newHtml = html;

while ((match = regex.exec(html)) !== null) {
  imgCount++;
  const format = match[1] === 'jpg' ? 'jpeg' : match[1];
  const base64Data = match[2];
  const fileName = `img/foto-${String(imgCount).padStart(2, '0')}.${format}`;

  // Guardar imagen
  const buffer = Buffer.from(base64Data, 'base64');
  fs.writeFileSync(fileName, buffer);

  console.log(`✓ Extraída: ${fileName} (${(buffer.length / 1024).toFixed(0)} KB)`);

  // Reemplazar en HTML
  const oldImg = match[0];
  const newImg = oldImg.replace(/src="data:image\/[^;]+;base64,[^"]+"/, `src="${fileName}" loading="lazy"`);
  newHtml = newHtml.replace(oldImg, newImg);
}

// Guardar nuevo HTML
fs.writeFileSync('index-optimized.html', newHtml);

console.log(`\n✓ ${imgCount} imágenes extraídas`);
console.log(`✓ HTML original: ${(fs.statSync('index.html').size / 1024 / 1024).toFixed(2)} MB`);
console.log(`✓ HTML optimizado: ${(fs.statSync('index-optimized.html').size / 1024).toFixed(2)} KB`);
