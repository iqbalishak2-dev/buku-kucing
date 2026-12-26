'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const P={plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',edit:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',pic:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M4 17l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="8.5" r="1.2"/>',heart:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',ok:'<path d="M5 13l4.5 4.5L19 7"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',vaksin:'<path d="M18 3l3 3M19.500 4.500l-4 4M12 5l7 7-8 8H6l-2 1 1-3v-5zM9 11l3 3"/>',cacing:'<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-40 12 12)"/><path d="M9.500 9l5 6"/>',klinik:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',star:'<path d="M12 3l2.800 5.800 6.200.8-4.500 4.400 1.100 6.200L12 17.200 6.400 20.200l1.100-6.200L3 9.600l6.200-.8z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',save:'<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const KIND={vaksin:'Vaksin',cacing:'Ubat cacing',klinik:'Klinik'}, KPAL={vaksin:'p2',cacing:'p1',klinik:'p5'};

/* ---------- Tarikh (sentiasa waktu tempatan) ---------- */
const MON=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>iso(new Date());
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&!isNaN(new Date(s+'T00:00'));
const fmt=s=>{const[y,m,d]=s.split('-');return `${+d} ${MON[m-1]} ${y}`};
const days=s=>{const u=x=>{const[y,m,d]=x.split('-');return Date.UTC(y,m-1,d)};return Math.round((u(s)-u(today()))/864e5)};
const shift=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
function age(b){
  if(!isDate(b))return'';const[y,m,d]=b.split('-').map(Number),n=new Date();
  const dd=-days(b);if(dd<0)return'';
  let mo=(n.getFullYear()-y)*12+n.getMonth()+1-m;if(n.getDate()<d)mo--;
  if(mo<1)return dd<7?`${dd} hari`:`${Math.floor(dd/7)} minggu`;
  const a=Math.floor(mo/12),r=mo%12;return[a&&`${a} tahun`,r&&`${r} bulan`].filter(Boolean).join(' ');
}
function when(s){const n=days(s);return n<0?['late',`Lewat ${-n} hari`]:n===0?['soon','Hari ini']:n===1?['soon','Esok']:n<=14?['soon',`${n} hari lagi`]:n<60?['',`${n} hari lagi`]:['',fmt(s)]}

/* ---------- Simpanan dalam telefon (IndexedDB) ---------- */
let db;const S={cats:[],photos:[],health:[],meta:{}};
const openDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('buku-kucing',1);
  r.onupgradeneeded=()=>['cats','photos','health','meta'].forEach(n=>r.result.createObjectStore(n,{keyPath:'id'}));
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
// Satu transaksi: semua berjaya atau tiada yang berubah.
const tx=fn=>new Promise((ok,no)=>{const t=db.transaction(['cats','photos','health','meta'],'readwrite');
  t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error||new Error('abort'));
  try{fn(n=>t.objectStore(n))}catch(e){t.abort();no(e)}});
const all=n=>new Promise((ok,no)=>{const r=db.transaction(n).objectStore(n).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function load(){
  [S.cats,S.photos,S.health]=await Promise.all(['cats','photos','health'].map(all));
  S.meta=Object.fromEntries((await all('meta')).map(m=>[m.id,m.v]));
  S.cats.sort((a,b)=>a.created-b.created);S.photos.sort((a,b)=>b.created-a.created);S.health.sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created);
  const live=new Set(S.photos.map(p=>p.id));for(const[k,u]of urls)if(!live.has(k.slice(1))){URL.revokeObjectURL(u);urls.delete(k)}
}
const urls=new Map(), url=(p,big)=>{const k=(big?'b':'t')+p.id;if(!urls.has(k))urls.set(k,URL.createObjectURL(big?p.blob:p.thumb));return urls.get(k)};
const catOf=id=>S.cats.find(c=>c.id===id), pics=id=>S.photos.filter(p=>p.cat===id);
const cover=c=>S.photos.find(p=>p.id===c.cover&&p.cat===c.id)||pics(c.id)[0];
const pal=c=>'p'+(Math.max(0,S.cats.indexOf(c))%6);
const failMsg=e=>e?.name==='QuotaExceededError'?'Ruang telefon penuh. Data tidak disimpan.':'Tidak dapat simpan. Cuba sekali lagi.';

/* ---------- Gambar ---------- */
async function shrink(file){
  let src;
  try{src=await createImageBitmap(file,{imageOrientation:'from-image'})}
  catch{src=await new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no(new Error('img'))};i.src=u})}
  const w=src.width,h=src.height;if(!w||!h)throw new Error('img');
  const make=(max,q)=>new Promise((ok,no)=>{const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',q)});
  const out={blob:await make(1400,.84),thumb:await make(480,.8),w,h};src.close?.();return out;
}
const pickFiles=(o={})=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept=o.accept||'image/*';if(o.multiple)i.multiple=true;if(o.camera)i.capture='environment';i.hidden=true;
  i.onchange=()=>{ok([...i.files]);i.remove()};i.oncancel=()=>{ok([]);i.remove()};document.body.append(i);i.click()});
