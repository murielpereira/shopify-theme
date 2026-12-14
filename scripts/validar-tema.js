#!/usr/bin/env node
/*
 * Validação do tema (roda no CI e na sua máquina: `node scripts/validar-tema.js`).
 * Pega o que já derrubou o sync da Shopify ou deixou o editor em branco — ver docs/PADROES-DO-TEMA.md.
 * Sem dependências. Sai com código 1 se houver ERRO; AVISO não reprova.
 *
 * ERRO
 *   · JSON inválido (config/, locales/, templates/*.json, sections/*.json)
 *   · schema de seção ausente/ilegível, ou mais de um por arquivo
 *   · nome de seção ou de preset com mais de 25 caracteres (a Shopify recusa o arquivo)
 *   · id de configuração repetido no mesmo schema; range fora das regras; select com padrão inexistente
 *   · modelo/grupo que usa um tipo de seção que não existe em sections/
 * AVISO
 *   · modelo com chave de configuração que o schema da seção não conhece (o editor descarta)
 */
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const erros = [];
const avisos = [];
const rel = (p) => path.relative(RAIZ, p).replace(/\\/g, '/');
const ler = (p) => fs.readFileSync(p, 'utf8');
const lista = (dir, ext) => {
  const d = path.join(RAIZ, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith(ext)).map((f) => path.join(d, f));
};

// os modelos e a settings_data começam com um comentário /* ... */ gerado pela Shopify
function lerJson(arq) {
  const txt = ler(arq).replace(/^﻿/, '').replace(/^\s*\/\*[\s\S]*?\*\//, '');
  return JSON.parse(txt);
}

/* ───────── 1. JSON válido ───────── */
const jsons = [
  ...lista('config', '.json'),
  ...lista('locales', '.json'),
  ...lista('templates', '.json'),
  ...lista('sections', '.json'),
];
const json = {};
for (const arq of jsons) {
  try { json[rel(arq)] = lerJson(arq); }
  catch (e) { erros.push(`${rel(arq)}: JSON inválido — ${e.message}`); }
}

/* ───────── 2. Schemas das seções ───────── */
const LIMITE_NOME = 25;
const comprimento = (s) => [...String(s)].length;
const schemas = {}; // tipo da seção -> schema
for (const arq of lista('sections', '.liquid')) {
  const tipo = path.basename(arq, '.liquid');
  const txt = ler(arq);
  const blocos = [...txt.matchAll(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/g)];
  if (blocos.length === 0) continue; // seção sem schema (ex.: yampi-bundle-data) é permitida
  if (blocos.length > 1) { erros.push(`${rel(arq)}: mais de um {% schema %}`); continue; }
  let sc;
  try { sc = JSON.parse(blocos[0][1]); }
  catch (e) { erros.push(`${rel(arq)}: schema com JSON inválido — ${e.message}`); continue; }
  schemas[tipo] = sc;

  const nomes = [['name', sc.name], ...(sc.presets || []).map((p) => ['preset', p.name])];
  for (const [onde, nome] of nomes) {
    if (!nome || String(nome).startsWith('t:')) continue;
    if (comprimento(nome) > LIMITE_NOME) {
      erros.push(`${rel(arq)}: ${onde} "${nome}" tem ${comprimento(nome)} caracteres (máximo ${LIMITE_NOME})`);
    }
  }
  validarConfiguracoes(rel(arq), sc.settings || []);
  for (const b of sc.blocks || []) validarConfiguracoes(`${rel(arq)} (bloco ${b.type})`, b.settings || []);
}

function validarConfiguracoes(onde, settings) {
  const vistos = new Set();
  for (const s of settings) {
    if (s.id) {
      if (vistos.has(s.id)) erros.push(`${onde}: id de configuração repetido "${s.id}"`);
      vistos.add(s.id);
    }
    if (s.type === 'range') {
      const { min, max, step = 1, default: padrao } = s;
      if (!(max > min)) erros.push(`${onde}: range "${s.id}" com max ≤ min`);
      else {
        if ((max - min) / step > 101) erros.push(`${onde}: range "${s.id}" tem mais de 101 passos`);
        if (!Number.isInteger((max - min) / step)) erros.push(`${onde}: range "${s.id}": o passo não chega exatamente ao máximo`);
        if (padrao !== undefined && (padrao < min || padrao > max || !Number.isInteger((padrao - min) / step))) {
          erros.push(`${onde}: range "${s.id}": padrão ${padrao} fora do intervalo ou fora de um passo`);
        }
      }
    }
    if ((s.type === 'select' || s.type === 'radio') && s.default !== undefined && Array.isArray(s.options)) {
      if (!s.options.some((o) => o.value === s.default)) {
        erros.push(`${onde}: ${s.type} "${s.id}": padrão "${s.default}" não está nas opções`);
      }
    }
  }
}

// settings_schema.json (grupos do editor)
const ss = json['config/settings_schema.json'];
if (Array.isArray(ss)) {
  const ids = new Set();
  for (const g of ss) {
    validarConfiguracoes(`config/settings_schema.json (${g.name})`, g.settings || []);
    for (const s of g.settings || []) {
      if (!s.id) continue;
      if (ids.has(s.id)) erros.push(`config/settings_schema.json: id repetido entre grupos "${s.id}"`);
      ids.add(s.id);
    }
  }
}

/* ───────── 3. Modelos e grupos: seções existentes e chaves conhecidas ───────── */
const temArquivoBlocos = (tipo) => fs.existsSync(path.join(RAIZ, 'blocks', tipo + '.liquid'));
for (const [arq, j] of Object.entries(json)) {
  if (!(arq.startsWith('templates/') || /^sections\/.*-group\.json$/.test(arq))) continue;
  const secoes = j && j.sections;
  if (!secoes) continue;
  for (const [id, s] of Object.entries(secoes)) {
    const tipo = s.type;
    if (!tipo) { erros.push(`${arq}: seção "${id}" sem type`); continue; }
    if (tipo.startsWith('_') || tipo.startsWith('shopify://') || tipo === '@app') continue;
    if (!schemas[tipo] && !fs.existsSync(path.join(RAIZ, 'sections', tipo + '.liquid')) && !temArquivoBlocos(tipo)) {
      erros.push(`${arq}: seção "${id}" usa o tipo "${tipo}", que não existe em sections/`);
      continue;
    }
    const sc = schemas[tipo];
    if (!sc || !s.settings) continue;
    const conhecidas = new Set((sc.settings || []).map((x) => x.id).filter(Boolean));
    for (const chave of Object.keys(s.settings)) {
      if (!conhecidas.has(chave)) avisos.push(`${arq}: seção "${id}" (${tipo}) tem a chave "${chave}" que o schema não conhece (o editor descarta)`);
    }
  }
}

/* ───────── resultado ───────── */
for (const a of avisos) console.log('AVISO ' + a);
for (const e of erros) console.log('ERRO  ' + e);
console.log(`\n${jsons.length} JSON, ${Object.keys(schemas).length} seções com schema: ${erros.length} erro(s), ${avisos.length} aviso(s).`);
process.exit(erros.length ? 1 : 0);
