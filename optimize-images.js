const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

// Verificar si sharp está disponible
try {
  const sharp = require('sharp');

  const files = fs.readdirSync('img').filter(f => f.match(/\.(jpeg|jpg|webp)$/));

  console.log('Optimizando imágenes...\n');

  files.forEach(file => {
    const filePath = path.join('img', file);
    const stats = fs.statSync(filePath);
    const sizeKB = stats.size / 1024;

    // Solo optimizar imágenes mayores a 500KB
    if (sizeKB > 500) {
      const outputPath = filePath.replace(/\.(jpeg|jpg)$/, '.webp');

      sharp(filePath)
        .webp({ quality: 85 })
        .toFile(outputPath)
        .then(info => {
          const newSizeKB = info.size / 1024;
          const saved = ((sizeKB - newSizeKB) / sizeKB * 100).toFixed(1);
          console.log(`✓ ${file} → ${path.basename(outputPath)}`);
          console.log(`  ${sizeKB.toFixed(0)} KB → ${newSizeKB.toFixed(0)} KB (${saved}% reducción)\n`);
        });
    }
  });
} catch (e) {
  console.log('❌ Sharp no está instalado. Instalando...\n');
  console.log('Ejecuta: npm install sharp\n');
  console.log('O las imágenes ya están en formato óptimo.');
}
