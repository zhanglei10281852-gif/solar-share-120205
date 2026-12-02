import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadInputs } from './inspect-inputs.mjs'

test('读取设备来件，保持收件顺序和原始载荷', async () => {
  const { site, events } = await loadInputs()
  assert.deepEqual(Object.keys(site), ["sources", "meters", "leases", "prices", "requests"])
  assert.deepEqual(events.map(event => event.receivedAt), [35440, 35452, 35465, 35480, 35518, 35524, 35529, 35534, 35543, 35546, 35558, 35583, 35613, 35620, 35630])
  assert.deepEqual(events.filter(event => event.type === "counter").map(event => event.payload), [{"epoch": "sp2", "at": 35440, "Wh": 9980}, {"epoch": "7a", "at": 35452, "Wh": 995, "lease": "R7"}, {"epoch": "sp2", "at": 35480, "Wh": 3}, {"epoch": "7a", "at": 35518, "Wh": 16, "lease": "R7"}, {"epoch": "7a", "at": 35525, "Wh": 18, "lease": "R7"}, {"epoch": "9b", "at": 35598, "Wh": 11, "lease": "R7"}])
})

test('换工作目录仍可查看配套资料', async () => {
  const entry = fileURLToPath(new URL('./inspect-inputs.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [entry], { cwd: tmpdir(), encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).frames, 15)
})

test('坏的设备来件报告具体文件和序号', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'device-input-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await writeFile(join(directory, 'site.json'), '{}')
  await writeFile(join(directory, 'telemetry.json'), '{"events":[{"type":"no-device"}]}')
  await assert.rejects(loadInputs(directory), /telemetry\.json.*第 1 条/u)
})
