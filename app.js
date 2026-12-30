const SB_URL='https://wiqfibqjnhfclggjoupb.supabase.co';
const SB_KEY='sb_publishable_SDuSirqFDyyhjgFR-2eCrw_DxN_QN85';
const db=window.supabase.createClient(SB_URL,SB_KEY);
const CATS=[{id:'ma',n:'Fútbol 11 Masc. División I',g:4},{id:'mb',n:'Fútbol 11 Masc. División II',g:2},{id:'f',n:'Fútbol 6 Fem. Libre',g:2},{id:'p',n:'Fútbol 6 Fem. Promocional',g:2}];
const ng=c=>CATS.find(x=>x.id===c).g;
const L='ABCD',PAIRS=[[0,1],[1,2],[2,0]];
const MAX_NAME=30,MAX_PLAYER=40,MAX_LOGO_BYTES=5*1024*1024,MAX_LOGO_CHARS=100000;
const BACKUP_FORMAT='copa-carnaval-backup',MAX_BACKUP_BYTES=15*1024*1024;
const DIA_FECHA=['2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30','2027-01-02'];
const DIAS_LIBRES=['2026-12-31','2027-01-01'];
const DESCENSO_MA=['Gato Lleno','Poco Pique'];
const DIAS_SEM=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const fechaNombre=f=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(f);if(!m)return f;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return DIAS_SEM[d.getUTCDay()]+' '+(+m[3])+'/'+(+m[2])};
const DIA_NOMBRE=DIA_FECHA.map(fechaNombre);
const DIA_ETAPA=['Fase de grupos, fecha 1','Fase de grupos, fecha 2','Fase de grupos, fecha 3','Cuartos de final','Semifinales y promoción','Finales'];
const INICIO=new Date('2026-12-26T00:00:00-03:00').getTime(),FIN_EVENTO=new Date('2027-01-03T00:00:00-03:00').getTime();
const FMT_AR=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'});
const fechaAR=()=>FMT_AR.format(new Date());
let S,view='cal',session=null,listo=false,homeKey='',verApp=false,homeMatches=[],homeTitle='';
function fresh(){const o={};CATS.forEach(c=>{o[c.id]={t:Array.from({length:c.g*3+(c.id==='mb'?2:0)},(_,i)=>i<c.g*3?'Equipo '+L[Math.floor(i/3)]+(i%3+1):'Ascenso '+(i-c.g*3+1)),r:{},k:{},l:{},go:[],tm:{},hr:{},pd:''}});return o}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cleanScore=v=>{const s=String(v??'').trim();return/^\d{1,2}$/.test(s)?String(+s):''};
const cleanName=(v,fb)=>String(v??'').trim().slice(0,MAX_NAME)||fb;
const cleanLogo=u=>typeof u==='string'&&u.length<=MAX_LOGO_CHARS&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(u)?u:'';
const cleanMin=v=>{const n=parseInt(v,10);return n>=1&&n<=200?String(n):''};
const HALF=30;
const CANCHA={ma:{n:'Cancha principal',k:'pri'},mb:{n:'Cancha auxiliar',k:'aux'},f:{n:'Sintéticas',k:'sin'},p:{n:'Sintéticas',k:'sin'}};
const canchaClave=n=>n===CANCHA.ma.n?'pri':n===CANCHA.f.n?'sin':'aux';
const HR_DEF={ma:{qf0:'19:00',qf1:'20:15',qf2:'21:30',qf3:'22:45',sf0:'21:30',sf1:'22:45'},mb:{pr0:'19:00',pr1:'20:15'}};
const hrInfo=(c,k)=>{const r=k&&S[c].hr[k]||{};return{h:r.h||(HR_DEF[c]&&HR_DEF[c][k])||'',c:r.c||''}};
const canchaInfo=(c,k)=>{const hr=k&&S[c].hr[k];if(hr&&hr.c)return{n:hr.c,k:canchaClave(hr.c)};const n=c==='mb'&&/^(fin1|fin2|pr0|pr1)$/.test(k||'')?CANCHA.ma.n:CANCHA[c].n;return{n,k:canchaClave(n)}};
function tmState(c,k){return S[c].tm[k]||{h:1,ph:'idle',s:0,e:0,ex:0}}
function tmMin(c,k){const t=tmState(c,k);return t.ph==='play'?t.e+(Date.now()-t.s)/60000:t.e}
function tmLabel(c,k){const t=tmState(c,k);if(t.ph==='idle')return '';if(t.ph==='end')return 'Finalizado';if(t.ph==='ht')return 'Entretiempo';const m=Math.min(Math.floor(tmMin(c,k))+1,HALF+t.ex);return 'En juego · '+(t.h===1?'1T ':'2T ')+(m>HALF?HALF+'+'+(m-HALF):m)+'’'}
function tmGoalMin(c,k){const t=tmState(c,k);return{hf:t.h,min:String(Math.min(Math.floor(tmMin(c,k))+1,HALF+t.ex))}}
const gmin=x=>{if(!x.min)return '';const n=+x.min,lab=n>HALF?HALF+'+'+(n-HALF):String(n);return (x.hf?x.hf+'T ':'')+lab+'’'};
function tmAction(c,k,a){
 const t=tmState(c,k),now=Date.now();let n=null;
 if(a==='start'&&t.ph==='idle')n={h:1,ph:'play',s:now,e:0,ex:t.ex};
 else if(a==='ht'&&t.ph==='play')n=Object.assign({},t,{e:Math.min(tmMin(c,k),HALF+t.ex),ph:'ht'});
 else if(a==='start2'&&t.ph==='ht')n={h:2,ph:'play',s:now,e:0,ex:t.ex};
 else if(a==='end'&&t.ph==='play')n=Object.assign({},t,{e:Math.min(tmMin(c,k),HALF+t.ex),ph:'end'});
 else if(a==='end'&&t.ph==='idle')n={h:1,ph:'end',s:0,e:0,ex:t.ex};
 else if(a==='end'&&t.ph==='ht')n=Object.assign({},t,{ph:'end'});
 else if(a==='reopen'&&t.ph==='end')n={h:1,ph:'idle',s:0,e:0,ex:t.ex};
 if(!n)return;
 S[c].tm[k]=n;save(c);render()}
function koTxt(c,id){const r=S[c].k[id];if(!played(r))return '';const pn=S[c].k[id+'pn'];return r[0]+' - '+r[1]+(+r[0]===+r[1]&&Array.isArray(pn)&&played(pn)?' (pen. '+pn[0]+' - '+pn[1]+')':'')}
function hrTxt(c,k){const hr=hrInfo(c,k),ch=canchaInfo(c,k);return (hr.h?hr.h+' hs':'Horario a definir')+' · <span class="cn cn-'+ch.k+'">'+esc(ch.n)+'</span> · '}
function tmRow(c,k){
 const l=tmLabel(c,k);
 if(!l)return '';
 return '<span class="tmc c2e" data-c="'+c+'" data-tmc="'+k+'">'+l+'</span>'}
