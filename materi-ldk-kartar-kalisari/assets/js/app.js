const SVGNS = "http://www.w3.org/2000/svg";
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nm = v => v === null ? '<span class="kosong">Tidak ada</span>' : v && v.trim() ? esc(v) : '<span class="kosong">Belum diisi</span>';
const ini = v => v === null ? "–" : v && v.trim() ? v.trim().split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0]).join("").toUpperCase() : "?";
function person(role, val, desc, cls, liCls){
  return `<li${liCls?` class="${liCls}"`:""}><div class="av ${cls||""}" aria-hidden="true">${ini(val)}</div><div><div class="role">${role}</div><div class="name">${nm(val)}</div>${desc?`<div class="desc">${desc}</div>`:""}</div></li>`;
}

/* ---------- Lambang ---------- */
const UNSUR = [
  {t:"Bunga teratai mulai mekar", h:`<p>Melambangkan unsur remaja yang dijiwai semangat kemasyarakatan (sosial).</p>`},
  {t:"Empat daun bagian bawah", h:`<p>Melambangkan empat fungsi Karang Taruna:</p><ol><li>Memupuk kreativitas untuk belajar bertanggung jawab.</li><li>Membina kegiatan sosial, rekreatif, edukatif, ekonomis produktif, dan kegiatan praktis lainnya.</li><li>Mengembangkan harapan dan cita-cita anak dan remaja melalui bimbingan individual maupun kelompok.</li><li>Menanamkan penghayatan dan pengamalan Pancasila.</li></ol>`},
  {t:"Tujuh daun bagian atas", h:`<p>Melambangkan tujuh unsur kepribadian yang harus dimiliki anak dan remaja.</p>`, tiles:[
    ["Taat","Takwa kepada Tuhan Yang Maha Esa"],["Tanggap","Penuh perhatian dan peka terhadap masalah"],["Tanggon","Kuat, daya tahan fisik dan mental"],["Tandas","Tegas, pasti, tidak ragu, teguh pendirian"],["Tangkas","Sigap, gesit, cepat bergerak, dinamis"],["Trampil","Mampu berkreasi dan berkarya praktis"],["Tulus","Sederhana, ikhlas, rela memberi, jujur"]]},
  {t:"Pita bawah: Karang Taruna", h:`<p>Karang = pekarangan, halaman, atau tempat. Taruna = remaja.</p><p>Secara keseluruhan berarti <b>tempat atau wadah pembinaan remaja</b>.</p>`},
  {t:"Pita atas: Aditya Karya Mahatva Yodha", h:``, after:`<p style="margin-top:16px">Secara keseluruhan berarti <b>pejuang yang berkepribadian, berpengetahuan, dan terampil</b>.</p>`, tiles:[
    ["Aditya","Cerdas, penuh pengalaman"],["Karya","Pekerjaan"],["Mahatva","Terhormat, berbudi luhur"],["Yodha","Pejuang, patriot"]]},
  {t:"Lingkaran", h:`<p>Melambangkan sebuah tameng, sebagai lambang <b>Ketahanan Nasional</b>.</p>`},
  {t:"Teratai mekar lima daun", h:`<p>Melambangkan lingkungan kehidupan masyarakat yang sejahtera merata berlandaskan Pancasila.</p>`},
  {t:"Arti warna", h:``, warna:true}
];
const WARNA = `<div class="swatch"><div class="sw-putih"><b>Putih</b>Kesucian, tidak tercela, tidak ternoda</div><div class="sw-merah"><b>Merah</b>Keberanian, sabar, tenang, dapat mengendalikan diri, tekad pantang mundur</div><div class="sw-kuning"><b>Kuning</b>Keagungan atas keluhuran budi pekerti</div></div>`;
const ul = document.getElementById("unsurList"), det = document.getElementById("unsurDetail");
function showUnsur(i){
  [...ul.querySelectorAll("button")].forEach((b,j)=>{b.setAttribute("aria-selected", j===i); b.tabIndex = j===i?0:-1;});
  const u = UNSUR[i];
  let html = `<h3>${u.t}</h3>${u.h}`;
  if(u.tiles){ html += `<p class="hint-line">Ketuk tiap kata untuk melihat artinya.</p><div class="tiles">${u.tiles.map(([w,a])=>`<button class="tile" aria-expanded="false"><strong>${w}</strong><span class="hint">Ketuk untuk arti</span><span class="hid">${a}</span></button>`).join("")}</div>`; }
  if(u.after) html += u.after;
  if(u.warna) html += WARNA;
  det.innerHTML = html;
  det.querySelectorAll(".tile").forEach(t=>t.addEventListener("click",()=>t.setAttribute("aria-expanded", t.getAttribute("aria-expanded")!=="true")));
}
UNSUR.forEach((u,i)=>{
  const li=document.createElement("li"), b=document.createElement("button");
  b.setAttribute("role","tab"); b.textContent=u.t; b.addEventListener("click",()=>showUnsur(i));
  b.addEventListener("keydown",e=>{ const n = e.key==="ArrowDown"||e.key==="ArrowRight"?1:e.key==="ArrowUp"||e.key==="ArrowLeft"?-1:0;
    if(n){e.preventDefault(); const k=(i+n+UNSUR.length)%UNSUR.length; showUnsur(k); ul.querySelectorAll("button")[k].focus();}});
  li.appendChild(b); ul.appendChild(li);
});
showUnsur(0);

