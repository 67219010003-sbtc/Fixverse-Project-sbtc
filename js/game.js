// ตรรกะเกมหลัก: เมนู ระดับความยาก หลายจุดเสีย คะแนน localStorage

// ============================================================
// สร้าง SVG ชิ้นส่วนในเคสพีซี (ทำครั้งเดียวตอนโหลดหน้า)
// ============================================================
$('cs').innerHTML=BODY+['mb','cpu','ram','gpu','hdd','psu','cable'].map(id=>`<g class="pt" id="g_${id}" data-id="${id}">${ART[id]()}</g>`).join('')+`<g id="smoke"></g>`+PANEL;

// ============================================================
// ตัวแปรสถานะเกม
// ============================================================
let order,idx,total,k,st,screws,tool,miss,hinted,done,spare,rs,rep,dust,ac;
let currentDiff='easy';   // ระดับที่เลือก: 'easy'|'medium'|'hard'|'all'
let fixedFaults;          // Set เก็บ index ของ fault ที่แก้แล้ว

// ============================================================
// คะแนนบันทึกใน localStorage
// ============================================================
const SCORE_KEY='fv_scores';

// โหลดคะแนนจาก localStorage
function loadScores(){
  try{return JSON.parse(localStorage.getItem(SCORE_KEY))||{easy:{done:0,score:0},medium:{done:0,score:0},hard:{done:0,score:0}};}
  catch(e){return{easy:{done:0,score:0},medium:{done:0,score:0},hard:{done:0,score:0}};}
}

// บันทึกคะแนนลง localStorage
function saveScore(diff,points){
  const s=loadScores();
  if(s[diff]){s[diff].done++;s[diff].score+=points;}
  localStorage.setItem(SCORE_KEY,JSON.stringify(s));
}

// ============================================================
// utility
// ============================================================
const say=h=>$('log').innerHTML=h;
const bad=m=>{miss++;say('<span class="bad">❌ '+m+' (−10)</span>');};

// ตรวจว่า fault ทั้งหมดแก้หมดแล้ว
const allFixed=()=>fixedFaults.size===k.faults.length;

// หา index ของ fault ที่ยังไม่แก้ตัวแรก
const firstUnfixed=()=>{for(let i=0;i<k.faults.length;i++){if(!fixedFaults.has(i))return i;}return -1;};

// ============================================================
// หน้าเมนูเลือกระดับ
// ============================================================
function showMenu(){
  $('game').hidden=true;
  $('end').hidden=true;
  $('menu').hidden=false;

  const sc=loadScores();
  // นับจำนวนเคสแต่ละระดับ
  const counts={
    easy: CASES.filter(c=>c.diff==='easy').length,
    medium:CASES.filter(c=>c.diff==='medium').length,
    hard:  CASES.filter(c=>c.diff==='hard').length,
    all:   CASES.length
  };

  $('menu').innerHTML=`
    <h2 style="margin-bottom:.5rem">🛠️ FIXVERSE</h2>
    <p style="color:var(--mut);margin-bottom:1.2rem;font-size:.9rem">เลือกระดับความยากที่ต้องการฝึก</p>
    <div class="diff-grid">
      ${['easy','medium','hard'].map(d=>`
        <button class="diff-btn" onclick="pickDiff('${d}')">
          <span style="font-size:1.5rem">${DIFF_LABEL[d]}</span><br>
          <small style="color:var(--mut)">ผ่านแล้ว ${sc[d].done}/${counts[d]} เคส · รวม ${sc[d].score} คะแนน</small>
        </button>`).join('')}
      <button class="diff-btn all-btn" onclick="pickDiff('all')">
        <span style="font-size:1.3rem">🎮 เล่นทุกด่าน</span><br>
        <small style="color:var(--mut)">รวม ${counts.all} เคส ทุกระดับ</small>
      </button>
    </div>
    <button class="diff-btn" style="margin-top:.8rem;background:transparent;border:1px solid var(--mut);color:var(--mut);font-size:.8rem" onclick="resetScores()">🗑️ รีเซ็ตคะแนนทั้งหมด</button>
  `;
}

