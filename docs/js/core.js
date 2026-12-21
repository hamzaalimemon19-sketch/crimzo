/* Crimzo core: shared helpers every game can use */

const rnd = n => Math.floor(Math.random()*n);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const store = {
  get(k,d){try{const v=localStorage.getItem('crimzo-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('crimzo-'+k,JSON.stringify(v))}catch(e){}}
};

/* ---------- Thumbnail art (SVG) ---------- */
const frame = (id, inner, a='#3d0a13', b='#0d0306') =>
  `<svg viewBox="0 0 320 200" aria-hidden="true"><defs><radialGradient id="bg-${id}" cx="70%" cy="20%" r="95%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><rect width="320" height="200" fill="url(#bg-${id})"/>${inner}</svg>`;

const CRIMZO={games:[],add(g){this.games.push(g)}};
