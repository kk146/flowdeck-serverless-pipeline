import crypto from 'node:crypto';

export function createSignedUploadUrl({ bucket, key, expiresInSec = 300, secret, nowSec = Math.floor(Date.now() / 1000) }) {
  const exp = nowSec + expiresInSec;
  const sig = crypto.createHmac('sha256', secret).update(`${bucket}/${key}:${exp}`).digest('hex');
  return { url: `https://storage.example.com/${bucket}/${key}?exp=${exp}&sig=${sig}`, exp, sig };
}

export async function runPipeline({ jobId = crypto.randomUUID(), steps, context = {}, logger = () => {} }) {
  const results = [];
  for (const step of steps) {
    const start = Date.now();
    try {
      const value = await step.run(context);
      const entry = { jobId, step: step.name, status: 'ok', durationMs: Date.now() - start };
      logger(entry);
      results.push({ ...entry, value });
    } catch (error) {
      const entry = { jobId, step: step.name, status: 'error', durationMs: Date.now() - start, message: String(error?.message ?? error) };
      logger(entry);
      results.push(entry);
      return { ok: false, jobId, failedStep: step.name, results };
    }
  }
  return { ok: true, jobId, results };
}