// รีเซ็ตคะแนน (ให้ครูรีเซ็ตระหว่างทดสอบ)
function resetScores(){
  if(confirm('รีเซ็ตคะแนนทั้งหมดใช่ไหม?')){
    localStorage.removeItem(SCORE_KEY);
    showMenu();
  }
}

// เลือกระดับแล้วเริ่มเกม
function pickDiff(d){
  currentDiff=d;
  start();
}

// ============================================================
// เริ่มเกม (กรองเคสตามระดับ)
// ============================================================
function start(){
  const pool=currentDiff==='all'?[...CASES]:CASES.filter(c=>c.diff===currentDiff);
  order=pool.sort(()=>Math.random()-.5);
  idx=0;total=0;
  $('menu').hidden=true;
  $('end').hidden=true;
  $('game').hidden=false;
  load();
}

// ============================================================
// โหลดเคส
// ============================================================
function load(){
  k=order[idx];
  // สถานะชิ้นส่วน: 'in'=อยู่ในเคส, 'out'=ถอดออก, 'gone'=นำออกไปเปลี่ยน
  st={};Object.keys(N).forEach(i=>st[i]='in');
  if(k.faults.some(f=>f.part==='cable'))st.cable='out';

  screws=0;miss=0;hinted=done=false;spare=null;rs=rep=false;tool='inspect';
  fixedFaults=new Set();

  // รีเซ็ตคลาส SVG ชิ้นส่วน
  document.querySelectorAll('.pt').forEach(g=>g.classList.remove('out','gone','flash','suspicious'));
  if(st.cable==='out')$('g_cable').classList.add('out');

  // รีเซ็ตฝา/สกรู
  document.querySelectorAll('.sc').forEach(s=>s.classList.remove('gone'));
  $('panel').classList.remove('open');

  // ฝุ่น CPU — มีเมื่อ fault ใดใน faults เป็น {part:'cpu',action:'clean'}
  $('dust').innerHTML='';dust=[];
  if(k.faults.some(f=>f.part==='cpu'&&f.action==='clean')){
    for(let i=0;i<34;i++){
      const e=document.createElementNS('http://www.w3.org/2000/svg','circle');
      const x=194+Math.random()*116,y=72+Math.random()*116;
      e.setAttribute('cx',x);e.setAttribute('cy',y);e.setAttribute('r',5+Math.random()*6);
      e.setAttribute('fill','#8b8577');e.setAttribute('fill-opacity','.8');
      $('dust').appendChild(e);dust.push({x,y,e});
    }
  }

  // แสดงจอเริ่มต้น
  show('off');

  // อัปเดตข้อมูลลูกค้า
  $('who').textContent='ลูกค้า: '+k.c;
  $('say').textContent='"'+k.s+'"';

  // แสดง badge ระดับและอาการบนจอ
  $('diff-badge').textContent=DIFF_LABEL[k.diff]||'';
  $('screen-symptom').textContent=k.screen?'🖥️ '+k.screen:'';

  $('next').hidden=true;$('spare').hidden=true;$('hint').disabled=false;$('pwr').disabled=false;
  stat();tools();

  // ไฮไลต์ decoy (ชิ้นส่วนหลอก) แบบจาง ๆ — เมื่อ screws ครบแล้ว
  // (จะเพิ่ม class suspicious ตอนเปิดฝา)

  say('เริ่มจากกด ⏻ เปิดเครื่องดูอาการ แล้วคลิกสกรูทั้ง 4 ตัวเพื่อเปิดฝาเคส');
}

// ============================================================
// แถบสถิติ
// ============================================================
function stat(){$('stat').textContent='งาน '+(idx+1)+'/'+order.length+' · คะแนน '+total}

