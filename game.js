const cv=document.getElementById('game'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
const mini=document.getElementById('mini');mini.id='mini';const mc=mini.getContext('2d');mc.imageSmoothingEnabled=false;
let W,H,scale=3;function resize(){W=innerWidth;H=innerHeight;cv.width=W;cv.height=H}addEventListener('resize',resize);resize();
const TW=32,TH=32,MW=70,MH=48;const world=[];
const seed=(x,y)=>((x*374761393+y*668265263)^((x+y)*1274126177))>>>0;const rnd=(x,y)=>((seed(x,y)%1000)/1000);
function waterNear(x,y){let r=Math.max(0,Math.sin(x*.12)*8+Math.sin(y*.18)*5);return x<10+r||y>MH-6-Math.cos(x*.09)*3}
for(let y=0;y<MH;y++){world[y]=[];for(let x=0;x<MW;x++){let t='grass';if(waterNear(x,y))t='water';else if(x>48&&y<15) t=rnd(x,y)>.45?'mountain':'rock';else if(rnd(x,y)>.985)t='flowers';else if(rnd(x*2,y*3)>.91)t='tree';else if(y>22&&y<27&&x>10&&x<58)t='road';world[y][x]=t}}
// Roads and landmarks
for(let x=10;x<58;x++){world[24][x]='road';world[25][x]='road'}for(let y=10;y<43;y++){world[y][34]='road';world[y][35]='road'}for(let x=30;x<39;x++){for(let y=19;y<29;y++)if(world[y][x]==='road')world[y][x]='plaza'}
const player={x:34*TW+16,y:25*TH+16,dir:'down',step:0};let keys={},dialog=null,inventoryOpen=false,gold=120,minute=390,day=1,season=0;
const seasons=['Primavera','Verão','Outono','Inverno'];const inventory=[{name:'Espada',ico:'⚔',qty:1},{name:'Minério',ico:'◆',qty:1},{name:'Sementes',ico:'✦',qty:6},{name:'Trigo',ico:'🌾',qty:3},{name:'Peixe',ico:'🐟',qty:0},{name:'Madeira',ico:'▰',qty:4},{name:'Poção',ico:'◒',qty:2},{name:'Pedra',ico:'●',qty:5},{name:'Cenoura',ico:'♠',qty:2},{name:'Ração',ico:'•',qty:1}];
let questOre=1;
const npcs=[
{name:'Marta',role:'Ferreira',x:36,y:22,c:'#b58a69,hair:#773b2b,shirt:#6c7561',routine:'No mercado',friend:18},
{name:'Aldo',role:'Fazendeiro',x:19,y:29,c:'#9bc09d,hair:#c1a15b,shirt:#8d4f39',routine:'Cuidando das lavouras',friend:12},
{name:'Elia',role:'Pescadora',x:8,y:34,c:'#d69f7b,hair:#3b2c29,shirt:#477da1',routine:'No porto',friend:9},
{name:'Sir Breno',role:'Guarda',x:34,y:18,c:'#b6a79a,hair:#4b3a31,shirt:#718fa7',routine:'Vigia da capital',friend:20},
{name:'Lady Celene',role:'Nobre',x:40,y:20,c:'#e2b391,hair:#d1bb68,shirt:#a15d83',routine:'Passeia pelo castelo',friend:5},
{name:'Tomás',role:'Lenhador',x:53,y:32,c:'#ad8061,hair:#5a3d2b,shirt:#668055',routine:'Na floresta',friend:7},
{name:'Irina',role:'Mineradora',x:58,y:10,c:'#bd8b73,hair:#302722,shirt:#7a6d60',routine:'Nas montanhas',friend:14},
{name:'Osmar',role:'Mercador',x:31,y:27,c:'#d1a27e,hair:#a59272,shirt:#9b7e42',routine:'Na feira',friend:16}
];
// Buildings: x,y,w,h,type,name
const buildings=[{x:29,y:16,w:11,h:8,t:'castle',n:'Castelo de Eldoria'},{x:19,y:20,w:7,h:5,t:'house',n:'Residência'},{x:41,y:24,w:7,h:5,t:'shop',n:'Mercado Real'},{x:32,y:31,w:8,h:6,t:'tavern',n:'Taberna do Corvo'},{x:14,y:31,w:8,h:5,t:'farm',n:'Fazenda de Aldo'},{x:48,y:37,w:8,h:5,t:'forest',n:'Casa da Floresta'},{x:54,y:12,w:7,h:5,t:'mine',n:'Mina do Norte'}];
function rect(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function tile(x,y,t,cx,cy){let px=cx+x*TW,py=cy+y*TH,r=seed(x,y)%4;
 if(t==='grass'||t==='plaza'||t==='road'||t==='flowers'){let base=t==='road'?'#a68d5a':t==='plaza'?'#b9ad78':t==='flowers'?'#70a94d':'#63a34f';rect(ctx,px,py,TW,TH,base);rect(ctx,px+(r*7)%27,py+(r*5)%24,2,2,t==='grass'?'#8bc267':'#8d7548');if(r===0){ctx.fillStyle=t==='grass'?'#4f873e':'#c0a66b';ctx.fillRect(px+5,py+8,3,5);ctx.fillRect(px+7,py+6,2,2)}if(t==='road'){rect(ctx,px+3,py+14,22,4,'#8f7548');rect(ctx,px+7,py+12,3,3,'#c2a96d');rect(ctx,px+21,py+19,3,3,'#c2a96d')}if(t==='flowers'){ctx.fillStyle=r%2?'#f1d46b':'#dba0a7';ctx.fillRect(px+8,py+9,5,5);ctx.fillStyle='#fff09a';ctx.fillRect(px+10,py+7,2,3);ctx.fillStyle=r%2?'#c9d6ef':'#e8b3c0';ctx.fillRect(px+22,py+21,5,5)}}
 else if(t==='water'){rect(ctx,px,py,TW,TH,'#4a9a9a');rect(ctx,px+(r*5),py+7,15,3,'#7bc7b6');rect(ctx,px+7,py+19,11,2,'#70b7a8');if(r===2)rect(ctx,px+21,py+12,5,2,'#3a8588')}
 else if(t==='tree'){rect(ctx,px,py,TW,TH,'#5b963f');rect(ctx,px+12,py+22,8,10,'#765438');ctx.fillStyle='#3e7835';ctx.fillRect(px+4,py+8,24,17);ctx.fillStyle='#65a84a';ctx.fillRect(px+7,py+4,18,18);ctx.fillStyle='#86bc5e';ctx.fillRect(px+9,py+3,9,7);ctx.fillStyle='#4d8e3a';ctx.fillRect(px+21,py+11,7,10)}
 else if(t==='mountain'||t==='rock'){rect(ctx,px,py,TW,TH,'#74934f');ctx.fillStyle=t==='mountain'?'#7b7d73':'#858176';ctx.beginPath();ctx.moveTo(px+16,py+2);ctx.lineTo(px+29,py+28);ctx.lineTo(px+3,py+28);ctx.fill();ctx.fillStyle='#aaa99c';ctx.beginPath();ctx.moveTo(px+16,py+2);ctx.lineTo(px+22,py+14);ctx.lineTo(px+12,py+12);ctx.fill();ctx.fillStyle='#5d6259';ctx.fillRect(px+5,py+24,22,4)}
}
function drawBuilding(b,cx,cy){let px=cx+b.x*TW,py=cy+b.y*TH,w=b.w*TW,h=b.h*TH;
 rect(ctx,px-4,py+h-2,w+8,8,'#4b6637');rect(ctx,px+8,py+h-8,w-16,12,'#d0bd91');rect(ctx,px-6,py-8,w+12,h+8,'#513929');
 let wall=b.t==='castle'?'#9b9b91':b.t==='forest'?'#9a7049':b.t==='mine'?'#77745f':'#c79b62';rect(ctx,px,py,w,h,wall);rect(ctx,px+5,py+9,w-10,h-14,'#b77e4f');
 // timber framing and roof
 ctx.fillStyle='#70472f';for(let x=px+7;x<px+w;x+=28){ctx.fillRect(x,py+7,5,h-14)}ctx.fillRect(px+4,py+10,w-8,5);
 let roof=b.t==='castle'?'#667a88':b.t==='mine'?'#5d5c52':b.t==='shop'?'#8d3e35':b.t==='tavern'?'#714132':'#a34d3f';rect(ctx,px-5,py-15,w+10,29,'#4d3428');rect(ctx,px+1,py-21,w-2,24,roof);ctx.fillStyle='#d8b07a';for(let x=px+8;x<px+w-8;x+=18)ctx.fillRect(x,py-15,10,3);
 if(b.t==='castle'){ctx.fillStyle='#7f9199';for(let i=0;i<b.w;i++){rect(ctx,px+i*TW,py-22,TW,17,'#78898f');ctx.fillStyle='#bac2ba';ctx.fillRect(px+i*TW+5,py-22,11,5)}rect(ctx,px+w/2-18,py+h/2-10,36,38,'#525a61');ctx.fillStyle='#b88a55';ctx.fillRect(px+w/2-8,py+h/2,16,28)}
 else {ctx.fillStyle='#5a3828';ctx.fillRect(px+w/2-9,py+h-28,18,28);ctx.fillStyle='#d8a75c';ctx.fillRect(px+w/2-3,py+h-20,5,5)}
 // windows
 ctx.fillStyle='#674a34';ctx.fillRect(px+24,py+38,24,20);ctx.fillRect(px+w-48,py+38,24,20);ctx.fillStyle='#a7c8b4';ctx.fillRect(px+27,py+41,18,14);ctx.fillRect(px+w-45,py+41,18,14);
 if(b.t==='farm'){ctx.fillStyle='#5c3a25';ctx.fillRect(px+6,py+54,w-12,7);for(let i=0;i<5;i++){rect(ctx,px+12+i*33,py+h-20,24,14,i%2?'#9c763a':'#c0a554')}}
}
function drawHuman(n,cx,cy){let px=cx+n.x*TW+16,py=cy+n.y*TH+16;let parts=n.c.split(',');let body=parts[2].split(':')[1],skin=parts[0].split(':')[1],hair=parts[1].split(':')[1];let walk=player.step>0&&Math.sin(player.step+n.x)>0?1:0;
 ctx.fillStyle='#263b2a55';ctx.beginPath();ctx.ellipse(px,py+21,10,4,0,0,7);ctx.fill();rect(ctx,px-8,py-10,16,22,'#563e2d');rect(ctx,px-7,py-8,14,17,skin);rect(ctx,px-8,py+7,16,13,body);rect(ctx,px-10,py-13,20,8,hair);rect(ctx,px-8,py-15,16,5,hair);ctx.fillStyle='#33271f';ctx.fillRect(px-5,py-3,3,3);ctx.fillRect(px+3,py-3,3,3);ctx.fillStyle='#2f3b2d';ctx.fillRect(px-7,py+18+walk,6,5);ctx.fillRect(px+2,py+18-walk,6,5);ctx.fillStyle='#f1c58c';ctx.fillRect(px-11,py+7,4,10);ctx.fillRect(px+7,py+7,4,10)}
function drawPlayer(){let cx=Math.floor(W/2-player.x),cy=Math.floor(H/2-player.y);let px=cx+player.x,py=cy+player.y;let walk=Math.sin(player.step)>0?1:0;
 ctx.fillStyle='#263b2a55';ctx.beginPath();ctx.ellipse(px,py+21,11,5,0,0,7);ctx.fill();rect(ctx,px-9,py-10,18,18,'#d2a06d');rect(ctx,px-10,py+6,20,16,'#4d7181');rect(ctx,px-11,py-15,22,9,'#4a3024');rect(ctx,px-9,py-17,18,5,'#654131');ctx.fillStyle='#33271f';ctx.fillRect(px-6,py-4,3,3);ctx.fillRect(px+3,py-4,3,3);ctx.fillStyle='#e6d3a0';ctx.fillRect(px-8,py+15,6,7+walk);ctx.fillRect(px+2,py+15,6,7-walk);ctx.fillStyle='#d2a06d';ctx.fillRect(px-14,py+5,5,10);ctx.fillRect(px+9,py+5,5,10);if(player.dir==='down'){}else if(player.dir==='left')ctx.fillRect(px-18,py+8,5,3);else if(player.dir==='right')ctx.fillRect(px+13,py+8,5,3)}
function collision(x,y){let tx=Math.floor(x/TW),ty=Math.floor(y/TH);if(tx<0||ty<0||tx>=MW||ty>=MH)return true;if(world[ty]?.[tx]==='water'||world[ty]?.[tx]==='mountain')return true;for(const b of buildings){if(tx>=b.x&&tx<b.x+b.w&&ty>=b.y&&ty<b.y+b.h)return true}return false}
function update(dt){if(!dialog&&!inventoryOpen){let dx=0,dy=0;if(keys.ArrowLeft||keys.KeyA||touchDir==='left')dx=-1;if(keys.ArrowRight||keys.KeyD||touchDir==='right')dx=1;if(keys.ArrowUp||keys.KeyW||touchDir==='up')dy=-1;if(keys.ArrowDown||keys.KeyS||touchDir==='down')dy=1;if(dx||dy){let speed=150*dt;if(dx)player.dir=dx<0?'left':'right';if(dy)player.dir=dy<0?'up':'down';let nx=player.x+dx*speed,ny=player.y+dy*speed;if(!collision(nx,player.y))player.x=nx;if(!collision(player.x,ny))player.y=ny;player.step+=dt*8}}
 minute+=dt*6;if(minute>=1440){minute=0;day++;if(day>28){day=1;season=(season+1)%4}}}
function draw(){let cx=Math.floor(W/2-player.x),cy=Math.floor(H/2-player.y);ctx.fillStyle='#254326';ctx.fillRect(0,0,W,H);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)tile(x,y,world[y][x],cx,cy);
 // region labels
 ctx.fillStyle='rgba(255,244,190,.9)';ctx.font='bold 11px Georgia';ctx.textAlign='center';ctx.fillText('ELDORIA',cx+34*TW+16,cy+13*TH);ctx.fillText('PORTO',cx+8*TW+16,cy+36*TH);ctx.fillText('DORNWICK',cx+20*TW,cy+29*TH);ctx.fillText('MONTANHAS CINZENTAS',cx+58*TW,cy+8*TH);ctx.textAlign='left';
 buildings.forEach(b=>drawBuilding(b,cx,cy));npcs.forEach(n=>drawHuman(n,cx,cy));drawPlayer();drawMinimap();
 // Night tint
 let hh=minute/60,night=Math.max(0,20-Math.abs(hh-12)*2)/20;ctx.fillStyle=`rgba(20,27,57,${night*.48})`;ctx.fillRect(0,0,W,H);}
function drawMinimap(){let mw=150,mh=150;mini.width=150;mini.height=150;for(let y=0;y<MH;y+=2)for(let x=0;x<MW;x+=2){let t=world[y][x];mc.fillStyle=t==='water'?'#3c7e78':(t==='road'||t==='plaza')?'#ad9a66':t==='mountain'?'#85857b':'#5d9349';mc.fillRect(x/MW*150,y/MH*150,3,3)}mc.fillStyle='#e9ca66';mc.beginPath();mc.arc(player.x/TW/MW*150,player.y/TH/MH*150,3,0,7);mc.fill();}
function interact(){if(dialog){dialog=null;document.getElementById('dialog').style.display='none';return}let best=null,bestd=999;for(const n of npcs){let d=Math.hypot(n.x*TW+16-player.x,n.y*TH+16-player.y);if(d<45&&d<bestd){best=n;bestd=d}}if(best)openDialog(best);else{let onOre=Math.abs(player.x-58*TW)<100&&Math.abs(player.y-10*TH)<100;if(onOre&&questOre<3){questOre++;inventory[1].qty++;gold+=2;showToast('Minério coletado');updateQuest()}else showToast('Nada para interagir aqui')}}
function openDialog(n){dialog=n;document.getElementById('dialog').style.display='block';document.getElementById('speaker').textContent=`${n.name} — ${n.role}`;document.getElementById('text').textContent=`“Boa tarde, viajante. Sou ${n.name.toLowerCase()}; trabalho como ${n.role.toLowerCase()}. ${n.routine}. Minha amizade contigo está em ${n.friend}.”`;drawPortrait(n);n.friend=Math.min(100,n.friend+1)}
function drawPortrait(n){let p=document.getElementById('portrait'),q=p.getContext('2d');let parts=n.c.split(',');q.fillStyle='#86a269';q.fillRect(0,0,86,102);q.fillStyle=parts[0].split(':')[1];q.fillRect(18,24,50,63);q.fillStyle=parts[1].split(':')[1];q.fillRect(18,14,50,23);q.fillStyle='#4d3529';q.fillRect(30,48,5,5);q.fillRect(51,48,5,5);q.fillStyle=parts[2].split(':')[1];q.fillRect(12,70,62,32)}
function showToast(s){let t=document.getElementById('toast');t.textContent=s;t.style.display='block';clearTimeout(showToast.to);showToast.to=setTimeout(()=>t.style.display='none',1800)}
function renderInventory(){let s=document.getElementById('slots');s.innerHTML='';inventory.forEach((it,i)=>{let d=document.createElement('div');d.className='slot'+(i===0?' selected':'');d.innerHTML=`<div class="ico">${it.ico}</div><div>${it.name}</div>${it.qty?`<div class="qty">${it.qty}</div>`:''}`;s.appendChild(d)})}
function updateQuest(){document.getElementById('questText').innerHTML=questOre>=3?'Entregue o ferro ao ferreiro.<br><span style="color:#8fbf82">Concluído — fale com Marta</span>':`O ferreiro precisa de 3 ferro.<br><span style="color:#8fbf82">${questOre} / 3 minério</span>`}
function toggleInventory(){inventoryOpen=!inventoryOpen;document.getElementById('inventory').style.display=inventoryOpen?'block':'none';renderInventory()}
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault(); if(e.code==='KeyE'||e.code==='Enter')interact();if(e.code==='KeyI'||e.code==='Escape')toggleInventory()});addEventListener('keyup',e=>keys[e.code]=false);
let touchDir=null;document.querySelectorAll('.dpad').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();touchDir=b.dataset.dir});b.addEventListener('pointerup',()=>touchDir=null);b.addEventListener('pointercancel',()=>touchDir=null);b.addEventListener('pointerleave',()=>touchDir=null)});document.getElementById('actionTouch').onclick=interact;
let last=performance.now();function loop(now){let dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();let h=Math.floor(minute/60),m=Math.floor(minute%60);document.getElementById('clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');document.getElementById('season').textContent=`${seasons[season]} ${day}`;document.getElementById('gold').textContent=`◆ ${gold} moedas`;requestAnimationFrame(loop)}requestAnimationFrame(loop);