import test from 'node:test';
import assert from 'node:assert/strict';
import { createSignedUploadUrl, runPipeline } from '../src/pipeline.js';

test('generates deterministic expiring signed upload URL', () => {
  const res = createSignedUploadUrl({ bucket: 'uploads', key: 'doc.pdf', expiresInSec: 120, secret: 'k', nowSec: 1000 });
  assert.equal(res.exp, 1120);
  assert.ok(res.url.includes('exp=1120'));
  assert.ok(res.url.includes('sig='));
});

test('executes steps with correlation ID logs and halts on failure', async () => {
  const logs = [];
  const res = await runPipeline({
    jobId: 'job-1',
    logger: (e) => logs.push(e),
    steps: [
      { name: 'validate', run: async () => true },
      { name: 'transform', run: async () => { throw new Error('bad format'); } },
      { name: 'notify', run: async () => true },
    ],
  });
  assert.equal(res.ok, false);
  assert.equal(res.failedStep, 'transform');
  assert.equal(logs.length, 2);
  assert.equal(logs[0].jobId, 'job-1');
});
