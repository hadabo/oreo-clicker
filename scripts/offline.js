import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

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