function tmControls(c,k){
 const t=tmState(c,k);
 let h='<span class="tmc" data-c="'+c+'" data-tmc="'+k+'">'+tmLabel(c,k)+'</span>';
 if(!isAdm())return h;
 const b=(a,txt)=>'<button class="btn" data-tm="'+a+'">'+txt+'</button>';
 if(t.ph==='idle')h+=b('start','Iniciar 1er tiempo')+'<button class="btn sec" data-tm="end">Marcar finalizado</button>';
 if(t.ph==='play'&&t.h===1)h+=b('ht','Entretiempo');
 if(t.ph==='ht')h+=b('start2','Iniciar 2do tiempo')+'<button class="btn sec" data-tm="end">Finalizar</button>';
 if(t.ph==='play'&&t.h===2)h+=b('end','Finalizar');
 if(t.ph==='end')h+='<button class="btn sec" data-tm="reopen">Reabrir partido</button>';
 if(t.ph!=='end')h+='<label class="dy">Adicional <input type="number" class="mi" min="0" max="15" value="'+t.ex+'" data-ex="'+k+'"> min</label>';
 return h}
const cleanRes=o=>{const out={};if(o&&typeof o==='object'&&!Array.isArray(o))Object.keys(o).slice(0,100).forEach(k=>{if(!/^[a-z0-9-]{1,12}$/.test(k))return;const v=o[k];if(Array.isArray(v))out[k]=[cleanScore(v[0]),cleanScore(v[1])];else if(v==='0'||v==='1')out[k]=v});return out};
function sanitize(){
 const f=fresh();
 CATS.forEach(c=>{
   const d=S[c.id]=S[c.id]&&typeof S[c.id]==='object'&&!Array.isArray(S[c.id])?S[c.id]:f[c.id],n=f[c.id].t.length;
  d.t=f[c.id].t.map((x,i)=>cleanName(Array.isArray(d.t)?d.t[i]:'',x));
   d.pd=d.pd==='a'||d.pd==='b'?d.pd:'';
   if(c.id!=='mb'){const ok=t=>typeof t==='number'&&Number.isInteger(t)&&t>=0&&t<n,limpiar=(arr,len)=>{const usados=new Set();return Array.from({length:len},(_,i)=>{const p=Array.isArray(arr&&arr[i])?arr[i]:[];let a=ok(p[0])?p[0]:null,b=ok(p[1])?p[1]:null;if(a!=null&&b!=null&&a===b)b=null;if(a!=null&&usados.has(a))a=null;if(b!=null&&usados.has(b))b=null;if(a!=null)usados.add(a);if(b!=null)usados.add(b);return a==null&&b==null?null:[a,b]})};d.qf=limpiar(d.qf,c.id==='ma'?4:2);d.sf=limpiar(d.sf,2)}
   d.r=cleanRes(d.r);d.k=cleanRes(d.k);
   const l={};if(d.l&&typeof d.l==='object'&&!Array.isArray(d.l))Object.keys(d.l).slice(0,n).forEach(i=>{const u=cleanLogo(d.l[i]);if(u&&+i>=0&&+i<n)l[i]=u});d.l=l;
   const tmIn=d.tm;d.tm={};if(tmIn&&typeof tmIn==='object'&&!Array.isArray(tmIn))Object.keys(tmIn).slice(0,100).forEach(k=>{if(!/^[a-z0-9-]{1,12}$/.test(k))return;const v=tmIn[k]&&typeof tmIn[k]==='object'?tmIn[k]:{};d.tm[k]={h:v.h===2?2:1,ph:['idle','play','ht','end'].includes(v.ph)?v.ph:'idle',s:Number.isFinite(+v.s)&&+v.s>0?+v.s:0,e:Math.min(Math.max(Number.isFinite(+v.e)?+v.e:0,0),300),ex:Math.min(Math.max(parseInt(v.ex,10)||0,0),15)}});
   const hrIn=d.hr;d.hr={};if(hrIn&&typeof hrIn==='object'&&!Array.isArray(hrIn))Object.keys(hrIn).slice(0,100).forEach(k=>{if(!/^[a-z0-9-]{1,12}$/.test(k))return;const v=hrIn[k]&&typeof hrIn[k]==='object'?hrIn[k]:{};d.hr[k]={h:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v.h)?v.h:'',c:String(v.c??'').trim().slice(0,20)}});
   d.go=(Array.isArray(d.go)?d.go:[]).filter(g=>g&&typeof g.m==='string'&&/^[a-z0-9-]{1,12}$/.test(g.m)&&Number.isInteger(+g.t)&&+g.t>=0&&+g.t<n&&typeof g.p==='string'&&g.p.trim()).slice(0,500).map(g=>({m:g.m,t:+g.t,p:g.p.trim().slice(0,MAX_PLAYER),min:cleanMin(g.min),hf:g.hf===1||g.hf===2?g.hf:0}));
 });
}
function guardarCopia(){try{localStorage.setItem('torneo-cache',JSON.stringify(S))}catch(e){}}
function clearResults(){CATS.forEach(({id})=>{const d=S[id];if(!d)return;d.r={};d.k={};d.go=[];d.tm={}})}
async function save(c){
 const ids=c?[c]:CATS.map(x=>x.id);
 guardarCopia();
 const {error}=await db.from('torneo').upsert(ids.map(id=>({categoria:id,datos:S[id],actualizado:new Date().toISOString()})));
 if(error){alert('No se pudo guardar: '+error.message);return false}
 return true}
function fechaCopia(){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).reduce((o,x)=>(o[x.type]=x.value,o),{});
 return p.year+'-'+p.month+'-'+p.day+'-'+p.hour+p.minute}
