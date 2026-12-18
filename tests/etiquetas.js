// Confere a organização do repositório, sem navegador:
// 1. cada etiqueta de .github/labeler.yml existe em .github/etiquetas.json;
// 2. o arquivo VERSION tem uma versão como 1.2 ou 1.2.3.
// Uso: node tests/etiquetas.js
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (msg) => console.log('OK    ' + msg);
const falha = (msg) => { falhas++; console.log('FALHA ' + msg); };

const etiquetas = JSON.parse(fs.readFileSync(path.join(raiz, '.github/etiquetas.json'), 'utf8')).map((e) => e.name);
const labeler = fs.readFileSync(path.join(raiz, '.github/labeler.yml'), 'utf8');
const doLabeler = [...labeler.matchAll(/^(?:'([^']+)'|([^\s#'][^:]*)):\s*$/gm)].map((m) => m[1] || m[2]);

for (const nome of doLabeler) {
  if (etiquetas.includes(nome)) ok(`etiqueta "${nome}" do labeler.yml está em etiquetas.json`);
  else falha(`etiqueta "${nome}" do labeler.yml falta em .github/etiquetas.json`);
}

const versao = fs.readFileSync(path.join(raiz, 'VERSION'), 'utf8').trim();
if (/^\d+(\.\d+)+$/.test(versao)) ok(`VERSION tem uma versão válida: ${versao}`);
else falha(`VERSION não tem uma versão como 1.2 ou 1.2.3: "${versao}"`);

console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo');
process.exit(falhas ? 1 : 0);
