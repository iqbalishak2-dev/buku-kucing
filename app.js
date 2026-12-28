'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const P={plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',edit:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',pic:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M4 17l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="8.5" r="1.2"/>',heart:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',ok:'<path d="M5 13l4.5 4.5L19 7"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',vaksin:'<path d="M18 3l3 3M19.500 4.500l-4 4M12 5l7 7-8 8H6l-2 1 1-3v-5zM9 11l3 3"/>',cacing:'<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-40 12 12)"/><path d="M9.500 9l5 6"/>',klinik:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',star:'<path d="M12 3l2.800 5.800 6.200.8-4.500 4.400 1.100 6.200L12 17.200 6.400 20.200l1.100-6.200L3 9.600l6.200-.8z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',scale:'<path d="M5 20h14l-2-11H7z"/><path d="M9 9a3 3 0 1 1 6 0"/>',time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',cake:'<path d="M4 20h16v-8H4zM4 16h16M12 12V8M12 5v-1"/>',crop:'<path d="M7 2v15h15M2 7h15v15"/>',turn:'<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',send:'<path d="M4 12l16-8-6 16-3-7z"/>',share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>',save:'<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const KNAME=k=>k==='lahir'?tr('Hari lahir'):KIND[k];
const KIND={vaksin:tr('Vaksin'),cacing:tr('Ubat cacing'),klinik:tr('Klinik')}, KPAL={vaksin:'p2',cacing:'p1',klinik:'p5'};

/* ---------- Tarikh (sentiasa waktu tempatan) ---------- */
const MON=['Jan','Feb',tr('Mac'),'Apr',tr('Mei'),'Jun','Jul',tr('Ogos'),'Sep',tr('Okt'),'Nov',tr('Dis')];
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
  if(mo<1)return dd<7?tr('{0} hari',dd):tr('{0} minggu',Math.floor(dd/7));
  const a=Math.floor(mo/12),r=mo%12;return[a&&tr('{0} tahun',a),r&&tr('{0} bulan',r)].filter(Boolean).join(' ');
}
function when(s){const n=days(s);return n<0?['late',tr('Lewat {0} hari',-n)]:n===0?['soon',tr('Hari ini')]:n===1?['soon',tr('Esok')]:n<=14?['soon',tr('{0} hari lagi',n)]:n<60?['',tr('{0} hari lagi',n)]:['',fmt(s)]}

// Hari lahir seterusnya (atau hari ini). 29 Feb disambut 28 Feb pada tahun biasa.
function bday(b){
  if(!isDate(b)||days(b)>=0)return null;const[y,m,d]=b.split('-').map(Number);
  for(let Y=Math.max(new Date().getFullYear(),y+1);;Y++){const D=m===2&&d===29&&new Date(Y,1,29).getMonth()!==1?28:d,s=`${Y}-${String(m).padStart(2,'0')}-${String(D).padStart(2,'0')}`;if(days(s)>=0)return{date:s,age:Y-y,today:days(s)===0}}
}

/* ---------- Simpanan dalam telefon (IndexedDB) ---------- */
const STORES=['cats','photos','health','weight','events','comments','meta','out'];
const DATA=STORES.slice(0,6);
let db;const S={cats:[],photos:[],health:[],weight:[],events:[],comments:[],meta:{}};
const openDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('buku-kucing',4);
  r.onupgradeneeded=e=>{STORES.forEach(n=>r.result.objectStoreNames.contains(n)||r.result.createObjectStore(n,{keyPath:'id'}));
    if(e.oldVersion===3)r.transaction.objectStore('meta').delete('seq')}; // versi lama melangkau komen: tarik semula dari awal
  r.onblocked=()=>toast(tr('Tutup tab Buku Kucing yang lain dahulu.'),1,60000);
  r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=()=>no(r.error)});
// Satu transaksi: semua berjaya atau tiada yang berubah.
const rawTx=fn=>new Promise((ok,no)=>{const t=db.transaction(STORES,'readwrite');
  t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error||new Error('abort'));
  try{fn(n=>t.objectStore(n))}catch(e){t.abort();no(e)}});
