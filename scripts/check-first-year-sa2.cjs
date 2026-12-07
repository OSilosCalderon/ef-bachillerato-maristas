const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(file, mocks = {}) {
  const module = { exports: {} };
  const resolve = name => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name === 'server-only') return {};
    if (name.startsWith('@/') || name.startsWith('.')) {
      const base = name.startsWith('@/') ? name.slice(2) : path.join(path.dirname(file), name);
      return load(base + (fs.existsSync(base + '.tsx') ? '.tsx' : '.ts'), mocks);
    }
    return require(name);
  };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, require: resolve, console, Date, Set, Map, Number, Intl });
  return module.exports;
}
const model = load('lib/first-year-sa2.ts');
assert.equal(model.firstYearSa2Sports.length, 7);
assert.equal(new Set(model.firstYearSa2Sports.map(sport => sport.code)).size, 7);
assert.equal(model.firstYearSa2Steps.length, 6);
assert.equal(model.firstYearSa2Step('bad-input'), 'deportes');
assert.equal(model.firstYearSa2Step('final'), 'final');
assert.deepEqual(Array.from(model.validateFirstYearSa2Sports(['voleibol', 'futbol-7'])), ['futbol-7', 'voleibol']);
for (const value of [null, [], ['otro'], ['padel', 'padel'], ['padel', 'atletismo', 'baloncesto'], ['padel', null], { sportCodes: ['padel'], studentId: 'peer' }]) assert.throws(() => model.validateFirstYearSa2Sports(value));
const series = { title: 'Prueba', initial: 0, final: 2, unit: 'aciertos' };
assert.equal(model.sa2ComparisonDifference(series), 2);
assert.equal(model.sa2ComparisonDifference({ ...series, initial: null }), null);
assert.equal(model.sa2ComparisonDifference({ ...series, initial: NaN }), null);

let actor = { id: 'profile-a', role: 'student' }, failure = '', wrongReceipt = false, writes = 0, queries = 0;
const invalidations = [];
const db = {
  courses: [{ id: 'c1', bachillerato_year: 1, is_active: true }, { id: 'c2', bachillerato_year: 2, is_active: true }],
  students: [{ id: 'a', profile_id: 'profile-a', course_id: 'c1', active: true }, { id: 'b', profile_id: 'profile-b', course_id: 'c1', active: true }, { id: 'second', profile_id: 'profile-second', course_id: 'c2', active: true }],
  learning_situations: [{ id: 'sa2', course_id: 'c1', code: 'SA2', published: true }],
  first_year_sa2_choices: [{ student_id: 'b', course_id: 'c1', sport_codes: ['badminton'], updated_at: '2026-12-07T10:00:00Z' }, { student_id: 'second', course_id: 'c2', sport_codes: ['padel'], updated_at: '2026-12-07T10:00:00Z' }],
};
const client = { from(table) {
  queries++; assert.ok(Object.hasOwn(db, table), table);
  let filters = [], one = false, write, range;
  const query = {
    select() { return query; }, order() { return query; },
    eq(key, value) { filters.push(row => row[key] === value); return query; },
    in(key, values) { filters.push(row => values.includes(row[key])); return query; },
    single() { one = true; return query; }, maybeSingle() { one = true; return query; },
    range(start, end) { range = [start, end]; return query; },
    upsert(value) { write = value; return query; },
    then(resolve, reject) {
      if (failure === table) return Promise.resolve({ data: null, error: { message: 'Simulated failure' } }).then(resolve, reject);
      let rows;
      if (write) {
        writes++;
        db[table] = [...db[table].filter(row => row.student_id !== write.student_id), { ...write }];
        rows = [{ ...write, ...(wrongReceipt ? { student_id: 'b' } : {}) }];
      } else rows = db[table].filter(row => filters.every(filter => filter(row)));
      if (range) rows = rows.slice(range[0], range[1] + 1);
      return Promise.resolve({ data: one ? rows[0] ?? null : rows, error: null }).then(resolve, reject);
    },
  }; return query;
} };
const mocks = {
  '@/lib/auth/guards': { requireRole: async role => { if (role !== actor.role) throw new Error('FORBIDDEN'); return actor; } },
  '@/lib/supabase/server': { createClient: async () => client },
  'next/cache': { revalidatePath: value => invalidations.push(value) },
  'next/link': { __esModule: true, default: ({ children, href, prefetch: _prefetch, ...props }) => React.createElement('a', { href, ...props }, children) },
};
const server = load('lib/first-year-sa2-server.ts', mocks);
const action = load('app/alumno/sa2/actions.ts', { ...mocks, '@/lib/first-year-sa2-server': server });
const ui = load('components/first-year-sa2-workspace.tsx', { ...mocks, '@/app/alumno/sa2/actions': action });

