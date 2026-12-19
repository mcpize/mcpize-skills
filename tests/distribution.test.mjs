import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'

const read = file => readFileSync(file, 'utf8')
const json = file => JSON.parse(read(file))
const root = 'plugins/mcpize'
const skills = ['build', 'idea', 'publish']
const files = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { encoding: 'utf8' }))[0].files.map(f => f.path)
const docs = files.filter(p => p.endsWith('.md'))

test('Claude, manual and packaged skills use a single source tree', () => {
  const pkg = json('package.json')
  const listing = json('.claude-plugin/marketplace.json').plugins[0]
  const plugin = json(root + '/.claude-plugin/plugin.json')
  assert.equal(listing.source, './' + root)
  assert.equal(listing.version, pkg.version)
  assert.equal(plugin.version, pkg.version)
  assert.equal(plugin.name, listing.name)
  const manifest = read('.skills')
  assert.ok(manifest.includes('version: ' + pkg.version))
  for (const f of ['.skills', '.claude-plugin/marketplace.json', root + '/.claude-plugin/plugin.json', root + '/.claude-plugin/icon.png', root + '/LICENSE']) {
    assert.ok(files.includes(f), f)
  }
  assert.deepEqual(readdirSync(root + '/skills').filter(name => !name.startsWith('.')).sort(), skills)
  assert.equal(files.filter(path => path.endsWith('/SKILL.md')).length, skills.length)
  for (const skill of skills) {
    const dir = root + '/skills/' + skill
    assert.ok(manifest.includes('- ' + dir + '\n'))
    assert.ok(files.includes(dir + '/SKILL.md'))
    assert.ok(read(dir + '/SKILL.md').startsWith('---\nname: ' + skill + '\ndescription: '))
    const refs = dir + '/references'
    for (const f of readdirSync(refs).filter(name => name.endsWith('.md'))) {
      assert.ok(files.includes(refs + '/' + f), f)
    }
  }
})

test('links to local Markdown files resolve inside the distribution', () => {
  for (const doc of docs) {
    for (const [, ref] of read(doc).matchAll(/\]\(([^):#\s]+\.md)(?:#[^)]*)?\)/g)) {
      const file = join(dirname(doc), ref)
      assert.ok(files.includes(file), doc + ' -> ' + file)
    }
  }
})

test('build provides both delivery modes while publish uses supported commands', () => {
  const build = read(root + '/skills/build/SKILL.md')
  const publish = read(root + '/skills/publish/SKILL.md')
  for (const template of ['typescript/events', 'python/events', 'node/chatgpt-webhook-clock', 'typescript/billing-events']) {
    assert.ok(build.includes(template))
  }
  assert.match(build, /references\/events.md/)
  assert.match(publish, /mcpize install <slug> --client claude-code --dry-run/)
  for (const doc of docs) {
    assert.doesNotMatch(read(doc), /mcpize connect\b|--client claude\b(?!-)|\.mcpize\/config\.json|mcpize deploy [^\n]*--yes|--template php|\.zip\b|fastmcp>=2|@modelcontextprotocol\/sdk\/server/)
  }
})