async function addPhotos(catId,files){
  if(!files.length)return;let good=0,bad=0,err;
  for(const f of files){
    toast(files.length>1?`Menyimpan ${good+bad+1} daripada ${files.length}…`:'Menyimpan foto…',0,60000);
    let r;try{r=await shrink(f)}catch{bad++;continue}
    try{await tx(s=>s('photos').put({id:uid(),cat:catId,created:Date.now()+good,...r}));good++}catch(e){err=e;break}
  }
  keep();await load();render(true);
  if(err)toast(failMsg(err),1);else if(bad)toast(`${good} foto disimpan. ${bad} fail tidak boleh dibaca.`,1);else toast(`${good} foto disimpan`);
}
const keep=()=>navigator.storage?.persist?.().catch(()=>{});

/* ---------- Helaian, dialog dan butang Kembali telefon ---------- */
const stack=[];
function layer(cls,html,opt={}){
  const el=document.createElement('div');el.className='layer '+cls;el.innerHTML=html;$('#layers').append(el);
  const l={el,...opt,from:document.activeElement};stack.push(l);history.pushState({d:stack.length},'');document.body.classList.add('lock');app.inert=true;
  stack.at(-2)?.el.setAttribute('inert','');
  const s=$('.sheet',el)||el;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.tabIndex=-1;s.focus({preventScroll:true});
  $('.dim',el)?.addEventListener('click',()=>l.dirty?.()?bump(s):close(l));
  $$('[data-x]',el).forEach(b=>b.onclick=()=>close(l));
  return l;
}
const bump=e=>{e.classList.remove('shake');void e.offsetWidth;e.style.animation='none';requestAnimationFrame(()=>{e.style.animation='shake .35s';setTimeout(()=>e.style.animation='none',360)})};
const close=l=>{if(l.p)return l.p;return l.p=new Promise(ok=>{l.res=ok;if(stack.at(-1)===l)history.back();else ok()})};
addEventListener('popstate',()=>{
  const d=history.state?.d||0;
  while(stack.length>d){const l=stack.pop();const sh=$('.sheet',l.el);if(sh)sh.style.animation='';l.el.classList.add('out');l.el.inert=true;setTimeout(()=>l.el.remove(),210);l.onclose?.();l.res?.();l.from?.isConnected&&l.from.focus?.({preventScroll:true})}
  stack.at(-1)?.el.removeAttribute('inert');
  if(!stack.length){document.body.classList.remove('lock');app.inert=false}
  if(location.hash!==shown)render();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&stack.length)close(stack.at(-1))});
