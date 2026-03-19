const fs = require('fs');

let html = fs.readFileSync('index-optimized.html', 'utf-8');

// Remover loading="lazy" duplicado y limpiar
html = html.replace(/loading="lazy"\s+alt=""\s+loading="lazy"/g, 'alt="" loading="lazy"');
html = html.replace(/loading="lazy"\s+loading="lazy"/g, 'loading="lazy"');

// La primera imagen (portada) NO debe tener lazy loading
html = html.replace(
  /<img\s+src="img\/foto-01\.jpeg"\s+loading="lazy"/,
  '<img src="img/foto-01.jpeg"'
);

// Agregar width y height hints para mejor performance
html = html.replace(/<img([^>]*?)>/g, (match) => {
  if (match.includes('width=')) return match; // Ya tiene dimensiones

  const src = match.match(/src="([^"]+)"/)?.[1] || '';
  const hasLazy = match.includes('loading="lazy"');
  const lazyAttr = hasLazy ? ' loading="lazy"' : '';

  // Portada: más grande
  if (src.includes('foto-01')) {
    return `<img src="${src}" alt="" width="1200" height="1600" style="width:100%;height:100%">`;
  }

  // Determinar dimensiones basadas en la clase del contenedor padre
  let width = 800, height = 800;

  // Intentar detectar el tipo desde el contexto
  const beforeMatch = html.substring(0, html.indexOf(match));
  const contextBefore = beforeMatch.slice(-200); // últimos 200 caracteres antes de la imagen

  if (contextBefore.includes('class="foto-item tall"')) {
    height = 1066; // aspect ratio 3:4
  } else if (contextBefore.includes('class="foto-item med"')) {
    height = 600; // aspect ratio 4:3
  } else if (contextBefore.includes('class="foto-item grande')) {
    height = 500; // aspect ratio 16:10
  }
  // sq queda 800x800

  return `<img src="${src}" alt=""${lazyAttr} width="${width}" height="${height}" style="width:100%;height:100%">`;
});

// Optimizar carga de fuentes
html = html.replace(
  /<link\s+href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]+"\s+rel="stylesheet"\s*\/>/,
  `<link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Crimson+Pro:ital,wght@0,300;0,400;1,300;1,400&display=swap" rel="stylesheet">`
);

fs.writeFileSync('index-optimized.html', html);
console.log('✓ HTML mejorado con lazy loading y dimensiones optimizadas');
