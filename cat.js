// Lukisan kucing asli; corak ikut warna bulu yang dipilih.
const COATS={
  oren:{n:tr('Oren'),b:'#F7A654',d:'#DB7D2B',p:'stripe'},
  belang:{n:tr('Belang'),b:'#C9A27E',d:'#7E5A3E',p:'stripe'},
  kelabu:{n:tr('Kelabu'),b:'#A9B0C0',d:'#7C8499',p:'stripe'},
  hitam:{n:tr('Hitam'),b:'#51495E',d:'#3A3346',p:''},
  putih:{n:tr('Putih'),b:'#FFFDF9',d:'#E3D9CF',p:''},
  krim:{n:tr('Krim'),b:'#F6DDB8',d:'#DDB988',p:''},
  calico:{n:tr('Tiga warna'),b:'#FFFDF9',d:'#51495E',p:'calico'},
  tuxedo:{n:tr('Hitam putih'),b:'#51495E',d:'#3A3346',p:'tux'}
};
function catFace(coat,cls=''){
  const c=COATS[coat]||COATS.oren, dark=coat==='hitam'||coat==='tuxedo', id='h'+Math.random().toString(36).slice(2,8);
  const eye=dark?'#FFE28A':'#3B2A4A', line=dark?'#FFFDF9':'#3B2A4A', earL=coat==='calico'?'#F7A654':c.b, earR=coat==='calico'?'#51495E':c.b;
  const edge=coat==='putih'||coat==='calico'?`stroke="${coat==='putih'?c.d:'#E3D9CF'}" stroke-width="5"`:'';
  const pat={
    stripe:`<g fill="none" stroke="${c.d}" stroke-width="9" stroke-linecap="round"><path d="M100 50v22M80 54l4 17M120 54l-4 17M24 112l20 3M26 133l18-2M176 112l-20 3M174 133l-18-2"/></g>`,
    calico:`<path d="M10 40H88C92 78 70 100 14 100Z" fill="#F7A654"/><path d="M190 40H118C112 74 132 104 190 104Z" fill="#51495E"/>`,
    tux:`<path d="M100 78C92 104 52 112 50 146c0 30 100 30 100 0-2-34-42-42-50-68Z" fill="#FFFDF9"/>`
  }[c.p]||'';
  const mouth=coat==='tuxedo'?'#3B2A4A':line;
  return `<svg class="cat ${cls}" viewBox="0 0 200 190" aria-hidden="true"><defs><clipPath id="${id}"><ellipse cx="100" cy="112" rx="82" ry="68"/></clipPath></defs>
  <path d="M27 92 32 24q1-11 11-4L86 52Z" fill="${earL}" stroke="${coat==='putih'?c.d:earL}" stroke-width="6" stroke-linejoin="round"/><path d="M173 92 168 24q-1-11-11-4L114 52Z" fill="${earR}" stroke="${coat==='putih'?c.d:earR}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M40 72 43 37 67 54Z" fill="#FF9FA8" stroke="#FF9FA8" stroke-width="5" stroke-linejoin="round"/><path d="M160 72 157 37 133 54Z" fill="#FF9FA8" stroke="#FF9FA8" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="100" cy="112" rx="82" ry="68" fill="${c.b}" ${edge}/><g clip-path="url(#${id})">${pat}</g>
  <g fill="#FF8F94" opacity=".55"><ellipse cx="46" cy="134" rx="13" ry="8"/><ellipse cx="154" cy="134" rx="13" ry="8"/></g>
  <g class="eyes"><ellipse cx="66" cy="108" rx="11" ry="14" fill="${coat==='calico'?'#3B2A4A':eye}"/><ellipse cx="134" cy="108" rx="11" ry="14" fill="${coat==='calico'?'#FFE28A':eye}"/>${dark?'<ellipse cx="66" cy="109" rx="4" ry="10" fill="#2A2233"/><ellipse cx="134" cy="109" rx="4" ry="10" fill="#2A2233"/>':''}${coat==='calico'?'<ellipse cx="134" cy="109" rx="4" ry="10" fill="#2A2233"/>':''}<circle cx="70" cy="102" r="4" fill="#fff"/><circle cx="138" cy="102" r="4" fill="#fff"/></g>
  <path d="M92 125h16q4 0 1 4l-6 6q-3 3-6 0l-6-6q-3-4 1-4Z" fill="#F0707A"/>
  <path d="M100 136v5q-2 10-14 8M100 141q2 10 14 8" fill="none" stroke="${mouth}" stroke-width="4" stroke-linecap="round"/></svg>`;
}