function descargarCopia(){
 if(!isAdm()){alert('Iniciá sesión para descargar la copia.');return}
 const copia={formato:BACKUP_FORMAT,version:1,exportadoEn:new Date().toISOString(),datos:S};
 const url=URL.createObjectURL(new Blob([JSON.stringify(copia,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='copa-carnaval-copia-'+fechaCopia()+'.json';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000)}
function validarCopia(obj){
 if(obj&&obj.formato&&obj.formato!==BACKUP_FORMAT)return null;
 const datos=obj&&obj.formato===BACKUP_FORMAT?obj.datos:obj;
 if(!datos||typeof datos!=='object'||Array.isArray(datos))return null;
 if(!CATS.every(c=>datos[c.id]&&typeof datos[c.id]==='object'&&!Array.isArray(datos[c.id])))return null;
 return datos}
function restaurarCopia(file){
 if(!isAdm()){alert('Iniciá sesión para restaurar una copia.');return}
 if(!file)return;
 if(file.size>MAX_BACKUP_BYTES){alert('El archivo es demasiado grande para ser una copia válida.');return}
 const fr=new FileReader();
 fr.onload=()=>{
  let obj;try{obj=JSON.parse(fr.result)}catch(e){alert('El archivo no es una copia válida (JSON inválido).');return}
  const datos=validarCopia(obj);
  if(!datos){alert('El archivo no es una copia válida de Copa Carnaval.');return}
  if(!confirm('¿Restaurar esta copia? Se reemplazarán los datos actuales y se guardarán en la base de datos.'))return;
  S=datos;sanitize();guardarCopia();render();
  save().then(ok=>{if(ok)alert('Copia restaurada correctamente.')})};
 fr.onerror=()=>alert('No se pudo leer el archivo.');
 fr.readAsText(file)}
let suscrito=false,sinConexion=false;
async function cargar(){
 const {data,error}=await db.from('torneo').select('categoria,datos');
 if(error){
  let copia=null;try{copia=JSON.parse(localStorage.getItem('torneo-cache'))}catch(e){}
  if(!copia){document.getElementById('app').innerHTML='<p class="sub">No se pudieron cargar los datos. Recargá la página.</p>';return}
  S=copia;sanitize();sinConexion=true;listo=true;render();return}
 S=fresh();
 (data||[]).forEach(r=>{if(r.datos&&typeof r.datos==='object')S[r.categoria]=r.datos});
 sanitize();sinConexion=false;listo=true;guardarCopia();render();
 if(suscrito)return;suscrito=true;
 db.channel('torneo').on('postgres_changes',{event:'*',schema:'public',table:'torneo'},p=>{
  const r=p.new;if(!r||!CATS.some(x=>x.id===r.categoria))return;
  S[r.categoria]=r.datos;sanitize();guardarCopia();render()}).subscribe()}
addEventListener('online',cargar);
const played=r=>!!r&&r[0]!==''&&r[1]!==''&&r[0]!=null&&r[1]!=null;
function stand(c,g){
  const d=S[c],rows=[0,1,2].map(k=>({i:g*3+k,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0}));let n=0;
  PAIRS.forEach((p,m)=>{const r=d.r[g+'-'+m];if(!played(r))return;n++;
   const a=rows[p[0]],b=rows[p[1]],x=+r[0],y=+r[1];
   a.pj++;b.pj++;a.gf+=x;a.gc+=y;b.gf+=y;b.gc+=x;
   if(x>y){a.pts+=3}else if(x<y){b.pts+=3}else{a.pts++;b.pts++}});
  rows.sort((a,b)=>b.pts-a.pts||(b.gf-b.gc)-(a.gf-a.gc)||b.gf-a.gf||d.t[a.i].localeCompare(d.t[b.i]));
  return{rows,done:n===3}}
function slot(c,[g,pos]){const s=stand(c,g);return s.done?{i:s.rows[pos].i,l:null}:{i:null,l:(pos+1)+'º Grupo '+L[g]}}
function parts(c,id){
  const manual=(list,i)=>{const q=Array.isArray(list)?list[i]:null;return Array.isArray(q)&&Number.isInteger(q[0])&&Number.isInteger(q[1])?[{i:q[0],l:null},{i:q[1],l:null}]:[{i:null,l:'A definir'},{i:null,l:'A definir'}]};
  if(c==='mb'&&id[0]==='p'){
   const pd=S.mb.pd;
   const i=+id[2];
   if(pd!=='a'&&pd!=='b')return[{i:null,l:'3º Grupo A o B'},{i:6+i,l:null}];
   const a=pd==='b'?1-i:i;return[slot(c,[i,2]),{i:6+a,l:null}]}
  if(c==='mb'&&(id==='fin1'||id==='fin2'))return id==='fin1'?[slot(c,[0,0]),slot(c,[1,1])]:[slot(c,[1,0]),slot(c,[0,1])];
  if(id[0]==='q')return manual(S[c].qf,+id[2]);
  if(id[0]==='s'){if(c==='f'||c==='p'){const q=Array.isArray(S[c].sf)?S[c].sf[+id[2]]:null;return[0,1].map(s=>Array.isArray(q)&&Number.isInteger(q[s])?{i:q[s],l:null}:{i:null,l:'A definir'})}return manual(S[c].sf,+id[2])}
  return['sf0','sf1'].map((x,k)=>({i:win(c,x),l:'Ganador SF'+(k+1)}))}
function win(c,id){
  const p=parts(c,id);if(p[0].i==null||p[1].i==null)return null;
  const r=S[c].k[id];if(!played(r))return null;
  if(+r[0]>+r[1])return p[0].i;if(+r[0]<+r[1])return p[1].i;
  const pn=S[c].k[id+'pn'];if(Array.isArray(pn)&&played(pn)&&+pn[0]!==+pn[1])return +pn[0]>+pn[1]?p[0].i:p[1].i;
  const pen=S[c].k[id+'p'];return pen==='0'?p[0].i:pen==='1'?p[1].i:null}
const lg=(c,i)=>{const u=cleanLogo(S[c].l[i]);return u?'<img class="lg" alt="" src="'+u+'">':'<span class="lg">'+esc((S[c].t[i]||'?').replace(/^Equipo\s*/,'').slice(0,2))+'</span>'};
const tn=(c,p)=>p.i!=null?lg(c,p.i)+esc(S[c].t[p.i]):'<em>'+esc(p.l)+'</em>';
const gs=(c,key,t)=>S[c].go.filter(x=>x.m===key&&x.t===t).sort((x,y)=>((x.hf||1)*1000+(+x.min||0))-((y.hf||1)*1000+(+y.min||0))).map(x=>esc(x.p)+(x.min?' '+esc(gmin(x)):'')).join(', ');
function gsRow(c,key,a,b){
  const A=gs(c,key,a),B=gs(c,key,b);let h='';
  if(A||B)h+='<span class="gs a c2">'+A+'</span><span class="gs c5">'+B+'</span>';
  if(isAdm())h+='<button class="lk c2e" data-gl="'+key+'">+ Cargar goleadores</button>';
  return h}
function groupBlock(c,g){
  const d=S[c],st=stand(c,g);
  let h='<div class="g"><h4>Grupo '+L[g]+'</h4><span class="cn cn-'+CANCHA[c].k+'">'+CANCHA[c].n+'</span><table><tr><th>Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr>';
  st.rows.forEach((r,k)=>{const dg=r.gf-r.gc;h+='<tr'+(c!=='ma'&&k<2&&st.done?' class="q"':'')+'><td><span class="tf">'+lg(c,r.i)+'<input class="nm" maxlength="'+MAX_NAME+'" data-n="'+r.i+'" value="'+esc(d.t[r.i])+'" aria-label="Nombre del equipo"></span></td><td>'+r.pj+'</td><td>'+(dg>0?'+':'')+dg+'</td><td><b>'+r.pts+'</b></td></tr>'});
  h+='</table><div class="gtop">';
  PAIRS.forEach((p,m)=>{const r=d.r[g+'-'+m]||['',''];
   h+='<div class="m"><span class="dy">Día '+(m+1)+'</span><span class="a">'+lg(c,g*3+p[0])+esc(d.t[g*3+p[0]])+'</span>'+
   '<input class="sc" type="number" min="0" max="99" inputmode="numeric" aria-label="Goles local" value="'+r[0]+'" data-r="'+g+'-'+m+'" data-s="0">'+
   '<input class="sc" type="number" min="0" max="99" inputmode="numeric" aria-label="Goles visitante" value="'+r[1]+'" data-r="'+g+'-'+m+'" data-s="1">'+
   '<span>'+lg(c,g*3+p[1])+esc(d.t[g*3+p[1]])+'</span>'+gsRow(c,g+'-'+m,g*3+p[0],g*3+p[1])+tmRow(c,g+'-'+m)+'</div>'});
  return h+'</div></div>'}
function koMatch(c,id,title,big){
  const p=parts(c,id),r=S[c].k[id]||['',''],w=win(c,id),ok=p[0].i!=null&&p[1].i!=null;
  const row=(k)=>'<div class="r"><span class="'+(w!=null&&w===p[k].i?'win':'')+'">'+tn(c,p[k])+'</span><input class="sc" type="number" min="0" max="99" inputmode="numeric" '+(ok?'':'disabled')+' aria-label="Goles" value="'+r[k]+'" data-k="'+id+'" data-s="'+k+'"></div>'+(ok&&gs(c,id,p[k].i)?'<div class="gs">'+gs(c,id,p[k].i)+'</div>':'');
  let h='<div class="mt'+(big?' champ':'')+'">'+(big?'<div class="d">Final</div>':'')+row(0)+row(1)+(ok&&isAdm()?'<button class="lk" data-gl="'+id+'">+ Cargar goleadores</button>':'');
  if(ok&&played(r)&&+r[0]===+r[1]){const pn=S[c].k[id+'pn']||['',''];
   h+='<div class="pen">Penales: <input class="sc" type="number" min="0" max="99" inputmode="numeric" aria-label="Penales local" value="'+pn[0]+'" data-kp="'+id+'" data-s="0"> - <input class="sc" type="number" min="0" max="99" inputmode="numeric" aria-label="Penales visitante" value="'+pn[1]+'" data-kp="'+id+'" data-s="1"></div>'}
  let note='';
  if(c==='mb'&&(id==='fin1'||id==='fin2')&&w!=null)note='Asciende a División I';
  else if(id[0]==='p'&&w!=null)note=w>=6?'Asciende':'Se queda en División II';
  return h+(note?'<div class="gs">'+note+'</div>':'')+'</div>'}
function champBox(c,id){
  const ch=win(c,id);
  return ch!=null?'<div class="mt champ"><div class="d">Campeón</div><b class="cb">'+esc(S[c].t[ch])+'</b></div>':''}
function tablaRows(c){
  const rows=[];let prov=false;
  for(let g=0;g<ng(c);g++){const s=stand(c,g);if(!s.done)prov=true;s.rows.forEach((r,k)=>rows.push({...r,g,k,ok:s.done}))}
  rows.sort((a,b)=>b.pts-a.pts||(b.gf-b.gc)-(a.gf-a.gc)||b.gf-a.gf||S[c].t[a.i].localeCompare(S[c].t[b.i]));
  return{rows,prov}}
function tablaGeneral(c){
  const {rows,prov}=tablaRows(c);
  let h='<h3 class="d">Tabla general'+(prov?' <span class="dn">provisoria</span>':'')+'</h3><table class="tg"><tr><th>#</th><th>Equipo</th><th>Grupo</th><th>PJ</th><th>DG</th><th>Pts</th></tr>';
  rows.forEach((r,p)=>{const dg=r.gf-r.gc,cls=p<8?'q':p>=rows.length-2?'el':'';h+='<tr'+(cls?' class="'+cls+'"':'')+'><td>'+(p+1)+'</td><td><span class="tf">'+lg(c,r.i)+esc(S[c].t[r.i])+'</span></td><td>'+L[r.g]+'</td><td>'+r.pj+'</td><td>'+(dg>0?'+':'')+dg+'</td><td><b>'+r.pts+'</b></td></tr>'});
  return h+'</table>'}
function catView(c){
  const n=ng(c),cat=CATS.find(x=>x.id===c);
  const cnH=c==='mb'?'<span class="cn cn-aux">Grupos: Cancha auxiliar</span> <span class="cn cn-pri">Finales y promoción: Cancha principal</span>':'<span class="cn cn-'+CANCHA[c].k+'">'+CANCHA[c].n+'</span>';
  const okPar=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(q=>Array.isArray(q)&&Number.isInteger(q[0])&&Number.isInteger(q[1]));
  const koTxt=c==='ma'||c==='f'||c==='p'?(()=>{const qfOk=okPar(S[c].qf,c==='ma'?4:2),sfOk=okPar(S[c].sf,2);const q=c==='ma'?'cuartos de final':'cuartos de final';return qfOk&&sfOk?'Cruces de '+q+' y semifinales definidos.':qfOk?'Cuartos de final definidos. Semifinales a definir.':sfOk?'Cuartos de final a definir. Semifinales definidas.':'Cruces de '+q+' y semifinales a definir.'})():'';
  let subTxt=c==='ma'||c==='f'||c==='p'?koTxt:c==='mb'?'Clasifican los dos primeros. Los ganadores de las finales ascienden a División I.':'Clasifican los dos primeros.';
  if(c==='f'||c==='p')subTxt+=' Los primeros de cada grupo esperan en semifinales; segundos y terceros juegan cuartos.';
  let h='<h2 class="d">'+cat.n+'</h2>'+cnH+'<p class="sub">'+(c==='f'||c==='p'?'Fútbol 6 femenino':'Fútbol 11 masculino')+'. '+n+' grupos de 3 equipos. '+subTxt+'</p>'+(c==='ma'&&isAdm()?tablaGeneral(c):'')+'<h3 class="d">Fase de grupos</h3><div class="groups">';
  for(let g=0;g<n;g++)h+=groupBlock(c,g);
  h+='</div>';
  if(c==='ma')h+='<h3 class="d">Descienden a División II</h3><div class="desc">'+DESCENSO_MA.map(n=>{const i=S.ma.t.findIndex(x=>x.trim().toLowerCase()===n.toLowerCase());return '<span class="dteam">'+(i>=0?lg('ma',i):'')+esc(i>=0?S.ma.t[i]:n)+'</span>'}).join('')+'</div>';
  h+='<h3 class="d">Fase final</h3><div class="br">';
  if(c!=='mb'){const qn=c==='ma'?4:2,qfH=Array.from({length:qn},(_,i)=>hrInfo(c,'qf'+i).h).filter(Boolean);h+='<div class="col"><small>Cuartos de final, día 4'+(qfH.length?' · '+qfH.slice(0,-1).join(', ')+(qfH.length>1?' y ':'')+qfH[qfH.length-1]:'')+'</small>';for(let i=0;i<qn;i++)h+=koMatch(c,'qf'+i);h+='</div>'}
  if(c==='mb'){
   h+='<div class="col"><small>Final 1: 1º A vs 2º B, día 6</small>'+koMatch(c,'fin1')+champBox(c,'fin1')+'</div>';
   h+='<div class="col"><small>Final 2: 1º B vs 2º A, día 6</small>'+koMatch(c,'fin2')+champBox(c,'fin2')+'</div>';
   const pri=[hrInfo('mb','pr0').h,hrInfo('mb','pr1').h].filter(Boolean).join(' y ');
   h+='<div class="col"><small>Promoción, día 5'+(pri?' · '+pri:'')+(S.mb.pd?'':' · por sorteo')+'</small>'+koMatch(c,'pr0')+koMatch(c,'pr1')+'</div>';
  }else{
   const sfH=[hrInfo(c,'sf0').h,hrInfo(c,'sf1').h].filter(Boolean).join(' y ');
   h+='<div class="col"><small>Semifinales, día 5'+(sfH?' · '+sfH:'')+'</small>'+koMatch(c,'sf0')+koMatch(c,'sf1')+'</div>';
   const finH=c==='ma'?hrInfo(c,'fin').h:'';
   h+='<div class="col"><small>Final, día 6'+(finH?' · '+finH:'')+'</small>'+koMatch(c,'fin','',true)+champBox(c,'fin')+'</div>';
  }
  h+='</div></div>'+scorersView(c);return h}
function calDays(){
 const days=[[],[],[],[],[],[]];
 CATS.forEach(cat=>{const c=cat.id,d=S[c];
  for(let g=0;g<cat.g;g++)PAIRS.forEach((p,m)=>{const r=d.r[g+'-'+m];days[m].push({cat:cat.n,tag:'Grupo '+L[g],a:esc(d.t[g*3+p[0]]),b:esc(d.t[g*3+p[1]]),ta:d.t[g*3+p[0]],tb:d.t[g*3+p[1]],sc:played(r)?r[0]+' - '+r[1]:'',c,k:g+'-'+m,hr:hrInfo(c,g+'-'+m)})});
  const add=(day,id,tag)=>{const p=parts(c,id),r=d.k[id],pl=q=>q.i!=null?S[c].t[q.i]:q.l;days[day].push({cat:cat.n,tag,a:esc(pl(p[0])),b:esc(pl(p[1])),ta:pl(p[0]),tb:pl(p[1]),sc:koTxt(c,id),c,k:id,hr:hrInfo(c,id)})};
  if(cat.g===4)for(let i=0;i<4;i++)add(3,'qf'+i,'CF'+(i+1));
  if(c==='mb'){const ptag=n=>'Promoción '+n+(S.mb.pd?'':' · por sorteo');add(4,'pr0',ptag(1));add(4,'pr1',ptag(2));add(5,'fin1','Final 1');add(5,'fin2','Final 2')}
  else if(c==='ma'){add(4,'sf0','SF1');add(4,'sf1','SF2');add(5,'fin','Final')}
  else{add(3,'qf0','CF1');add(3,'qf1','CF2');add(4,'sf0','SF1');add(4,'sf1','SF2');add(5,'fin','Final')}});
 days.forEach(x=>x.sort((a,b)=>((a.hr&&a.hr.h)||'99:99').localeCompare((b.hr&&b.hr.h)||'99:99')||((a.hr&&a.hr.c)||'').localeCompare((b.hr&&b.hr.c)||'')));
 return days}
function waLine(m){
 const hora=m.hr&&m.hr.h?m.hr.h+' hs':'A definir',cancha=canchaInfo(m.c,m.k).n;
 let l=(m.hr&&m.hr.h?hora+' · ':'')+cancha+' · '+m.cat+', '+m.tag+'\n'+m.ta+' vs '+m.tb;
 if(m.sc)l+=' ('+m.sc+')';
 return l}
function shareWa(title,ms){
 const lines=['*'+title+'*'];
 ms.forEach(m=>lines.push('',waLine(m)));
 lines.push('','https://www.copacarnaval.com');
 window.open('https://wa.me/?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
}
function calView(){
 const days=calDays(),nm=DIA_NOMBRE.map((x,i)=>x+' · '+DIA_ETAPA[i]);
 const sh=(key,label)=>'<button class="sh" type="button" data-wa="'+key+'" aria-label="Compartir '+label+' por WhatsApp">Compartir</button>';
 let h='<h2 class="d">Calendario</h2><p class="sub">Cada grupo juega un partido por día y un equipo descansa.</p>';
 days.forEach((x,i)=>{h+='<div class="dh"><h3 class="d">Día '+(i+1)+' <span class="dn">'+nm[i]+'</span></h3>'+sh(i,'los partidos del día '+(i+1))+'</div><div class="cal">';
  x.forEach(m=>h+='<div class="row"><span class="t">'+hrTxt(m.c,m.k)+m.cat+', '+m.tag+'</span><span>'+m.a+' <span class="mu">vs</span> '+m.b+'</span><b>'+m.sc+'</b>'+(m.k?'<span class="tmc" data-c="'+m.c+'" data-tmc="'+m.k+'">'+tmLabel(m.c,m.k)+'</span>':'')+'</div>');
  h+='</div>'});
 return h}
function shareDay(key){
 const i=+key,ms=calDays()[i]||[];
 const t=DIA_NOMBRE[i]?'Día '+(i+1)+' · '+DIA_NOMBRE[i]+' · '+DIA_ETAPA[i]:'Día '+(i+1);
 shareWa('Copa Carnaval 2026 · '+t,ms);
}
function updCd(now){
 const s=Math.floor(Math.max(0,INICIO-now)/1000),set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};
 set('cd-d',String(Math.floor(s/86400)).padStart(2,'0'));
 set('cd-h',String(Math.floor(s%86400/3600)).padStart(2,'0'));
 set('cd-m',String(Math.floor(s%3600/60)).padStart(2,'0'));
 set('cd-s',String(s%60).padStart(2,'0'));
}
function renderHome(force){
 const el=document.getElementById('inicio');if(!el)return;
 const now=Date.now(),pre=now<INICIO;
 document.body.classList.toggle('solo-inicio',!verApp&&!quiereAdmin()&&!isAdm());
 if(pre){
  if(force||homeKey!=='pre'){
   el.innerHTML='<section class="homebox" aria-label="Cuenta regresiva para el inicio"><p class="hb-k">Falta para el arranque</p><div class="cd" role="timer"><div><b class="d" id="cd-d">00</b><span>días</span></div><div><b class="d" id="cd-h">00</b><span>horas</span></div><div><b class="d" id="cd-m">00</b><span>min</span></div><div><b class="d" id="cd-s">00</b><span>seg</span></div></div><p class="hb-s">'+DIA_NOMBRE[0]+' · 00:00 hs · Club Rivadavia Lincoln</p></section>';
   homeKey='pre'}
  updCd(now);return}
 if(now>=FIN_EVENTO){
  if(force||homeKey!=='bye'){el.innerHTML='<section class="homebox homebye" aria-label="Fin del torneo"><p class="hb-k">Copa Carnaval 2026</p><h3 class="d">Gracias, nos vemos en el 2027</h3></section>';homeKey='bye'}
  return}
 const f=fechaAR(),i=DIA_FECHA.indexOf(f),nom=i>=0?DIA_NOMBRE[i]:fechaNombre(f),key='day:'+f;
 if(!force&&key===homeKey)return;
 let ms=[];
 if(listo&&i>=0){ms=calDays()[i];if(i>=3)ms=ms.filter(m=>m.hr&&m.hr.h)}
 let inner;
 homeMatches=[];homeTitle=nom;
 if(!listo)inner='<p class="hmsg">Cargando los partidos…</p>';
 else if(DIAS_LIBRES.includes(f))inner='<p class="hmsg big">NOS VEMOS EL SÁBADO 2</p>';
 else if(!ms.length)inner='<p class="hmsg">No hay partidos programados para esta fecha.</p>';
 else{
  homeMatches=ms;
  inner='<div class="hlist">';
  ms.forEach(m=>{
   const hora=m.hr&&m.hr.h?m.hr.h+' hs':'A definir',cancha=canchaInfo(m.c,m.k).n,st=tmLabel(m.c,m.k);
   inner+='<div class="hrow"><span class="hh">'+esc(hora)+'</span><div class="hinfo"><span class="hmeta">'+esc(cancha)+' · '+esc(m.cat)+', <span class="hgrp">'+esc(m.tag)+'</span></span><span class="hteams">'+m.a+' <span class="mu">vs</span> '+m.b+'</span></div>'+(m.sc?'<b class="hsc">'+esc(m.sc)+'</b>':'')+(st?'<span class="tmc" data-c="'+m.c+'" data-tmc="'+m.k+'">'+st+'</span>':'')+'</div>'});
  inner+='</div>'}
 el.innerHTML='<section class="homebox homedy" aria-label="Partidos del día">'+(homeMatches.length?'<div class="htop"><button class="sh" type="button" data-wa-home aria-label="Compartir los partidos de esta fecha por WhatsApp">Compartir por WhatsApp</button></div>':'')+'<h3 class="d">'+esc(nom)+'</h3>'+inner+'</section>';
 homeKey=key;
}
function stageDone(i){
  if(i<3)return CATS.every(c=>{for(let g=0;g<c.g;g++)if(!played(S[c.id].r[g+'-'+i]))return false;return true});
  if(i===3)return CATS.every(c=>c.id==='mb'||(c.g===4?['qf0','qf1','qf2','qf3']:['qf0','qf1']).every(id=>win(c.id,id)!=null));
  if(i===4)return CATS.every(c=>c.id==='mb'||['sf0','sf1'].every(id=>win(c.id,id)!=null));
  return CATS.every(c=>(c.id==='mb'?['fin1','fin2']:['fin']).every(id=>win(c.id,id)!=null))}
let pc='ma',pm='',upIdx=0;
function matchList(c){
  const o=[];
  for(let g=0;g<ng(c);g++)PAIRS.forEach((p,m)=>o.push({key:g+'-'+m,label:'Grupo '+L[g]+', día '+(m+1),a:g*3+p[0],b:g*3+p[1]}));
  const ko=ng(c)===4?['qf0','qf1','qf2','qf3','sf0','sf1','fin']:c==='mb'?['fin1','fin2','pr0','pr1']:['qf0','qf1','sf0','sf1','fin'];
  ko.forEach(id=>{const p=parts(c,id);if(p[0].i!=null&&p[1].i!=null)o.push({key:id,label:id==='fin1'?'Final 1':id==='fin2'?'Final 2':id==='fin'?'Final':id[0]==='q'?'Cuartos '+(+id[2]+1):id[0]==='p'?'Promoción '+(+id[2]+1):'Semifinal '+(+id[2]+1),a:p[0].i,b:p[1].i})});
  return o}
function setScore(c,m){
  const x=S[c].go.filter(g=>g.m===m.key),grp=m.key.includes('-'),box=grp?S[c].r:S[c].k;
  if(!x.length){delete box[m.key];return}
  box[m.key]=[x.filter(g=>g.t===m.a).length,x.filter(g=>g.t===m.b).length]}
function scorers(c){
  const o={};S[c].go.forEach(g=>{const k=g.t+'|'+g.p.trim().toLowerCase();(o[k]=o[k]||{p:g.p.trim(),t:g.t,n:0}).n++});
  return Object.values(o).sort((a,b)=>b.n-a.n||a.p.localeCompare(b.p))}
function scorersView(c){
  const s=scorers(c).slice(0,8);if(!s.length)return '';
  let h='<h3 class="d">Goleadores</h3><div class="cal">';
  s.forEach((x,i)=>h+='<div class="row"><b class="rk">'+(i+1)+'</b><span>'+esc(x.p)+'</span><span class="t">'+lg(c,x.t)+esc(S[c].t[x.t])+'</span><b>'+x.n+'</b></div>');
  return h+'</div>'}
function panelView(){
  const c=pc,ms=matchList(c);
  if(!ms.find(x=>x.key===pm))pm=ms[0].key;
  const m=ms.find(x=>x.key===pm),T=S[c].t,gl=S[c].go.map((g,i)=>({...g,i})).filter(g=>g.m===pm);
  const r=m.key.includes('-')?S[c].r[m.key]:S[c].k[m.key];
  let h='<h2 class="d">Panel</h2><p class="sub">Equipos, logos y goles de cada categoría.</p><div class="fm ft"><select data-pc aria-label="Categoría">'+CATS.map(x=>'<option value="'+x.id+'"'+(x.id===c?' selected':'')+'>'+x.n+'</option>').join('')+'</select></div>';
  if(c==='mb'){
   const pd=S.mb.pd==='a'||S.mb.pd==='b'?S.mb.pd:'',asc=[S.mb.t[6]||'Ascenso 1',S.mb.t[7]||'Ascenso 2'];
   const gname=g=>{const s=stand('mb',g);return '3º Grupo '+L[g]+(s.done?' · '+S.mb.t[s.rows[2].i]:'')};
   const curA=pd==='a'?0:pd==='b'?1:-1,curB=pd==='a'?1:pd==='b'?0:-1;
   const opts=sel=>'<option value=""'+(sel<0?' selected':'')+'>Sin definir</option>'+asc.map((n,i)=>'<option value="'+i+'"'+(sel===i?' selected':'')+'>Ascenso '+(i+1)+' · '+esc(n)+'</option>').join('');
   h+='<h3 class="d">Sorteo de promoción</h3><div class="fm pds"><label class="dy">'+esc(gname(0))+'<select data-pd="0" aria-label="Rival del 3º Grupo A">'+opts(curA)+'</select></label><label class="dy">'+esc(gname(1))+'<select data-pd="1" aria-label="Rival del 3º Grupo B">'+opts(curB)+'</select></label></div>';
   h+='<h3 class="d">Horarios de promoción</h3><p class="sub">Hora de cada partido de promoción. Cada cambio se guarda al instante.</p><div class="qfs" data-block="pr"><div class="qf"><div class="qfh"><span>Promoción 1</span><label class="dy">Hora <input type="time" value="'+hrInfo('mb','pr0').h+'" data-hr="pr0" data-f="h" aria-label="Hora Promoción 1"></label></div></div><div class="qf"><div class="qfh"><span>Promoción 2</span><label class="dy">Hora <input type="time" value="'+hrInfo('mb','pr1').h+'" data-hr="pr1" data-f="h" aria-label="Hora Promoción 2"></label></div></div></div>';
  }
  if(c!=='mb'){
   const block=(title,sub,kind,count,lab)=>{
    const rows=Array.isArray(S[c][kind])?S[c][kind]:[];
    const idx=g=>Array.isArray(rows[g])?rows[g]:[null,null];
    const opts=(g,s)=>{
     const cur=idx(g),ban=new Set();
     rows.forEach((q,j)=>{if(j!==g&&Array.isArray(q))q.forEach(x=>{if(x!=null)ban.add(x)})});
     if(cur[1-s]!=null)ban.add(cur[1-s]);
     return '<option value="">Sin definir</option>'+T.map((n,i)=>'<option value="'+i+'"'+(cur[s]===i?' selected':'')+(ban.has(i)?' disabled':'')+'>'+esc(n)+'</option>').join('')};
    let out='<h3 class="d">'+title+'</h3><p class="sub">'+sub+'</p><div class="qfs" data-block="'+kind+'">';
    for(let i=0;i<count;i++){const id=kind+i,hh=hrInfo(c,id).h;out+='<div class="qf"><div class="qfh"><span>'+lab+(i+1)+'</span><label class="dy">Hora <input type="time" value="'+hh+'" data-hr="'+id+'" data-f="h" aria-label="Hora '+lab+(i+1)+'"></label></div><label class="dy">Local<select data-'+kind+'="'+i+'-0" aria-label="Local '+lab+(i+1)+'">'+opts(i,0)+'</select></label><label class="dy">Visitante<select data-'+kind+'="'+i+'-1" aria-label="Visitante '+lab+(i+1)+'">'+opts(i,1)+'</select></label></div>'}
    return out+'</div>';
   };
   const isMa=c==='ma',qn=isMa?4:2,catName=isMa?'Div I':c==='f'?'Femenino Libre':'Femenino Promocional';
   h+=block('Cuartos de final '+catName,'Carga manual de los '+(qn===4?'cuatro':'dos')+' cruces y sus horarios. Cada cambio se guarda al instante.','qf',qn,'CF');
   h+=block('Semifinales '+catName,'Carga manual de los dos cruces y sus horarios. Cada cambio se guarda al instante.','sf',2,'SF');
   if(isMa)h+='<h3 class="d">Final Div I</h3><p class="sub">Hora del partido final. Cada cambio se guarda al instante.</p><div class="qfs" data-block="fin"><div class="qf"><div class="qfh"><span>Final</span><label class="dy">Hora <input type="time" value="'+hrInfo(c,'fin').h+'" data-hr="fin" data-f="h" aria-label="Hora Final"></label></div></div></div>';
  }
  h+='<h3 class="d">Equipos y logos</h3><input type="file" id="fi" accept="image/*" hidden><div class="tl">';
  T.forEach((n,i)=>h+='<div class="tr"><button class="up" data-up="'+i+'" aria-label="Subir logo">'+lg(c,i)+'</button><input class="nm" maxlength="'+MAX_NAME+'" data-n="'+i+'" value="'+esc(n)+'" aria-label="Nombre del equipo"></div>');
  h+='</div><p class="sub">Tocá el círculo para subir el logo. Se achica solo.</p>';
  h+='<h3 class="d">Goles</h3><div class="fm"><select data-pm aria-label="Partido">'+ms.map(x=>'<option value="'+x.key+'"'+(x.key===pm?' selected':'')+'>'+esc(x.label)+': '+esc(T[x.a])+' vs '+esc(T[x.b])+'</option>').join('')+'</select></div>';
  h+='<p class="sl">'+lg(c,m.a)+esc(T[m.a])+' '+(played(r)?r[0]+' - '+r[1]:'vs')+' '+lg(c,m.b)+esc(T[m.b])+'</p>';
  h+='<div class="fm">'+tmControls(c,pm)+'</div>';
  h+='<div class="fm"><label class="dy">Hora <input type="time" class="mi" value="'+hrInfo(c,pm).h+'" data-hr="'+pm+'" data-f="h"></label><label class="dy">Cancha <input maxlength="20" placeholder="'+esc(canchaInfo(c,pm).n)+'" value="'+esc((S[c].hr[pm]||{}).c||'')+'" data-hr="'+pm+'" data-f="c"></label></div>';
  h+='<div class="fm"><select id="gt" aria-label="Equipo"><option value="'+m.a+'">'+esc(T[m.a])+'</option><option value="'+m.b+'">'+esc(T[m.b])+'</option></select><input id="gp" maxlength="'+MAX_PLAYER+'" placeholder="Jugador" aria-label="Jugador"><input id="gm" class="mi" type="number" min="1" max="200" placeholder="Min" aria-label="Minuto"><button class="btn" data-add>Agregar gol</button></div>';
  gl.forEach(g=>h+='<div class="gl"><span class="dy mn">'+gmin(g)+'</span><span>'+esc(g.p)+'</span><span class="dy">'+esc(T[g.t])+'</span><button data-del="'+g.i+'">Quitar</button></div>');
  return h+'<p class="sub">El resultado del partido se calcula con los goles cargados.</p>'}
function loginView(){
  return '<h2 class="d">Administración</h2><p class="sub">Ingresá con la cuenta de administrador para cargar resultados.</p><form id="login" class="fm"><input type="email" name="email" autocomplete="username" required placeholder="Email" aria-label="Email"><input type="password" name="password" autocomplete="current-password" required placeholder="Contraseña" aria-label="Contraseña"><button class="btn">Entrar</button></form><p class="sub" id="lerr"></p>'}
function logoUp(f,c){
  if(!f)return;
  if(!isAdm()){alert('Iniciá sesión para cambiar el logo.');return}
  if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>MAX_LOGO_BYTES){alert('Elegí una imagen PNG, JPEG o WebP de hasta 5 MB.');return}
  const fr=new FileReader();
  fr.onload=()=>{const im=new Image();im.onload=()=>{if(!im.width||!im.height||im.width>10000||im.height>10000){alert('La imagen tiene dimensiones inválidas o demasiado grandes.');return}const z=128,cv=document.createElement('canvas');cv.width=cv.height=z;const k=Math.min(z/im.width,z/im.height),w=im.width*k,h=im.height*k;cv.getContext('2d').drawImage(im,(z-w)/2,(z-h)/2,w,h);const logo=cleanLogo(cv.toDataURL('image/png'));if(!logo){alert('No se pudo procesar el logo.');return}S[c].l[upIdx]=logo;save(c);render()};im.onerror=()=>alert('No se pudo leer la imagen.');im.src=fr.result};
  fr.readAsDataURL(f)}
const quiereAdmin=()=>location.pathname.replace(/\/+$/,'')==='/admin'||location.hash==='#admin';
const isAdm=()=>!!session;
function ro(){
  const a=document.getElementById('app'),sw=(i,cl,t)=>{const x=document.createElement('span');x.className=cl;x.textContent=t;i.replaceWith(x)};
  a.querySelectorAll('input.sc').forEach(i=>sw(i,'sc ro',i.value===''?'–':i.value));
  a.querySelectorAll('input.nm').forEach(i=>sw(i,'nm ro',i.value));
  a.querySelectorAll('select').forEach(i=>sw(i,'',i.options[i.selectedIndex].text))}
function render(){
  const login=quiereAdmin()&&!session;
  if(view==='panel'&&!isAdm())view='cal';
  document.getElementById('track').innerHTML=[0,1,2,3,4,5].map(i=>'<i'+(listo&&stageDone(i)?' class="on"':'')+'></i>').join('');
  document.getElementById('tabs').innerHTML=[{id:'cal',n:'Calendario'}].concat(CATS,isAdm()?[{id:'panel',n:'Panel'}]:[]).map(c=>'<button role="tab" aria-selected="'+(view===c.id)+'" tabindex="'+(view===c.id?0:-1)+'" data-v="'+c.id+'">'+c.n+'</button>').join('');
  let body;
  const admBar=isAdm()?'<div class="admbar"><button class="btn" type="button" data-backup title="Descargar un archivo con todos los datos para poder recuperarlos">Descargar copia</button><button class="btn sec" type="button" data-restore title="Cargar una copia descargada para recuperar los datos">Restaurar copia</button><input type="file" id="restoreFile" accept="application/json,.json" hidden><button class="reset" type="button">Borrar resultados</button><button class="lk" type="button" data-logout>Cerrar sesión</button></div>':'';
  if(!listo)body='<p class="sub">Cargando los datos…</p>';
  else if(login)body=loginView();
  else body=(view==='cal'?calView():view==='panel'?panelView():catView(view))+admBar;
  document.getElementById('app').innerHTML=(sinConexion?'<p class="sub">Sin conexión: se muestran los últimos datos guardados en este dispositivo.</p>':'')+body;
  document.getElementById('adm').hidden=!isAdm();
  if(listo&&!isAdm()&&!login)ro();
  renderHome(true)}
document.addEventListener('click',e=>{
  const sh=e.target.closest('[data-wa]');if(sh){shareDay(sh.dataset.wa);return}
  if(e.target.closest('[data-wa-home]')){shareWa('Copa Carnaval 2026 · '+homeTitle,homeMatches);return}
  if(e.target.closest('[data-backup]')){descargarCopia();return}
  if(e.target.closest('[data-restore]')){const f=document.getElementById('restoreFile');if(f)f.click();return}
  if(e.target.closest('#installBtn')){
   if(deferredPrompt){const p=deferredPrompt;deferredPrompt=null;p.prompt();Promise.resolve(p.userChoice).finally(()=>{const b=instBtn();if(b)b.hidden=true})}
   return}
  const b=e.target.closest('[data-v]');if(b){if(b.dataset.jump)verApp=true;view=b.dataset.v;render();if(b.dataset.jump)document.getElementById('tabs').scrollIntoView({behavior:'smooth',block:'start'});else scrollTo(0,0)}
  const gl=e.target.closest('[data-gl]');if(gl){pc=view;pm=gl.dataset.gl;view='panel';render();scrollTo(0,0)}
  const u=e.target.closest('[data-up]');if(u){upIdx=+u.dataset.up;document.getElementById('fi').click()}
  if(e.target.closest('[data-logout]'))db.auth.signOut();
  const tmb=e.target.closest('[data-tm]');if(tmb)tmAction(pc,pm,tmb.dataset.tm);
  if(e.target.dataset.add!==undefined){const p=document.getElementById('gp').value.trim().slice(0,MAX_PLAYER);if(p){const g={m:pm,t:+document.getElementById('gt').value,p,min:cleanMin(document.getElementById('gm').value),hf:0},tt=tmState(pc,pm);if(g.min)g.hf=tt.ph!=='idle'?tt.h:0;else if(tt.ph!=='idle'){const q=tmGoalMin(pc,pm);g.min=q.min;g.hf=q.hf}S[pc].go.push(g);setScore(pc,matchList(pc).find(x=>x.key===pm));save(pc);render()}}
  const dl=e.target.closest('[data-del]');if(dl){S[pc].go.splice(+dl.dataset.del,1);setScore(pc,matchList(pc).find(x=>x.key===pm));save(pc);render()}
  if(e.target.classList.contains('reset')&&confirm('¿Borrar todos los resultados? Se conservan equipos, logos y horarios.')){clearResults();save();render()}});
document.addEventListener('change',e=>{
  const t=e.target,c=(view==='panel'?pc:view);
  if(t.id==='restoreFile'){restaurarCopia(t.files[0]);t.value='';return}
  if(t.id==='fi'){logoUp(t.files[0],c);return}
  if(t.dataset.pc!==undefined){pc=t.value;pm='';render();return}
  if(t.dataset.pd!==undefined){const g=+t.dataset.pd;S.mb.pd=t.value==='0'||t.value==='1'?(g===+t.value?'a':'b'):'';save('mb');render();return}
  if(t.dataset.qf!==undefined||t.dataset.sf!==undefined){const prop=t.dataset.qf!==undefined?'qf':'sf',raw=prop==='qf'?t.dataset.qf:t.dataset.sf,len=prop==='qf'?(c==='ma'?4:2):2;const [i,s]=raw.split('-').map(Number);const arr=Array.isArray(S[c][prop])?S[c][prop].map(x=>Array.isArray(x)?x.slice():[null,null]):Array.from({length:len},()=>[null,null]);while(arr.length<len)arr.push([null,null]);const cur=(Array.isArray(arr[i])?arr[i]:[null,null]).slice();cur[s]=t.value===''?null:+t.value;if(cur[0]!=null&&cur[0]===cur[1])cur[1]=null;arr[i]=cur[0]==null&&cur[1]==null?null:cur;S[c][prop]=arr;save(c);render();return}
  if(t.dataset.pm!==undefined){pm=t.value;render();return}
  if(t.dataset.ex!==undefined){const k=t.dataset.ex,o=S[pc].tm[k]||{h:1,ph:'idle',s:0,e:0,ex:0};S[pc].tm[k]=Object.assign({},o,{ex:Math.min(Math.max(parseInt(t.value,10)||0,0),15)});save(pc);render();return}
  if(t.dataset.hr!==undefined){const k=t.dataset.hr,o=S[pc].hr[k]||{},v=t.dataset.f==='h'?(/^\d{2}:\d{2}$/.test(t.value)?t.value:''):String(t.value).trim().slice(0,20);S[pc].hr[k]=Object.assign({},o,{[t.dataset.f]:v});save(pc);render();return}
  if(t.dataset.kp!==undefined){const key=t.dataset.kp+'pn',r=S[c].k[key]||['',''];r[+t.dataset.s]=cleanScore(t.value);S[c].k[key]=r;save(c);render();return}
  if(t.dataset.r!==undefined){const r=S[c].r[t.dataset.r]||['',''];r[+t.dataset.s]=cleanScore(t.value);S[c].r[t.dataset.r]=r}
  else if(t.dataset.k!==undefined){const r=S[c].k[t.dataset.k]||['',''];r[+t.dataset.s]=cleanScore(t.value);S[c].k[t.dataset.k]=r}
  else if(t.dataset.p!==undefined)S[c].k[t.dataset.p+'p']=t.value==='0'||t.value==='1'?t.value:'';
  else if(t.dataset.n!==undefined)S[c].t[+t.dataset.n]=cleanName(t.value,'Equipo '+(+t.dataset.n+1));
  else return;
  save(c);render()});
document.addEventListener('submit',async e=>{
  if(e.target.id!=='login')return;
  e.preventDefault();
  const f=e.target,{error}=await db.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});
  if(error){const m=document.getElementById('lerr');if(m)m.textContent='Email o contraseña incorrectos.'}});
