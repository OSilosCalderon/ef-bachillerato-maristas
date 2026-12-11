const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
function load(file,mocks={}) {
 const module={exports:{}};
 const resolve=name=>Object.hasOwn(mocks,name)?mocks[name]:name==='server-only'?{}:name.startsWith('@/')?load(name.slice(2)+(fs.existsSync(name.slice(2)+'.tsx')?'.tsx':'.ts'),mocks):name.startsWith('.')?load(path.join(path.dirname(file),name)+'.ts',mocks):require(name);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,require:resolve,console,Date,Set,Map,Intl,Number,window:{addEventListener(){},removeEventListener(){}}});
 return module.exports;
}
const grades=load('lib/gradebook.ts');
const model=load('lib/first-year-evaluation.ts');
const student={id:'a',courseId:'first',name:'Alumna de prueba',group:'1ºA Bachillerato'};
const peer={...student,id:'b',name:'Alumno B de prueba',group:'1ºB Bachillerato'};
const keys=['questionnaire-completion','final-questionnaire-completion','theory-self-assessment','personal-plan','final-physical-reflection','initial-assessment','final-physical-tests','session-follow-up',...model.firstYearFinalItems.map(x=>x.key)];
const items=keys.map((item_key,i)=>({id:'i'+i,course_id:'first',sa_code:'SA1',item_key,title:item_key,position:i}));
const scores=[8,6,9,10,6,4,10,6];
const notes=scores.map((score,i)=>({id:'g'+i,student_id:'a',item_id:items[i].id,score,comment:'Conservar',published_at:'2026-12-07T10:00:00Z'}));
const work={physical:{initial:{done:2,total:2},final:{done:1,total:2}},questionnaires:[{code:'GOES',initial:true,final:true},{code:'BPNES',initial:true,final:false}],readings:{done:1,total:2},quizzes:{done:1,total:2,mean:0},plan:'completed',planTasks:2,finalReflection:'completed',sessions:{sa:'SA1',total:8,mean:8,graded:7,absences:1,points:8,reflections:7,valuedSessions:[1,2,3,4,5,6,7,8]}};
const calc=(g=notes,w=work,person=student)=>model.firstYearFinalGrades(person,items,grades.indexAssessmentGrades(g),w);
assert.deepEqual(Array.from(calc(),b=>b.score),[8,7,7],'Theory has four equal components; questionnaires average pre/post within their quarter.');
assert.ok(calc().every(b=>b.published===null));
assert.equal(calc(notes.filter(n=>n.item_id!==items[0].id))[0].score,null,'Missing questionnaire grade is not zero or skipped.');
assert.equal(calc(notes.map(n=>({...n,score:0})),{...work,sessions:{...work.sessions,mean:0}})[0].score,0,'A genuine published zero counts.');
assert.equal(calc(notes,{...work,sessions:{...work.sessions,graded:6}})[2].score,7,'Attitude averages the teacher follow-up mark and existing session mean even before all eight sessions are graded.');
assert.equal(calc(notes.filter(n=>n.item_id!==items[7].id))[2].score,null,'A missing teacher follow-up mark remains pending.');
assert.equal(calc(notes,{...work,sessions:{...work.sessions,mean:null,graded:0,absences:0}})[2].score,null,'Without any session mark there is no session mean or attitude average.');
assert.equal(calc(notes,{...work,sessions:{...work.sessions,mean:0,graded:1,absences:0}})[2].score,3,'A genuine zero session mean contributes its full half.');
assert.equal(calc(notes,{...work,sessions:{...work.sessions,reflections:0}})[2].score,7,'Reflection counts are evidence, not an extra grade or condition.');
assert.equal(calc(notes,{...work,sessions:{...work.sessions,graded:0,absences:8,mean:null}})[2].score,null,'All absences do not invent a zero average.');
assert.ok(calc(notes,work,peer).every(b=>b.score===null));
const foreign=items.map(x=>({...x,id:'foreign-'+x.id,course_id:'second'}));
assert.ok(model.firstYearFinalGrades({...student,courseId:'unknown'},foreign,grades.indexAssessmentGrades(notes),work)[0].score===null);
assert.equal(calc([...notes,{...notes[2],score:5,published_at:'2026-12-07T11:00:00Z'}])[0].score,7,'Confirmed corrections change the preview.');
const activity=(id,category,details={},extra={})=>({id,studentId:'a',category,sa:'SA1',title:id,date:'2026-12-07',status:'completed',score:null,details,...extra});
const expected=[{key:'test-pre',category:'physical',sa:'SA1',title:'Test pre',phase:'initial',filters:{physical_test_id:'test',period:'september'}},{key:'test-post',category:'physical',sa:'SA1',title:'Test post',phase:'final',filters:{physical_test_id:'test',period:'december'}},{key:'read',category:'theory',sa:'SA1',title:'Tema',filters:{topic_slug:'t'}},{key:'quiz',category:'quizzes',sa:'SA1',title:'Tema',filters:{topic_slug:'t'}},{key:'SA1:plan',category:'plans',sa:'SA1',title:'Plan',matchAll:true},{key:'ref',category:'reflections',sa:'SA1',title:'Reflexión',matchAll:true},...['GOES','BPNES'].flatMap(code=>['initial','final'].map(phase=>({key:code+phase,category:'questionnaires',sa:'SA1',title:code,phase,instrumentCode:code,filters:{questionnaire_id:code+phase}})))];
const activities=[activity('pre','physical',{physical_test_id:'test',period:'september'},{score:0}),activity('post','physical',{physical_test_id:'test',period:'december'},{score:4}),activity('read','theory',{topic_slug:'t',completed:true}),activity('quiz','quizzes',{topic_slug:'t'},{score:0}),activity('plan','plans',{plan_items:[{x:1}]}),activity('ref','reflections',{}, {status:'draft'}),activity('q','questionnaires',{questionnaire_id:'GOESfinal'}),activity('repeat','questionnaires',{questionnaire_id:'GOESfinal'}),activity('peer-q','questionnaires',{questionnaire_id:'BPNESfinal'},{studentId:'b'}),activity('journal','journals',{id:'log1',_kind:'plan-session',session_number:1,reflection:'Reflexión de prueba'}),activity('legacy','journals',{id:'old',_kind:'class-journal',session_number:2,reflection:'No se cuenta'})];
const summary=model.summarizeFirstYearWork({students:[student,peer],activities,expectedInstruments:expected,sessionEvaluations:[],situations:[],physicalTests:[],loadedAt:'now',courseName:'Primero'},'a');
assert.equal(summary.physical.initial.done,1);assert.equal(summary.physical.final.done,1);assert.equal(summary.quizzes.mean,0);assert.equal(summary.questionnaires[0].final,true);assert.equal(summary.questionnaires[1].final,false);assert.equal(summary.sessions.points,1);assert.equal(summary.sessions.reflections,1);assert.equal(summary.finalReflection,'in_progress');
const summaryAgain=model.summarizeFirstYearWork({students:[student],activities:[...activities,activity('new-log','journals',{id:'log1',_kind:'plan-session',session_number:1,reflection:''},{date:'2026-12-08'})],expectedInstruments:expected,sessionEvaluations:[],situations:[],physicalTests:[],loadedAt:'now',courseName:'Primero'},'a');
assert.equal(summaryAgain.sessions.reflections,0,'Use the latest reflection for each session, not an earlier or duplicate response.');
const data={students:[student,peer],items,grades:notes,work:{a:work,b:work},loadedAt:'2026-12-07T10:00:00Z'};
const mocks={'next/link':{__esModule:true,default:({children,href,prefetch,...p})=>React.createElement('a',{href,...p},children)},'next/navigation':{useRouter:()=>({refresh(){}})},'@/app/profesor/1bach/notas/actions':{},'@/components/teacher-grade-grid':{TeacherGradeGrid:()=>React.createElement('p',null,'Cuaderno de instrumentos')}};
const UI=load('components/first-year-notebook.tsx',mocks);
for(const initialView of ['seguimiento','cuaderno','finales']){
 const html=renderToStaticMarkup(React.createElement(UI.FirstYearNotebook,{data,initialView}));
 assert.ok(html.includes('Cuaderno de evaluación'));assert.ok(html.includes('Notas finales'));assert.ok(!html.includes('/profesor/2bach/notas'));
 if(initialView==='seguimiento'){assert.ok(html.includes('GOES'));assert.ok(html.includes('BPNES'));assert.ok(html.includes('/profesor/1bach/notas/a/plan.pdf'));assert.ok(html.includes('Diciembre:'));}
 if(initialView==='finales'){assert.ok(html.includes('Publicar tres notas'));assert.ok(html.includes('Actitudinal'));}
}
let writes=[],serverData=data;
const action=load('app/profesor/1bach/notas/actions.ts',{'@/lib/gradebook-server':{loadFirstYearNotebook:async()=>serverData},'@/app/profesor/calificaciones/actions':{publishAssessmentScores:async input=>{writes.push(input);return {grades:input,error:null};}}});
(async()=>{
 await action.publishFirstYearBlocks('a');assert.equal(writes.length,1);assert.deepEqual(Array.from(writes[0],x=>x.score),[8,7,7]);
 await assert.rejects(()=>action.publishFirstYearBlocks('other'),/activo/);assert.equal(writes.length,1);
 serverData={...data,grades:notes.slice(1)};await assert.rejects(()=>action.publishFirstYearBlocks('a'),/Faltan notas/);assert.equal(writes.length,1);
 serverData={...data,work:{...data.work,a:{...work,sessions:{...work.sessions,graded:6}}}};await action.publishFirstYearBlocks('a');assert.equal(writes.length,2);assert.deepEqual(Array.from(writes[1],x=>x.score),[8,7,7],'Server publication uses the same 50/50 calculation with the available session mean.');
 serverData={...data,work:{...data.work,a:{...work,sessions:{...work.sessions,mean:null,graded:0}}}};await assert.rejects(()=>action.publishFirstYearBlocks('a'),/Faltan notas/);assert.equal(writes.length,2);
 serverData={...data,items:items.filter(i=>i.item_key!=='term1-theory')};await assert.rejects(()=>action.publishFirstYearBlocks('a'),/Faltan notas/);
 console.log('First-year notebook: equal theory/physical/attitude blocks, available session means, genuine zeros, missing component grades, absence handling, own-course marks, strict GOES/BPNES phases, latest reflections, pupil links and server-derived final publication passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