// Setiap perubahan pengguna dicap masa (m) dan, jika segerak hidup, dicatat dalam 'out' pada transaksi yang sama.
const tx=async fn=>{await rawTx(s=>fn(n=>{
  if(n==='meta'||n==='out')return s(n);
  const log=(id,m,del)=>{if(S.meta.house)s('out').put({id,n,m,del})};
  const del=id=>{const o=S[n].find(x=>x.id===id);s(n).delete(id);log(id,Math.max(Date.now(),(o?.m||0)+1),true)};
  return{put:o=>{const m=Math.max(Date.now(),(o.m||0)+1);s(n).put({...o,m,...(n==='photos'?{bv:o.bv||uid()}:{})});log(o.id,m,false)},delete:del,clear:()=>{S[n].forEach(o=>del(o.id))}};
}));Cloud.poke()};
const all=n=>new Promise((ok,no)=>{const r=db.transaction(n).objectStore(n).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function load(){
  [S.cats,S.photos,S.health,S.weight,S.events,S.comments]=await Promise.all(DATA.map(all));
  S.meta=Object.fromEntries((await all('meta')).map(m=>[m.id,m.v]));
  S.cats.sort((a,b)=>a.created-b.created);S.photos.sort((a,b)=>b.created-a.created);S.comments.sort((a,b)=>a.created-b.created);[S.health,S.weight,S.events].forEach(x=>x.sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created));
  const live=new Set(S.photos.map(p=>p.id));for(const[k,u]of urls)if(!live.has(k.slice(1))){URL.revokeObjectURL(u);urls.delete(k)}
}
// t = kecil, b = besar (kedua-duanya ikut posisi yang diatur), o = gambar penuh
const urls=new Map(), url=(p,big)=>{const k=(big==='o'?'o':big?'b':'t')+p.id;if(!urls.has(k))urls.set(k,URL.createObjectURL(big==='o'?p.blob:big?p.cut||p.blob:p.cutT||p.thumb));return urls.get(k)};
const dropUrl=id=>['t','b','o'].forEach(k=>{if(urls.has(k+id)){URL.revokeObjectURL(urls.get(k+id));urls.delete(k+id)}});
const catOf=id=>S.cats.find(c=>c.id===id), pics=id=>S.photos.filter(p=>p.cat===id);
const cover=c=>S.photos.find(p=>p.id===c.cover&&p.cat===c.id)||pics(c.id)[0];
const pal=c=>'p'+(Math.max(0,S.cats.indexOf(c))%6);
const failMsg=e=>e?.msg?e.msg:e?.name==='QuotaExceededError'?tr('Ruang telefon penuh. Data tidak disimpan.'):tr('Tidak dapat simpan. Cuba sekali lagi.');

/* ---------- Komen gambar ---------- */
const notes=id=>S.comments.filter(x=>x.photo===id&&!x.heart), hearts=id=>S.comments.filter(x=>x.photo===id&&x.heart);
const unseen=f=>{const u=new Set(S.meta.unseen||[]);return u.size>0&&S.comments.some(x=>u.has(x.id)&&f(x)&&S.photos.some(p=>p.id===x.photo))};
const DOT=()=>`<i class="dot" role="img" aria-label="${tr('Ada komen baru')}"></i>`;
const chip=id=>{const n=notes(id).length,h=hearts(id).length;return n||h?`<span class="chip">${h?ic('heart')+h:''}${n?ic('chat')+n:''}</span>`:''};
const ago=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?tr('Baru sahaja'):m<60?tr('{0} minit lalu',m):m<1440?tr('{0} jam lalu',Math.floor(m/60)):fmt(iso(new Date(t)))};
// Nama disimpan pada telefon ini sahaja, sebab suami isteri mungkin berkongsi satu akaun.
const who=edit=>new Promise(ok=>{
  const w=S.meta.who;if(w&&!edit)return ok(w);let v=null;
  form(tr('Nama anda'),`<p>${tr('Nama ini keluar pada komen dari telefon ini.')}</p><label class="f"><span>${tr('Nama')}</span><input name="nama" maxlength="20" autocomplete="off" value="${esc(w?.nama)}"><div class="err" data-e="nama" role="alert"></div></label>`,
    async(d,bad)=>{const nama=d.nama.trim();if(!nama)return bad('nama',tr('Isi nama anda.'));const n={nama,dev:w?.dev||uid().slice(-9)};await rawTx(s=>s('meta').put({id:'who',v:n}));v=n;return{}}).onclose=()=>setTimeout(()=>ok(v),30);
});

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
/* Atur posisi: pulangkan perubahan untuk disimpan, atau null jika batal. Gambar penuh tidak dipotong. */
async function editPhoto(p){
  let src;try{src=await createImageBitmap(p.blob)}catch{toast(tr('Gambar ini tidak dapat dibuka.'),1);return null}
  const w=src.width,h=src.height,st={x:p.edit?.x??.5,y:p.edit?.y??.5,z:p.edit?.z??1,r:0};
  const dim=()=>st.r%2?[h,w]:[w,h], sc=S=>S/Math.min(...dim())*st.z;
  const clamp=()=>{st.z=Math.min(5,Math.max(1,st.z));const[W,H]=dim(),m=Math.min(W,H)/st.z/2;st.x=Math.min(1-m/W,Math.max(m/W,st.x));st.y=Math.min(1-m/H,Math.max(m/H,st.y))};
  const spin=(x,W,H)=>{x.translate(W/2,H/2);x.rotate(st.r*Math.PI/2);x.drawImage(src,-w/2,-h/2)};
  const draw=c=>{const x=c.getContext('2d'),S=c.width,[W,H]=dim(),k=sc(S);x.setTransform(1,0,0,1,0,0);x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,S,S);x.translate(S/2,S/2);x.scale(k,k);x.translate(-st.x*W,-st.y*H);spin(x,W,H)};
  const jpg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',q));
  const cv=(W,H=W)=>Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.round(W)),height:Math.max(1,Math.round(H))});
  return new Promise(done=>{
    let out=null,dirty=false;
    const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="${tr('Atur posisi gambar')}"><h2>${tr('Atur posisi')}</h2><div class="sc"><p class="memo" style="margin:0 0 12px">${tr('Geser gambar dengan jari. Cubit dua jari untuk besarkan.')}</p><div class="frame" tabindex="0" role="application" aria-label="${tr('Gambar. Guna kekunci anak panah untuk geser.')}"><canvas></canvas></div>
    <label class="zoom"><span>${tr('Saiz')}</span><input type="range" min="1" max="5" step="0.01" aria-label="${tr('Saiz gambar')}"></label><div class="acts"><button class="btn lite" data-turn>${ic('turn')}${tr('Pusing')}</button><button class="btn lite" data-reset>${tr('Asal')}</button></div></div>
    <div class="foot"><button class="btn lite" data-x>${tr('Batal')}</button><button class="btn" data-ok>${tr('Simpan')}</button></div></div>`,{dirty:()=>dirty,onclose:()=>{src.close();done(out)}});
    const fr=$('.frame',l.el),c=$('canvas',fr),zr=$('.zoom input',l.el),S=Math.round(fr.clientWidth*Math.min(2,devicePixelRatio||1));c.width=c.height=S;
    const show=()=>{clamp();zr.value=st.z;draw(c)},mark=()=>{dirty=true;show()};show();
    const pan=(dx,dy)=>{const[W,H]=dim(),k=sc(fr.clientWidth);st.x-=dx/k/W;st.y-=dy/k/H};
    const pts=new Map(),mid=()=>{const a=[...pts.values()];return{x:a.reduce((s,q)=>s+q.x,0)/a.length,y:a.reduce((s,q)=>s+q.y,0)/a.length,d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}};
    fr.onpointerdown=e=>{if(pts.size>1)return;fr.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY})};
    fr.onpointermove=e=>{if(!pts.has(e.pointerId))return;const a=mid();pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const b=mid();pan(b.x-a.x,b.y-a.y);
      if(a.d>10&&b.d>10){const q=fr.getBoundingClientRect(),ox=b.x-q.left-q.width/2,oy=b.y-q.top-q.height/2,z0=st.z;pan(-ox,-oy);st.z=Math.min(5,Math.max(1,st.z*b.d/a.d));pan(ox,oy);}
      mark()};
    fr.onpointerup=fr.onpointercancel=e=>pts.delete(e.pointerId);
    fr.onwheel=e=>{e.preventDefault();st.z*=Math.exp(-e.deltaY/600);mark()};
    fr.onkeydown=e=>{const d={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(d){e.preventDefault();pan(...d);mark()}};
    zr.oninput=()=>{st.z=+zr.value;mark()};
    $('[data-turn]',l.el).onclick=()=>{[st.x,st.y]=[1-st.y,st.x];st.r=(st.r+1)%4;mark()};
    $('[data-reset]',l.el).onclick=()=>{Object.assign(st,{x:.5,y:.5,z:1,r:0});mark()};
    $('[data-ok]',l.el).onclick=async e=>{const b=e.currentTarget;b.disabled=true;
      try{clamp();const o={};
        if(st.r){const[W,H]=dim(),mk=async(max,q)=>{const k=Math.min(1,max/Math.max(W,H)),n=cv(W*k,H*k),x=n.getContext('2d');x.scale(k,k);spin(x,W,H);return jpg(n,q)};Object.assign(o,{bv:uid(),w:W,h:H,blob:await mk(1400,.9),thumb:await mk(480,.8)})}
        if(st.z===1&&Math.abs(st.x-.5)<.002&&Math.abs(st.y-.5)<.002)Object.assign(o,{edit:null,cut:null,cutT:null});
        else{const B=cv(Math.min(1080,Math.max(480,Math.min(w,h)/st.z)));draw(B);const T=cv(440);draw(T);Object.assign(o,{edit:{x:st.x,y:st.y,z:st.z},cut:await jpg(B,.86),cutT:await jpg(T,.8)})}
        out=o;close(l)}catch(x){console.error(x);b.disabled=false;toast(tr('Gambar tidak dapat diproses. Cuba sekali lagi.'),1)}};
  });
}
async function fixPhoto(p){const o=await editPhoto(p);if(!o)return false;try{await tx(s=>s('photos').put({...p,...o}))}catch(e){toast(failMsg(e),1);return false}dropUrl(p.id);await load();render(true);toast(tr('Posisi gambar disimpan'));return true}
const pickFiles=(o={})=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept=o.accept||'image/*';if(o.multiple)i.multiple=true;if(o.camera)i.capture='environment';i.hidden=true;
  i.onchange=()=>{ok([...i.files]);i.remove()};i.oncancel=()=>{ok([]);i.remove()};document.body.append(i);i.click()});
async function addPhotos(catId,files){
  if(!files.length)return;let good=0,bad=0,err;
  for(const f of files){
    toast(files.length>1?tr('Menyimpan {0} daripada {1}…',good+bad+1,files.length):tr('Menyimpan foto…'),0,60000);
    let r;try{r=await shrink(f)}catch{bad++;continue}
    try{await tx(s=>s('photos').put({id:uid(),cat:catId,created:Date.now()+good,...r}));good++}catch(e){err=e;break}
  }
  keep();await load();render(true);
  if(err)toast(failMsg(err),1);else if(bad)toast(tr('{0} foto disimpan. {1} fail tidak boleh dibaca.',good,bad),1);else toast(tr('{0} foto disimpan',good));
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
  if(!stack.length){document.body.classList.remove('lock');app.inert=false;if(Cloud.late){Cloud.late=false;render(true);return}}
  if(location.hash!==shown)render();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&stack.length)close(stack.at(-1))});
const ask=(t,p,yes)=>new Promise(ok=>{let v=false;
  const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="${esc(t)}"><h2>${esc(t)}</h2><div class="sc"><p>${esc(p)}</p></div><div class="foot"><button class="btn lite" data-x>${tr('Batal')}</button><button class="btn bad" data-y>${esc(yes)}</button></div></div>`,{onclose:()=>setTimeout(()=>ok(v))});
  $('[data-y]',l.el).onclick=()=>{v=true;close(l)}});