/* ---------- Peta helper ---------- */
function drawMap(svg, cells, outline, labelFn, cls){
  const keys = Object.keys(cells).sort();
  keys.forEach((k,i)=>{
    const p=document.createElementNS(SVGNS,"path");
    p.setAttribute("d",cells[k].d); p.setAttribute("class","cell t"+(cells[k].t||i%3+1)+(cls?cls(k):""));
    p.setAttribute("tabindex","0"); p.setAttribute("role","button"); p.dataset.k=k;
    p.setAttribute("aria-label",labelFn(k).aria);
    svg.appendChild(p);
  });
  const o=document.createElementNS(SVGNS,"path"); o.setAttribute("d",outline); o.setAttribute("class","outline"); svg.appendChild(o);
  keys.filter(k=>cls&&cls(k).includes("kita")).forEach(k=>{const r=document.createElementNS(SVGNS,"path"); r.setAttribute("d",cells[k].d); r.setAttribute("class","ring"); svg.appendChild(r);});
  keys.forEach(k=>{
    const L=labelFn(k);
    const t=document.createElementNS(SVGNS,"text"); t.setAttribute("x",cells[k].lx); t.setAttribute("y",cells[k].ly-(L.sub?8:0));
    t.setAttribute("class","lbl"+(cells[k].n?" narrow":"")); t.dataset.k=k; t.textContent=L.main; svg.appendChild(t);
    if(L.sub){const s=document.createElementNS(SVGNS,"text"); s.setAttribute("x",cells[k].lx); s.setAttribute("y",cells[k].ly+14); s.setAttribute("class","lbl small"); s.dataset.k=k; s.textContent=L.sub; svg.appendChild(s);}
  });
}
function bindMap(svg, onPick){
  svg.querySelectorAll(".cell").forEach(p=>{
    p.addEventListener("click",()=>onPick(p.dataset.k));
    p.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onPick(p.dataset.k);}});
  });
}
function markSel(svg,k){
  svg.querySelectorAll(".cell").forEach(p=>p.classList.toggle("sel",p.dataset.k===k));
  svg.querySelectorAll(".lbl").forEach(t=>t.classList.toggle("on",t.dataset.k===k));
}

