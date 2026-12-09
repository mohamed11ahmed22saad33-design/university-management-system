import { test, assert } from 'node:test';
import { readFileSync } from 'node:fs';

const plan = 20261209;

test('model.json exists and has required sections', () => {
  const path = `spec/model.json`;
  assert.ok(
    require('node:fs').existsSync(path),
    `Expected ${path} to exist`
  );
  const model = JSON.parse(readFileSync(path, 'utf8'));
  assert.ok(model.requirements, 'model.requirements missing');
  assert.ok(model.entities, 'model.entities missing');
  assert.ok(model.processes, 'model.processes missing');
  assert.ok(model.flowSteps, 'model.flowSteps missing');
  assert.ok(model.endpoints, 'model.endpoints missing');
  assert.ok(model.ea, 'model.ea missing');
});

test('model has requirement ids R1..R8', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const ids = model.requirements.map(r => r.id);
  const expected = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8'];
  assert.deepStrictEqual(ids.sort(), expected.sort(), `Expected ids ${expected}, got ${JSON.stringify(ids)}`);
});

test('R1 covers student registration', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r1 = model.requirements.find(r => r.id === 'R1');
  assert.ok(r1, 'R1 not found');
  assert.ok(/registration|enroll/i.test(r1.description), `R1 description should mention registration: ${r1.description}`);
});

test('R2 covers course enrollment', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r2 = model.requirements.find(r => r.id === 'R2');
  assert.ok(r2, 'R2 not found');
  assert.ok(/enrollment|course/i.test(r2.description), `R2 description should mention enrollment: ${r2.description}`);
});

test('R3 covers attendance tracking', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r3 = model.requirements.find(r => r.id === 'R3');
  assert.ok(r3, 'R3 not found');
  assert.ok(/attendance/i.test(r3.description), `R3 description should mention attendance: ${r3.description}`);
});

test('R4 covers exam results', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r4 = model.requirements.find(r => r.id === 'R4');
  assert.ok(r4, 'R4 not found');
  assert.ok(/result|grade/i.test(r4.description), `R4 description should mention result/grade: ${r4.description}`);
});

test('R5 covers tuition fee payments', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r5 = model.requirements.find(r => r.id === 'R5');
  assert.ok(r5, 'R5 not found');
  assert.ok(/payment|fee|tuition/i.test(r5.description), `R5 description should mention payment/fee: ${r5.description}`);
});

test('R6 covers professor and employee information', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r6 = model.requirements.find(r => r.id === 'R6');
  assert.ok(r6, 'R6 not found');
  assert.ok(/professor|employee|staff/i.test(r6.description), `R6 description should mention professor/employee: ${r6.description}`);
});

test('R7 covers four EA layers', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r7 = model.requirements.find(r => r.id === 'R7');
  assert.ok(r7, 'R7 not found');
  assert.ok(/business|application|data|technology/i.test(r7.description), `R7 description should mention EA layers: ${r7.description}`);
});

test('R8 covers four user roles', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const r8 = model.requirements.find(r => r.id === 'R8');
  assert.ok(r8, 'R8 not found');
  assert.ok(/admin|student|professor|finance/i.test(r8.description), `R8 description should mention user roles: ${r8.description}`);
});

test('entities include Student, Course, Enrollment, Attendance, ExamResult, Payment, Professor, Staff', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const expected = ['Student', 'Course', 'Enrollment', 'Attendance', 'ExamResult', 'Payment', 'Professor', 'Staff'];
  const ids = model.entities.map(e => e.name);
  assert.deepStrictEqual(ids.sort(), expected.sort(), `Expected entity names ${expected}, got ${JSON.stringify(ids)}`);
});

test('endpoints are defined and unique', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  const ids = model.endpoints.map(e => e.id);
  const unique = new Set(ids);
  assert.ok(unique.size === ids.length, `Duplicate endpoint ids: ${ids.filter((i, idx) => ids.indexOf(i) !== idx).join(', ')}`);
});

test('each endpoint has required fields', () => {
  const model = JSON.parse(readFileSync('spec/model.json', 'utf8'));
  for (const ep of model.endpoints) {
    assert.ok(ep.id, `Endpoint missing id`);
    assert.ok(ep.method, `Endpoint ${ep.id} missing method`);
    assert.ok(ep.path, `Endpoint ${ep.id} missing path`);
    assert.ok(typeof ep.expectedStatus === 'number', `Endpoint ${ep.id} missing expectedStatus`);
  }
});
