(()=>{'use strict';
const $=i=>document.getElementById(i),K='rased_v1',el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e.addEventListener(k.slice(2),a[k]):k in e&&k!=='list'?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c);return e};
const SUB=['رياضيات','لغة عربية','لغة إنجليزية','علوم'],GR=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس'];
const DAYS=[['الأحد',[['رياضيات',1],['رياضيات',3],['رياضيات',6]]],['الاثنين',[['لغة عربية',3],['لغة عربية',6]]],['الثلاثاء',[['لغة عربية',2],['علوم',4],['علوم',6]]],['الأربعاء',[['رياضيات',4],['رياضيات',5]]],['الخميس',[['لغة إنجليزية',6]]]];
const BANDS=[['ممتاز',36],['جيد جدًا',32],['جيد',28],['مقبول',24],['ضعيف',20],['متدني',-1]];
const FS=[['school','اسم المدرسة كما في رصد'],['num','الرقم الإحصائي'],['edu','نوع التعليم'],['sex','الجنس'],['hay','الحي'],['role','صفة مدخل البيانات'],['who','اسم مدخل البيانات الرباعي'],['phone','رقم الجوال'],['mail','بريد المدرسة'],['form','رابط رفع التقرير']];
let S={cfg:{edu:'حكومي عام',sex:'بنين',role:'منسق برنامج رصد',ex:[]},ex:{}};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}
let cur=null,rows=[],srcs=[],art=null;
function save(){try{localStorage.setItem(K,JSON.stringify(S));return true}catch{note('iss','e','تعذر الحفظ في هذا المتصفح. حمّل نسخة احتياطية.');return false}}
const ask=t=>new Promise(r=>{$('dt').textContent=t;const d=$('dlg');$('dy').onclick=()=>{d.close();r(true)};$('dn').onclick=()=>d.close();d.onclose=()=>r(false);d.showModal()});
const dig=s=>String(s??'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g,'.');
const norm=s=>dig(s).replace(/[\u064b-\u0652\u0640\u200e\u200f]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\s\u00a0-]+/g,' ').trim().replace(/(^| )عبد ال/g,'$1عبدال').toLowerCase();
const key=(s,g)=>s+'|'+g,stage=g=>g<4?'ابتدائية صفوف أولية ':'ابتدائية صفوف عليا ';
/* mark: number | 'غائب' | null (missing) | undefined (not a mark) */
function mark(v){if(typeof v==='number')return v;const s=dig(v).trim();if(!s)return null;if(/^(غ|غائب|غياب|غايب)$/.test(s))return'غائب';const m=s.match(/^(-?\d+(?:\.\d+)?)(?:\s*\/\s*40)?$/);return m?+m[1]:undefined}
const up=g=>Math.ceil(g-1e-9);
function note(id,c,...t){const d=el('div',{className:'msg '+c},...t);$(id).append(d);return d}
function dl(data,name,type){const a=el('a',{href:URL.createObjectURL(new Blob([data],{type})),download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

/* ---------- reading grade files ---------- */
const isName=v=>typeof v==='string'&&/^[\p{L}\p{M}.'’ \u00a0-]+$/u.test(v.trim())&&v.trim().split(/\s+/).length>=2&&!/^(اسم|الاسم|المملكه|وزاره|الاداره|اداره|المدرسه|مدرسه|مدير|المدير|معلم|المعلم|توقيع|التوقيع|الصف|الفصل|الماده|كشف|تقرير|المجموع|عدد|العام|الدور|الفتره|نتائج|درجات|رصد)( |$)/.test(norm(v));
function sheet(aoa,file,sh){const W=Math.max(0,...aoa.map(r=>r.length));let hr=-1;
 for(let r=0;r<Math.min(60,aoa.length);r++)if(aoa[r].some(c=>/^(ال)?اسم( (ال)?(طالب|طلاب|طالبه)| الطالب\/ه)?( .*)?$/.test(norm(c))&&!/المدرسه|الماده|المعلم/.test(norm(c)))){hr=r;break}
 const body=aoa.slice(hr+1),hd=[],ns=[],ms=[];
 for(let c=0;c<W;c++){hd[c]=hr<0?'':norm([aoa[hr]?.[c],aoa[hr+1]&&mark(aoa[hr+1][c])===undefined&&!isName(aoa[hr+1][c])?aoa[hr+1][c]:''].join(' '));
  ns[c]=body.filter(r=>isName(r[c])).length*(/اسم/.test(hd[c])?1.5:1)}
 const nc=ns.indexOf(Math.max(...ns));if(!(ns[nc]>=1))return null;
 const B=body.filter(r=>isName(r[nc]));
 for(let c=0;c<W;c++){if(c===nc){ms[c]=-1;continue}const v=B.map(r=>mark(r[c])),n=v.filter(x=>typeof x==='number'&&x>=0&&x<=100),k=n.length+v.filter(x=>x==='غائب').length;
  const ser=n.length>2&&n.every((x,i)=>!i||x===n[i-1]+1);ms[c]=!k||ser?0:k/B.length+(/40/.test(hd[c])?3:0)+(/درجه|درجات/.test(hd[c])?1.5:/اختبار|مركزي|ورقه/.test(hd[c])?1:0)-(/رقم|هويه|سجل|جوال|مسلسل|^م$/.test(hd[c])?5:0)}
 const mc=ms.indexOf(Math.max(...ms)),riv=ms.filter((x,c)=>c!==mc&&x>0&&x>=ms[mc]-.6).length;
 return{file,sh,aoa,hr,nc,mc:ms[mc]>0?mc:-1,W,hd,riv}}
async function read(files){for(const f of files){try{const wb=XLSX.read(new Uint8Array(await f.arrayBuffer()),{type:'array',codepage:65001});let n=0;
  for(const s of wb.SheetNames){if(wb.Workbook?.Sheets?.find(x=>x.name===s)?.Hidden)continue;const t=sheet(XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:''}),f.name,s);if(t){t.multi=wb.SheetNames.length>1;srcs=srcs.filter(x=>!(x.file===f.name&&x.sh===s));srcs.push(t);n++}}
  if(!n)srcs.push({file:f.name,err:'لم أجد فيه أسماء طلاب'})}catch{srcs.push({file:f.name,err:'تعذرت قراءته. تأكد أنه ملف إكسل غير محمي بكلمة مرور'})}}build()}
function build(){rows=[];art=null;const ex=new Map(S.cfg.ex.filter(e=>!e[1]||+e[1]===cur.g).map(e=>[norm(e[0]),e[0]]));
 for(const t of srcs)if(!t.err)for(const r of t.aoa.slice(t.hr+1)){if(!isName(r[t.nc]))continue;const raw=t.mc<0?'':r[t.mc],n=r[t.nc].replace(/\s+/g,' ').trim();rows.push({n,raw:String(raw??''),out:ex.has(norm(n)),sp:ex.has(norm(n)),src:t.file})}
 draw()}
function check(){const E=[],W=[],ins=rows.filter(r=>!r.out),c={};rows.forEach(r=>{const g=mark(r.raw);r.bad=!r.out&&(g==null||(typeof g==='number'&&(g<0||g>40)));r.g=g});
 for(const t of srcs){if(t.err)E.push(`${t.file}: ${t.err}`);else if(t.mc<0)E.push(`${t.file}: لم أجد عمود الدرجة، اختره من القائمة`);else if(t.riv)W.push(`${t.file}: يوجد أكثر من عمود أرقام، تأكد من عمود الدرجة المختار`);
  if(!t.err){const tx=norm(t.file+' '+t.aoa.slice(0,Math.max(t.hr,1)).flat().join(' ')),gs=GR.slice(1).map((x,i)=>new RegExp('(الصف|صف) '+norm(x)+'|'+norm(x)+' (ال)?ابتدائي').test(tx)?i+1:0).filter(Boolean);if(gs.length===1&&gs[0]!==cur.g)E.push(`${t.file}: مكتوب فيه الصف ${GR[gs[0]]}، والاختبار المختار للصف ${GR[cur.g]}`);
   const sb=[/رياضيات/,/لغتي|عربي/,/انجليزي/,/علوم/].map((x,i)=>x.test(tx)?i:-1).filter(x=>x>=0);if(sb.length===1&&SUB[sb[0]]!==cur.s)E.push(`${t.file}: مكتوب فيه مادة ${SUB[sb[0]]}، والاختبار المختار ${cur.s}`)}}
 const nb=ins.filter(r=>r.g==null).length,nr=ins.filter(r=>typeof r.g==='number'&&(r.g<0||r.g>40)).length;if(nb)E.push(`${nb} بلا درجة صحيحة: اكتب الدرجة أو «غائب» أو استبعد الطالب`);if(nr)E.push(`${nr} بدرجة خارج المدى 0–40`);
 ins.forEach(r=>(c[norm(r.n)]??=[]).push(r));const d=Object.values(c).filter(x=>x.length>1);if(d.length&&!cur.dup)E.push({d:d.map(x=>x[0].n)});
 const have=new Set(rows.map(r=>norm(r.n)));for(const[n,g]of S.cfg.ex)if((!g||+g===cur.g)&&!have.has(norm(n))){const a=norm(n).split(' '),q=ins.find(r=>{const b=norm(r.n).split(' ');return b[0]===a[0]&&b.filter(x=>a.includes(x)).length>=2&&!(S.cfg.ign||[]).includes(norm(n)+'|'+norm(r.n))});if(q)E.push({near:q,n});else W.push(`«${n}» من قائمة المستبعدين غير موجود في الملفات`)}
 if(!ins.length)E.push('لا يوجد طلاب');return{E,W,ins}}
function draw(){const k=check();$('maps').replaceChildren(...srcs.map(t=>{const d=el('div',{className:'row',style:'margin-top:10px'},el('b',{textContent:t.file+(t.multi?' – '+t.sh:'')}));
  if(!t.err){const o=i=>el('option',{value:i,textContent:XLSX.utils.encode_col(i)+(t.hd[i]?': '+String(t.aoa[t.hr]?.[i]||t.hd[i]).slice(0,30):'')});const m=(l,f)=>{const s=el('select',{onchange:e=>{t[f]=+e.target.value;t.riv=0;build()}},...(f==='mc'&&t.mc<0?[el('option',{value:-1,textContent:'اختر'})]:[]),...Array.from({length:t.W},(_,i)=>o(i)));s.value=t[f];return el('label',{},l+' ',s)};d.append(m('عمود الاسم','nc'),m('عمود الدرجة','mc'))}
  d.append(el('button',{className:'btn s',textContent:'إزالة الملف',onclick:()=>{srcs=srcs.filter(x=>x!==t);build()}}));return d}));
 issues(k);
 const tb=el('tbody');rows.forEach((r,i)=>{const tr=el('tr',{className:r.out?'out':r.bad?'bad':''});const inp=el('input',{type:'text',value:r.raw,disabled:r.out,inputMode:'decimal','aria-label':'درجة '+r.n,onchange:e=>{r.raw=e.target.value;art=null;draw()}});
  tr.append(el('td',{textContent:i+1}),el('td',{className:'nm',textContent:r.n}),el('td',{},inp),el('td',{textContent:r.out?'—':r.bad?'راجع الدرجة':r.g==='غائب'?'غائب':Math.max(1,up(r.g))}),el('td',{},el('button',{className:'btn s',textContent:r.out?'إرجاع':'استبعاد',onclick:()=>{r.out=!r.out;art=null;draw()}}),r.sp&&r.out?' من قائمة المستبعدين':''));tb.append(tr)});
 $('tbl').replaceChildren(...(rows.length?[el('h3',{textContent:'الطلاب'}),el('div',{className:'tw'},el('table',{},el('thead',{},el('tr',{},...['م','الاسم','الدرجة في الملف','الدرجة في رصد',''].map(x=>el('th',{textContent:x})))),tb))]:[]));
 const ok=srcs.length&&!k.E.length&&S.cfg.rasd;$('s3').hidden=!ok;if(ok){cur.list=k.ins.map(r=>({n:r.n,g:r.g}));report()}}
function issues(k){const b=$('iss');b.replaceChildren();if(!srcs.length)return;if(!S.cfg.rasd)note('iss','e','أضف ملف الإعداد أولًا.');
 const ul=a=>el('ul',{},...a.map(x=>{if(typeof x==='string')return el('li',{textContent:x});if(x.d)return el('li',{},'اسم مكرر: '+x.d.join('، ')+'. استبعد المكرر، أو ',el('button',{className:'btn s',textContent:'هما طالبان مختلفان',onclick:()=>{cur.dup=1;draw()}}));
  return el('li',{},`«${x.near.n}» يشبه «${x.n}» من المستبعدين. `,el('button',{className:'btn s',textContent:'هو نفسه، استبعده',onclick:()=>{x.near.out=true;x.near.sp=true;fixEx(x.n,x.near.n);draw()}}),' ',el('button',{className:'btn s',textContent:'طالب آخر',onclick:()=>{fixEx(x.n,null,x.near.n);draw()}}))}));
 if(k.E.length)note('iss','e',el('b',{textContent:'أصلح هذه النقاط ليظهر التقرير:'}),ul(k.E));if(k.W.length)note('iss','w',el('b',{textContent:'للتأكد:'}),ul(k.W));
 const x=rows.filter(r=>r.out).length;if(!k.E.length)note('iss','g',`${k.ins.length} طالبًا جاهزون`+(x?`، و${x} مستبعد.`:'.'))}
function fixEx(a,b){if(b)S.cfg.ex.push([b,cur.g]);else(S.cfg.ign??=[]).push(norm(a)+'|'+norm(arguments[2]));save()}

/* ---------- statistics, same definitions as the template ---------- */
function calc(L){const all=L.map(x=>x.g==='غائب'?'غائب':Math.max(1,up(x.g))),v=all.filter(x=>x!=='غائب').sort((a,b)=>a-b),n=v.length,N=L.length,m=n?v.reduce((a,b)=>a+b,0)/n:'',sd=n>1?Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/(n-1)):'';
 const c={};v.forEach(x=>c[x]=(c[x]||0)+1);const mx=Math.max(0,...Object.values(c)),mode=mx>1?Object.keys(c).filter(x=>c[x]===mx).map(Number).sort((a,b)=>a-b).join('، '):'';
 const lab=x=>BANDS.find(b=>x>=b[1])[0],bands=BANDS.map(b=>v.filter(x=>lab(x)===b[0]).length);
 return{all,N,n,abs:N-n,m,med:n?(v[(n-1)>>1]+v[n>>1])/2:'',mode,sd,sk:n>2&&sd?n/((n-1)*(n-2))*v.reduce((a,b)=>a+((b-m)/sd)**3,0):'',max:n?v[n-1]:0,min:n?v[0]:0,bands,lab,gen:n?lab(m):''}}
const f2=x=>x===''?'':x.toFixed(2),pc=(x,d=2)=>(x*100).toFixed(d)+'%';
function report(){const r=cur.r=calc(cur.list);$('stats').replaceChildren(...[['الطلاب',r.N],['المختبرون',r.n],['الغائبون',r.abs],['المتوسط',f2(r.m)],['أعلى درجة',r.max],['أقل درجة',r.min],['التقدير العام',r.gen]].map(([a,b])=>el('div',{},el('b',{textContent:b}),el('span',{textContent:a}))));$('after').hidden=true}

/* ---------- xlsx templates: only cell values change ---------- */
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
function cells(x,set,cache={}){const done=new Set();x=x.replace(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,(m,r,a,b)=>{const at=a.replace(/ t="[^"]*"/,'');
  if(r in set){done.add(r);const v=set[r];return typeof v==='number'?`<c r="${r}"${at}><v>${v}</v></c>`:`<c r="${r}"${at} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`}
  if(r in cache&&b){const v=cache[r],f=b.match(/<f[\s\S]*?(?:<\/f>|\/>)/);if(f)return`<c r="${r}"${at}${typeof v==='number'?'':v==='#VALUE!'?' t="e"':' t="str"'}>${f[0]}<v>${esc(v)}</v></c>`}return m});
 const miss=Object.keys(set).filter(r=>!done.has(r));if(miss.length)throw Error('القالب لا يحتوي الخانات: '+miss.slice(0,3));return x}
function zip(tpl,edit){const z=fflate.unzipSync(ub(tpl)),T=p=>fflate.strFromU8(z[p]);for(const p in edit)z[p]=fflate.strToU8(edit[p](T(p)));z['xl/workbook.xml']=fflate.strToU8(T('xl/workbook.xml').replace(/<calcPr(?![^>]*fullCalcOnLoad)/,'<calcPr fullCalcOnLoad="1"'));return fflate.zipSync(z,{level:6})}
function part(z,name){const T=p=>fflate.strFromU8(z[p]),m=[...T('xl/workbook.xml').matchAll(/<sheet [^>]*>/g)].map(x=>x[0]).find(x=>x.match(/name="([^"]*)"/)[1].trim()===name);if(!m)throw Error('القالب لا يحتوي صفحة '+name);const id=m.match(/r:id="([^"]*)"/)[1],rel=[...T('xl/_rels/workbook.xml.rels').matchAll(/<Relationship [^>]*>/g)].map(x=>x[0]).find(x=>x.includes(`Id="${id}"`));return'xl/'+rel.match(/Target="([^"]*)"/)[1].replace(/^\/?xl\//,'')}
const subT=s=>({'رياضيات':'رياضيات','لغة عربية':'لغة عربية','لغة إنجليزية':'لغة إنجليزية ','علوم':'علوم '}[s]),grT=g=>GR[g]+(g===2||g===3||g===5?' الابتدائي':' الابتدائي ');
function rasdFile(){const c=S.cfg,r=cur.r,s={I2:subT(cur.s),K2:grT(cur.g),L3:'الأول ',I21:`${c.school} (${c.num})`,I22:+c.num,I23:stage(cur.g),I24:c.edu,H25:c.role,I25:c.who};if(r.N>2000)throw Error('عدد الطلاب أكبر من سعة القالب');
 const k={};cur.list.forEach((x,i)=>{const g=r.all[i],q=i+4;s['B'+q]=x.n;s['C'+q]=g;k['D'+q]=g==='غائب'?'#VALUE!':r.lab(g);k['E'+q]=g==='غائب'?'#VALUE!':g/40});
 Object.assign(k,{H4:r.N,I4:r.n,J4:r.abs,L4:r.m,L5:r.med,L6:r.mode,H7:r.n/r.N,I7:r.abs/r.N,L7:r.sd,L8:r.sk,I9:r.gen,L9:r.max,I10:r.n?r.m/40:'',L10:r.min,L11:r.max-r.min,K19:r.n,L19:r.n?1:''});r.bands.forEach((b,i)=>{k['K'+(13+i)]=b;k['L'+(13+i)]=r.n?b/r.n:''});
 const z=fflate.unzipSync(ub(c.rasd)),v={...s,...k};return zip(c.rasd,{[part(z,'الدرجات')]:x=>cells(x,s,k),[part(z,'التقرير')]:x=>{const q={};for(const m of x.matchAll(/<c r="([A-Z]+\d+)"[^>]*><f>'الدرجات '!([A-Z]+\d+)<\/f>/g))if(m[2]in v)q[m[1]]=v[m[2]];return cells(x,{},q)}})}

/* ---------- PDF: the template's report page drawn on A4 ---------- */
let pics=null;async function loadPics(){if(pics||!S.cfg.rasd)return;const z=fflate.unzipSync(ub(S.cfg.rasd)),im=p=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=URL.createObjectURL(new Blob([z[p]],{type:'image/png'}))});
 const rl=fflate.strFromU8(z['xl/drawings/_rels/drawing3.xml.rels']);pics={logo:await im('xl/media/image3.png'),qr:await im('xl/media/image4.png'),link:(rl.match(/Id="rId4"[^>]*Target="([^"]*)"/)||[])[1]};
 await Promise.all([400,500,700,800].map(w=>document.fonts.load(w+' 20px Tajawal','رصد 12')))}
function paint(){const c=S.cfg,r=cur.r,k=2480/662,cv=el('canvas',{width:2480,height:3508}),x=cv.getContext('2d');x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,662,937);x.direction='rtl';x.textBaseline='middle';const N='#44546a';
 const T=(s,X,Y,z,w=500,col='#111',al='center',mw)=>{x.fillStyle=col;x.textAlign=al;s=String(s);do x.font=`${w} ${z}px Tajawal`;while(mw&&x.measureText(s).width>mw&&(z-=.25)>5);x.direction=/^[-\d.,%]+$/.test(s)?'ltr':'rtl';x.fillText(s,X,Y+.7)};
 const B=(X,Y,w,h,s,o={})=>{x.fillStyle=o.bg||'#fff';x.fillRect(X,Y,w,h);x.strokeStyle='#111';x.lineWidth=o.lw||1;x.strokeRect(X,Y,w,h);if(s!=null)T(s,X+w/2,Y+h/2,o.z||11.5,o.w||500,o.bg?'#fff':'#111','center',w-5)},H=(X,Y,w,h,s,z=11)=>B(X,Y,w,h,s,{bg:N,z});
 ['المملكة العربية السعودية','وزارة التعليم','الإدارة العامة للتعليم بمحافظة جدة','إدارة تقويم الأداء المعرفي والمهاري'].forEach((s,i)=>T(s,531,55+i*20,11.5));x.drawImage(pics.logo,290,38,122,98);T('رصد',154,92,46,800,'#2f5597');
 x.fillStyle=N;x.fillRect(51,142,559,34);T('تقرير ( رصد ) للاختبار المركزي 1448',330,159,18,700,'#fff');
 H(453,187,157,23,'المادة');B(355,187,98,23,cur.s,{w:700});H(257,187,98,23,'العام الدراسي');B(208,187,49,23,'1448',{w:700});H(136,187,72,23,'الفصل الدراسي',10);B(51,187,85,23,'الأول',{w:700});
 B(453,210,157,18,null,{bg:'#595959'});H(355,210,98,18,'الصف');B(51,210,304,18,GR[cur.g]+' الابتدائي',{w:700});
 H(513,228,97,23,'الرقم الإحصائي');H(306,228,207,23,'المدرسة');H(208,228,98,23,'المرحلة');H(51,228,157,23,'نوع التعليم');
 B(513,251,97,23,c.num,{w:700,z:13});B(306,251,207,23,`${c.school} (${c.num})`,{w:700});B(208,251,98,23,stage(cur.g).trim(),{w:700});B(51,251,157,23,c.edu,{w:700});
 [['العدد الكلي للطلاب',r.N],['عدد المختبرين',r.n],['عدد الغائبين',r.abs],['نسبة المختبرين',pc(r.n/r.N,1)],['نسبة الغائبين',pc(r.abs/r.N,1)],['المتوسط',f2(r.m)],['الوسيط',f2(r.med)],['المنوال',r.mode],['الانحراف المعياري',f2(r.sd)],['معامل الالتواء',f2(r.sk)],['أعلى درجة',f2(r.max)],['أقل درجة',f2(r.min)],['المدى',f2(r.max-r.min)]].forEach(([a,b],i)=>{const Y=290+i*22.3;H(513,Y,97,22.3,a);B(453,Y,60,22.3,b,{z:13})});
 H(306,312,98,22,'المعيار');H(355,334,49,22,'من');H(306,334,49,22,'إلى');H(208,312,98,44,'سلم التقدير');H(136,312,72,44,'عدد الطلاب');H(51,312,85,44,'النسبة');
 const F=[40,35.9,31.9,27.9,23.9,19.9];BANDS.forEach(([b],i)=>{const Y=356+i*22.3;H(355,Y,49,22.3,F[i]);H(306,Y,49,22.3,i<5?BANDS[i][1]:1);B(208,Y,98,22.3,b,{z:13});B(136,Y,72,22.3,r.bands[i],{z:13});B(51,Y,85,22.3,r.n?pc(r.bands[i]/r.n):'',{z:13})});
 H(208,489.8,196,22,'الإجمالي');B(136,489.8,72,22,r.n,{z:13});B(51,489.8,85,22,r.n?'100.00%':'',{z:13});
 H(306,535,98,22.5,'التقدير العام');B(208,535,98,22.5,r.gen,{z:14,w:700});H(306,557.5,98,22.5,'النسبة العامة');B(208,557.5,98,22.5,r.n?Math.round(r.m/40*100)+'%':'',{z:14,w:700});
 x.strokeStyle='#111';x.lineWidth=1.4;x.strokeRect(51,592,559,256);T('توزيع المختبرين على سلم التقدير',330,605,12,700);const top=622,bot=790,mx=Math.max(1,...r.bands),st=Math.max(1,Math.ceil(mx/6)),lim=Math.ceil(mx/st)*st+(mx%st?0:st);x.lineWidth=.6;x.strokeStyle='#d9d9d9';
 for(let v=0;v<=lim;v+=st){const Y=bot-(bot-top)*v/lim;x.beginPath();x.moveTo(75,Y);x.lineTo(600,Y);x.stroke();T(v,64,Y,9,400,'#555')}
 const cw=87.5,C=['#008080','#00b050','#c5e0b4','#f8cbad','#ffe699','#ff0000'];BANDS.forEach(([b],i)=>{const X=600-cw*(i+1),h=(bot-top)*r.bands[i]/lim;x.fillStyle=C[i];if(h){x.fillRect(X+22,bot-h,cw-44,h);x.strokeStyle='#111';x.lineWidth=1.3;x.strokeRect(X+22,bot-h,cw-44,h)}T(r.bands[i],X+cw/2,bot-h-8,11,700);T(b,X+cw/2,804,12.5,700);T(r.n?pc(r.bands[i]/r.n,1):'',X+cw/2,822,10.5,500,'#444')});T('عدد الطلاب ونسبتهم في كل تقدير',330,838,9.5,400,'#555');
 T(c.role,434,874,13);T(c.who,434,897,13,700);x.drawImage(pics.qr,188,867,36,36);['إضاءات حول مقاييس تحليل نتائج','الاختبارات ضمن برنامج رصد'].forEach((s,i)=>T(s,182,872+i*13,8.500,500,'#111','right'));T('( الرمز تفاعلي )',182,898,8.5,500,'#c00','right');return cv}