let tt;function toast(m,bad,ms=bad?5000:2400){const t=$('#toast');t.textContent=m;t.className='on'+(bad?' bad':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',ms)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Borang: butang Simpan bertukar jadi ✓ hijau, kemudian helaian turun.
function form(title,html,save,extra){
  let changed=false;
  const l=layer('',`<div class="dim"></div><form class="sheet" novalidate aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="sc">${html}</div><div class="foot"><button type="button" class="btn lite" data-x>${tr('Batal')}</button><button class="btn" data-s>${tr('Simpan')}</button></div></form>`,{dirty:()=>changed});
  const f=$('form',l.el),b=$('[data-s]',f);f.oninput=()=>changed=true;l.touch=()=>changed=true;extra?.(f,l);
  f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;$$('.err',f).forEach(x=>x.textContent='');
    b.disabled=true;let r;
    try{r=await save(Object.fromEntries(new FormData(f)),(n,m)=>{const x=$(`[data-e=${n}]`,f);x.textContent=m;x.scrollIntoView({block:'center'});$(`[name=${n}]`,f)?.focus();return false})}
    catch(err){console.error(err);toast(failMsg(err),1);r=false}
    if(r===false){b.disabled=false;bump(f);return}
    b.classList.add('ok');b.innerHTML=ic('ok')+(r.ok||tr('Disimpan'));keep();await load();await wait(520);await close(l);r.go?go(r.go):render(true);r.after?.()};
  return l;
}

/* ---------- Borang kucing ---------- */
const radio=(n,o,v)=>Object.entries(o).map(([k,t])=>`<label><input type="radio" name="${n}" value="${k}" ${k===v?'checked':''}><span>${t}</span></label>`).join('');
const SEX={jantan:tr('Jantan'),betina:tr('Betina')}, NEU={ya:tr('Sudah'),belum:tr('Belum'),tidakpasti:tr('Tidak pasti')};
const BREEDS=[tr('Kucing kampung'),'Persian','British Shorthair','Maine Coon','Ragdoll','Siamese','Scottish Fold','Bengal','Munchkin',tr('Kacukan')];
function catForm(c){
  let pic=null,fix=null,coat=c?.coat||'oren';const old=c&&cover(c);
  form(c?tr('Ubah profil'):tr('Kucing baru'),`
  <div class="pick"><div class="av" data-av></div><div class="pb"><button type="button" class="btn lite" data-pick>${ic('cam')}${tr('Pilih gambar')}</button><button type="button" class="btn lite" data-fix>${ic('crop')}${tr('Atur posisi')}</button></div></div>
  <label class="f"><span>${tr('Nama')}</span><input name="name" maxlength="40" autocomplete="off" value="${esc(c?.name)}"><div class="err" data-e="name" role="alert"></div></label>
  <fieldset class="f"><legend>${tr('Jantina')}</legend><div class="chips">${radio('sex',SEX,c?.sex)}</div></fieldset>
  <label class="f"><span>${tr('Tarikh lahir (anggaran pun boleh)')}</span><input type="date" name="born" max="${today()}" value="${esc(c?.born)}"><div class="err" data-e="born" role="alert"></div></label>
  <label class="f"><span>${tr('Baka')}</span><input name="breed" maxlength="40" list="breeds" autocomplete="off" value="${esc(c?.breed)}"><datalist id="breeds">${BREEDS.map(b=>`<option value="${b}">`).join('')}</datalist></label>
  <fieldset class="f"><legend>${tr('Warna bulu')}</legend><div class="chips coats">${Object.entries(COATS).map(([k,v])=>`<label><input type="radio" name="coat" value="${k}" ${k===coat?'checked':''}><span>${catFace(k)}${v.n}</span></label>`).join('')}</div></fieldset>
  <fieldset class="f"><legend>${tr('Sudah dimandulkan?')}</legend><div class="chips">${radio('neuter',NEU,c?.neuter)}</div></fieldset>
  <label class="f"><span>${tr('Nota')}</span><textarea name="note" maxlength="1000" placeholder="${tr('Contoh: suka ayam rebus, takut bunyi vakum')}">${esc(c?.note)}</textarea></label>`,
  async(d,bad)=>{
    const name=d.name.trim();if(!name)return bad('name',tr('Isi nama kucing dahulu.'));
    if(d.born&&(!isDate(d.born)||days(d.born)>0))return bad('born',tr('Tarikh lahir tidak boleh pada masa depan.'));
    const n={...c,id:c?.id||uid(),created:c?.created||Date.now(),name,sex:d.sex||'',born:d.born,breed:d.breed.trim(),coat:d.coat,neuter:d.neuter||'',note:d.note.trim()};
    const ph=pic&&{id:uid(),cat:n.id,created:Date.now(),...pic};if(ph)n.cover=ph.id;
    await tx(s=>{s('cats').put(n);if(ph)s('photos').put(ph);else if(fix)s('photos').put({...old,...fix});if(!S.meta.first)s('meta').put({id:'first',v:Date.now()})});
    if(!ph&&fix)dropUrl(old.id);return{go:c?null:'#/kucing/'+n.id,after:()=>c||toast(tr('{0} sudah masuk buku!',name))};
  },(f,l)=>{
    let pu;const show=()=>{const n=pic||fix;if(pu)URL.revokeObjectURL(pu);pu=n&&URL.createObjectURL(n.cutT||n.thumb||old.thumb);$('[data-av]',f).innerHTML=n?`<img alt="" src="${pu}">`:old?`<img alt="" src="${url(old)}">`:catFace(coat);$('[data-fix]',f).hidden=!pic&&!old};show();
    $('[data-fix]',f).onclick=async()=>{const o=await editPhoto(pic||{...old,...fix});if(!o)return;if(pic)pic={...pic,...o};else fix={...fix,...o};l.touch();show()};
    $$('[name=coat]',f).forEach(r=>r.onchange=()=>{coat=r.value;show()});
    $('[data-pick]',f).onclick=async()=>{const[x]=await pickFiles();if(!x)return;try{pic=await shrink(x);l.touch();show()}catch{toast(tr('Gambar itu tidak boleh dibaca. Cuba gambar lain.'),1)}};
  });
}

/* ---------- Borang kesihatan ---------- */
function healthForm(catId,h,after){
  const kind=h?.kind||after?.kind||'vaksin';
  form(h?tr('Ubah rekod'):after?tr('Rekod yang baru dibuat'):tr('Rekod baru'),`
  <fieldset class="f"><legend>${tr('Jenis')}</legend><div class="chips">${radio('kind',KIND,kind)}</div></fieldset>
  <label class="f"><span>${tr('Butiran')}</span><input name="title" maxlength="80" autocomplete="off" placeholder="${tr('Contoh: nama vaksin atau sebab lawatan')}" value="${esc(h?.title??after?.title)}"></label>
  <label class="f"><span>${tr('Tarikh dibuat')}</span><input type="date" name="date" max="${today()}" value="${esc(h?.date||today())}"><div class="err" data-e="date" role="alert"></div></label>
  <label class="f"><span>${tr('Tarikh seterusnya (jika ada)')}</span><input type="date" name="next" value="${esc(h?.next)}"><div class="err" data-e="next" role="alert"></div></label>
  <p class="memo">${tr('Ikut kad vaksin atau nasihat doktor haiwan.')}</p>
  <label class="f"><span>${tr('Nama klinik')}</span><input name="place" maxlength="80" autocomplete="off" value="${esc(h?.place??after?.place)}"></label>
  <label class="f"><span>${tr('Nota')}</span><textarea name="note" maxlength="1000">${esc(h?.note)}</textarea></label>`,
  async(d,bad)=>{
    if(!isDate(d.date)||days(d.date)>0)return bad('date',tr('Isi tarikh hari ini atau sebelumnya.'));
    if(d.next&&(!isDate(d.next)||d.next<=d.date))return bad('next',tr('Tarikh seterusnya mesti selepas tarikh dibuat.'));
    const n={...h,id:h?.id||uid(),created:h?.created||Date.now(),cat:catId,kind:d.kind,title:d.title.trim(),date:d.date,next:d.next,place:d.place.trim(),note:d.note.trim(),done:h?.next===d.next?!!h?.done:false};
    await tx(s=>{s('health').put(n);if(after)s('health').put({...after,done:true})});return{};
  });
}
function weightForm(catId,r){
  form(r?tr('Ubah berat'):tr('Timbang hari ini'),`
  <label class="f"><span>${tr('Berat (kg)')}</span><input name="kg" inputmode="decimal" autocomplete="off" placeholder="${tr('Contoh: 4.2')}" value="${esc(r?.kg)}"><div class="err" data-e="kg" role="alert"></div></label>
  <label class="f"><span>${tr('Tarikh')}</span><input type="date" name="date" max="${today()}" value="${esc(r?.date||today())}"><div class="err" data-e="date" role="alert"></div></label>
  <p class="memo">${tr('Cara mudah: timbang diri sambil dukung kucing, kemudian tolak berat anda.')}</p>`,
  async(d,bad)=>{
    const t=d.kg.trim().replace(',','.'),kg=Math.round(+t*100)/100;
    if(!/^\d+(\.\d+)?$/.test(t)||kg<.05||kg>30)return bad('kg',tr('Isi berat antara 0.05 hingga 30 kg.'));
    if(!isDate(d.date)||days(d.date)>0)return bad('date',tr('Isi tarikh hari ini atau sebelumnya.'));
    await tx(s=>s('weight').put({id:r?.id||uid(),created:r?.created||Date.now(),cat:catId,kg,date:d.date}));return{};
  });
}
function eventForm(c,r){
  let pic=null;const L=pics(c.id);
  form(r?tr('Ubah kenangan'):tr('Kenangan baru'),`
  <label class="f"><span>${tr('Apa yang berlaku?')}</span><input name="title" maxlength="80" list="ideas" autocomplete="off" value="${esc(r?.title)}"><datalist id="ideas">${[tr('Hari pertama sampai rumah'),tr('Mandi kali pertama'),tr('Dapat kawan baru'),tr('Pindah rumah')].map(x=>`<option value="${x}">`).join('')}</datalist><div class="err" data-e="title" role="alert"></div></label>
  <label class="f"><span>${tr('Tarikh')}</span><input type="date" name="date" max="${today()}" value="${esc(r?.date||today())}"><div class="err" data-e="date" role="alert"></div></label>
  <fieldset class="f"><legend>${tr('Gambar (jika ada)')}</legend><div class="strip"><button type="button" class="newpic" data-np aria-label="${tr('Tambah foto baru')}">${ic('cam')}</button>${[{id:''},...L].map(p=>`<label><input type="radio" name="photo" value="${esc(p.id)}" ${p.id===(L.some(x=>x.id===r?.photo)?r.photo:'')?'checked':''}><span>${p.id?`<img alt="${tr('Foto album')}" src="${url(p)}">`:tr('Tiada')}</span></label>`).join('')}</div></fieldset>
  <label class="f"><span>${tr('Cerita')}</span><textarea name="note" maxlength="1000">${esc(r?.note)}</textarea></label>`,
  async(d,bad)=>{
    const title=d.title.trim();if(!title)return bad('title',tr('Isi tajuk kenangan dahulu.'));
    if(!isDate(d.date)||days(d.date)>0)return bad('date',tr('Isi tarikh hari ini atau sebelumnya.'));
    const ph=pic&&d.photo==='baru'&&{id:uid(),cat:c.id,created:Date.now(),...pic};
    await tx(s=>{if(ph)s('photos').put(ph);s('events').put({id:r?.id||uid(),created:r?.created||Date.now(),cat:c.id,title,date:d.date,note:d.note.trim(),photo:ph?ph.id:d.photo||''})});return{};
  },(f,l)=>{
    $('[data-np]',f).onclick=async()=>{const[x]=await pickFiles();if(!x)return;try{pic=await shrink(x)}catch{return toast(tr('Gambar itu tidak boleh dibaca. Cuba gambar lain.'),1)}
      $('[value=baru]',f)?.closest('label').remove();$('[data-np]',f).insertAdjacentHTML('afterend',`<label><input type="radio" name="photo" value="baru" checked><span><img alt="${tr('Foto baru')}" src="${URL.createObjectURL(pic.thumb)}"></span></label>`);l.touch()};
  });
}
const gcal=(c,h)=>`https://calendar.google.com/calendar/render?${new URLSearchParams({action:'TEMPLATE',text:`${KIND[h.kind]}: ${c.name}`,dates:h.next.replace(/-/g,'')+'/'+shift(h.next,1).replace(/-/g,''),details:h.title||''})}`;

/* ---------- Skrin ---------- */
let shown=null,tab='profil',tabCat=null,allDue=false;
const go=h=>{if(location.hash===h)render();else{history.pushState(null,'',h);render()}};
const avatar=c=>{const p=cover(c);return `<span class="av">${p?`<img alt="" src="${url(p)}">`:catFace(c.coat)}</span>`};
const HAT='<svg class="hat" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 8 50 54H10Z" fill="#5A3478" stroke="#5A3478" stroke-width="4" stroke-linejoin="round"/><path d="M23 26l17 8M17 41l28 9" stroke="#FFD366" stroke-width="5"/><circle cx="30" cy="8" r="7" fill="#FF7A66"/></svg>';
const dueList=()=>[...S.health.filter(h=>h.next&&!h.done&&catOf(h.cat)),...S.cats.flatMap(c=>{const b=bday(c.born);return b&&!b.today&&days(b.date)<=30?[{cat:c.id,kind:'lahir',next:b.date,title:tr('genap {0} tahun',b.age)}]:[]})].sort((a,b)=>a.next.localeCompare(b.next));
function render(still){
  if(location.hash!==shown)scrollTo(0,0);shown=location.hash;app.classList.toggle('still',!!still);
  const m=shown.match(/^#\/kucing\/(\w+)/),c=m&&catOf(m[1]);
  if(c)viewCat(c);else if(shown==='#/tetapan')viewSet();else viewHome();
}
function confetti(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const e=document.createElement('div');e.className='conf';e.innerHTML=Array.from({length:36},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#FF7A66','#FFD366','#9FD9B6','#9CCDEE','#C3AFF0'][i%5]};animation-delay:${Math.random()*.9}s;animation-duration:${2+Math.random()*1.4}s"></i>`).join('');document.body.append(e);setTimeout(()=>e.remove(),4600);
}
function viewHome(){
  const due=dueList(),n=S.cats.length,list=allDue?due:due.slice(0,3);
  const party=S.cats.filter(c=>bday(c.born)?.today);if(party.length&&!viewHome.done){viewHome.done=true;confetti()}
  const since=S.meta.backup||S.meta.first,old=n&&since&&Date.now()-since>(S.meta.backup?30:3)*864e5;
  app.innerHTML=`<header class="top"><div><h1>Buku Kucing</h1><p>${n?tr('{0} ekor kucing dalam buku',n):tr('Semua tentang si bulus')}<span data-sync>${Cloud.label()}</span></p></div><button class="round" data-set aria-label="${tr('Tetapan dan sandaran')}">${ic('gear')}</button></header>
  <div class="peek"><button data-meow aria-label="${tr('Usap kucing')}">${catFace('oren')}</button><span class="meow">Meow!</span></div>
  <section class="due"><i class="paw l"></i><i class="paw r"></i><h2>${tr('Tarikh akan datang')}</h2>${due.length?list.map(h=>{const c=catOf(h.cat),w=when(h.next);return `<button class="duerow ${pal(c)}" data-due="${esc(c.id)}" data-k="${h.kind}">${avatar(c)}<span><b>${esc(c.name)}</b><small>${KNAME(h.kind)}${h.title?' · '+esc(h.title):''}</small></span><span class="when ${w[0]}">${w[1]}</span></button>`}).join('')+(due.length>3?`<button class="more" data-more>${allDue?tr('Tunjuk sedikit'):tr('Lihat semua {0} tarikh',due.length)}</button>`:''):`<p class="none">${n?tr('Tiada tarikh lagi. Tambah rekod vaksin atau klinik di halaman kucing.'):tr('Tarikh vaksin dan klinik akan muncul di sini.')}</p>`}</section>
  ${Cloud.banner()}
  ${party.map(c=>`<button class="note party ${pal(c)}" data-cat="${esc(c.id)}">${avatar(c)}<span><b>${tr('Selamat hari lahir, {0}!',esc(c.name))}</b><small>${tr('Hari ini genap {0} tahun.',bday(c.born).age)}</small></span></button>`).join('')}
  ${old?`<button class="note" data-set>${ic('save')}<span><b>${tr('Masa untuk buat sandaran')}</b><small>${S.meta.backup?tr('Sandaran terakhir sudah lebih 30 hari.'):tr('Data anda belum ada salinan lain.')}</small></span></button>`:''}
  ${n?`<h2 class="sec">${tr('Kucing saya')}</h2><div class="grid">${S.cats.map((c,i)=>`<button class="catcard ${pal(c)}" style="--n:${i}" data-cat="${esc(c.id)}">${party.includes(c)?HAT:''}${unseen(x=>x.cat===c.id)?DOT():''}${avatar(c)}<h3>${esc(c.name)}</h3><p>${esc(age(c.born)||c.breed||COATS[c.coat]?.n||'')}</p></button>`).join('')}<button class="addcard" data-add>${ic('plus')}${tr('Tambah kucing')}</button></div>`
  :`<div class="empty"><div class="gang">${['kelabu','calico','tuxedo','krim'].map((k,i)=>`<span class="p${i+1}" style="--n:${i}">${catFace(k)}</span>`).join('')}</div><h2>${tr('Siapa kucing pertama?')}</h2><p>${tr('Isi nama dan gambar dahulu. Butiran lain boleh ditambah kemudian.')}</p><button class="btn" data-add>${ic('plus')}${tr('Tambah kucing')}</button></div>`}`;
  $$('[data-set]').forEach(b=>b.onclick=()=>go('#/tetapan'));$('[data-add]').onclick=()=>catForm();
  $$('[data-cat]').forEach(b=>b.onclick=()=>go('#/kucing/'+b.dataset.cat));
  $$('[data-due]').forEach(b=>b.onclick=()=>{tab=b.dataset.k==='lahir'?'profil':'sihat';tabCat=b.dataset.due;go('#/kucing/'+b.dataset.due)});
  if($('[data-more]'))$('[data-more]').onclick=()=>{allDue=!allDue;render(true)};
  if($('[data-relogin]'))$('[data-relogin]').onclick=()=>Cloud.login();
  let mt;$('[data-meow]').onclick=()=>{const m=$('.meow');m.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>m.classList.remove('on'),1100)};
}
const TABS=[['profil',tr('Profil'),'user'],['foto',tr('Foto'),'pic'],['sihat',tr('Kesihatan'),'heart'],['kenangan',tr('Kenangan'),'time']];
function viewCat(c){
  if(tabCat!==c.id){tab='profil';tabCat=c.id}
  const p=cover(c),t=TABS.findIndex(x=>x[0]===tab);
  app.innerHTML=`<div class="${pal(c)}"><div class="hero ${p?'pic':''}">${p?`<img alt="${tr('Gambar')} ${esc(c.name)}" src="${url(p,1)}">`:catFace(c.coat)}<div class="bar"><button class="round" data-back aria-label="${tr('Kembali')}">${ic('back')}</button><span class="rr">${p?`<button class="round" data-crop aria-label="${tr('Atur posisi gambar')}">${ic('crop')}</button>`:''}<button class="round" data-del aria-label="${tr('Padam')} ${esc(c.name)}">${ic('bin')}</button></span></div></div>
  <div class="body"><div class="name"><h1>${esc(c.name)}</h1>${age(c.born)?`<span class="tag">${age(c.born)}</span>`:''}</div>
  <div class="tabs" role="tablist" style="--t:${t}"><i class="pill"></i>${TABS.map(x=>`<button role="tab" data-tab="${x[0]}" aria-selected="${x[0]===tab}">${ic(x[2])}${x[1]}${x[0]==='foto'&&unseen(y=>y.cat===c.id)?DOT():''}</button>`).join('')}</div><div id="pane" role="tabpanel"></div></div><button class="btn fab"></button></div>`;
  $('[data-back]').onclick=()=>go('#/');if(p)$('[data-crop]').onclick=()=>fixPhoto(cover(catOf(c.id)));
  $('[data-del]').onclick=async()=>{
    if(!await ask(tr('Padam {0}?',c.name),tr('Profil, {0} foto, kenangan dan semua rekod {1} akan dipadam. Tindakan ini tidak boleh dibatalkan.',pics(c.id).length,c.name),tr('Padam')))return;
    try{await tx(s=>{s('cats').delete(c.id);pics(c.id).forEach(x=>s('photos').delete(x.id));['health','weight','events','comments'].forEach(n=>S[n].filter(h=>h.cat===c.id).forEach(h=>s(n).delete(h.id)))});await load();go('#/');toast(tr('{0} dipadam',c.name))}catch{toast(tr('Tidak dapat padam. Cuba sekali lagi.'),1)}};
  $$('[data-tab]').forEach((b,i)=>b.onclick=()=>{tab=b.dataset.tab;app.classList.remove('still');$('.tabs').style.setProperty('--t',i);$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));pane(c)});
  pane(c);
}
function pane(c){
  const el=$('#pane'),fab=$('.fab');let h='';
  if(tab==='profil'){
    const F=[[tr('Jantina'),SEX[c.sex]],[tr('Tarikh lahir'),isDate(c.born)&&fmt(c.born)],[tr('Baka'),c.breed],[tr('Warna'),COATS[c.coat]?.n],[tr('Mandul'),NEU[c.neuter]]].filter(x=>x[1]);
    h=`<div class="facts">${F.map(x=>`<div class="fact"><small>${x[0]}</small><b>${esc(x[1])}</b></div>`).join('')}${c.note?`<div class="fact w"><small>${tr('Nota')}</small>${esc(c.note)}</div>`:''}</div><button class="btn lite wide" data-card>${ic('share')}${tr('Buat kad untuk dikongsi')}</button>`;
    const b=bday(c.born);if(b?.today)h=`<div class="note party" style="margin:0 0 14px">${ic('cake')}<span><b>${tr('Selamat hari lahir!')}</b><small>${tr('Hari ini genap {0} tahun.',b.age)}</small></span></div>`+h;
    fab.innerHTML=ic('edit')+tr('Ubah profil');fab.onclick=()=>catForm(c);
  }else if(tab==='foto'){
    const L=pics(c.id),cv=cover(c);
    h=L.length?`<div class="pics">${L.map((p,i)=>`<button data-pic="${esc(p.id)}" style="--n:${i};aspect-ratio:${p.cut?1:Math.min(1.6,Math.max(.62,p.w/p.h||1))}" aria-label="${tr('Buka foto')} ${i+1}"><img alt="" src="${url(p)}">${p===cv?`<span class="star">${ic('star')}</span>`:''}${chip(p.id)}${unseen(x=>x.photo===p.id)?DOT():''}</button>`).join('')}</div>`:`<div class="empty"><h2>${tr('Belum ada foto')}</h2><p>${tr('Tambah foto {0} yang paling comel.',esc(c.name))}</p></div>`;
    fab.innerHTML=ic('plus')+tr('Tambah foto');fab.onclick=()=>{
      const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="${tr('Tambah foto')}"><h2>${tr('Tambah foto')}</h2><div class="sc two"><button class="btn" data-c>${ic('cam')}${tr('Kamera')}</button><button class="btn" data-g>${ic('pic')}${tr('Galeri')}</button></div><div class="foot"><button class="btn lite" data-x>${tr('Batal')}</button></div></div>`);
      const run=async o=>{const f=pickFiles(o);close(l);addPhotos(c.id,await f)};$('[data-c]',l.el).onclick=()=>run({camera:1});$('[data-g]',l.el).onclick=()=>run({multiple:1})};
  }else if(tab==='kenangan'){
    const L=S.events.filter(x=>x.cat===c.id),b=isDate(c.born)&&`<li class="ev"><i></i><small>${fmt(c.born)}</small><b>${tr('{0} lahir',esc(c.name))}</b></li>`;
    h=(L.length?'':`<div class="empty"><h2>${tr('Belum ada kenangan')}</h2><p>${tr('Mulakan dengan hari pertama {0} sampai ke rumah.',esc(c.name))}</p></div>`)+`<ol class="line">${L.filter(e=>!c.born||e.date>=c.born).map(evRow).join('')}${b||''}${L.filter(e=>c.born&&e.date<c.born).map(evRow).join('')}</ol>`;
    fab.innerHTML=ic('plus')+tr('Tambah kenangan');fab.onclick=()=>eventForm(c);
  }else{
    const L=S.health.filter(x=>x.cat===c.id);
    h=L.length?L.map(r=>{const w=r.next&&!r.done&&when(r.next);return `<article class="rec"><button class="rech" data-rec="${esc(r.id)}" aria-label="${tr('Buka rekod')} ${KIND[r.kind]} ${fmt(r.date)}"><span class="ic ${KPAL[r.kind]}">${ic(r.kind)}</span><span><b>${esc(r.title||KIND[r.kind])}</b><small>${r.title?KIND[r.kind]+' · ':''}${fmt(r.date)}${r.place?' · '+esc(r.place):''}</small></span>${ic('edit')}</button>${r.note?`<p class="memo">${esc(r.note)}</p>`:''}${w?`<div class="next"><div class="r"><span>${tr('Seterusnya:')} <b>${fmt(r.next)}</b></span><span class="when ${w[0]}">${days(r.next)>=60?tr('{0} hari lagi',days(r.next)):w[1]}</span></div><div class="acts"><a class="btn lite" style="text-decoration:none" target="_blank" rel="noopener" href="${esc(gcal(c,r))}">${ic('cal')}${tr('Kalendar')}</a><button class="btn" data-done="${esc(r.id)}">${ic('ok')}${tr('Sudah buat')}</button></div></div>`:''}</article>`}).join(''):`<div class="empty"><h2>${tr('Belum ada rekod')}</h2><p>${tr('Simpan vaksin, ubat cacing dan lawatan klinik supaya tarikhnya tidak terlepas.')}</p></div>`;
    h=weightCard(c)+`<h2 class="sec">${tr('Rekod kesihatan')}</h2>`+h;
    fab.innerHTML=ic('plus')+tr('Tambah rekod');fab.onclick=()=>healthForm(c.id);
  }
  el.innerHTML=`<div class="pane">${h}</div>`;
  $$('[data-pic]',el).forEach(b=>b.onclick=()=>viewPic(c,S.photos.find(p=>p.id===b.dataset.pic)));
  $$('[data-rec]',el).forEach(b=>b.onclick=()=>recMenu(c,S.health.find(x=>x.id===b.dataset.rec)));
  if($('[data-card]',el))$('[data-card]',el).onclick=()=>shareCard(c);
  $$('[data-ev]',el).forEach(b=>b.onclick=()=>{const r=S.events.find(x=>x.id===b.dataset.ev);menu(r.title,()=>eventForm(c,r),'events',r,tr('Kenangan'))});
  $$('[data-evp]',el).forEach(b=>b.onclick=()=>viewPic(c,S.photos.find(p=>p.id===b.dataset.evp)));
  if($('[data-w]',el))$('[data-w]',el).onclick=()=>weightForm(c.id);
  $$('[data-wr]',el).forEach(b=>b.onclick=()=>{const r=S.weight.find(x=>x.id===b.dataset.wr);menu(`${r.kg} kg`,()=>weightForm(c.id,r),'weight',r,tr('Rekod berat'))});
  $$('[data-done]',el).forEach(b=>b.onclick=()=>healthForm(c.id,null,S.health.find(x=>x.id===b.dataset.done)));
}
const recMenu=(c,r)=>menu(r.title||KIND[r.kind],()=>healthForm(c.id,r),'health',r,tr('Rekod'));
function menu(title,edit,store,r,noun){
  const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="sc two"><button class="btn" data-ed>${ic('edit')}${tr('Ubah')}</button><button class="btn bad" data-rm>${ic('bin')}${tr('Padam')}</button></div><div class="foot"><button class="btn lite" data-x>${tr('Batal')}</button></div></div>`);
  $('[data-ed]',l.el).onclick=async()=>{await close(l);edit()};
  $('[data-rm]',l.el).onclick=async()=>{await close(l);if(!await ask(tr('Padam {0} ini?',noun.toLowerCase()),tr('{0}, {1}. Tindakan ini tidak boleh dibatalkan.',title,fmt(r.date)),tr('Padam')))return;
    try{await tx(s=>s(store).delete(r.id));await load();render(true);toast(tr('{0} dipadam',noun))}catch{toast(tr('Tidak dapat padam. Cuba sekali lagi.'),1)}};
}
const evRow=e=>{const p=e.photo&&S.photos.find(x=>x.id===e.photo);return `<li class="ev"><i></i><button class="evh" data-ev="${esc(e.id)}"><span><small>${fmt(e.date)}</small><b>${esc(e.title)}</b></span>${ic('edit')}</button>${p?`<button class="evp" data-evp="${esc(p.id)}" aria-label="${tr('Buka foto')}"><img alt="" src="${url(p,1)}"></button>`:''}${e.note?`<p class="memo">${esc(e.note)}</p>`:''}</li>`};
function weightCard(c){
  const L=S.weight.filter(x=>x.cat===c.id),n=L[0],o=L[1],btn=`<button class="btn lite" data-w>${ic('plus')}${tr('Timbang')}</button>`;
  if(!n)return `<section class="rec wt"><div class="wh"><span class="ic p3">${ic('scale')}</span><span><b>${tr('Berat badan')}</b><small>${tr('Belum ada rekod')}</small></span>${btn}</div></section>`;
  const d=o&&Math.round((n.kg-o.kg)*100)/100;
  return `<section class="rec wt"><div class="wh"><span><small>${tr('Berat badan,')} ${fmt(n.date)}</small><b class="big">${n.kg} kg</b></span>${btn}</div>${o?`<p>${d?`${d>0?tr('Naik'):tr('Turun')} ${Math.abs(d)} kg`:tr('Tiada perubahan')} ${tr('sejak')} ${fmt(o.date)}</p>`:''}${L.length>1?chart([...L].reverse()):`<p class="memo">${tr('Graf muncul selepas timbangan kedua.')}</p>`}
  <details><summary>${tr('Semua timbangan ({0})',L.length)}</summary>${L.map(r=>`<button class="wr" data-wr="${esc(r.id)}"><span>${fmt(r.date)}</span><b>${r.kg} kg</b>${ic('edit')}</button>`).join('')}</details></section>`;
}
function chart(L){
  const W=330,H=150,l=8,r=44,t=16,b=26,T=L.map(x=>-days(x.date)),k=L.map(x=>x.kg),t0=T[0],t1=T.at(-1),span=t0-t1;
  let lo=Math.min(...k),hi=Math.max(...k);const pad=Math.max(.1,(hi-lo)*.2);lo-=pad;hi+=pad;
  const X=i=>l+(span?(t0-T[i])/span:i/(L.length-1))*(W-l-r),Y=v=>t+(hi-v)/(hi-lo)*(H-t-b),P=L.map((x,i)=>`${X(i).toFixed(1)} ${Y(x.kg).toFixed(1)}`),mn=Math.min(...k),mx=Math.max(...k);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr('Graf berat dari {0} kg pada {1} ke {2} kg pada',k[0],fmt(L[0].date),k.at(-1))} ${fmt(L.at(-1).date)}">
  ${(mn===mx?[mn]:[mn,mx]).map(v=>`<path d="M${l} ${Y(v)}H${W-r+4}" stroke="#EFE2D2" stroke-width="1.5"/><text x="${W-r+9}" y="${Y(v)+4}">${v}</text>`).join('')}
  <path d="M${P.join('L')}L${X(L.length-1)} ${H-b}L${l} ${H-b}Z" fill="#DFD3F8" opacity=".55"/><path d="M${P.join('L')}" fill="none" stroke="#5A3478" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${L.length<=20?P.map((q,i)=>`<circle cx="${q.split(' ')[0]}" cy="${q.split(' ')[1]}" r="${i===L.length-1?6:3.5}" fill="${i===L.length-1?'#FF7A66':'#5A3478'}"/>`).join(''):''}
  <text x="${l}" y="${H-6}">${fmt(L[0].date)}</text>${span?`<text x="${W-r}" y="${H-6}" text-anchor="end">${fmt(L.at(-1).date)}</text>`:''}</svg>`;
}
/* Kad profil: gambar 1080x1350 dilukis dalam telefon, nota peribadi tidak dimasukkan. */
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('img'));i.src=u});
async function makeCard(c){
  await Promise.all([document.fonts.load('600 90px Fredoka'),document.fonts.load('700 34px Nunito')]);
  const K=[['#FFD3BC','#FFB592'],['#C9ECD6','#9FD9B6'],['#C8E5F8','#9CCDEE'],['#FFE7A3','#FFD366'],['#DFD3F8','#C3AFF0'],['#FFCFDB','#FFABC0']][+pal(c)[1]];
  const v=Object.assign(document.createElement('canvas'),{width:1080,height:1350}),x=v.getContext('2d'),rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
  x.fillStyle=K[0];x.fillRect(0,0,1080,1350);x.fillStyle=K[1];rr(60,60,960,800,70);x.fill();
  const p=cover(c);
  if(p){const i=await loadImg(url(p,1)),k=Math.max(960/i.width,800/i.height);x.save();x.clip();x.drawImage(i,540-i.width*k/2,460-i.height*k/2,i.width*k,i.height*k);x.restore()}
  else{const i=await loadImg('data:image/svg+xml,'+encodeURIComponent(catFace(c.coat).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="640" height="608"')));x.drawImage(i,220,170,640,608)}
  x.fillStyle='#fff';rr(60,890,960,400,70);x.fill();
  const fit=(t,f,z,w)=>{do x.font=`600 ${z}px ${f}, sans-serif`;while(x.measureText(t).width>w&&(z-=2)>20)};
  x.fillStyle='#3B2A4A';x.textBaseline='alphabetic';fit(c.name,'Fredoka',104,860);x.fillText(c.name,110,1010);
  const F=[[tr('Umur'),age(c.born)],[tr('Jantina'),SEX[c.sex]],[tr('Baka'),c.breed],[tr('Warna'),COATS[c.coat]?.n]].filter(q=>q[1]);
  F.forEach((q,i)=>{const X=110+(i%2)*440,Y=1078+(i>>1)*92;x.fillStyle='#6F5F7E';x.font='600 28px Nunito, sans-serif';x.fillText(q[0],X,Y);x.fillStyle='#3B2A4A';fit(q[1],'Nunito',38,410);x.fillText(q[1],X,Y+42)});
  return new Promise((ok,no)=>v.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',.92));
}
async function shareCard(c){
  let b;try{b=await makeCard(c)}catch(e){console.error(e);return toast(tr('Kad tidak dapat dibuat. Cuba sekali lagi.'),1)}
  const file=new File([b],`kad-${c.name.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'kucing'}.jpg`,{type:'image/jpeg'}),u=URL.createObjectURL(b),can=navigator.canShare?.({files:[file]});
  const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="${tr('Kad profil')}"><h2>${tr('Kad')} ${esc(c.name)}</h2><div class="sc"><img class="cardimg" alt="${tr('Kad profil')} ${esc(c.name)}" src="${u}"></div><div class="foot"><button class="btn lite" data-dl>${ic('save')}${tr('Simpan')}</button>${can?`<button class="btn" data-sh>${ic('share')}${tr('Kongsi')}</button>`:''}</div></div>`,{onclose:()=>setTimeout(()=>URL.revokeObjectURL(u),60000)});
  $('[data-dl]',l.el).onclick=()=>{const a=document.createElement('a');a.href=u;a.download=file.name;a.click();toast(tr('Kad dimuat turun'))};
  if(can)$('[data-sh]',l.el).onclick=async()=>{try{await navigator.share({files:[file]});close(l)}catch(e){if(e.name!=='AbortError')toast(tr('Tidak dapat kongsi. Tekan Simpan, kemudian hantar dari galeri.'),1)}};
}
function viewPic(c,p){
  const main=cover(c)===p;
  const l=layer('view',`<div class="vb"><button class="round" data-x aria-label="${tr('Tutup')}">${ic('x')}</button><span>${fmt(iso(new Date(p.created)))}</span><button class="round" data-rm aria-label="${tr('Padam foto')}">${ic('bin')}</button></div>
  <div class="pv"><div class="im"><img alt="${tr('Foto')} ${esc(c.name)}" src="${url(p,'o')}"></div><div class="acts"><button class="btn" data-crop>${ic('crop')}${tr('Atur posisi')}</button><button class="btn" data-main ${main?'disabled':''}>${ic(main?'ok':'star')}${tr('Gambar utama')}</button></div><div data-talk></div></div>
  <form class="cf"><input name="t" maxlength="500" autocomplete="off" enterkeyhint="send" placeholder="${tr('Tulis komen…')}" aria-label="${tr('Tulis komen…')}"><button class="round" aria-label="${tr('Hantar')}">${ic('send')}</button></form>`);
  const box=$('[data-talk]',l.el),pv=$('.pv',l.el),f=$('.cf',l.el);
  const draw=()=>{
    if(!S.photos.some(x=>x.id===p.id)){close(l);return}
    const w=S.meta.who,mine=x=>w&&(x.dev===w.dev||x.by===w.nama),H=hearts(p.id),N=notes(p.id),my=w&&H.some(x=>x.dev===w.dev);
    box.innerHTML=`<div class="hr"><button data-heart aria-pressed="${!!my}" aria-label="${tr('Suka gambar ini')}">${ic('heart')}</button><span>${H.length?H.map(x=>esc(x.by)).join(', '):tr('Belum ada yang suka')}</span></div>
    <ol class="talk">${N.map(x=>`<li class="${mine(x)?'me':''}"><small>${esc(x.by)} · ${ago(x.created)}</small><p>${esc(x.text)}</p>${mine(x)?`<button data-cx="${esc(x.id)}" aria-label="${tr('Padam komen')}">${ic('bin')}</button>`:''}</li>`).join('')}</ol>${w?`<button class="link" data-who>${tr('Komen sebagai {0}. Tukar nama',esc(w.nama))}</button>`:''}`;
    $('[data-heart]',box).onclick=async()=>{const w=await who();if(!w)return;const id=`${p.id}_${w.dev}`,on=S.comments.some(x=>x.id===id);
      try{await tx(s=>on?s('comments').delete(id):s('comments').put({id,cat:c.id,photo:p.id,created:Date.now(),by:w.nama,dev:w.dev,heart:true}));await load();draw();if(!on)$('[data-heart]',box).classList.add('pop')}catch(e){toast(failMsg(e),1)}};
    $$('[data-cx]',box).forEach(b=>b.onclick=async()=>{if(!await ask(tr('Padam komen ini?'),tr('Tindakan ini tidak boleh dibatalkan.'),tr('Padam')))return;try{await tx(s=>s('comments').delete(b.dataset.cx));await load();draw()}catch{toast(tr('Tidak dapat padam. Cuba sekali lagi.'),1)}});
    if($('[data-who]',box))$('[data-who]',box).onclick=async()=>{await who(true);draw()};
    const u=S.meta.unseen||[],ids=new Set([...N,...H].map(x=>x.id));if(u.some(x=>ids.has(x))){const v=u.filter(x=>!ids.has(x));S.meta.unseen=v;rawTx(s=>s('meta').put({id:'unseen',v})).catch(()=>{})}
  };
  draw();l.fresh=draw;l.dirty=()=>!!f.t.value.trim();l.onclose=()=>setTimeout(()=>stack.length||render(true));
  f.onsubmit=async e=>{e.preventDefault();const text=f.t.value.trim(),b=$('button',f);if(!text||b.disabled)return;const w=await who();if(!w)return;b.disabled=true;
    try{await tx(s=>s('comments').put({id:uid(),cat:c.id,photo:p.id,created:Date.now(),by:w.nama,dev:w.dev,text}));f.t.value='';await load();draw();pv.scrollTop=pv.scrollHeight}catch(x){toast(failMsg(x),1)}b.disabled=false};
  $('[data-crop]',l.el).onclick=async()=>{if(await fixPhoto(S.photos.find(x=>x.id===p.id)||p))close(l)};
  $('[data-main]',l.el).onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await tx(s=>s('cats').put({...catOf(c.id),cover:p.id}));await load();b.style.background='var(--green)';b.innerHTML=ic('ok')+tr('Ditukar');await wait(500);await close(l);render(true)}catch(x){b.disabled=false;toast(failMsg(x),1)}};
  $('[data-rm]',l.el).onclick=async()=>{if(!await ask(tr('Padam foto ini?'),tr('Tindakan ini tidak boleh dibatalkan.'),tr('Padam')))return;try{await tx(s=>{s('photos').delete(p.id);S.comments.filter(x=>x.photo===p.id).forEach(x=>s('comments').delete(x.id))});l.fresh=null;await close(l);await load();render(true);toast(tr('Foto dipadam'))}catch{toast(tr('Tidak dapat padam. Cuba sekali lagi.'),1)}};
}