const ask=(t,p,yes)=>new Promise(ok=>{let v=false;
  const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="${esc(t)}"><h2>${esc(t)}</h2><div class="sc"><p>${esc(p)}</p></div><div class="foot"><button class="btn lite" data-x>Batal</button><button class="btn bad" data-y>${esc(yes)}</button></div></div>`,{onclose:()=>setTimeout(()=>ok(v))});
  $('[data-y]',l.el).onclick=()=>{v=true;close(l)}});
let tt;function toast(m,bad,ms=bad?5000:2400){const t=$('#toast');t.textContent=m;t.className='on'+(bad?' bad':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',ms)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Borang: butang Simpan bertukar jadi ✓ hijau, kemudian helaian turun.
function form(title,html,save,extra){
  let changed=false;
  const l=layer('',`<div class="dim"></div><form class="sheet" novalidate aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="sc">${html}</div><div class="foot"><button type="button" class="btn lite" data-x>Batal</button><button class="btn" data-s>Simpan</button></div></form>`,{dirty:()=>changed});
  const f=$('form',l.el),b=$('[data-s]',f);f.oninput=()=>changed=true;l.touch=()=>changed=true;extra?.(f,l);
  f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;$$('.err',f).forEach(x=>x.textContent='');
    b.disabled=true;let r;
    try{r=await save(Object.fromEntries(new FormData(f)),(n,m)=>{const x=$(`[data-e=${n}]`,f);x.textContent=m;x.scrollIntoView({block:'center'});$(`[name=${n}]`,f)?.focus();return false})}
    catch(err){console.error(err);toast(failMsg(err),1);r=false}
    if(r===false){b.disabled=false;bump(f);return}
    b.classList.add('ok');b.innerHTML=ic('ok')+'Disimpan';keep();await load();await wait(520);await close(l);r.go?go(r.go):render(true);r.after?.()};
  return l;
}

/* ---------- Borang kucing ---------- */
const radio=(n,o,v)=>Object.entries(o).map(([k,t])=>`<label><input type="radio" name="${n}" value="${k}" ${k===v?'checked':''}><span>${t}</span></label>`).join('');
const SEX={jantan:'Jantan',betina:'Betina'}, NEU={ya:'Sudah',belum:'Belum',tidakpasti:'Tidak pasti'};
const BREEDS=['Kucing kampung','Persian','British Shorthair','Maine Coon','Ragdoll','Siamese','Scottish Fold','Bengal','Munchkin','Kacukan'];
function catForm(c){
  let pic=null,coat=c?.coat||'oren';const old=c&&cover(c);
  form(c?'Ubah profil':'Kucing baru',`
  <div class="pick"><div class="av" data-av></div><button type="button" class="btn lite" data-pick>${ic('cam')}Pilih gambar</button></div>
  <label class="f"><span>Nama</span><input name="name" maxlength="40" autocomplete="off" value="${esc(c?.name)}"><div class="err" data-e="name" role="alert"></div></label>
  <fieldset class="f"><legend>Jantina</legend><div class="chips">${radio('sex',SEX,c?.sex)}</div></fieldset>
  <label class="f"><span>Tarikh lahir (anggaran pun boleh)</span><input type="date" name="born" max="${today()}" value="${esc(c?.born)}"><div class="err" data-e="born" role="alert"></div></label>
  <label class="f"><span>Baka</span><input name="breed" maxlength="40" list="breeds" autocomplete="off" value="${esc(c?.breed)}"><datalist id="breeds">${BREEDS.map(b=>`<option value="${b}">`).join('')}</datalist></label>
  <fieldset class="f"><legend>Warna bulu</legend><div class="chips coats">${Object.entries(COATS).map(([k,v])=>`<label><input type="radio" name="coat" value="${k}" ${k===coat?'checked':''}><span>${catFace(k)}${v.n}</span></label>`).join('')}</div></fieldset>
  <fieldset class="f"><legend>Sudah dimandulkan?</legend><div class="chips">${radio('neuter',NEU,c?.neuter)}</div></fieldset>
  <label class="f"><span>Nota</span><textarea name="note" maxlength="1000" placeholder="Contoh: suka ayam rebus, takut bunyi vakum">${esc(c?.note)}</textarea></label>`,
  async(d,bad)=>{
    const name=d.name.trim();if(!name)return bad('name','Isi nama kucing dahulu.');
    if(d.born&&(!isDate(d.born)||days(d.born)>0))return bad('born','Tarikh lahir tidak boleh pada masa depan.');
    const n={...c,id:c?.id||uid(),created:c?.created||Date.now(),name,sex:d.sex||'',born:d.born,breed:d.breed.trim(),coat:d.coat,neuter:d.neuter||'',note:d.note.trim()};
    const ph=pic&&{id:uid(),cat:n.id,created:Date.now(),...pic};if(ph)n.cover=ph.id;
    await tx(s=>{s('cats').put(n);if(ph)s('photos').put(ph);if(!S.meta.first)s('meta').put({id:'first',v:Date.now()})});
    return{go:c?null:'#/kucing/'+n.id,after:()=>c||toast(`${name} sudah masuk buku!`)};
  },(f,l)=>{
    let pu;const show=()=>{$('[data-av]',f).innerHTML=pic?`<img alt="" src="${pu}">`:old?`<img alt="" src="${url(old)}">`:catFace(coat)};show();
    $$('[name=coat]',f).forEach(r=>r.onchange=()=>{coat=r.value;show()});
    $('[data-pick]',f).onclick=async()=>{const[x]=await pickFiles();if(!x)return;try{pic=await shrink(x);if(pu)URL.revokeObjectURL(pu);pu=URL.createObjectURL(pic.thumb);l.touch();show()}catch{toast('Gambar itu tidak boleh dibaca. Cuba gambar lain.',1)}};
  });
}

/* ---------- Borang kesihatan ---------- */
function healthForm(catId,h,after){
  const kind=h?.kind||after?.kind||'vaksin';
  form(h?'Ubah rekod':after?'Rekod yang baru dibuat':'Rekod baru',`
  <fieldset class="f"><legend>Jenis</legend><div class="chips">${radio('kind',KIND,kind)}</div></fieldset>
  <label class="f"><span>Butiran</span><input name="title" maxlength="80" autocomplete="off" placeholder="Contoh: nama vaksin atau sebab lawatan" value="${esc(h?.title??after?.title)}"></label>
  <label class="f"><span>Tarikh dibuat</span><input type="date" name="date" max="${today()}" value="${esc(h?.date||today())}"><div class="err" data-e="date" role="alert"></div></label>
  <label class="f"><span>Tarikh seterusnya (jika ada)</span><input type="date" name="next" value="${esc(h?.next)}"><div class="err" data-e="next" role="alert"></div></label>
  <p class="memo">Ikut kad vaksin atau nasihat doktor haiwan.</p>
  <label class="f"><span>Klinik</span><input name="place" maxlength="80" autocomplete="off" value="${esc(h?.place??after?.place)}"></label>
  <label class="f"><span>Nota</span><textarea name="note" maxlength="1000">${esc(h?.note)}</textarea></label>`,
  async(d,bad)=>{
    if(!isDate(d.date)||days(d.date)>0)return bad('date','Isi tarikh hari ini atau sebelumnya.');
    if(d.next&&(!isDate(d.next)||d.next<=d.date))return bad('next','Tarikh seterusnya mesti selepas tarikh dibuat.');
    const n={...h,id:h?.id||uid(),created:h?.created||Date.now(),cat:catId,kind:d.kind,title:d.title.trim(),date:d.date,next:d.next,place:d.place.trim(),note:d.note.trim(),done:h?.next===d.next?!!h?.done:false};
    await tx(s=>{s('health').put(n);if(after)s('health').put({...after,done:true})});return{};
  });
}
const gcal=(c,h)=>`https://calendar.google.com/calendar/render?${new URLSearchParams({action:'TEMPLATE',text:`${KIND[h.kind]}: ${c.name}`,dates:h.next.replace(/-/g,'')+'/'+shift(h.next,1).replace(/-/g,''),details:h.title||''})}`;

/* ---------- Skrin ---------- */
let shown=null,tab='profil',tabCat=null,allDue=false;
const go=h=>{if(location.hash===h)render();else{history.pushState(null,'',h);render()}};
const avatar=c=>{const p=cover(c);return `<span class="av">${p?`<img alt="" src="${url(p)}">`:catFace(c.coat)}</span>`};
const dueList=()=>S.health.filter(h=>h.next&&!h.done&&catOf(h.cat)).sort((a,b)=>a.next.localeCompare(b.next));
function render(still){
  if(location.hash!==shown)scrollTo(0,0);shown=location.hash;app.classList.toggle('still',!!still);
  const m=shown.match(/^#\/kucing\/(\w+)/),c=m&&catOf(m[1]);
  if(c)viewCat(c);else if(shown==='#/tetapan')viewSet();else viewHome();
}
function viewHome(){
  const due=dueList(),n=S.cats.length,list=allDue?due:due.slice(0,3);
  const since=S.meta.backup||S.meta.first,old=n&&since&&Date.now()-since>(S.meta.backup?30:3)*864e5;
  app.innerHTML=`<header class="top"><div><h1>Buku Kucing</h1><p>${n?`${n} ekor kucing dalam buku`:'Semua tentang si bulus'}</p></div><button class="round" data-set aria-label="Tetapan dan sandaran">${ic('gear')}</button></header>
  <div class="peek"><button data-meow aria-label="Usap kucing">${catFace('oren')}</button><span class="meow">Meow!</span></div>
  <section class="due"><i class="paw l"></i><i class="paw r"></i><h2>Tarikh akan datang</h2>${due.length?list.map(h=>{const c=catOf(h.cat),w=when(h.next);return `<button class="duerow ${pal(c)}" data-due="${esc(c.id)}">${avatar(c)}<span><b>${esc(c.name)}</b><small>${KIND[h.kind]}${h.title?' · '+esc(h.title):''}</small></span><span class="when ${w[0]}">${w[1]}</span></button>`}).join('')+(due.length>3?`<button class="more" data-more>${allDue?'Tunjuk sedikit':`Lihat semua ${due.length} tarikh`}</button>`:''):`<p class="none">${n?'Tiada tarikh lagi. Tambah rekod vaksin atau klinik di halaman kucing.':'Tarikh vaksin dan klinik akan muncul di sini.'}</p>`}</section>
  ${old?`<button class="note" data-set>${ic('save')}<span><b>Masa untuk buat sandaran</b><small>${S.meta.backup?'Sandaran terakhir sudah lebih 30 hari.':'Data anda belum ada salinan lain.'}</small></span></button>`:''}
  ${n?`<h2 class="sec">Kucing saya</h2><div class="grid">${S.cats.map((c,i)=>`<button class="catcard ${pal(c)}" style="--n:${i}" data-cat="${esc(c.id)}">${avatar(c)}<h3>${esc(c.name)}</h3><p>${esc(age(c.born)||c.breed||COATS[c.coat]?.n||'')}</p></button>`).join('')}<button class="addcard" data-add>${ic('plus')}Tambah kucing</button></div>`
  :`<div class="empty"><div class="gang">${['kelabu','calico','tuxedo','krim'].map((k,i)=>`<span class="p${i+1}" style="--n:${i}">${catFace(k)}</span>`).join('')}</div><h2>Siapa kucing pertama?</h2><p>Isi nama dan gambar dahulu. Butiran lain boleh ditambah kemudian.</p><button class="btn" data-add>${ic('plus')}Tambah kucing</button></div>`}`;
  $$('[data-set]').forEach(b=>b.onclick=()=>go('#/tetapan'));$('[data-add]').onclick=()=>catForm();
  $$('[data-cat]').forEach(b=>b.onclick=()=>go('#/kucing/'+b.dataset.cat));
  $$('[data-due]').forEach(b=>b.onclick=()=>{tab='sihat';tabCat=b.dataset.due;go('#/kucing/'+b.dataset.due)});
  if($('[data-more]'))$('[data-more]').onclick=()=>{allDue=!allDue;render(true)};
  let mt;$('[data-meow]').onclick=()=>{const m=$('.meow');m.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>m.classList.remove('on'),1100)};
}
const TABS=[['profil','Profil','user'],['foto','Foto','pic'],['sihat','Kesihatan','heart']];
function viewCat(c){
  if(tabCat!==c.id){tab='profil';tabCat=c.id}
  const p=cover(c),t=TABS.findIndex(x=>x[0]===tab);
  app.innerHTML=`<div class="${pal(c)}"><div class="hero ${p?'pic':''}">${p?`<img alt="Gambar ${esc(c.name)}" src="${url(p,1)}">`:catFace(c.coat)}<div class="bar"><button class="round" data-back aria-label="Kembali">${ic('back')}</button><button class="round" data-del aria-label="Padam ${esc(c.name)}">${ic('bin')}</button></div></div>
  <div class="body"><div class="name"><h1>${esc(c.name)}</h1>${age(c.born)?`<span class="tag">${age(c.born)}</span>`:''}</div>
  <div class="tabs" role="tablist" style="--t:${t}"><i class="pill"></i>${TABS.map(x=>`<button role="tab" data-tab="${x[0]}" aria-selected="${x[0]===tab}">${ic(x[2])}${x[1]}</button>`).join('')}</div><div id="pane" role="tabpanel"></div></div><button class="btn fab"></button></div>`;
  $('[data-back]').onclick=()=>go('#/');
  $('[data-del]').onclick=async()=>{
    if(!await ask(`Padam ${c.name}?`,`Profil, ${pics(c.id).length} foto dan semua rekod kesihatan ${c.name} akan dipadam. Tindakan ini tidak boleh dibatalkan.`,'Padam'))return;
    try{await tx(s=>{s('cats').delete(c.id);pics(c.id).forEach(x=>s('photos').delete(x.id));S.health.filter(h=>h.cat===c.id).forEach(h=>s('health').delete(h.id))});await load();go('#/');toast(`${c.name} dipadam`)}catch{toast('Tidak dapat padam. Cuba sekali lagi.',1)}};
  $$('[data-tab]').forEach((b,i)=>b.onclick=()=>{tab=b.dataset.tab;app.classList.remove('still');$('.tabs').style.setProperty('--t',i);$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));pane(c)});
  pane(c);
}
function pane(c){
  const el=$('#pane'),fab=$('.fab');let h='';
  if(tab==='profil'){
    const F=[['Jantina',SEX[c.sex]],['Tarikh lahir',isDate(c.born)&&fmt(c.born)],['Baka',c.breed],['Warna',COATS[c.coat]?.n],['Mandul',NEU[c.neuter]]].filter(x=>x[1]);
    h=`<div class="facts">${F.map(x=>`<div class="fact"><small>${x[0]}</small><b>${esc(x[1])}</b></div>`).join('')}${c.note?`<div class="fact w"><small>Nota</small>${esc(c.note)}</div>`:''}</div>`;
    fab.innerHTML=ic('edit')+'Ubah profil';fab.onclick=()=>catForm(c);
  }else if(tab==='foto'){
    const L=pics(c.id),cv=cover(c);
    h=L.length?`<div class="pics">${L.map((p,i)=>`<button data-pic="${esc(p.id)}" style="--n:${i};aspect-ratio:${Math.min(1.6,Math.max(.62,p.w/p.h||1))}" aria-label="Buka foto ${i+1}"><img alt="" src="${url(p)}">${p===cv?`<span class="star">${ic('star')}</span>`:''}</button>`).join('')}</div>`:`<div class="empty"><h2>Belum ada foto</h2><p>Tambah foto ${esc(c.name)} yang paling comel.</p></div>`;
    fab.innerHTML=ic('plus')+'Tambah foto';fab.onclick=()=>{
      const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="Tambah foto"><h2>Tambah foto</h2><div class="sc two"><button class="btn" data-c>${ic('cam')}Kamera</button><button class="btn" data-g>${ic('pic')}Galeri</button></div><div class="foot"><button class="btn lite" data-x>Batal</button></div></div>`);
      const run=async o=>{const f=pickFiles(o);close(l);addPhotos(c.id,await f)};$('[data-c]',l.el).onclick=()=>run({camera:1});$('[data-g]',l.el).onclick=()=>run({multiple:1})};
  }else{
    const L=S.health.filter(x=>x.cat===c.id);
    h=L.length?L.map(r=>{const w=r.next&&!r.done&&when(r.next);return `<article class="rec"><button class="rech" data-rec="${esc(r.id)}" aria-label="Buka rekod ${KIND[r.kind]} ${fmt(r.date)}"><span class="ic ${KPAL[r.kind]}">${ic(r.kind)}</span><span><b>${esc(r.title||KIND[r.kind])}</b><small>${r.title?KIND[r.kind]+' · ':''}${fmt(r.date)}${r.place?' · '+esc(r.place):''}</small></span>${ic('edit')}</button>${r.note?`<p class="memo">${esc(r.note)}</p>`:''}${w?`<div class="next"><div class="r"><span>Seterusnya: <b>${fmt(r.next)}</b></span><span class="when ${w[0]}">${days(r.next)>=60?`${days(r.next)} hari lagi`:w[1]}</span></div><div class="acts"><a class="btn lite" style="text-decoration:none" target="_blank" rel="noopener" href="${esc(gcal(c,r))}">${ic('cal')}Kalendar</a><button class="btn" data-done="${esc(r.id)}">${ic('ok')}Sudah buat</button></div></div>`:''}</article>`}).join(''):`<div class="empty"><h2>Belum ada rekod</h2><p>Simpan vaksin, ubat cacing dan lawatan klinik supaya tarikhnya tidak terlepas.</p></div>`;
    fab.innerHTML=ic('plus')+'Tambah rekod';fab.onclick=()=>healthForm(c.id);
  }
  el.innerHTML=`<div class="pane">${h}</div>`;
  $$('[data-pic]',el).forEach(b=>b.onclick=()=>viewPic(c,S.photos.find(p=>p.id===b.dataset.pic)));
  $$('[data-rec]',el).forEach(b=>b.onclick=()=>recMenu(c,S.health.find(x=>x.id===b.dataset.rec)));
  $$('[data-done]',el).forEach(b=>b.onclick=()=>healthForm(c.id,null,S.health.find(x=>x.id===b.dataset.done)));
}
function recMenu(c,r){
  const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="Rekod"><h2>${esc(r.title||KIND[r.kind])}</h2><div class="sc two"><button class="btn" data-ed>${ic('edit')}Ubah</button><button class="btn bad" data-rm>${ic('bin')}Padam</button></div><div class="foot"><button class="btn lite" data-x>Batal</button></div></div>`);
  $('[data-ed]',l.el).onclick=async()=>{await close(l);healthForm(c.id,r)};
  $('[data-rm]',l.el).onclick=async()=>{await close(l);if(!await ask('Padam rekod ini?',`${r.title||KIND[r.kind]}, ${fmt(r.date)}. Tindakan ini tidak boleh dibatalkan.`,'Padam'))return;
    try{await tx(s=>s('health').delete(r.id));await load();render(true);toast('Rekod dipadam')}catch{toast('Tidak dapat padam. Cuba sekali lagi.',1)}};
}
function viewPic(c,p){
  const main=cover(c)===p;
  const l=layer('view',`<div class="vb"><button class="round" data-x aria-label="Tutup">${ic('x')}</button><span>${fmt(iso(new Date(p.created)))}</span><button class="round" data-rm aria-label="Padam foto">${ic('bin')}</button></div><div class="im"><img alt="Foto ${esc(c.name)}" src="${url(p,1)}"></div><div class="acts"><button class="btn" data-main ${main?'disabled':''}>${ic(main?'ok':'star')}${main?'Ini gambar utama':'Jadikan gambar utama'}</button></div>`);
  $('[data-main]',l.el).onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await tx(s=>s('cats').put({...catOf(c.id),cover:p.id}));await load();b.style.background='var(--green)';b.innerHTML=ic('ok')+'Gambar utama ditukar';await wait(500);await close(l);render(true)}catch(x){b.disabled=false;toast(failMsg(x),1)}};
  $('[data-rm]',l.el).onclick=async()=>{if(!await ask('Padam foto ini?','Tindakan ini tidak boleh dibatalkan.','Padam'))return;try{await tx(s=>s('photos').delete(p.id));await close(l);await load();render(true);toast('Foto dipadam')}catch{toast('Tidak dapat padam. Cuba sekali lagi.',1)}};
}

