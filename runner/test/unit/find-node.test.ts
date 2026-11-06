// scripts/find-node.sh, the Node every script runs: the newest Node 24 or
// later under nvm, not one pinned version (v24.22.1 broke every script
// once nvm had moved on, Yuriy 6 Nov).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpDir } from '../helpers/fakes.ts';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../scripts/find-node.sh');

// A fake node that says its version, as `node -v` does.
function fakeNode(file: string, version: string): string {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `#!/bin/sh\necho v${version}\n`, { mode: 0o755 });
  return file;
}

function home(versions: string[]): string {
  const dir = tmpDir();
  for (const v of versions) fakeNode(path.join(dir, '.nvm/versions/node', `v${v}`, 'bin/node'), v);
  return dir;
}

// What NODE comes out as, under `set -euo pipefail` as the scripts run.
function found(env: Record<string, string>): string {
  return execFileSync('/bin/bash', ['-c', `set -euo pipefail; . "${SCRIPT}"; printf '%s' "$NODE"`], {
    env: { PATH: '/usr/bin:/bin', ...env },
    encoding: 'utf8',
  });
}

test('the newest Node 24 or later under nvm, by version not by name', () => {
  const h = home(['22.20.0', '24.9.0', '24.22.2', '24.22.10']);
  assert.equal(found({ HOME: h }), path.join(h, '.nvm/versions/node/v24.22.10/bin/node'));
  const later = home(['24.22.2', '26.1.0']);
  assert.equal(found({ HOME: later }), path.join(later, '.nvm/versions/node/v26.1.0/bin/node'));
});

test('THREADBEAR_NODE wins over nvm', () => {
  assert.equal(found({ HOME: home(['24.22.2']), THREADBEAR_NODE: '/opt/node/bin/node' }), '/opt/node/bin/node');
});

test('without nvm, node on PATH if it is 24 or later, else nothing', () => {
  const bin = tmpDir();
  fakeNode(path.join(bin, 'node'), '24.1.0');
  assert.equal(found({ HOME: home(['22.20.0']), PATH: `${bin}:/usr/bin:/bin` }), path.join(bin, 'node'));
  const old = tmpDir();
  fakeNode(path.join(old, 'node'), '22.20.0');
  assert.equal(found({ HOME: home([]), PATH: `${old}:/usr/bin:/bin` }), '');
  assert.equal(found({ HOME: home([]) }), '');
});