// ============================================================
// สร้างปุ่มเครื่องมือ
// ============================================================
function tools(){
  $('tools').innerHTML='';
  for(const t in TOOLS){
    const b=document.createElement('button');
    b.textContent=TOOLS[t];
    b.className=t===tool?'on':'';
    b.onclick=()=>{tool=t;tools();say(t==='clean'?'ลากเมาส์ (หรือนิ้ว) ถูบนพัดลม CPU เพื่อปัดฝุ่น':'เลือก '+TOOLS[t])};
    $('tools').appendChild(b);
  }
  $('pc').style.touchAction=tool==='clean'?'none':'auto';
}

// ============================================================
// แสดงผลบนจอมอนิเตอร์ SVG
// ============================================================
function show(s){$('scr').innerHTML=SCR[s]||'';$('led').setAttribute('fill',s==='off'?'#444':'#22c55e');$('smoke').innerHTML=''}

// ============================================================
// เสียงบีบ POST error
// ============================================================
function beep(n){
  try{
    ac=ac||new(window.AudioContext||window.webkitAudioContext)();
    for(let i=0;i<n;i++){
      const o=ac.createOscillator(),g=ac.createGain();
      o.frequency.value=880;g.gain.value=.08;
      o.connect(g);g.connect(ac.destination);
      o.start(ac.currentTime+i*.7);o.stop(ac.currentTime+i*.7+.45);
    }
  }catch(e){}
}

// ============================================================
// กดปุ่มเปิดเครื่อง
// ============================================================
function power(){
  if(done)return;

  // ตรวจว่ามีชิ้นส่วนหลุดอยู่
  if(spare||Object.keys(st).some(i=>i!=='cable'&&st[i]!=='in'))
    return say('⚠️ มีชิ้นส่วนหลุดอยู่ในเคส ประกอบให้ครบก่อนเปิดเครื่อง');

  // ตรวจสายไฟ
  if(st.cable==='out'){show('off');return say('⏻ ไม่มีอะไรเกิดขึ้น ไฟไม่เข้า')}

  // ตรวจว่าแก้ครบทุก fault หรือยัง
  if(allFixed()){
    // ซ่อมสำเร็จ!
    show('ok');beep(1);done=true;
    const g=Math.max(20,100-miss*10-(hinted?15:0));
    total+=g;
    // บันทึกคะแนนลง localStorage (ใช้ diff ของเคสนี้)
    saveScore(k.diff,g);
    stat();
    say('<span class="ok">✅ ซ่อมสำเร็จ! +'+g+' คะแนน</span><br>📘 '+k.why);
    $('next').hidden=false;
    $('next').textContent=idx+1<order.length?'งานต่อไป ▶':'ดูผลสรุป 🏆';
    $('hint').disabled=true;$('pwr').disabled=true;
    return;
  }

  // แสดงอาการปัจจุบัน
  show(SYMSCR[k.sym]);
  if(k.sym==='beep')beep(3);
  if(k.sym==='hot')setTimeout(()=>{if(!done)show('off')},1800);
  if(k.sym==='burn'){
    $('smoke').innerHTML=[0,1,2,3].map(i=>`<circle class="puff" cx="${215+i*14}" cy="325" r="14" fill="#9ca3af" style="animation-delay:${i*.6}s"/>`).join('');
    setTimeout(()=>{if(!done)$('smoke').innerHTML=''},4500);
  }

  // รายงานว่ายังมีปัญหาอะไรเหลือ
  const remaining=k.faults.filter((_,i)=>!fixedFaults.has(i));
  const remText=remaining.map(f=>`${N[f.part]} (${f.action})`).join(', ');
  say('⏻ อาการ: '+MSG[k.sym]+' — ยังไม่หาย<br>⚙️ ยังมีปัญหาอยู่: <b>'+remText+'</b>');
}

