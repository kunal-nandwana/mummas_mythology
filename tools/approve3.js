#!/usr/bin/env node
/* =====================================================================
   APPROVE (engine3):  node tools/approve3.js <topic> [--revoke] [--status]
   Records "the owner looked at this version and said OK to make the final video".
   The approval is tied to a fingerprint of story.js + my-script.md, so any later change to the story
   makes tools/render3.js ask for a new approval. Only the owner's OK counts: run this after he says OK
   (the double-click make-video.command does it for him after the draft). Draft renders never need it.
   Writes <topic>/.approved.json (committed with the video).
   ===================================================================== */
const fs = require('fs'), path = require('path');
const L = require('./lib3');

function status(dir) {
  const f = path.join(dir, '.approved.json');
  if (!fs.existsSync(f)) return { ok: false, why: 'not approved yet' };
  let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return { ok: false, why: 'approval file is unreadable' }; }
  return j.hash === L.approvalHash(dir) ? { ok: true, at: j.at } : { ok: false, why: 'story.js or my-script.md changed after the last approval' };
}
module.exports = { status };

if (require.main === module) {
  const args = process.argv.slice(2), topic = (args.find(a => !a.startsWith('--')) || '').replace(/\/$/, '');
  if (!topic) { console.error('usage: node tools/approve3.js <topic> [--revoke] [--status]'); process.exit(1); }
  const dir = path.join(L.ROOT, topic), f = path.join(dir, '.approved.json');
  if (!fs.existsSync(path.join(dir, 'story.js'))) { console.error(`✗ ${topic}/story.js not found`); process.exit(1); }
  if (args.includes('--status')) { const s = status(dir); console.log(s.ok ? `✓ ${topic} approved (${s.at})` : `✗ ${topic}: ${s.why}`); process.exit(s.ok ? 0 : 3); }
  if (args.includes('--revoke')) { if (fs.existsSync(f)) fs.unlinkSync(f); console.log(`approval removed for ${topic}`); process.exit(0); }
  fs.writeFileSync(f, JSON.stringify({ topic, hash: L.approvalHash(dir), at: new Date().toISOString() }, null, 1) + '\n');
  console.log(`✓ approved ${topic}. The final render can now run.`);
}
