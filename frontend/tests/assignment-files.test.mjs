import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyClassroom, reduceClassroom, validateClassroom } from '../src/state/model.js';
import { classroomFiles, MAX_FILE_BYTES } from '../src/lib/attachmentMetadata.js';
import { createClassroomBackup, parseClassroomBackup } from '../src/lib/classroomBackup.js';
import { fileDigest } from '../src/lib/fileStorage.js';
const at = '2026-10-06T12:00:00.000Z';
function classroom() {
  return { ...emptyClassroom(), students:[{ id:'caleb', nickname:'Caleb', grade:'8', pin:'0123' }, { id:'elijah', nickname:'Elijah', grade:'5', pin:'4567' }], activeStudentId:'caleb', session:{ role:'student', studentId:'caleb' }, tasks:[{ id:'task', studentId:'caleb', title:'Algebra', status:'Pending' }, { id:'other', studentId:'elijah', title:'Fractions', status:'Pending' }] };
}
async function attachment(id = 'file-one', bytes = new Uint8Array([0, 255, 10, 128])) {
  const blob = new Blob([bytes], { type:'application/octet-stream' });
  const file = { id, name:'work.bin', type:blob.type, size:blob.size, addedAt:at, sha256:await fileDigest(blob) };
  return { file, blob };
}
test('file-only submissions retain reviewed attachments in history after draft removal', async () => {
  const { file } = await attachment();
  let state = reduceClassroom(classroom(), { type:'attach-file', id:'task', file });
  state = reduceClassroom(state, { type:'submit', id:'task', text:'', at });
  assert.deepEqual(state.submissions.task.files, [file]);
  state = reduceClassroom(state, { type:'review', id:'task', review:{ score:8, max:10, feedback:'Revise the last step.', reviewedAt:at }, revise:true });
  state = reduceClassroom(state, { type:'detach-file', id:'task', fileId:file.id });
  assert.equal(classroomFiles(state).length, 1);
  state = reduceClassroom(state, { type:'submit', id:'task', text:'Revised explanation', at });
  assert.deepEqual(state.submissions.task.files, []);
  assert.deepEqual(state.submissions.task.history[0].files, [file]);
  assert.equal(state.submissions.task.history[0].review.score, 8);
  assert.equal(classroomFiles(state).length, 1);
  assert.equal(classroomFiles(reduceClassroom(state, { type:'delete-task', id:'task' })).length, 0);
});
test('uploads enforce ownership, unique IDs, counts, size, and deletion cleanup', async () => {
  const { file } = await attachment();
  assert.throws(() => reduceClassroom(classroom(), { type:'attach-file', id:'other', file }), /own learning plan/);
  let state = reduceClassroom(classroom(), { type:'attach-file', id:'task', file });
  assert.throws(() => reduceClassroom(state, { type:'attach-file', id:'task', file }), /invalid/);
  assert.throws(() => reduceClassroom(classroom(), { type:'attach-file', id:'task', file:{ ...file, size:MAX_FILE_BYTES + 1 } }), /invalid/);
  for (let i = 2; i <= 8; i++) state = reduceClassroom(state, { type:'attach-file', id:'task', file:{ ...file, id:`file-${i}` } });
  assert.throws(() => reduceClassroom(state, { type:'attach-file', id:'task', file:{ ...file, id:'file-9' } }), /8 files/);
  assert.throws(() => validateClassroom({ ...state, attachments:{ task:[file], other:[file] } }), /identifier/);
  assert.equal(classroomFiles(reduceClassroom(state, { type:'delete-student', id:'caleb' })).length, 0);
});
test('backups preserve binary bytes, deduplicate files, reject damaged or missing files, and support older backups', async () => {
  const { file, blob } = await attachment();
  let state = reduceClassroom(classroom(), { type:'attach-file', id:'task', file });
  state = reduceClassroom(state, { type:'submit', id:'task', text:'', at });
  const backup = await createClassroomBackup(state, async () => blob);
  assert.equal(backup.filePayloads.length, 1);
  const parsed = await parseClassroomBackup(JSON.stringify(backup));
  assert.equal(parsed.data.filePayloads, undefined);
  assert.deepEqual(parsed.data.submissions.task.files, [file]);
  assert.deepEqual(new Uint8Array(await parsed.files[0].blob.arrayBuffer()), new Uint8Array(await blob.arrayBuffer()));
  await assert.rejects(parseClassroomBackup(JSON.stringify(state)), /missing assignment files/);
  await assert.rejects(parseClassroomBackup(JSON.stringify({ ...backup, filePayloads:[{ id:file.id, base64:btoa('abcd') }] })), /damaged/);
  for (const base64 of ['AAAA===', 'AB!C', 'AA=A']) await assert.rejects(parseClassroomBackup(JSON.stringify({ ...backup, filePayloads:[{ id:file.id, base64 }] })));
  await assert.rejects(createClassroomBackup(state, async () => { throw new Error('Missing file'); }), /Missing file/);
  assert.deepEqual((await parseClassroomBackup(JSON.stringify(classroom()))).files, []);
});
test('a maximum-size file survives backup encoding and decoding', async () => {
  const bytes = new Uint8Array(MAX_FILE_BYTES); bytes[0] = 255; bytes[bytes.length - 1] = 128;
  const { file, blob } = await attachment('large-file', bytes);
  const state = reduceClassroom(classroom(), { type:'attach-file', id:'task', file });
  const backup = await createClassroomBackup(state, async () => blob);
  const parsed = await parseClassroomBackup(JSON.stringify(backup));
  assert.equal(await fileDigest(parsed.files[0].blob), file.sha256);
});
test('study-ahead adds own-grade work and prevents duplicate weeks and assignments to other learners', () => {
  const action = { type:'assign', grade:'8', task:{ id:'ahead', studentId:'caleb', assignmentId:'algebra-lesson', title:'Algebra practice', week:'Week of 2026-10-19', status:'Pending', due:'2026-10-19' } };
  const state = reduceClassroom(classroom(), action);
  assert.equal(state.tasks.length, 3);
  assert.throws(() => reduceClassroom(state, { ...action, task:{ ...action.task, id:'repeat' } }), /already in that week/);
  assert.throws(() => reduceClassroom(classroom(), { ...action, grade:'5' }), /grade track/);
  assert.throws(() => reduceClassroom(classroom(), { ...action, grade:'5', task:{ ...action.task, studentId:'elijah' } }), /own grade/);
  assert.throws(() => reduceClassroom(classroom(), { ...action, task:{ ...action.task, status:'Completed' } }), /pending/);
  assert.equal(reduceClassroom(state, { ...action, task:{ ...action.task, id:'later', week:'Week of 2026-10-26' } }).tasks.length, 4);
});