function pdfOf(cv,link){const j=ub(cv.toDataURL('image/jpeg',.93).split(',')[1]),W=595.28,H=841.89,e=new TextEncoder,o=[],off=[];let n=0;const add=u=>{u=typeof u==='string'?e.encode(u):u;o.push(u);n+=u.length},ob=(i,...p)=>{off[i]=n;add(i+' 0 obj\n');p.forEach(add);add('\nendobj\n')};
 add('%PDF-1.4\n%\xe2\xe3\n');const ct=`q ${W} 0 0 ${H} 0 0 cm /I Do Q`;ob(1,'<</Type/Catalog/Pages 2 0 R>>');ob(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
 const s=W/662,an=link?`/Annots[<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${188*s} ${H-903*s} ${224*s} ${H-867*s}]/A<</S/URI/URI(${link.replace(/&amp;/g,'&').replace(/[()\\]/g,'\\$&')})>>>>]`:'';
 ob(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R${an}>>`);ob(4,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`,j,'\nendstream');ob(5,`<</Length ${ct.length}>>\nstream\n${ct}\nendstream`);
 const x=n;add('xref\n0 6\n0000000000 65535 f \n'+off.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(o)}
const fname=()=>`تقرير رصد - ${cur.s} - ${GR[cur.g]} الابتدائي`;
function commit(){const k=key(cur.s,cur.g);S.ex[k]={list:cur.list,at:Date.now(),sent:S.ex[k]?.sent&&JSON.stringify(S.ex[k].list)===JSON.stringify(cur.list)};save();days()}
function makePdf(){if(!pics)throw Error('لم تكتمل تهيئة القالب، أعد المحاولة');const b=pdfOf(paint(),pics.link);dl(b,fname()+'.pdf','application/pdf');commit();$('fn').textContent=fname()+'.pdf';$('sent').checked=!!S.ex[key(cur.s,cur.g)].sent;copyRows();$('after').hidden=false}

/* ---------- upload form ---------- */
function vals(){const r=cur.r,c=S.cfg;return[['المادة',cur.s],['المدرسة',`${c.school} ( ${c.num} )`],['نوع التعليم',c.edu],['المرحلة',cur.g<4?'ابتدائية (صفوف أولية)':'ابتدائي (صفوف عليا)'],['الصف',GR[cur.g]+' الابتدائي'],['الجنس',c.sex],['الحي الذي فيه المدرسة',c.hay],['عدد إجمالي ( الطلاب / الطالبات ) للصف المستهدف',r.N],['عدد المختبرين / ات ( الطلاب / الطالبات ) للصف المستهدف',r.n],['المتوسط',f2(r.m)],['الوسيط',f2(r.med)],['المنوال',r.mode||'لا يوجد'],['الانحراف المعياري',f2(r.sd)],['معامل الالتواء',f2(r.sk)],['أعلى درجة',r.max],['أقل درجة',r.min],['المدى',r.max-r.min],...BANDS.map((b,i)=>['عدد الحاصلين / ات على تقدير '+b[0],r.bands[i]]),['الاسم الرباعي لمنسق برنامج رصد',c.who,1],['رقم الجوال',c.phone,1],['البريد الرسمي للمدرسة',c.mail,1]]}
const nt=s=>norm(s).replace(/[^\p{L}\p{N}]/gu,'');
/* returns [[label,value,entryParam|null]]; personal fields never go in the link */
function match(){return vals().map(([l,v,priv])=>{const f=(S.cfg.fm||[]).find(f=>nt(f.t)===nt(l));let p=null,val=v;if(f&&!priv){if(f.o.length){val=f.o.find(o=>nt(o)===nt(v));if(val==null)return[l,v,null,priv]}p=`entry.${f.e}=${encodeURIComponent(val)}`}return[l,v,p,priv]})}
function formUrl(){const q=match().map(x=>x[2]).filter(Boolean),b=S.cfg.form.split('?')[0];return q.length?b+'?usp=pp_url&'+q.join('&'):b}
function copyRows(){$('lkb').hidden=!S.cfg.form;if(S.cfg.form)$('lkb').href=formUrl();const m=match(),a=m.filter(x=>x[2]).length;$('preS').textContent=a?`النموذج يفتح وفيه ${a} حقلًا جاهزًا. انسخ الباقي من هنا.`:'اضغط «نسخ» ثم الصق في الحقل. لتعبئة الحقول تلقائيًا، نفّذ الخطوة الموجودة في الإعدادات.';
 $('cp').replaceChildren(...m.map(([l,v,p])=>el('tr',{},el('td',{textContent:l}),el('td',{textContent:v,dir:'auto'}),el('td',{},p?'معبأ':el('button',{className:'btn s',textContent:'نسخ',onclick:async e=>{const t=e.target;try{await navigator.clipboard.writeText(String(v));t.textContent='تم النسخ'}catch{t.textContent='تعذر النسخ'}setTimeout(()=>t.textContent='نسخ',1500)}})))))}
function parseForm(t){const m=t.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*([\s\S]*?);\s*<\/script>/);if(!m)throw Error('هذه ليست صفحة النموذج. احفظها وأنت ترى أسئلة النموذج، واختر ملف ‎.html');const d=JSON.parse(m[1]),L=(d[1][1]||[]).filter(i=>i&&i[4]&&[0,1,2,3].includes(i[3])).map(i=>({t:i[1]||'',e:i[4][0][0],o:(i[4][0][1]||[]).map(o=>o[0]).filter(Boolean)}));if(!L.length)throw Error('لم أجد أسئلة في الصفحة');return L}

/* ---------- compiled file ---------- */
function compile(){const M=new Map,cen=DAYS.flatMap(d=>d[1]);for(const k in S.ex){const[s,g]=k.split('|'),seen={};for(const x of S.ex[k].list){const n=norm(x.n),i=seen[n]=(seen[n]||0)+1,id=g+'|'+n+'|'+i;if(!M.has(id))M.set(id,{n:x.n,g:+g,m:{}});M.get(id).m[s]=x.g==='غائب'?'غائب':up(x.g)}}
 const L=[...M.values()].sort((a,b)=>a.g-b.g||a.n.localeCompare(b.n,'ar')),gaps=[];for(const x of L){const req=Object.keys(S.ex).filter(k=>+k.split('|')[1]===x.g).map(k=>k.split('|')[0]);x.miss=req.filter(s=>!(s in x.m));x.ab=req.filter(s=>x.m[s]==='غائب');if(x.miss.length||x.ab.length)gaps.push(x)}
 return{L,gaps,left:cen.filter(([s,g])=>!S.ex[key(s,g)])}}
function tajFile(){const{L}=compile(),c=S.cfg,s={},k={};if(L.length>999)throw Error('عدد الطلاب أكبر من سعة القالب (999)');const gv=/أهلي/.test(c.edu)?'أهلي':'حكومي',ty=/تحفيظ/.test(c.edu)?'تحفيظ':'عام';
 L.forEach((x,i)=>{const r=i+2;k['A'+r]=i+1;Object.assign(s,{['B'+r]:x.n,['C'+r]:x.g,['H'+r]:c.school,['I'+r]:+c.num,['J'+r]:2,['K'+r]:gv,['L'+r]:ty,['M'+r]:c.sex,['N'+r]:c.hay});SUB.forEach((u,j)=>{if(typeof x.m[u]==='number')s['DEFG'[j]+r]=x.m[u]})});
 const z=fflate.unzipSync(ub(c.taj));return zip(c.taj,{[part(z,'التجميعي لجميع المواد')]:x=>cells(x,s,k)})}
function drawAll(){const{L,gaps,left}=compile(),h=el('tr',{},el('th',{textContent:'الصف'}),...SUB.map(s=>el('th',{textContent:s})),el('th',{textContent:'الطلاب'}));
 const cen=new Set(DAYS.flatMap(d=>d[1]).map(x=>key(...x)));$('mx').replaceChildren(el('thead',{},h),el('tbody',{},...[1,2,3,4,5,6].map(g=>el('tr',{},el('td',{textContent:GR[g]}),...SUB.map(s=>{const e=S.ex[key(s,g)];const td=el('td',{textContent:e?`${e.list.length} درجة`:cen.has(key(s,g))?'لم يُرصد':'—'});if(e){td.style.color='var(--green)';td.append(' ',el('button',{className:'btn s',textContent:'حذف','aria-label':`حذف ${s} ${GR[g]}`,onclick:async()=>{if(await ask(`حذف درجات ${s} للصف ${GR[g]}؟`)){delete S.ex[key(s,g)];save();drawAll();days()}}}))}return td}),el('td',{textContent:L.filter(x=>x.g===g).length||''})))));
 $('allm').replaceChildren();if(left.length)note('allm','w',`بقي ${left.length} من 11 اختبارًا لم يُرصد.`);if(gaps.length)note('allm','w',el('b',{textContent:'راجع هؤلاء الطلاب. خانات درجاتهم ستبقى فارغة:'}),el('ul',{},...gaps.map(x=>el('li',{textContent:`${x.n} (${GR[x.g]}): `+[x.ab.length?'غائب في '+x.ab.join('، '):'',x.miss.length?'اسمه غير موجود في '+x.miss.join('، '):''].filter(Boolean).join('، ')}))));$('taj').disabled=!L.length||!S.cfg.taj}

/* ---------- page ---------- */
function days(){$('days').replaceChildren(...DAYS.map(([d,l])=>el('div',{},el('b',{textContent:d}),...l.map(([s,g])=>{const e=S.ex[key(s,g)];return el('button',{className:'ex'+(e?' ok':''),'aria-pressed':String(!!cur&&cur.s===s&&cur.g===g),onclick:()=>choose(s,g)},s,el('small',{textContent:GR[g]+(e?e.sent?' – أُرسل':' – جاهز':'')}))}))))}
function choose(s,g){cur={s,g};srcs=[];rows=[];$('s2').hidden=false;$('s3').hidden=true;$('exn').textContent=`${s}، ${GR[g]} الابتدائي`;days();draw();const e=S.ex[key(s,g)];if(e){note('iss','g',`التقرير محفوظ وفيه ${e.list.length} طالبًا. ارفع ملفات جديدة إن أردت استبداله.`);if(S.cfg.rasd){cur.list=e.list;$('s3').hidden=false;report()}}$('s2').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'})}
function view(v){for(const x of['day','all','set'])$(x).hidden=x!==v;document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(v==='all')drawAll();if(v==='set')drawSet()}
function drawSet(){$('fs').replaceChildren(...FS.map(([k,l])=>el('label',{className:'f'},l,el('input',{type:'text',id:'c_'+k,value:S.cfg[k]||'',dir:['mail','form','phone','num'].includes(k)?'ltr':'rtl'}))));$('exl').value=S.cfg.ex.map(e=>e[0]+'، '+e[1]).join('\n');$('t1').textContent=S.cfg.rasd?'✓':'';$('t2').textContent=S.cfg.taj?'✓':'';$('fst').textContent=S.cfg.fm?`تم الربط: ${S.cfg.fm.length} حقلًا`:'لم يُربط بعد'}
function top(){const f=S.cfg.form;$('lk').hidden=!S.cfg.rasd&&!f;$('lkt').textContent=f?'يفتح نموذج الإدارة في المتصفح.':'لم يُضف الرابط بعد. أضفه من الإعدادات.';$('lka').hidden=!f;if(f)$('lka').href=f.split('?')[0];$('need').hidden=!!S.cfg.rasd;$('sub').textContent=S.cfg.school?`مدرسة ${S.cfg.school}`:'تقارير الاختبارات المركزية'}
const run=f=>()=>{try{f()}catch(e){note('iss','e',e.message||'حدث خطأ')&&$('iss').scrollIntoView({block:'center'})}};
const PK={cfg:['.json',async f=>{const d=JSON.parse(await f.text());if(d.app!=='rased'||!d.cfg)throw Error('هذا ليس ملف إعداد راصد');Object.assign(S.cfg,d.cfg);pics=null;if(!save())throw Error('تعذر الحفظ في هذا المتصفح');await loadPics();top();drawSet();if(cur)srcs.length?build():choose(cur.s,cur.g);return'تم حفظ الإعدادات.'}],
 rasd:['.xlsx',async f=>{const u=new Uint8Array(await f.arrayBuffer()),z=fflate.unzipSync(u);part(z,'الدرجات');part(z,'التقرير');S.cfg.rasd=b64(u);pics=null;save();await loadPics();top();drawSet();return'تم حفظ قالب رصد.'}],
 taj:['.xlsx',async f=>{const u=new Uint8Array(await f.arrayBuffer());part(fflate.unzipSync(u),'التجميعي لجميع المواد');S.cfg.taj=b64(u);save();drawSet();return'تم حفظ قالب التجميعي.'}],
 bk:['.json',async f=>{const d=JSON.parse(await f.text());if(d.app!=='rased-backup')throw Error('هذه ليست نسخة احتياطية من راصد');if(!await ask('تستبدل النسخة كل البيانات الموجودة هنا. هل تتابع؟'))return'';S=d.S;save();pics=null;await loadPics();top();days();drawAll();return'تمت الاستعادة.'}],
 form:['.html,.htm,.mhtml',async f=>{S.cfg.fm=parseForm(await f.text());save();drawSet();return''}]};
function pick(k){const i=$('pick');i.value='';i.multiple=k==='x';i.accept=k==='x'?'.xlsx,.xls,.xlsm,.csv':PK[k][0];i.onchange=async()=>{if(!i.files.length)return;if(k==='x')return read(i.files);try{const m=await PK[k][1](i.files[0]);if(m)await info(m)}catch(e){await info(e.message&&!/JSON|Unexpected/.test(e.message)?e.message:'تعذرت قراءة الملف')}};i.click()}
const info=async t=>{$('dn').hidden=true;$('dy').textContent='حسنًا';await ask(t);$('dn').hidden=false;$('dy').textContent='نعم'};
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pick(b.dataset.pick));document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>view(b.dataset.v));
const D=$('drop');D.onclick=()=>pick('x');D.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick('x')}};
for(const t of['dragover','drop'])document.addEventListener(t,e=>e.preventDefault());D.ondragover=()=>D.classList.add('on');D.ondragleave=()=>D.classList.remove('on');D.ondrop=e=>{D.classList.remove('on');read([...e.dataTransfer.files])};
SUB.forEach(s=>$('sub2').append(el('option',{textContent:s})));GR.slice(1).forEach((g,i)=>$('gr2').append(el('option',{value:i+1,textContent:g+' الابتدائي'})));$('other').onclick=()=>choose($('sub2').value,+$('gr2').value);
$('pdf').onclick=run(makePdf);$('go').onclick=run(()=>{makePdf();if(S.cfg.form)window.open(formUrl(),'_blank','noopener');else note('iss','e','نزل ملف PDF، لكن رابط الرفع غير مضاف. أضفه من الإعدادات.')});$('xl').onclick=run(()=>{dl(rasdFile(),fname().replace('تقرير ','')+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');commit()});
$('sent').onchange=e=>{S.ex[key(cur.s,cur.g)].sent=e.target.checked;save();days()};
$('taj').onclick=async()=>{const{left}=compile();if(left.length&&!await ask(`بقي ${left.length} اختبارات لم تُرصد. هل تحمّل الملف الآن؟`))return;try{dl(tajFile(),`الملف التجميعي - ${S.cfg.school} 1448.xlsx`,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}catch(e){note('allm','e',e.message)}};
$('bk').onclick=()=>dl(JSON.stringify({app:'rased-backup',S}),'نسخة راصد الاحتياطية.json','application/json');
$('sv').onclick=()=>{FS.forEach(([k])=>S.cfg[k]=$('c_'+k).value.trim());S.cfg.ex=$('exl').value.split('\n').map(l=>{const m=dig(l).match(/^\s*(.+?)\s*[،,]\s*(\d)\s*$/);return m?[m[1],+m[2]]:l.trim()?[l.trim(),0]:null}).filter(Boolean);save();top();if(cur&&srcs.length)build();info('تم الحفظ.')};
$('opf').onclick=()=>S.cfg.form?window.open(S.cfg.form.split('?')[0],'_blank','noopener'):info('أضف رابط رفع التقرير أولًا.');
$('wipe').onclick=async()=>{if(await ask('مسح كل الدرجات والإعدادات من هذا الجهاز؟ لا يمكن التراجع.')){localStorage.removeItem(K);location.reload()}};
let ip;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('inst').hidden=false});$('inst').onclick=()=>{ip.prompt();$('inst').hidden=true};
top();days();loadPics().catch(()=>{pics=null});navigator.storage?.persist?.();if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
})();
