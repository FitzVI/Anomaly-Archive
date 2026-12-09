import test from 'node:test';
import assert from 'node:assert/strict';
import { cases } from '../content/cases.mjs';
import { secondSwipe } from '../content/second-swipe.mjs';
import { replacementUnit } from '../content/replacement-unit.mjs';
import { accept } from '../engine/career.mjs';
import { searchDirectory, careerDirectory } from '../engine/directory.mjs';
import { documentModel, safeMediaPath } from '../engine/documents.mjs';
import { evaluate } from '../engine/feedback.mjs';
import { discover, submit } from '../engine/investigation.mjs';
import { exportCareer, importCareer } from '../engine/portable-save.mjs';
import { assignmentUnlocked } from '../engine/progression.mjs';

function finish(career, definition, action) {
 const state = accept(career, definition);
 assert.ok(submit(definition, state, career.mode, {conclusion:'unknown',action,evidence:[]}));
}

test('Mission 03 unlocks for an existing career after Mission 02 has a report', () => {
 const career = {mode:'corrective',investigations:{}};
 assert.equal(assignmentUnlocked(career, secondSwipe), false);
 finish(career, cases[0], 'refer');
 assert.equal(assignmentUnlocked(career, secondSwipe), false);
 finish(career, replacementUnit, 'hold');
 const restored = importCareer(exportCareer(career));
 assert.equal(assignmentUnlocked(restored, secondSwipe), true);
 assert.deepEqual(restored.investigations[replacementUnit.id].reports, career.investigations[replacementUnit.id].reports);

 const state = accept(restored, secondSwipe);
 assert.deepEqual(state.discovered, ['log']);
 const records = searchDirectory(careerDirectory([], cases, restored), 'M-184');
 assert.deepEqual(records.map(record => record.recordId), ['route','north','basin']);
 for (const record of records) assert.ok(discover(secondSwipe,state,record.recordId,'search'));
 assert.deepEqual(importCareer(exportCareer(restored)).investigations[secondSwipe.id].discovered, ['log','route','north','basin']);
});

test('Mission 03 checks the full set of evidence', () => {
 const report = {conclusion:'unverified',action:'review',evidence:['log','route','north','basin']};
 assert.equal(evaluate(secondSwipe,report).evidence,'Sufficient');
 const partial = evaluate(secondSwipe,{...report,evidence:['log','route','north']});
 assert.equal(partial.evidence,'Partial');
 assert.match(partial.response,/Attach the Basin Exchange footage/);
});

test('CCTV records accept local MP4 files with transcript fallback', () => {
 const camera = documentModel(secondSwipe.evidence.find(record => record.id==='basin'));
 assert.equal(camera.format,'video');
 assert.ok(camera.media.transcript);
 assert.ok(safeMediaPath(camera.media.path,'video'));
 assert.equal(safeMediaPath(camera.media.path),false);
 assert.equal(safeMediaPath('assets/photos/a.jpg','video'),false);
 assert.equal(safeMediaPath('assets/../clip.mp4','video'),false);
});