/* ---------- Pasar Rebo ---------- */
const svgPR=document.getElementById("mapPR"), panelPR=document.getElementById("panelPR");
drawMap(svgPR, GEO.pr, GEO.prOutline, k=>({main:DATA.kelurahan[k].nama, aria:"Kelurahan "+DATA.kelurahan[k].nama}), k=>k==="kalisari"?" kita":"");
function showPR(k){
  markSel(svgPR,k);
  if(!k){
    panelPR.innerHTML=`<h3>Kecamatan Pasar Rebo</h3><p class="sub">Jakarta Timur, terdiri dari 5 kelurahan</p><ul class="people">${person("Ketua Karang Taruna Kecamatan",DATA.kecamatan.ketuaKartar,"Mengoordinasikan Karang Taruna tingkat kelurahan se-Pasar Rebo.","m")}</ul><p class="status">Pilih kelurahan di denah untuk melihat ketua Karang Tarunanya.</p>`;
    return;
  }
  const kel=DATA.kelurahan[k];
  panelPR.innerHTML=`<h3>Kelurahan ${kel.nama}${k==="kalisari"?'<span class="badge">Kelurahan kita</span>':""}</h3><p class="sub">Kecamatan Pasar Rebo</p><ul class="people">${person("Ketua Karang Taruna Kelurahan "+kel.nama,kel.ketuaKartar,"","k")}${person("Ketua Karang Taruna Kecamatan",DATA.kecamatan.ketuaKartar,"","m")}</ul>`+
    (k==="kalisari"?`<a class="btn" href="#kalisari">Buka peta RW Kalisari</a> `:"")+`<button class="btn ghost" id="backPR">Lihat tingkat kecamatan</button>`;
  document.getElementById("backPR").addEventListener("click",()=>showPR(null));
}
bindMap(svgPR, showPR); showPR(null);

/* ---------- Kalisari ---------- */
const svgKal=document.getElementById("mapKal"), panelKal=document.getElementById("panelKal"), chips=document.getElementById("chipsKal");
const noUnit = k => DATA.rw[k] && DATA.rw[k].adaUnit === false;
svgKal.innerHTML = '<defs><pattern id="arsir" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="var(--paper)"/><line x1="0" y1="0" x2="0" y2="10" stroke="var(--line)" stroke-width="5"/></pattern></defs>';
drawMap(svgKal, GEO.kal, GEO.kalOutline, k=>({main:"RW "+k, sub:noUnit(k)?"belum ada unit":"", aria:"RW "+k+" Kalisari"+(noUnit(k)?", belum ada Karang Taruna Unit":"")}), k=>noUnit(k)?" nounit":"");
Object.keys(DATA.rw).sort().forEach(k=>{const b=document.createElement("button"); b.textContent=k; b.setAttribute("aria-pressed","false"); b.setAttribute("aria-label","RW "+k); b.addEventListener("click",()=>showKal(k)); chips.appendChild(b);});
function filled(){
  const vals=[DATA.kecamatan.ketuaKartar,DATA.kecamatan.tksk,...Object.values(DATA.kalisari),...Object.values(DATA.kelurahan).map(x=>x.ketuaKartar),...Object.values(DATA.rw).flatMap(r=>r.adaUnit===false?[r.ketuaRW,r.lmk]:[r.ketuaRW,r.lmk,r.ketuaKartar])];
  const ada=vals.filter(v=>v!==null); return [ada.filter(v=>v&&v.trim()).length, ada.length];
}
function showKal(k){
  markSel(svgKal,k);
  chips.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed", b.textContent===k));
  if(!k){
    const [a,n]=filled(); const nu=Object.keys(DATA.rw).filter(noUnit);
    panelKal.innerHTML=`<h3>RW di Kalisari</h3><p class="sub">${Object.keys(DATA.rw).length} RW, ${Object.values(DATA.rw).reduce((s,r)=>s+r.rt.length,0)} RT, ${Object.keys(DATA.rw).length-nu.length} Karang Taruna Unit</p><ul class="people">
      ${person("Ketua Karang Taruna Kelurahan Kalisari",DATA.kelurahan.kalisari.ketuaKartar,"Mengoordinasikan seluruh Karang Taruna Unit di Kalisari.","k")}
    </ul><p class="status">Pilih RW di denah untuk melihat Ketua RW, LMK, dan Ketua Karang Taruna Unitnya.${a<n?` Data terisi ${a} dari ${n}.`:""}</p>`;
    return;
  }
  const r=DATA.rw[k];
  panelKal.innerHTML=`<h3>RW ${k}</h3><p class="sub">Kelurahan Kalisari, ${r.rt.length} RT</p>${r.catatan?`<p class="catat">${esc(r.catatan)}</p>`:""}<ul class="people">
    ${person("Ketua RW "+k+(r.plt?" (Plt)":""),r.ketuaRW,r.adaUnit===false?"Pengurus lingkungan RW.":"Pengurus lingkungan RW, mitra utama Karang Taruna Unit.","m")}
    ${person("LMK RW "+k,r.lmk,"Wakil RW di Lembaga Musyawarah Kelurahan, penyalur aspirasi warga.","")}
    ${r.adaUnit===false?"":person("Ketua Karang Taruna Unit RW "+k,r.ketuaKartar,"","k")}
  </ul>${r.adaUnit===false?`<p class="nounit-note">RW ${k} belum memiliki Karang Taruna Unit.</p>`:""}<details class="rt"><summary>Ketua RT di RW ${k} (${r.rt.length})</summary><ol>${r.rt.map((n,i)=>`<li><span>RT ${String(i+1).padStart(3,"0")}</span>${esc(n)}</li>`).join("")}</ol></details><button class="btn ghost" id="backKal">Kembali ke ringkasan RW</button>`;
  document.getElementById("backKal").addEventListener("click",()=>showKal(null));
}
bindMap(svgKal, showKal); showKal(null);