// ============================================================
// คลิกชิ้นส่วน
// ============================================================
function act(id){
  if(done)return;
  if(id!=='cable'&&screws<4)return say('🔩 เปิดฝาเคสก่อน คลิกสกรูทั้ง 4 ตัว');
  if(st[id]==='gone')return;

  const g=$('g_'+id),n=N[id];

  // ===== INSPECT =====
  if(tool==='inspect'){
    // หา fault index ที่ยังไม่แก้และ part ตรงกับที่คลิก
    const fi=k.faults.findIndex((f,i)=>f.part===id&&!fixedFaults.has(i));
    if(fi>=0){
      // พบจุดเสียจริง
      g.classList.add('flash');
      setTimeout(()=>g.classList.remove('flash'),2200);
      return say('🔍 <b>'+n+'</b>: '+F[id]+'<br><span class="bad">พบความผิดปกติ: '+k.clues[fi]+'</span>');
    }
    // ชิ้นส่วนหลอก (decoy)
    if(k.decoy&&k.decoy.includes(id)){
      return say('🔍 <b>'+n+'</b>: '+F[id]+'<br><span style="color:var(--warn,#f59e0b)">⚠️ พบความผิดปกติเล็กน้อย แต่ไม่น่าจะเป็นสาเหตุหลัก</span>');
    }
    // ปกติ
    return say('🔍 <b>'+n+'</b>: '+F[id]+'<br>สภาพปกติ');
  }

  // ห้ามถอดเมนบอร์ด
  if(id==='mb')return say('เมนบอร์ดมีชิ้นส่วนติดอยู่มาก ไม่ควรถอดทั้งแผ่น');

  // ===== CLEAN =====
  if(tool==='clean'){
    if(id==='cpu'&&dust.length)return say('🧹 ลากถูบนพัดลมเพื่อปัดฝุ่น');
    return say('ชิ้นส่วนนี้ไม่มีฝุ่นหนา');
  }

  // ===== RESEAT =====
  if(tool==='reseat'){
    if(st[id]==='in'){
      // ถอดออก
      st[id]='out';g.classList.add('out');
      say('🔌 ถอด'+n+'ออกแล้ว คลิกอีกครั้งเพื่อเสียบกลับ');
    } else {
      // เสียบกลับ
      st[id]='in';g.classList.remove('out');
      // ตรวจว่า part นี้มี fault reseat ที่ยังไม่แก้
      const fi=k.faults.findIndex((f,i)=>f.part===id&&f.action==='reseat'&&!fixedFaults.has(i));
      if(fi>=0){
        fixedFaults.add(fi);
        const all=allFixed();
        say('🔌 เสียบ'+n+'แน่นแล้ว'+( all?' ✅ แก้ครบแล้ว! ลองกด ⏻ เปิดเครื่อง':' ✔ แก้จุดนี้แล้ว ตรวจจุดอื่นต่อ'));
      } else {
        bad('เสียบ'+n+'กลับแล้ว แต่ไม่ได้ช่วยอะไร');
      }
    }
    return;
  }

  // ===== REPLACE =====
  if(tool==='replace'){
    st[id]='gone';g.classList.add('gone');
    spare=id;$('spare').hidden=false;
    $('spare').textContent='📦 ติดตั้ง '+n+' ใหม่';
    say('🔧 ถอด'+n+'เก่าออกแล้ว กดปุ่มติดตั้งอะไหล่ใหม่');
  }
}

// ============================================================
// คลิก SVG: สกรู และชิ้นส่วน
// ============================================================
$('pc').addEventListener('click',e=>{
  const s=e.target.closest('.sc');
  if(s&&!s.classList.contains('gone')){
    s.classList.add('gone');screws++;
    if(screws===4){
      $('panel').classList.add('open');
      // ไฮไลต์ decoy แบบจาง ๆ หลังเปิดฝา
      if(k.decoy)k.decoy.forEach(id=>$('g_'+id)&&$('g_'+id).classList.add('suspicious'));
      say('🔓 เปิดฝาเคสแล้ว! ใช้ 🔍 ตรวจสอบชิ้นส่วนได้เลย');
    } else {
      say('🔩 ไขสกรูออกแล้ว '+screws+'/4');
    }
    return;
  }
  const g=e.target.closest('.pt');if(g)act(g.dataset.id);
});