/* ---------- Sandaran: satu rekod setiap baris, baris akhir ialah penutup ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
function unb64(s){const m=/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(s);if(!m)throw 0;const t=atob(m[1]),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return new Blob([a],{type:'image/jpeg'})}
async function makeBackup(){
  const out=[JSON.stringify({app:'buku-kucing',v:3,at:new Date().toISOString()})+'\n'];
  S.cats.forEach(c=>out.push(JSON.stringify({t:'c',r:c})+'\n'));[['h','health'],['w','weight'],['e','events'],['k','comments']].forEach(([t,n])=>S[n].forEach(r=>out.push(JSON.stringify({t,r})+'\n')));
  for(const p of S.photos)out.push(new Blob([JSON.stringify({t:'p',r:{...p,blob:await b64(p.blob),thumb:await b64(p.thumb),...(p.cut?{cut:await b64(p.cut),cutT:await b64(p.cutT)}:{})}})+'\n']));
  out.push(JSON.stringify({end:DATA.reduce((a,n)=>a+S[n].length,0)})+'\n');return new Blob(out,{type:'application/json'});
}
// Semua data dari luar (fail atau internet) disemak di sini sebelum masuk app.
const clean=(()=>{
  const str=(v,n=1000)=>typeof v==='string'?v.slice(0,n):'',id=v=>{if(typeof v!=='string'||!/^\w{1,40}$/.test(v))throw 0;return v},num=v=>Number.isFinite(v)?v:0;
  return{
    cats:r=>{if(!str(r.name))throw 0;return{id:id(r.id),created:num(r.created),name:str(r.name,40),sex:SEX[r.sex]?r.sex:'',born:isDate(r.born)?r.born:'',breed:str(r.breed,40),coat:COATS[r.coat]?r.coat:'oren',neuter:NEU[r.neuter]?r.neuter:'',note:str(r.note),...(r.cover?{cover:id(r.cover)}:{})}},
    health:r=>{if(!KIND[r.kind]||!isDate(r.date))throw 0;return{id:id(r.id),cat:id(r.cat),created:num(r.created),kind:r.kind,title:str(r.title,80),date:r.date,next:isDate(r.next)?r.next:'',place:str(r.place,80),note:str(r.note),done:!!r.done}},
    weight:r=>{if(!isDate(r.date)||!(r.kg>0&&r.kg<=30))throw 0;return{id:id(r.id),cat:id(r.cat),created:num(r.created),kg:r.kg,date:r.date}},
    events:r=>{if(!isDate(r.date)||!str(r.title))throw 0;return{id:id(r.id),cat:id(r.cat),created:num(r.created),title:str(r.title,80),date:r.date,note:str(r.note),photo:r.photo?id(r.photo):''}},
    comments:r=>{const text=str(r.text,500).trim();if(!text&&!r.heart)throw 0;return{id:id(r.id),cat:id(r.cat),photo:id(r.photo),created:num(r.created),by:str(r.by,20)||'?',dev:id(r.dev),...(r.heart?{heart:true}:{text})}},
    photos:r=>({id:id(r.id),cat:id(r.cat),created:num(r.created),w:num(r.w)||1,h:num(r.h)||1,edit:r.edit?{x:num(r.edit.x),y:num(r.edit.y),z:Math.min(5,Math.max(1,num(r.edit.z)))}:null})};
})();
async function readBackup(file){
  const L=(await file.text()).split('\n').filter(Boolean),hd=JSON.parse(L[0]),end=JSON.parse(L.at(-1));
  if(hd.app!=='buku-kucing'||![1,2,3].includes(hd.v)||end.end!==L.length-2)throw 0;
  const R={c:[],h:[],p:[],w:[],e:[],k:[]},N={c:'cats',h:'health',w:'weight',e:'events',p:'photos',k:'comments'};
  for(const x of L.slice(1,-1)){const{t,r}=JSON.parse(x);if(!N[t])throw 0;const o=clean[N[t]](r);if(t==='p')Object.assign(o,{blob:unb64(r.blob),thumb:unb64(r.thumb),...(r.cut&&o.edit?{cut:unb64(r.cut),cutT:unb64(r.cutT)}:{edit:null})});R[t].push(o)}
  return R;
}
function viewSet(){
  app.innerHTML=`<header class="top" style="justify-content:flex-start"><button class="round" data-back aria-label="${tr('Kembali')}">${ic('back')}</button><h1>${tr('Tetapan')}</h1></header>
  <section class="set lang"><h2 id="lg">Bahasa / Language</h2><div class="chips" role="radiogroup" aria-labelledby="lg">${radio('lang',{ms:'Bahasa Melayu',en:'English'},LANG)}</div></section>
  ${Cloud.card()}
  <section class="set"><h2>${tr('Buat sandaran')}</h2><p>${tr('Simpan semua data dan foto ke satu fail. Pindahkan fail itu ke Google Drive atau komputer supaya selamat jika telefon rosak.')}</p><p style="margin-top:8px">${S.meta.backup?`${tr('Sandaran terakhir:')} <b>${fmt(iso(new Date(S.meta.backup)))}</b>`:tr('Belum pernah buat sandaran.')}</p><button class="btn" data-bk>${ic('save')}${tr('Simpan fail sandaran')}</button></section>
  <section class="set"><h2>${tr('Pulihkan data')}</h2><p>${tr('Pilih fail sandaran Buku Kucing. Data dalam app sekarang akan diganti.')}</p><button class="btn lite" data-rs>${tr('Pilih fail sandaran')}</button></section>
  <section class="set"><h2>${tr('Isi buku')}</h2><p>${tr('{0} kucing, {1} foto, {2} rekod kesihatan, {3} timbangan dan {4} kenangan.',S.cats.length,S.photos.length,S.health.length,S.weight.length,S.events.length)} ${S.meta.house?tr('Salinannya ada dalam telefon ini dan dalam rumah keluarga anda.'):tr('Semuanya disimpan dalam telefon ini sahaja.')}</p></section>`;
  $('[data-back]').onclick=()=>go('#/');
  Cloud.bind();
  $$('[name=lang]',app).forEach(r=>r.onchange=()=>{try{localStorage.setItem('bk-lang',r.value);location.reload()}catch{toast(tr('Tidak dapat simpan. Cuba sekali lagi.'),1)}});
  $('[data-bk]').onclick=async e=>{const b=e.currentTarget;if(!S.cats.length)return toast(tr('Belum ada kucing untuk disandarkan.'));b.disabled=true;b.textContent=tr('Menyediakan fail…');
    try{const f=await makeBackup(),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=`buku-kucing-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      await tx(s=>s('meta').put({id:'backup',v:Date.now()}));await load();b.classList.add('ok');b.innerHTML=ic('ok')+tr('Fail dimuat turun');setTimeout(()=>shown==='#/tetapan'&&!stack.length&&render(true),1500)}
    catch(x){console.error(x);toast(tr('Sandaran gagal dibuat. Cuba sekali lagi.'),1);render(true)}};
  $('[data-rs]').onclick=async()=>{const[f]=await pickFiles({accept:'.json,application/json'});if(!f)return;let R;toast(tr('Membaca fail…'),0,60000);
    try{R=await readBackup(f)}catch{return toast(tr('Fail ini bukan sandaran Buku Kucing atau tidak lengkap. Data anda tidak berubah.'),1)}
    toast(tr('Fail sah'));
    if(!await ask(tr('Ganti semua data?'),`${tr('Fail ini ada {0} kucing, {1} foto, {2} rekod dan {3} kenangan.',R.c.length,R.p.length,R.h.length+R.w.length,R.e.length)} ${S.cats.length?tr('{0} kucing dalam app sekarang akan diganti.',S.cats.length):''}`,tr('Ganti')))return;
    try{await tx(s=>{DATA.forEach(n=>s(n).clear());R.w.forEach(x=>s('weight').put(x));R.e.forEach(x=>s('events').put(x));R.k.forEach(x=>s('comments').put(x));R.c.forEach(x=>s('cats').put(x));R.h.forEach(x=>s('health').put(x));R.p.forEach(x=>s('photos').put(x));if(!S.meta.first)s('meta').put({id:'first',v:Date.now()})});[...urls.values()].forEach(u=>URL.revokeObjectURL(u));urls.clear();keep();await load();go('#/');toast(tr('Data dipulihkan'))}catch(x){toast(x?.name==='QuotaExceededError'?tr('Ruang telefon penuh. Data lama tidak berubah.'):tr('Pemulihan gagal. Data lama tidak berubah.'),1)}};
}

/* ---------- Mula ---------- */
(async()=>{
  try{db=await openDB();await load();Cloud.start();render()}
  catch(e){console.error(e);app.innerHTML=`<div class="empty"><h2>${tr('Data tidak dapat dibuka')}</h2><p>${tr('Pelayar ini menyekat simpanan. Buka app dalam Chrome biasa, bukan mod inkognito.')}</p></div>`}
  let d=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&d!==today()&&!stack.length){d=today();render(true)}});
  if('serviceWorker'in navigator&&/^https?:/.test(location.protocol)){
    const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>had&&toast(tr('Versi baru sedia. Tutup dan buka semula app.'),0,5000));
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
})();