/* ---------- Stakeholder Kalisari ---------- */
const K=DATA.kalisari;
const GRUP=[
  ["Pemerintah Kelurahan Kalisari",[
    ["Lurah Kalisari",K.lurah,"Pimpinan pemerintahan kelurahan dan pembina Karang Taruna di tingkat kelurahan.","m"],
    ["Sekretaris Kelurahan",K.sekel,"Membantu lurah dalam administrasi dan koordinasi kegiatan kelurahan.","","screen-only"],
    ["Kasi Kesra Kelurahan Kalisari",K.kasiKesra,"Kepala Seksi Kesejahteraan Rakyat. Membidangi urusan sosial di kelurahan dan menjadi penghubung kegiatan Karang Taruna dengan kelurahan.","m"]]],
  ["Karang Taruna",[
    ["Ketua Karang Taruna Kelurahan Kalisari",DATA.kelurahan.kalisari.ketuaKartar,"Memimpin Karang Taruna Kalisari dan mengoordinasikan Karang Taruna Unit di setiap RW.","k"],
    ["Ketua Karang Taruna Kecamatan Pasar Rebo",DATA.kecamatan.ketuaKartar,"Mengoordinasikan Karang Taruna di lima kelurahan se-Pasar Rebo.","k"]]],
  ["Lembaga kemasyarakatan mitra",[
    ["Ketua LMK Kelurahan Kalisari",K.ketuaLMK,"Lembaga Musyawarah Kelurahan, menampung aspirasi warga dari setiap RW.",""],
    ["Ketua TP PKK Kelurahan Kalisari",K.ketuaPKK,"Mitra kegiatan sosial kemasyarakatan, misalnya kegiatan keluarga dan posyandu.",""]]],
  ["Pendamping sosial",[
    ["TKSK Kecamatan Pasar Rebo",DATA.kecamatan.tksk,"Tenaga Kesejahteraan Sosial Kecamatan, pendamping kegiatan kesejahteraan sosial di wilayah kecamatan.",""]],"screen-only"]
];
document.getElementById("shKal").innerHTML=GRUP.map(([g,ps,gCls])=>`<div class="grp${gCls?" "+gCls:""}"><h4>${g}</h4><ul class="people">${ps.map(x=>person(...x)).join("")}</ul></div>`).join("");

document.getElementById("hukumList").innerHTML=DATA.dasarHukum.map(h=>`<div><b>${h.nomor&&h.nomor.trim()?esc(h.jenis+" "+h.nomor):`${esc(h.jenis)}<br><span class="kosong">Nomor &amp; tahun belum diisi</span>`}</b><span>tentang ${esc(h.tentang)}</span></div>`).join("");

