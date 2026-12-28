'use strict';
/* Segerak keluarga melalui Neon. Telefon kekal sebagai salinan utama; app berfungsi penuh tanpa log masuk atau internet.
   Alamat di bawah bukan rahsia: akses dikawal oleh log masuk dan peraturan dalam database (db/schema.sql). */
const Cloud=(()=>{
  const C=window.BK_CLOUD||{auth:'https://ep-still-queen-brjnblhf.neonauth.c-6.ap-southeast-1.aws.neon.tech/neondb/auth',api:'https://ep-still-queen-brjnblhf.apirest.c-6.ap-southeast-1.aws.neon.tech/neondb/rest/v1'};
  let state='',jwt=null,exp=0,busy=null,again=false,timer;
  const E=(code,msg)=>Object.assign(new Error(code),{code,msg});
  const NET=tr('Tiada sambungan internet. Cuba sekali lagi.');
  const setMeta=(id,v)=>rawTx(s=>v==null?s('meta').delete(id):s('meta').put({id,v})).then(()=>{if(v==null)delete S.meta[id];else S.meta[id]=v});

  /* ---- Akaun ---- */
  const MSG={INVALID_EMAIL_OR_PASSWORD:tr('Emel atau kata laluan salah.'),INVALID_EMAIL:tr('Emel itu tidak sah.'),PASSWORD_TOO_SHORT:tr('Kata laluan mesti sekurang-kurangnya 8 aksara.'),PASSWORD_TOO_LONG:tr('Kata laluan terlalu panjang.'),USER_ALREADY_EXISTS:tr('Emel ini sudah berdaftar. Tekan Log masuk.'),USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:tr('Emel ini sudah berdaftar. Tekan Log masuk.'),EMAIL_PASSWORD_SIGN_UP_DISABLED:tr('Pendaftaran baru sudah ditutup.'),INVALID_TOKEN:tr('Pautan ini sudah tamat. Minta pautan baru.'),KOD_SALAH:tr('Kod itu tidak betul atau sudah digunakan.'),PENUH:tr('Rumah ini sudah penuh.'),SUDAH_ADA_RUMAH:tr('Anda sudah ada rumah. Tinggalkan rumah itu dahulu.')};
  async function auth(path,body){
    let r;const h={};if(body)h['content-type']='application/json';if(S.meta.bear&&!path.startsWith('/sign-in')&&!path.startsWith('/sign-up'))h.authorization='Bearer '+S.meta.bear;
    try{r=await fetch(C.auth+path,{method:body?'POST':'GET',credentials:'include',headers:h,body:body&&JSON.stringify(body)})}catch{throw E('NET',NET)}
    const j=await r.json().catch(()=>null);
    if(!r.ok)throw Object.assign(E(j?.code||'HTTP'+r.status,MSG[j?.code]||(r.status===429?tr('Terlalu banyak cubaan. Tunggu seminit.'):tr('Pelayan tidak dapat memproses permintaan ini. Cuba sebentar lagi.'))),{status:r.status});
    return{j,r};
  }
  async function token(fresh){
    if(!fresh&&jwt&&Date.now()<exp-60000)return jwt;
    const get=async()=>{
      let t;try{t=(await auth('/token')).j?.token}catch(e){if(![401,403,404].includes(e.status))throw e}
      if(!t){const{j,r}=await auth('/get-session');t=j&&r.headers.get('set-auth-jwt')}return t;
    };
    let t=await get();
    if(!t&&S.meta.bear){await setMeta('bear',null);t=await get()} // token simpanan lapuk: cuba kuki pula
    if(!t)throw E('AUTH',tr('Log masuk sudah tamat. Log masuk semula di Tetapan.'));
    jwt=t;exp=JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp*1000;
    if(!S.meta.bear&&!tried){tried=true;auth('/get-session').then(x=>remember(x.j?.session?.token)).catch(()=>{})} // telefon yang log masuk sebelum versi ini
    return t;
  }
  // Simpan token sesi supaya log masuk tidak bergantung pada kuki. Disimpan hanya jika terbukti diterima tanpa kuki.
  let tried=false;
  async function remember(t){
    if(!t||S.meta.bear===t)return;
    try{const r=await fetch(C.auth+'/token',{credentials:'omit',headers:{authorization:'Bearer '+t}});if(r.ok&&(await r.json())?.token)await setMeta('bear',t)}catch{}
  }
  async function api(path,o={},retry){
    const t=await token(retry);let r;
    try{r=await fetch(C.api+'/'+path,{...o,headers:{authorization:'Bearer '+t,'content-type':'application/json',...o.headers}})}catch{throw E('NET',NET)}
    if(r.status===401&&!retry)return api(path,o,true);
    const x=await r.text();let j=null;try{j=x&&JSON.parse(x)}catch{}
    if(!r.ok){console.error('api',path.split('?')[0],r.status,j?.code,j?.message);throw Object.assign(E(MSG[j?.message]?j.message:'API',MSG[j?.message]||tr('Pelayan tidak dapat memproses permintaan ini. Cuba sebentar lagi.')),{status:r.status})}
    return j;
  }
  const rpc=(f,b={})=>api('rpc/'+f,{method:'POST',body:JSON.stringify(b)});

  async function opened(j,r,email){
    await setMeta('me',{nama:j?.user?.name||email.split('@')[0],email});await setMeta('bear',null);jwt=null;tried=true;
    await remember(r.headers.get('set-auth-token')||j?.token);
    try{await token(true)}catch(e){throw e.code==='AUTH'?E('AUTH',tr('Pelayar ini menyekat log masuk. Buka app dalam Chrome di Android atau komputer.')):e}
  }
  const pw=(n,label,ac)=>`<label class="f"><span>${label}</span><input type="password" name="${n}" maxlength="128" autocomplete="${ac}"><div class="err" data-e="${n}" role="alert"></div></label>`;
  const mail=v=>`<label class="f"><span>${tr('Emel')}</span><input type="email" name="email" maxlength="120" autocomplete="username" autocapitalize="none" value="${esc(v)}"><div class="err" data-e="email" role="alert"></div></label>`;
  const isMail=v=>/^\S+@\S+\.\S+$/.test(v);
  const btn=(f,t)=>$('[data-s]',f).textContent=t;
  const guard=async(fn,bad,field)=>{try{return await fn()}catch(e){if(!e.msg)throw e;return bad(field,e.msg)}};
  const login=()=>form(tr('Log masuk'),mail(S.meta.me?.email||'')+pw('password',tr('Kata laluan'),'current-password')+`<button type="button" class="link" data-forgot>${tr('Lupa kata laluan')}</button>`,
    async(d,bad)=>{const email=d.email.trim().toLowerCase();if(!isMail(email))return bad('email',tr('Isi emel yang betul.'));if(!d.password)return bad('password',tr('Isi kata laluan.'));
      return guard(async()=>{const{j,r}=await auth('/sign-in/email',{email,password:d.password});await opened(j,r,email);return{ok:tr('Berjaya'),after:join}},bad,'password')},
    (f,l)=>{btn(f,tr('Log masuk'));$('[data-forgot]',f).onclick=async()=>{const e=f.email.value;await close(l);forgot(e)}});
  const signup=()=>form(tr('Daftar akaun'),`<label class="f"><span>${tr('Nama')}</span><input name="nama" maxlength="40" autocomplete="given-name"><div class="err" data-e="nama" role="alert"></div></label>`+mail('')+pw('password',tr('Kata laluan (sekurang-kurangnya 8 aksara)'),'new-password')+pw('again',tr('Taip semula kata laluan'),'new-password'),
    async(d,bad)=>{const email=d.email.trim().toLowerCase(),name=d.nama.trim();if(!name)return bad('nama',tr('Isi nama anda.'));if(!isMail(email))return bad('email',tr('Isi emel yang betul.'));if(d.password.length<8)return bad('password',MSG.PASSWORD_TOO_SHORT);if(d.password!==d.again)return bad('again',tr('Kata laluan tidak sama.'));
      return guard(async()=>{const{j,r}=await auth('/sign-up/email',{email,password:d.password,name});await opened(j,r,email);return{ok:tr('Berjaya'),after:join}},bad,'password')},f=>btn(f,tr('Daftar')));
  const forgot=v=>form(tr('Lupa kata laluan'),`<p>${tr('Kami hantar pautan untuk tetapkan kata laluan baru. Semak juga folder spam.')}</p>`+mail(v),
    async(d,bad)=>{const email=d.email.trim().toLowerCase();if(!isMail(email))return bad('email',tr('Isi emel yang betul.'));
      return guard(async()=>{await auth('/request-password-reset',{email,redirectTo:location.origin+location.pathname});return{ok:tr('Dihantar'),after:()=>toast(tr('Jika emel itu berdaftar, pautan sudah dihantar.'),0,5000)}},bad,'email')},f=>btn(f,tr('Hantar pautan')));
  const reset=t=>form(tr('Kata laluan baru'),pw('password',tr('Kata laluan baru (sekurang-kurangnya 8 aksara)'),'new-password'),
    async(d,bad)=>{if(d.password.length<8)return bad('password',MSG.PASSWORD_TOO_SHORT);return guard(async()=>{await auth('/reset-password',{newPassword:d.password,token:t});return{after:login}},bad,'password')});

  /* ---- Rumah ---- */
  async function join(){
    try{const h=await rpc('keadaan');if(h)return enter(h)}catch(e){render(true);return toast(e.msg||NET,1)}
    render(true);
    const l=layer('',`<div class="dim"></div><div class="sheet" aria-label="${tr('Rumah keluarga')}"><h2>${tr('Rumah keluarga')}</h2><div class="sc"><p>${tr('Seorang buat rumah dahulu, kemudian beri kod jemputan kepada pasangan.')}</p><div class="acts" style="flex-direction:column"><button class="btn" data-new>${tr('Buat rumah baru')}</button><button class="btn lite" data-code>${tr('Saya ada kod jemputan')}</button></div></div><div class="foot"><button class="btn lite" data-x>${tr('Nanti')}</button></div></div>`);
    const nama=S.meta.me.nama;
    $('[data-new]',l.el).onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{const h=await rpc('buat_rumah',{nama});await close(l);enter(h)}catch(x){b.disabled=false;toast(x.msg||NET,1)}};
    $('[data-code]',l.el).onclick=async()=>{await close(l);form(tr('Kod jemputan'),`<label class="f"><span>${tr('Kod daripada pasangan')}</span><input name="kod" maxlength="14" autocomplete="off" autocapitalize="characters"><div class="err" data-e="kod" role="alert"></div></label>`,
      async(d,bad)=>d.kod.replace(/\W/g,'').length!==10?bad('kod',tr('Kod ada 10 huruf dan nombor.')):guard(async()=>{const h=await rpc('masuk_rumah',{kod:d.kod,nama});return{ok:tr('Berjaya'),after:()=>enter(h)}},bad,'kod'),f=>btn(f,tr('Masuk')))};
  }
  async function enter(h){
    const n=S.cats.length;
    if(S.meta.house?.id!==h.rumah){
      if(n&&S.meta.lastHouse&&S.meta.lastHouse!==h.rumah&&!await ask(tr('Gabungkan data?'),tr('Telefon ini ada {0} kucing dari rumah lain. Semuanya akan dimuat naik ke rumah ini.',n),tr('Gabungkan'))){await out();return}
      await rawTx(s=>{
        s('out').clear();s('meta').put({id:'house',v:{id:h.rumah,kod:h.kod,ahli:h.ahli}});s('meta').put({id:'lastHouse',v:h.rumah});s('meta').put({id:'seq',v:0});
        for(const k of DATA)for(const r of S[k]){const m=r.m||r.created||1;if(!r.m||(k==='photos'&&!r.bv))s(k).put({...r,m,...(k==='photos'?{bv:r.bv||uid()}:{})});s('out').put({id:r.id,n:k,m,del:false})}
      });await load();toast(tr('Rumah keluarga sudah bersambung'));
    }else await setMeta('house',{id:h.rumah,kod:h.kod,ahli:h.ahli});
    render(true);sync();
  }
  async function out(){
    if(S.meta.house)await sync().catch(()=>{});
    try{await auth('/sign-out',{})}catch{}
    await rawTx(s=>{['house','bear','seq'].forEach(k=>s('meta').delete(k));s('out').clear()});jwt=null;set('');await load();render(true);
  }
  async function leave(){
    const solo=S.meta.house.ahli.length<2;
    if(!await ask(tr('Tinggalkan rumah ini?'),solo?tr('Anda ahli terakhir, jadi salinan di internet akan dipadam. Data dalam telefon ini kekal.'):tr('Anda tidak akan menerima perubahan baru daripada rumah ini. Data dalam telefon ini kekal.'),tr('Tinggalkan')))return;
    try{await sync();if(state!=='ok')throw E('NET',NET);await rpc('keluar_rumah')}catch(e){return toast(e.msg||NET,1)}
    await rawTx(s=>{['house','seq','lastHouse'].forEach(k=>s('meta').delete(k));s('out').clear()});set('');await load();render(true);join();
  }

  /* ---- Segerak ---- */
  const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.round(w)),height:Math.max(1,Math.round(h))});
  const jpg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',q));
  async function derive(blob,edit){ // bina semula gambar kecil dan bingkai daripada gambar penuh
    const i=await createImageBitmap(blob),W=i.width,H=i.height,o={blob,w:W,h:H,cut:null,cutT:null};
    const k=Math.min(1,480/Math.max(W,H)),t=cv(W*k,H*k);t.getContext('2d').drawImage(i,0,0,t.width,t.height);o.thumb=await jpg(t,.8);
    if(edit){const f=async(S0,q)=>{const c=cv(S0,S0),x=c.getContext('2d'),z=S0/Math.min(W,H)*edit.z;x.fillStyle='#fff';x.fillRect(0,0,S0,S0);x.drawImage(i,S0/2-edit.x*W*z,S0/2-edit.y*H*z,W*z,H*z);return jpg(c,q)};
      o.cut=await f(Math.round(Math.min(1080,Math.max(480,Math.min(W,H)/edit.z))),.86);o.cutT=await f(440,.8)}
    i.close();return o;
  }
  const wire=(n,r)=>{const{id,m,blob,thumb,cut,cutT,...d}=r;return d};
  async function push(){
    const list=(await all('out')).sort((a,b)=>(a.n==='photos')-(b.n==='photos'));
    if(list.length)await load(); // rekod mesti sekurang-kurangnya sebaru senarai
    for(let i=0;i<list.length;){
      const g=list.slice(i,i+(list[i].n==='photos'?5:40));i+=g.length;const items=[];
      for(const o of g){
        const r=S[o.n].find(x=>x.id===o.id);if(!o.del&&!r)continue;
        if(!o.del&&o.n==='photos'&&!(await api('foto?select=id&id=eq.'+r.bv)).length)
          await api('foto',{method:'POST',headers:{prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({id:r.bv,data:await b64(r.blob)})});
        items.push({id:o.id,jenis:o.n,padam:o.del,diubah:o.del?o.m:r.m,data:o.del?{}:wire(o.n,r)});
      }
      if(items.length)await rpc('tolak',{item:items});
      await rawTx(s=>g.forEach(o=>{const q=s('out').get(o.id);q.onsuccess=()=>{if(q.result?.m===o.m)s('out').delete(o.id)}}));
    }
  }
  async function pull(){
    let changed=false;
    for(;;){
      const rows=await api(`rekod?select=id,jenis,data,padam,diubah,seq&seq=gt.${S.meta.seq||0}&order=seq.asc&limit=30`);if(!rows.length)break;
      const pend=new Map((await all('out')).map(o=>[o.id,o])),ops=[];
      for(const x of rows){
        const m=+x.diubah,loc=S[x.jenis]?.find(r=>r.id===x.id);if(!S[x.jenis]||(pend.get(x.id)?.m||0)>m||(loc?.m||0)>=m)continue;
        if(x.padam){if(loc)ops.push([x.jenis,'delete',x.id]);continue}
        let r;try{r={...clean[x.jenis]({...x.data,id:x.id}),m}}catch{console.error('rekod ditolak',x.jenis);continue}
        if(x.jenis==='photos'){
          const bv=String(x.data.bv||'');if(!/^\w{1,60}$/.test(bv))continue;r.bv=bv;let blob=loc?.bv===bv?loc.blob:null;
          if(!blob){const f=(await api('foto?select=data&id=eq.'+bv))[0];if(!f)continue;blob=unb64(f.data)}
          try{Object.assign(r,await derive(blob,r.edit))}catch{continue}
        }
        ops.push([x.jenis,'put',r]);
      }
      const seq=+rows.at(-1).seq,fresh=ops.filter(o=>o[0]==='comments'&&o[1]==='put'&&o[2].dev!==S.meta.who?.dev&&o[2].created>Date.now()-12096e5&&!S.comments.some(x=>x.id===o[2].id)).map(o=>o[2].id);
      await rawTx(s=>{for(const[n,op,v]of ops){const id=v.id||v,m=v.m||Infinity,q=s('out').get(id);q.onsuccess=()=>{if(!q.result||(op==='put'&&q.result.m<=m))s(n)[op](v)}}s('meta').put({id:'seq',v:seq});if(fresh.length)s('meta').put({id:'unseen',v:[...(S.meta.unseen||[]),...fresh].slice(-300)})});
      ops.forEach(o=>o[0]==='photos'&&dropUrl(o[2].id||o[2]));changed=changed||ops.length>0;await load();
      if(rows.length<30)break;
    }
    if(changed){if(stack.length){late=true;stack.forEach(l=>l.fresh?.())}else render(true)}
  }
  let late=false;
  function sync(){
    if(!S.meta.house)return Promise.resolve();if(busy){again=true;return busy}
    set('busy');
    return busy=(async()=>{try{do{again=false;await push();await pull()}while(again);await setMeta('synced',Date.now());set('ok')}
      catch(e){if(!e.code)console.error(e);why=e.status||e.name||'';set(e.code==='AUTH'?'auth':e.code==='NET'?'wait':'err')}finally{busy=null}})();
  }
  const TXT={'':'',ok:tr('Disegerak'),busy:tr('Menyegerak…'),wait:tr('Menunggu internet'),auth:tr('Perlu log masuk semula'),err:tr('Segerak gagal, akan dicuba lagi')};
  let need=false,why=''; // need: log masuk terputus, kekal sehingga segerak berjaya semula
  const long=()=>TXT[state]+(state==='err'&&why?` (${why})`:'');
  function set(s){
    state=s;$$('[data-sync]').forEach(x=>x.textContent=label());$$('[data-sync2]').forEach(x=>x.textContent=long());
    const n=s==='auth'||(need&&s!=='ok'&&s!=='');if(n!==need){need=n;if(stack.length)late=true;else render(true)}
  }
  const banner=()=>S.meta.house&&need?`<button class="note warn" data-relogin>${ic('user')}<span><b>${tr('Perlu log masuk semula')}</b><small>${tr('Perubahan daripada pasangan tidak masuk sehingga anda log masuk.')}</small></span></button>`:'';
  const label=()=>S.meta.house&&TXT[state]?' · '+TXT[state]:'';
  const poke=()=>{if(!S.meta.house)return;clearTimeout(timer);timer=setTimeout(sync,1200)};
  function card(){
    const h=S.meta.house,me=S.meta.me,k=h&&h.kod.replace(/(.{5})/,'$1-');
    if(!h)return `<section class="set"><h2>${tr('Kongsi dengan pasangan')}</h2><p>${tr('Log masuk supaya anda berdua nampak kucing, foto dan tarikh yang sama. Tanpa log masuk, app berfungsi seperti biasa dalam telefon ini.')}</p><div class="acts" style="margin-top:14px"><button class="btn" data-signup>${tr('Daftar')}</button><button class="btn lite" data-login>${tr('Log masuk')}</button></div></section>`;
    return `<section class="set"><h2>${tr('Rumah keluarga')}</h2><p>${esc(me?.email)} · <span data-sync2>${long()}</span></p><div class="fam">${h.ahli.map(a=>`<span>${esc(a.nama)}${a.saya?` ${tr('(anda)')}`:''}</span>`).join('')}</div>
    ${h.ahli.length<2?`<p style="margin-top:14px">${tr('Beri kod ini kepada pasangan. Kod bertukar selepas digunakan.')}</p><b class="kod">${esc(k)}</b><button class="btn" data-share>${ic('share')}${tr('Hantar kod')}</button>`:''}
    <div class="acts" style="margin-top:14px">${need?`<button class="btn" data-login>${tr('Log masuk semula')}</button>`:`<button class="btn lite" data-now>${tr('Segerak sekarang')}</button>`}<button class="btn lite" data-out>${tr('Log keluar')}</button></div><button class="link" data-leave>${tr('Tinggalkan rumah ini')}</button></section>`;
  }
  function bind(){
    const on=(k,f)=>{const b=$(`[data-${k}]`,app);if(b)b.onclick=f};
    on('signup',signup);on('login',login);on('leave',leave);on('now',async()=>{await sync();render(true);toast(TXT[state]||tr('Selesai'),state!=='ok')});
    on('out',async()=>{const p=(await all('out')).length;if(await ask(tr('Log keluar?'),(p?`${tr('Ada perubahan yang belum disegerak.')} `:'')+tr('Data kekal dalam telefon ini, tetapi perubahan baru tidak dikongsi.'),tr('Log keluar')))out()});
    on('share',async()=>{const t=`${tr('Kod jemputan Buku Kucing:')} ${S.meta.house.kod.replace(/(.{5})/,'$1-')}
${location.origin+location.pathname}`;try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast(tr('Kod disalin'))}}catch(e){if(e.name!=='AbortError')toast(tr('Tidak dapat hantar. Salin kod itu sendiri.'),1)}});
    if(S.meta.house&&!need)rpc('keadaan').then(async h=>{if(!h||!S.meta.house||h.rumah!==S.meta.house.id)return;const v={id:h.rumah,kod:h.kod,ahli:h.ahli};if(JSON.stringify(v)!==JSON.stringify(S.meta.house)){await setMeta('house',v);if(location.hash==='#/tetapan'&&!stack.length)render(true)}}).catch(()=>{});
  }
  function start(){
    const t=new URLSearchParams(location.search).get('token');if(t){history.replaceState(null,'',location.pathname);setTimeout(()=>reset(t))}
    if(S.meta.house)setTimeout(sync);
    addEventListener('online',()=>sync());document.addEventListener('visibilitychange',()=>document.hidden||sync());setInterval(()=>document.hidden||stack.length||sync(),45000);
  }
  return{start,sync,poke,card,bind,label,banner,login,get late(){return late},set late(v){late=v}};
})();