// ============================================================
// ลากเมาส์ปัดฝุ่น CPU
// ============================================================
$('pc').addEventListener('pointermove',e=>{
  if(tool!=='clean'||!(e.buttons&1)||!dust.length||screws<4)return;
  const p=$('pc').createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  const q=p.matrixTransform($('cs').getScreenCTM().inverse());
  dust=dust.filter(d=>Math.hypot(d.x-q.x,d.y-q.y)<26?(d.e.remove(),false):true);
  if(!dust.length){
    // ทำเครื่องหมาย fault cpu+clean ว่าแก้แล้ว
    const fi=k.faults.findIndex((f,i)=>f.part==='cpu'&&f.action==='clean'&&!fixedFaults.has(i));
    if(fi>=0){
      fixedFaults.add(fi);
      const all=allFixed();
      say('✨ ปัดฝุ่นหมดแล้ว'+( all?' ✅ แก้ครบแล้ว! ลองกด ⏻ เปิดเครื่อง':' ✔ แก้จุดนี้แล้ว ตรวจจุดอื่นต่อ'));
    } else {
      say('✨ ปัดฝุ่นหมดแล้ว ลองกด ⏻ เปิดเครื่อง');
    }
  }
});

// ============================================================
// ติดตั้งอะไหล่ใหม่
// ============================================================
$('spare').onclick=()=>{
  const id=spare;
  st[id]='in';$('g_'+id).classList.remove('gone');spare=null;$('spare').hidden=true;
  // ตรวจว่า part นี้มี fault replace ที่ยังไม่แก้
  const fi=k.faults.findIndex((f,i)=>f.part===id&&f.action==='replace'&&!fixedFaults.has(i));
  if(fi>=0){
    fixedFaults.add(fi);
    const all=allFixed();
    say('📦 ติดตั้งอะไหล่ใหม่แล้ว'+( all?' ✅ แก้ครบแล้ว! ลองกด ⏻ เปิดเครื่อง':' ✔ แก้จุดนี้แล้ว ตรวจจุดอื่นต่อ'));
  } else {
    bad('ติดตั้งอะไหล่ใหม่แล้ว แต่ชิ้นส่วนเดิมไม่ได้เสีย');
  }
};

// ============================================================
// ขอใบ้ — แสดง hint ของ fault แรกที่ยังไม่แก้
// ============================================================
$('hint').onclick=()=>{
  if(done)return;
  hinted=true;
  const fi=firstUnfixed();
  if(fi<0)return;
  const f=k.faults[fi];
  say('💡 ใบ้: อาการนี้น่าจะเกี่ยวกับ <b>'+N[f.part]+'</b> ลองเปิดเคสแล้วตรวจสอบดู ('+TOOLS[f.action]+')');
};

// ============================================================
// ปุ่มเปิดเครื่องและไปงานต่อ
// ============================================================
$('pwr').onclick=power;

$('next').onclick=()=>{
  idx++;
  if(idx<order.length)return load();
  // จบเกม — แสดงหน้าสรุป
  const m=order.length*100;
  const r=total>=m*.85?'🥇 ช่างเทพ':total>=m*.6?'🥈 ช่างฝีมือดี':'🥉 ช่างฝึกหัด';
  $('game').hidden=true;$('end').hidden=false;
  $('end').innerHTML=`
    <h2>จบเกม! ${r}</h2>
    <p>คะแนนรวม <b>${total}/${m}</b></p>
    <p style="font-size:1.2rem;color:var(--mut)">${DIFF_LABEL[currentDiff]||'🎮 ทุกด่าน'}</p>
    <div style="display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin-top:1rem">
      <button class="main" id="again">เล่นอีกครั้ง</button>
      <button class="main" id="tomenu" style="background:#334">กลับเมนู</button>
    </div>`;
  $('again').onclick=start;
  $('tomenu').onclick=showMenu;
};

// ============================================================
// เริ่มต้น — ตรวจ URL param ?diff= ก่อน แล้วแสดงเมนูหรือเข้าเกมเลย
// ============================================================
(function(){
  const params = new URLSearchParams(location.search);
  const d = params.get('diff');
  if(d && ['easy','medium','hard','all'].includes(d)){
    currentDiff = d;
    start();
  } else {
    showMenu();
  }
})();