/* ---------- Kuis ---------- */
const KUIS=[
  {q:"Kapan Karang Taruna lahir?", o:["17 Agustus 1945","26 September 1960","28 Oktober 1928","1 Juni 1965"], a:1, e:"Karang Taruna lahir 26 September 1960 di Kampung Melayu, Jakarta."},
  {q:"Di mana Karang Taruna pertama kali lahir?", o:["Kampung Melayu, Jakarta","Bandung","Yogyakarta","Kalisari, Jakarta Timur"], a:0, e:"Karang Taruna lahir di Kampung Melayu, Jakarta, lewat Experimental Project Karang Taruna."},
  {q:"Karang Taruna adalah organisasi kepemudaan yang dibentuk oleh…", o:["Pemerintah pusat","Masyarakat","Partai politik","Sekolah"], a:1, e:"Karang Taruna dibentuk oleh masyarakat sebagai wadah generasi muda: dari, oleh, dan untuk generasi muda."},
  {q:"Apa arti kata “Taruna”?", o:["Pemimpin","Pekarangan","Remaja","Pejuang"], a:2, e:"Karang berarti pekarangan atau tempat, Taruna berarti remaja."},
  {q:"Manakah yang termasuk fungsi Karang Taruna?", o:["Memungut iuran warga","Mengatur ketertiban lalu lintas","Mengelola anggaran kelurahan","Menanamkan pengertian, kesadaran, serta penghayatan dan pengamalan Pancasila"], a:3, e:"Itu salah satu dari empat fungsi Karang Taruna, yang dilambangkan empat helai daun di bagian bawah lambang."},
  {q:"Bunga teratai yang mulai mekar pada lambang melambangkan…", o:["Kesucian","Ketahanan Nasional","Unsur remaja yang dijiwai semangat kemasyarakatan (sosial)","Kemakmuran"], a:2, e:"Teratai yang mulai mekar melambangkan unsur remaja yang dijiwai semangat kemasyarakatan."},
  {q:"Tujuh daun bagian atas lambang melambangkan…", o:["Tujuh fungsi Karang Taruna","Tujuh unsur kepribadian anak dan remaja","Tujuh kelurahan","Tujuh pengurus inti"], a:1, e:"Taat, Tanggap, Tanggon, Tandas, Tangkas, Trampil, Tulus."},
  {q:"Apa arti “Aditya Karya Mahatva Yodha” pada pita atas lambang?", o:["Pemuda bersatu membangun desa","Pejuang yang berkepribadian, berpengetahuan, dan terampil","Bekerja keras untuk bangsa","Taat, tanggap, dan tangguh"], a:1, e:"Aditya = cerdas, Karya = pekerjaan, Mahatva = terhormat, Yodha = pejuang."},
  {q:"Lingkaran pada lambang Karang Taruna melambangkan…", o:["Persatuan seluruh pemuda","Tameng, lambang Ketahanan Nasional","Matahari yang bersinar","Bumi tempat berpijak"], a:1, e:"Lingkaran melambangkan tameng sebagai lambang Ketahanan Nasional."},
  {q:"Warna merah pada lambang Karang Taruna berarti…", o:["Kesucian, tidak tercela","Keagungan atas keluhuran budi pekerti","Keberanian, sabar, tenang, dan tekad pantang mundur","Kesejahteraan yang merata"], a:2, e:"Putih berarti kesucian, merah keberanian, kuning keagungan atas keluhuran budi pekerti."},
  {q:"Teratai mekar lima daun yang menjadi latar lambang melambangkan…", o:["Lima kelurahan di Pasar Rebo","Lima sila Pancasila","Lima pengurus inti","Lingkungan kehidupan masyarakat yang sejahtera merata berlandaskan Pancasila"], a:3, e:"Teratai mekar lima daun melambangkan masyarakat yang sejahtera merata berlandaskan Pancasila."},
  {q:"Dasar hukum Karang Taruna di tingkat Provinsi Jakarta adalah…", o:["Peraturan Menteri Sosial Nomor 9 Tahun 2025","Peraturan Gubernur Jakarta Nomor 81 Tahun 2021","Undang-Undang Dasar 1945","Peraturan Lurah Kalisari"], a:1, e:"Di tingkat nasional berlaku Permensos Nomor 9 Tahun 2025, di Jakarta berlaku Pergub Nomor 81 Tahun 2021."},
  {q:"Urutan jenjang Karang Taruna dari yang paling dekat dengan warga adalah…", o:["Kelurahan → Unit RW → Kecamatan","Unit RW → Kelurahan → Kecamatan","Kecamatan → Kelurahan → Unit RW","Unit RW → Kecamatan → Kelurahan"], a:1, e:"Karang Taruna Unit RW dikoordinasikan Karang Taruna Kelurahan, lalu Karang Taruna Kecamatan."},
  {q:"Siapa pencipta Mars Karang Taruna?", o:["Gunadi Said","H. Ali Sadikin","H. Gazali","Ismail Marzuki"], a:0, e:"Mars Karang Taruna diciptakan oleh Gunadi Said."},
  {q:"Kelurahan Kalisari berada di kecamatan…", o:["Ciracas","Kramat Jati","Pasar Rebo","Cipayung"], a:2, e:"Kalisari satu dari lima kelurahan di Kecamatan Pasar Rebo, bersama Gedong, Baru, Cijantung, dan Pekayon."},
  {q:"Manakah yang bukan kelurahan di Kecamatan Pasar Rebo?", o:["Gedong","Cijantung","Pekayon","Kampung Melayu"], a:3, e:"Kampung Melayu adalah tempat lahir Karang Taruna, bukan kelurahan di Pasar Rebo."},
  {q:"Berapa jumlah RW di Kelurahan Kalisari?", o:["9 RW","10 RW","11 RW","12 RW"], a:1, e:"Kalisari terdiri dari 10 RW dan 105 RT. Nomor RW 06 tidak ada."},
  {q:"Di sebelah barat, Kelurahan Kalisari berbatasan dengan…", o:["Kelurahan Pekayon","Kota Depok","Sungai Ciliwung","Kelurahan Cijantung"], a:2, e:"Barat: Sungai Ciliwung. Utara: Kampung Baru dan Cijantung. Timur: Pekayon. Selatan: Kota Depok."},
  {q:"Kantor Kelurahan Kalisari berada di wilayah…", o:["RW 01","RW 02","RW 05","RW 10"], a:1, e:"Kantor kelurahan berada di Jalan Kalisari RT 011 RW 02."},
  {q:"LMK adalah singkatan dari…", o:["Lembaga Musyawarah Kelurahan","Lembaga Masyarakat Kota","Laskar Muda Kelurahan","Lembaga Mitra Karang Taruna"], a:0, e:"LMK menampung aspirasi warga. Setiap RW punya wakil di LMK."}
];
const kuisBox=document.getElementById("kuisBox"), skor=document.getElementById("skor"); let benar=0, dijawab=0;
KUIS.forEach((k,i)=>{
  const d=document.createElement("div"); d.className="q";
  d.innerHTML=`<p>${i+1}. ${k.q}</p><div class="opts">${k.o.map((o,j)=>`<button data-j="${j}">${o}</button>`).join("")}</div><div class="fb" aria-live="polite"></div>`;
  d.querySelectorAll(".opts button").forEach(b=>b.addEventListener("click",()=>{
    const j=+b.dataset.j; d.querySelectorAll(".opts button").forEach(x=>x.disabled=true);
    d.querySelectorAll(".opts button")[k.a].classList.add("ok");
    if(j===k.a){benar++; d.querySelector(".fb").textContent="Benar. "+k.e;} else {b.classList.add("no"); d.querySelector(".fb").textContent="Belum tepat. "+k.e;}
    dijawab++; if(dijawab===KUIS.length) skor.textContent=`Skor: ${benar} dari ${KUIS.length}`;
  }));
  kuisBox.appendChild(d);
});

/* ---------- Nav aktif ---------- */
const links=[...document.querySelectorAll(".nav a")];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id));}}),{rootMargin:"-40% 0px -55% 0px"});
document.querySelectorAll("section.sec").forEach(s=>io.observe(s));
