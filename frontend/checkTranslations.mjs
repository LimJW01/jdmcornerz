// Part of `npm run lint`: checks that every text in t('...') and translatable('...') has a
// translation in both languages, and that no translation is left over, given twice, or missing one
// of its {names}.
import { globSync, readFileSync } from 'node:fs'
import { babelParse, compileScript, parse } from 'vue/compiler-sfc'

const SOURCE = 'frontend/src'
const LANGUAGES = ['ms', 'zh']

const problems = []

// The texts an expression can be: 'a', 'a' + 'b', or isOpen ? 'a' : 'b'.
// None for one that is only known on the page, such as t(option.label).
function textsOf(node) {
  if (node.type === 'StringLiteral') return [node.value]
  if (node.type === 'ConditionalExpression') {
    return [...textsOf(node.consequent), ...textsOf(node.alternate)]
  }
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    return textsOf(node.left).flatMap((left) => textsOf(node.right).map((right) => left + right))
  }
  return []
}

function collectTexts(node, texts) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) {
    node.forEach((item) => collectTexts(item, texts))
    return
  }
  // In a compiled template, t(...) is written as _unref(t)(...).
  const callee = node.type === 'CallExpression' && (node.callee.arguments?.[0] ?? node.callee)
  const name = callee && callee.name
  if (name === 't' || name === 'translatable') texts.push(...textsOf(node.arguments[0]))
  Object.values(node).forEach((value) => collectTexts(value, texts))
}

// A .vue file is compiled first, so that its template is checked as code too.
function readCode(file) {
  const source = readFileSync(file, 'utf8')
  if (file.endsWith('.js')) return source
  const { descriptor } = parse(source, { filename: file })
  return compileScript(descriptor, { id: file, inlineTemplate: true }).content
}

const usedIn = new Map() // text -> the first file that uses it
for (const file of globSync(`${SOURCE}/**/*.{vue,js}`)) {
  const texts = []
  collectTexts(babelParse(readCode(file), { sourceType: 'module' }).program, texts)
  for (const text of texts) if (!usedIn.has(text)) usedIn.set(text, file)
}

const placesIn = (text) => [...new Set(text.match(/\{\w+\}/g))].sort().join(' ')

for (const language of LANGUAGES) {
  const translatedIn = new Map()
  for (const file of globSync(`${SOURCE}/**/translations/${language}.json`)) {
    for (const [text, translation] of Object.entries(JSON.parse(readFileSync(file, 'utf8')))) {
      if (translatedIn.has(text)) {
        problems.push(`${file}: also in ${translatedIn.get(text)}: "${text}"`)
      }
      if (!usedIn.has(text)) problems.push(`${file}: no longer used: "${text}"`)
      if (placesIn(text) !== placesIn(translation)) {
        problems.push(`${file}: not the same {names}: "${text}"`)
      }
      translatedIn.set(text, file)
    }
  }
  for (const [text, file] of usedIn) {
    if (!translatedIn.has(text)) problems.push(`${file}: no "${language}" translation: "${text}"`)
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  console.error(
    `\n${problems.length} problems with the translations (see docs/ADDING_A_FEATURE.md)`,
  )
  process.exitCode = 1
}