(async () => {
  assert.equal(await server.loadFirstYearSa2Choice(), null, 'A new pupil must not receive another pupil’s choice.');
  const before = JSON.stringify(db.first_year_sa2_choices);
  for (const value of [[], ['padel','padel'], ['padel','atletismo','baloncesto'], ['unknown']]) await assert.rejects(() => action.saveFirstYearSa2Sports(value));
  assert.equal(JSON.stringify(db.first_year_sa2_choices), before);
  const saved = await action.saveFirstYearSa2Sports(['voleibol','futbol-7']);
  assert.equal(writes, 1);
  assert.deepEqual(Array.from(saved.sportCodes), ['futbol-7','voleibol']);
  assert.equal(db.first_year_sa2_choices.find(row => row.student_id === 'a').course_id, 'c1');
  assert.equal(db.first_year_sa2_choices.find(row => row.student_id === 'b').sport_codes[0], 'badminton');
  assert.ok(invalidations.includes('/profesor/sa2') && invalidations.includes('/alumno/sa2'));
  assert.equal((await server.loadFirstYearSa2Choice()).sportCodes.length, 2);
  const changed = await action.saveFirstYearSa2Sports(['atletismo']);
  assert.equal(changed.sportCodes.length, 1);
  assert.equal(db.first_year_sa2_choices.filter(row => row.student_id === 'a').length, 1, 'Updating a choice must not create duplicates.');
  failure = 'first_year_sa2_choices';
  await assert.rejects(() => action.saveFirstYearSa2Sports(['padel']), /conservan/);
  await assert.rejects(() => server.loadFirstYearSa2Choice(), /cargar/);
  failure = ''; wrongReceipt = true;
  await assert.rejects(() => action.saveFirstYearSa2Sports(['padel']), /confirmar/);
  wrongReceipt = false;
  actor = { id: 'profile-second', role: 'student' };
  await assert.rejects(() => action.saveFirstYearSa2Sports(['padel']), /1º/);
  actor = { id: 'profile-a', role: 'student' };
  db.students[0].active = false;
  await assert.rejects(() => action.saveFirstYearSa2Sports(['padel']), /matrícula/);
  db.students[0].active = true;
  db.learning_situations[0].published = false;
  await assert.rejects(() => action.saveFirstYearSa2Sports(['padel']), /preparación/);
  db.learning_situations[0].published = true;
  await assert.rejects(() => server.loadFirstYearSa2TeacherChoices(), /FORBIDDEN/);
  actor = { id: 'teacher', role: 'teacher' };
  const beforeDenied = queries;
  await assert.rejects(() => action.saveFirstYearSa2Sports(['padel']), /FORBIDDEN/);
  assert.equal(queries, beforeDenied, 'Teacher preview cannot submit a pupil’s work.');
  const choices = await server.loadFirstYearSa2TeacherChoices();
  assert.ok(choices.every(row => row.courseId === 'c1'));
  const previewPage = load('app/profesor/sa2/estructura/page.tsx', mocks);
  const beforePreview = queries;
  const previewHtml = renderToStaticMarkup(await previewPage.default());
  assert.equal(queries, beforePreview, 'Preview needs no student record or writes.');
  assert.ok(previewHtml.includes('Vista previa del profesorado'));
  for (const sport of model.firstYearSa2Sports) assert.ok(previewHtml.includes(sport.name));
  assert.equal((previewHtml.match(/type="checkbox"/g) ?? []).length, 7);
  assert.ok(!previewHtml.includes('/diario') && !previewHtml.includes('Diario deportivo'));
  const choice = { sportCodes: ['futbol-7','voleibol'], updatedAt: '2026-12-07T10:00:00Z' };
  for (const initialStep of model.firstYearSa2Steps.map(step => step.id)) {
    const html = renderToStaticMarkup(React.createElement(ui.FirstYearSa2Workspace, { choice, initialStep }));
    assert.ok(!html.includes('/diario') && !html.includes('64%') && !html.includes('enero–marzo'));
    if (initialStep === 'inicial' || initialStep === 'final') for (const assessment of model.firstYearSa2Assessments) assert.ok(html.includes(assessment.title));
    if (initialStep === 'programa') assert.ok(html.includes('Programa de Fútbol 7') && html.includes('Programa de Voleibol'));
    if (initialStep === 'sesion') assert.ok(html.includes('La sesión que voy a realizar'));
    if (initialStep === 'progreso') { assert.equal((html.match(/Tu gráfica aparecerá aquí/g) ?? []).length, 6); assert.ok(html.includes('Sin registro')); }
  }
  const empty = renderToStaticMarkup(React.createElement(ui.FirstYearSa2Workspace, { choice: null, initialStep: 'final' }));
  assert.ok(empty.includes('Primero, elige tus deportes'));
  const comparison = load('components/first-year-sa2-comparison.tsx');
  const zeros = renderToStaticMarkup(React.createElement(comparison.FirstYearSa2Comparison, { ...series, final: 0 }));
  assert.ok(zeros.includes('0 aciertos') && !zeros.includes('Sin registro'), 'A genuine zero is different from a missing result.');
  const missing = renderToStaticMarkup(React.createElement(comparison.FirstYearSa2Comparison, { ...series, initial: null, final: null }));
  assert.ok(missing.includes('Tu gráfica aparecerá aquí') && !missing.includes('0 aciertos'));
  for (const [page, step] of [['habilidades','inicial'],['decisiones','inicial'],['cuestionarios','inicial'],['contenidos','programa'],['progreso','progreso']]) {
    const redirectPage = load(`app/alumno/sa2/${page}/page.tsx`, { 'next/navigation': { redirect: url => { throw new Error(url); } } });
    assert.throws(() => redirectPage.default(), new RegExp(`paso=${step}`));
  }
  console.log('First-year SA2: seven sports, one/two choice validation, own-course persistence and receipt checks, hidden/inactive/role guards, teacher preview without writes, six steps, separate empty comparisons, genuine zero values and old route redirects passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
