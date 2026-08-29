/* Gera docs/artifact.html — mesma app, sem as tags de documento,
   para republicar o Artifact quando o conteúdo mudar. */
const fs = require('fs');
const src = fs.readFileSync('docs/index.html', 'utf8');
const estilo = (src.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
const corpo  = (src.match(/<body>([\s\S]*)<\/body>/) || [,''])[1];
fs.writeFileSync('docs/artifact.html',
  '<title>DataLab OS</title>\n' + estilo + '\n' + corpo.trim() + '\n', 'utf8');
console.log('docs/artifact.html: ' + (fs.statSync('docs/artifact.html').size/1024).toFixed(1) + ' KB');
