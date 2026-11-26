// ภาพ 2D แบบ SVG ของชิ้นส่วน เคส ฝาข้าง และหน้าจอ
const T=(x,y,t,x2='')=>`<text x="${x}" y="${y}" text-anchor="middle" ${x2}>${t}</text>`;

// วาดพัดลมแบบ SVG
const fan=(cx,cy,r,col)=>`<circle cx="${cx}" cy="${cy}" r="${r+3}" fill="#0b0c10" stroke="#444" stroke-width="2"/><g class="spin"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none"/>${[0,72,144,216,288].map(a=>`<path d="M${cx} ${cy}q-${r*.2} -${r*.9} ${r*.3} -${r}q${r*.5} ${r*.4} -${r*.3} ${r}z" transform="rotate(${a} ${cx} ${cy})" fill="${col}"/>`).join('')}</g><circle cx="${cx}" cy="${cy}" r="${r*.2}" fill="#0b0d12" stroke="#999"/>`;

// SVG ของแต่ละชิ้นส่วน
const ART={
  mb:()=>`<rect x="150" y="40" width="300" height="280" rx="8" fill="url(#pcb)" stroke="#0a3d26" stroke-width="2"/><path d="M165 200h70v30h70M330 215v-40M165 180h60M410 55v160M430 55v230M200 300h120" stroke="#6ff0b0" stroke-opacity=".3" stroke-width="2" fill="none"/>`+[333,373].map(x=>`<rect x="${x}" y="56" width="34" height="150" fill="#10151c"/>`).join('')+[0,1,2,3,4,5].map(i=>`<circle cx="${172+i*13}" cy="214" r="5" fill="#2a2d33" stroke="#aaa"/>`).join('')+`<rect x="188" y="200" width="125" height="8" fill="url(#metal)"/><rect x="378" y="212" width="46" height="24" rx="3" fill="url(#metal)"/><rect x="420" y="55" width="22" height="130" fill="#14161c"/>`+T(300,312,'MOTHERBOARD','class="lg"'),

  cpu:()=>`<rect x="190" y="68" width="124" height="124" rx="6" fill="url(#metal)" stroke="#667" stroke-width="2"/>`+[...Array(11)].map((_,i)=>`<path d="M${200+i*10} 72v116" stroke="#6b7488" stroke-width="2"/>`).join('')+fan(252,130,44,'#3b82f6')+`<g id="dust"></g>`,

  ram:()=>[335,375].map(x=>`<rect x="${x}" y="58" width="32" height="146" rx="3" fill="#1d6b46" stroke="#0a3d26"/>`+[0,1,2,3].map(i=>`<rect x="${x+6}" y="${68+i*30}" width="20" height="22" rx="2" fill="#16181d"/>`).join('')+`<rect x="${x}" y="196" width="32" height="8" fill="url(#gold)"/><rect x="${x+9}" y="60" width="14" height="5" fill="#ffd54a"/>`).join(''),

  gpu:()=>`<rect x="170" y="245" width="272" height="58" rx="8" fill="url(#dark)" stroke="#666" stroke-width="2"/><rect x="170" y="297" width="272" height="6" fill="url(#gold)"/>`+fan(230,274,19,'#ef4444')+fan(320,274,19,'#ef4444')+`<rect x="378" y="252" width="56" height="6" rx="3" fill="#ef4444"/>`+T(404,282,'RTX','class="lg"'),

  hdd:()=>`<rect x="470" y="195" width="64" height="112" rx="5" fill="url(#metal)" stroke="#667" stroke-width="2"/><rect x="478" y="208" width="48" height="52" rx="3" fill="#f1f5f9"/>`+T(502,230,'HDD','style="font-size:11px;font-weight:700"')+T(502,246,'1TB','style="font-size:10px"')+[[476,200],[528,200],[476,300],[528,300]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="#556"/>`).join('')+`<rect x="480" y="284" width="44" height="12" fill="#1a1c22"/>`,

  psu:()=>`<path d="M110 337C110 300 150 305 150 280M135 337C135 305 175 310 175 285M160 337C160 310 200 315 200 285" stroke="#f5c542" stroke-width="5" fill="none"/><path d="M122 337C122 305 160 308 160 282" stroke="#dc2626" stroke-width="5" fill="none"/><rect x="20" y="335" width="262" height="72" rx="6" fill="url(#dark)" stroke="#666" stroke-width="2"/><circle cx="238" cy="371" r="29" fill="#0b0c10" stroke="#444"/>`+[8,16,24].map(r=>`<circle cx="238" cy="371" r="${r}" fill="none" stroke="#444"/>`).join('')+`<rect x="38" y="352" width="130" height="38" rx="3" fill="#2c313b"/>`+T(103,368,'PSU 500W','class="lg"')+T(103,382,'80+ BRONZE','style="font-size:8px;fill:#94a3b8"'),

  cable:()=>`<rect x="-52" y="352" width="60" height="48" fill="transparent"/><path d="M-24 372h-14q-10 0-10 20v30" stroke="#111" stroke-width="7" fill="none"/><rect x="-30" y="361" width="30" height="22" rx="4" fill="#222"/><rect x="0" y="366" width="9" height="4" fill="#cbd5e1"/><rect x="0" y="375" width="9" height="4" fill="#cbd5e1"/>`
};

// โครงเคสพีซี (ด้านนอก)
const BODY=`<rect width="520" height="420" rx="14" fill="url(#dark)" stroke="#666" stroke-width="3"/><rect x="10" y="10" width="500" height="400" rx="8" fill="#12141b"/><rect x="40" y="418" width="60" height="8" fill="#222"/><rect x="420" y="418" width="60" height="8" fill="#222"/>`;

// ฝาด้านข้างพร้อมสกรู
const PANEL=`<g id="panel"><rect width="520" height="420" rx="14" fill="#9fb4d8" fill-opacity=".2" stroke="#9fb4d8" stroke-width="3" pointer-events="none"/><path d="M60 10L20 410M110 10L70 410" stroke="#fff" stroke-opacity=".12" stroke-width="18" pointer-events="none"/>`+[[18,18],[502,18],[18,402],[502,402]].map(p=>`<g class="sc"><circle cx="${p[0]}" cy="${p[1]}" r="10" fill="url(#metal)" stroke="#556"/><path d="M${p[0]-6} ${p[1]}h12" stroke="#445" stroke-width="2"/></g>`).join('')+`</g>`;

// หน้าจอมอนิเตอร์แต่ละอาการ
const SCR={
  // จอดำ ไม่มีสัญญาณ
  off:'',

  // NO SIGNAL — ใช้กับ nosig และ beep
  nosig:T(703,124,'NO SIGNAL','fill="#9ca3af" style="font-size:14px"'),

  // ร้อนเกิน — แสดงอุณหภูมิ
  hot:T(703,110,'CPU 98°C','fill="#ef4444" style="font-size:24px;font-weight:700"')+T(703,136,'WARNING: OVERHEAT','fill="#fca5a5" style="font-size:11px"'),

  // จอฟ้า BSOD
  bsod:`<rect x="600" y="50" width="206" height="140" fill="#0a4fb3"/><text x="614" y="102" fill="#fff" style="font-size:38px">:(</text><text x="614" y="130" fill="#fff" style="font-size:11px">STOP: DISK_READ_ERROR</text><text x="614" y="150" fill="#cfe" style="font-size:9px">Your PC ran into a problem</text>`,

  // ซ่อมสำเร็จ
  ok:`<rect x="600" y="50" width="206" height="140" fill="#2b6cd4"/><rect x="620" y="70" width="166" height="72" rx="5" fill="#fff"/>`+T(703,102,'✔ เปิดเครื่องสำเร็จ!','fill="#16a34a" style="font-size:14px;font-weight:700"')+T(703,124,'ซ่อมเสร็จเรียบร้อย','fill="#334" style="font-size:11px"')+`<rect x="600" y="172" width="206" height="18" fill="#10224a"/><circle cx="612" cy="181" r="5" fill="#60a5fa"/><rect x="628" y="177" width="14" height="8" fill="#94a3b8"/>`,

  // เสียงดัง — แสดง waveform ข้อความ
  noise:`<rect x="600" y="50" width="206" height="140" fill="#1c1c2e"/>`+T(703,90,'🔊','style="font-size:28px"')+T(703,120,'NOISE DETECTED','fill="#facc15" style="font-size:12px;font-weight:700"')+T(703,140,'เสียงดังผิดปกติ','fill="#fde68a" style="font-size:10px"')+`<path d="M615 160 q10-12 20 0 q10 12 20 0 q10-12 20 0 q10 12 20 0 q10-12 20 0 q10 12 20 0" stroke="#facc15" stroke-width="2" fill="none"/>`,

  // รีสตาร์ทเอง
  reboot:`<rect x="600" y="50" width="206" height="140" fill="#0f172a"/>`+T(703,90,'↺','fill="#60a5fa" style="font-size:36px"')+T(703,122,'Restarting...','fill="#93c5fd" style="font-size:13px;font-weight:700"')+T(703,142,'กรุณารอสักครู่','fill="#94a3b8" style="font-size:10px"'),

  // จอดำ ไม่มีสัญญาณใด ๆ — nopost
  nopost:`<rect x="600" y="50" width="206" height="140" fill="#000"/>`+T(703,105,'_','fill="#94a3b8" style="font-size:20px"')+T(703,135,'NO POST','fill="#374151" style="font-size:11px"'),

  // จอบิดเบือน artifact
  artifact:(()=>{
    // สร้างสี่เหลี่ยมสีผิดปกติหลายอัน
    const blocks=[
      {x:600,y:50,w:206,h:140,c:'#0d0d0d'},
      {x:605,y:55,w:40,h:25,c:'#ff00ff'},{x:660,y:60,w:30,h:20,c:'#00ffff'},
      {x:620,y:90,w:50,h:15,c:'#ffff00'},{x:690,y:85,w:35,h:30,c:'#ff4500'},
      {x:607,y:115,w:25,h:20,c:'#00ff88'},{x:650,y:120,w:60,h:12,c:'#aa00ff'},
      {x:720,y:130,w:40,h:25,c:'#ff6600'},{x:610,y:145,w:80,h:10,c:'#0088ff'},
      {x:705,y:55,w:20,h:40,c:'#ffaa00'},{x:730,y:100,w:45,h:18,c:'#ff0066'},
    ];
    return blocks.map(b=>`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${b.c}"/>`).join('')+
      T(703,80,'ARTIFACT','fill="#fff" style="font-size:11px;font-weight:700"');
  })()
};

// จับคู่ sym code กับ key ใน SCR
const SYMSCR={
  off:'off',
  beep:'nosig',
  hot:'hot',
  bsod:'bsod',
  burn:'off',
  noise:'noise',
  nosig:'nosig',
  reboot:'reboot',
  nopost:'nopost',
  artifact:'artifact'
};