document.getElementById('tabs').addEventListener('keydown',e=>{
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  const b=[...document.querySelectorAll('#tabs [data-v]')],i=b.indexOf(document.activeElement);
  if(i<0)return;
  view=b[(i+(e.key==='ArrowRight'?1:b.length-1))%b.length].dataset.v;render();scrollTo(0,0);
  document.querySelector('#tabs [data-v="'+view+'"]').focus()});
addEventListener('hashchange',render);
db.auth.onAuthStateChange((_e,s)=>{session=s;render()});
let deferredPrompt=null;
const instBtn=()=>document.getElementById('installBtn');
const esStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const esIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function verInstalar(){const b=instBtn();if(b&&!esStandalone()&&!esIOS())b.hidden=false}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;verInstalar()});
addEventListener('appinstalled',()=>{deferredPrompt=null;const b=instBtn();if(b)b.hidden=true});
S=fresh();
render();
cargar();
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');
setInterval(()=>{
 const cambios=new Set();
 if(isAdm())CATS.forEach(({id:c})=>Object.keys(S[c].tm).forEach(k=>{const t=S[c].tm[k];if(t.ph==='play'&&tmMin(c,k)>=HALF+t.ex){S[c].tm[k]=Object.assign({},t,{e:HALF+t.ex,ph:t.h===1?'ht':'end'});cambios.add(c)}}));
 cambios.forEach(c=>save(c));
 if(cambios.size)render();
 document.querySelectorAll('[data-tmc]').forEach(el=>el.textContent=tmLabel(el.dataset.c,el.dataset.tmc));
 renderHome()},1000);
