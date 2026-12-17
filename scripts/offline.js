import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

// A file:// download cannot fetch modules or lazy chunks from the site.
const { output } = await build({
  mode: 'portable',
  build: {
    write: false,
    copyPublicDir: false,
    assetsInlineLimit: () => true,
    cssCodeSplit: false,
    rolldownOptions: {
      input: 'src/index.jsx',
      output: { codeSplitting: false },
    },
  },
})
const script = output.find(item => item.type === 'chunk')
const styles = output.find(item => item.fileName.endsWith('.css'))
if (!script || !styles || output.length !== 2) throw new Error('Expected one portable script and stylesheet')

const html = readFileSync('index.html', 'utf8')
  .replace(/ *<link .*>\n/g, '')
  .replace('</head>', () => `<style>${styles.source}</style></head>`)
  .replace(/<script .*><\/script>/, () => `<script type="module">${script.code.replace(/<\/script/gi, '<\\/script')}</script>`)
writeFileSync('build/oreo-clicker.html', html)

// Include the full release, even panels the player hasn't visited yet.
const files = readdirSync('build', { recursive: true, withFileTypes: true })
  .filter(file => file.isFile())
  .map(file => `${file.parentPath}/${file.name}`.slice('build/'.length).replaceAll('\\', '/'))
  .sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(readFileSync(`build/${file}`))
const worker = readFileSync('scripts/service-worker.js', 'utf8')
const version = hash.update(worker).digest('hex').slice(0, 16)
writeFileSync('build/service-worker.js',
  `self.release = ${JSON.stringify({ version, files })}\n${worker}`)