/* ---------- Sandaran: satu rekod setiap baris, baris akhir ialah penutup ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
function unb64(s){const m=/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(s);if(!m)throw 0;const t=atob(m[1]),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return new Blob([a],{type:'image/jpeg'})}
async function makeBackup(){
  const out=[JSON.stringify({app:'buku-kucing',v:1,at:new Date().toISOString()})+'\n'];
  S.cats.forEach(c=>out.push(JSON.stringify({t:'c',r:c})+'\n'));S.health.forEach(h=>out.push(JSON.stringify({t:'h',r:h})+'\n'));
  for(const p of S.photos)out.push(new Blob([JSON.stringify({t:'p',r:{...p,blob:await b64(p.blob),thumb:await b64(p.thumb)}})+'\n']));
  out.push(JSON.stringify({end:S.cats.length+S.health.length+S.photos.length})+'\n');return new Blob(out,{type:'application/json'});
}
async function readBackup(file){
  const L=(await file.text()).split('\n').filter(Boolean),hd=JSON.parse(L[0]),end=JSON.parse(L.at(-1));
  if(hd.app!=='buku-kucing'||hd.v!==1||end.end!==L.length-2)throw 0;
  const R={c:[],h:[],p:[]},str=(v,n=1000)=>typeof v==='string'?v.slice(0,n):'',id=v=>{if(!/^\w{1,40}$/.test(v))throw 0;return v},num=v=>Number.isFinite(v)?v:0;
  for(const x of L.slice(1,-1)){const{t,r}=JSON.parse(x);
    if(t==='c'){if(!str(r.name))throw 0;R.c.push({id:id(r.id),created:num(r.created),name:str(r.name,40),sex:SEX[r.sex]?r.sex:'',born:isDate(r.born)?r.born:'',breed:str(r.breed,40),coat:COATS[r.coat]?r.coat:'oren',neuter:NEU[r.neuter]?r.neuter:'',note:str(r.note),...(r.cover?{cover:id(r.cover)}:{})})}
    else if(t==='h'){if(!KIND[r.kind]||!isDate(r.date))throw 0;R.h.push({id:id(r.id),cat:id(r.cat),created:num(r.created),kind:r.kind,title:str(r.title,80),date:r.date,next:isDate(r.next)?r.next:'',place:str(r.place,80),note:str(r.note),done:!!r.done})}
    else if(t==='p')R.p.push({id:id(r.id),cat:id(r.cat),created:num(r.created),w:num(r.w)||1,h:num(r.h)||1,blob:unb64(r.blob),thumb:unb64(r.thumb)});else throw 0}
  return R;
}
function viewSet(){
  app.innerHTML=`<header class="top" style="justify-content:flex-start"><button class="round" data-back aria-label="Kembali">${ic('back')}</button><h1>Tetapan</h1></header>
  <section class="set"><h2>Buat sandaran</h2><p>Simpan semua data dan foto ke satu fail. Pindahkan fail itu ke Google Drive atau komputer supaya selamat jika telefon rosak.</p><p style="margin-top:8px">${S.meta.backup?`Sandaran terakhir: <b>${fmt(iso(new Date(S.meta.backup)))}</b>`:'Belum pernah buat sandaran.'}</p><button class="btn" data-bk>${ic('save')}Simpan fail sandaran</button></section>
  <section class="set"><h2>Pulihkan data</h2><p>Pilih fail sandaran Buku Kucing. Data dalam app sekarang akan diganti.</p><button class="btn lite" data-rs>Pilih fail sandaran</button></section>
  <section class="set"><h2>Isi buku</h2><p>${S.cats.length} kucing, ${S.photos.length} foto, ${S.health.length} rekod kesihatan. Semuanya disimpan dalam telefon ini sahaja.</p></section>`;
  $('[data-back]').onclick=()=>go('#/');
  $('[data-bk]').onclick=async e=>{const b=e.currentTarget;if(!S.cats.length)return toast('Belum ada kucing untuk disandarkan.');b.disabled=true;b.textContent='Menyediakan fail…';
    try{const f=await makeBackup(),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=`buku-kucing-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      await tx(s=>s('meta').put({id:'backup',v:Date.now()}));await load();b.classList.add('ok');b.innerHTML=ic('ok')+'Fail dimuat turun';setTimeout(()=>shown==='#/tetapan'&&!stack.length&&render(true),1500)}
    catch(x){console.error(x);toast('Sandaran gagal dibuat. Cuba sekali lagi.',1);render(true)}};
  $('[data-rs]').onclick=async()=>{const[f]=await pickFiles({accept:'.json,application/json'});if(!f)return;let R;toast('Membaca fail…',0,60000);
    try{R=await readBackup(f)}catch{return toast('Fail ini bukan sandaran Buku Kucing atau tidak lengkap. Data anda tidak berubah.',1)}
    toast('Fail sah');
    if(!await ask('Ganti semua data?',`Fail ini ada ${R.c.length} kucing, ${R.p.length} foto dan ${R.h.length} rekod. ${S.cats.length?`${S.cats.length} kucing dalam app sekarang akan diganti.`:''}`,'Ganti'))return;
    try{await tx(s=>{['cats','photos','health'].forEach(n=>s(n).clear());R.c.forEach(x=>s('cats').put(x));R.h.forEach(x=>s('health').put(x));R.p.forEach(x=>s('photos').put(x));if(!S.meta.first)s('meta').put({id:'first',v:Date.now()})});keep();await load();go('#/');toast('Data dipulihkan')}catch(x){toast(x?.name==='QuotaExceededError'?'Ruang telefon penuh. Data lama tidak berubah.':'Pemulihan gagal. Data lama tidak berubah.',1)}};
}

/* ---------- Mula ---------- */
(async()=>{
  try{db=await openDB();await load();render()}
  catch(e){console.error(e);app.innerHTML='<div class="empty"><h2>Data tidak dapat dibuka</h2><p>Pelayar ini menyekat simpanan. Buka app dalam Chrome biasa, bukan mod inkognito.</p></div>'}
  let d=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&d!==today()&&!stack.length){d=today();render(true)}});
  if('serviceWorker'in navigator&&/^https?:/.test(location.protocol)){
    const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>had&&toast('Versi baru sedia. Tutup dan buka semula app.',0,5000));
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
})();
