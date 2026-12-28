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
function tile(x,y,t,cx,cy){let px=cx+x*TW,py=cy+y*TH;
 if(t==='grass'||t==='plaza'||t==='road'||t==='flowers'){let colors=t==='road'?['#806744','#9a8052']:t==='flowers'?['#4c8a48','#639b50']:t==='plaza'?['#aaa16d','#b4aa78']:['#57934a','#4d8643'];rect(ctx,px,py,TW,TH,colors[(seed(x,y)%2)]);if(t==='road')rect(ctx,px+14,py+14,4,4,'#b79c68');if(t==='flowers'){ctx.fillStyle='#f2df82';ctx.fillRect(px+7,py+8,4,4);ctx.fillStyle='#d9a0a0';ctx.fillRect(px+21,py+20,4,4)}}
 else if(t==='water'){rect(ctx,px,py,TW,TH,'#3c7e78');ctx.fillStyle='#68aaa1';ctx.fillRect(px+(seed(x,y)%20),py+8,12,3)}
 else if(t==='tree'){rect(ctx,px,py,TW,TH,'#4d7d43');ctx.fillStyle='#365f31';ctx.fillRect(px+13,py+22,7,10);ctx.fillStyle='#3f7a38';ctx.fillRect(px+5,py+5,22,20);ctx.fillStyle='#5c9a47';ctx.fillRect(px+9,py+3,13,16)}
 else if(t==='mountain'||t==='rock'){rect(ctx,px,py,TW,TH,'#4a6848');ctx.fillStyle=t==='mountain'?'#8b9388':'#77766d';ctx.beginPath();ctx.moveTo(px+16,py+3);ctx.lineTo(px+29,py+27);ctx.lineTo(px+3,py+27);ctx.fill();ctx.fillStyle='#c8cbc0';ctx.fillRect(px+12,py+9,8,6)}
}
function drawBuilding(b,cx,cy){let px=cx+b.x*TW,py=cy+b.y*TH,w=b.w*TW,h=b.h*TH;let wall=b.t==='castle'?'#99918a':b.t==='forest'?'#8e6b4b':b.t==='mine'?'#77716a':'#b59b75';rect(ctx,px,py,w,h,'#3a3128');rect(ctx,px+4,py+4,w-8,h-8,wall);rect(ctx,px+8,py+8,w-16,12,b.t==='castle'?'#aaa29a':'#d1b37d');ctx.fillStyle='#4a3328';ctx.fillRect(px+w/2-7,py+h-15,14,15);
 if(b.t==='castle'){ctx.fillStyle='#777a82';for(let i=0;i<b.w;i+=2){rect(ctx,px+i*TW,py-5,TW,11,'#7d8586');ctx.fillStyle='#aeb1a9';ctx.fillRect(px+i*TW+4,py-5,12,5)}rect(ctx,px+w/2-13,py+h/2-10,26,18,'#4b5260');ctx.fillStyle='#d8ad57';ctx.fillRect(px+w/2-3,py+h/2-3,6,6)}
 if(b.t==='shop'||b.t==='tavern'){ctx.fillStyle='#6f3b32';for(let i=0;i<w;i+=16)ctx.fillRect(px+i,py+18,12,5)}
 if(b.t==='farm'){ctx.fillStyle='#7d4d32';ctx.fillRect(px+5,py+5,w-10,10);for(let i=0;i<5;i++){rect(ctx,px+8+i*TW,py+h-18,18,12,'#bf8e45')}}
}
function drawHuman(n,cx,cy){let px=cx+n.x*TW+16,py=cy+n.y*TH+16;let parts=n.c.split(',');let body=parts[2].split(':')[1],skin=parts[0].split(':')[1],hair=parts[1].split(':')[1];rect(ctx,px-7,py-10,14,20,skin);rect(ctx,px-8,py+7,16,13,body);rect(ctx,px-8,py-13,16,7,hair);ctx.fillStyle='#33271f';ctx.fillRect(px-6,py-5,3,3);ctx.fillRect(px+3,py-5,3,3);ctx.fillStyle='#3b2a21';ctx.fillRect(px-7,py+18,5,5);ctx.fillRect(px+2,py+18,5,5)}
function drawPlayer(){let cx=Math.floor(W/2-player.x),cy=Math.floor(H/2-player.y);let px=cx+player.x,py=cy+player.y;rect(ctx,px-8,py-11,16,22,'#d4a373');rect(ctx,px-9,py+7,18,14,'#435e69');rect(ctx,px-9,py-14,18,8,'#4b3022');ctx.fillStyle='#241d19';ctx.fillRect(px-6,py-5,3,3);ctx.fillRect(px+3,py-5,3,3);ctx.fillStyle='#d4a373';if(player.dir==='left')ctx.fillRect(px-15,py+3,7,3);if(player.dir==='right')ctx.fillRect(px+8,py+3,7,3)}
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
function openDialog(n){dialog=n;document.getElementById('dialog').style.display='block';document.getElementById('speaker').textContent=`${n.name} — ${n.role}`;document.getElementById('text').textContent=`“Boa tarde, viajante. Sou ${n.name.toLower}; trabalho como ${n.role.toLower()}. ${n.routine}. Minha amizade contigo está em ${n.friend}.”`;drawPortrait(n);n.friend=Math.min(100,n.friend+1)}
function drawPortrait(n){let p=document.getElementById('portrait'),q=p.getContext('2d');let parts=n.c.split(',');q.fillStyle='#86a269';q.fillRect(0,0,86,102);q.fillStyle=parts[0].split(':')[1];q.fillRect(18,24,50,63);q.fillStyle=parts[1].split(':')[1];q.fillRect(18,14,50,23);q.fillStyle='#4d3529';q.fillRect(30,48,5,5);q.fillRect(51,48,5,5);q.fillStyle=parts[2].split(':')[1];q.fillRect(12,70,62,32)}
function showToast(s){let t=document.getElementById('toast');t.textContent=s;t.style.display='block';clearTimeout(showToast.to);showToast.to=setTimeout(()=>t.style.display='none',1800)}
function renderInventory(){let s=document.getElementById('slots');s.innerHTML='';inventory.forEach((it,i)=>{let d=document.createElement('div');d.className='slot'+(i===0?' selected':'');d.innerHTML=`<div class="ico">${it.ico}</div><div>${it.name}</div>${it.qty?`<div class="qty">${it.qty}</div>`:''}`;s.appendChild(d)})}
function updateQuest(){document.getElementById('questText').innerHTML=questOre>=3?'Entregue o ferro ao ferreiro.<br><span style="color:#8fbf82">Concluído — fale com Marta</span>':`O ferreiro precisa de 3 ferro.<br><span style="color:#8fbf82">${questOre} / 3 minério</span>`}
function toggleInventory(){inventoryOpen=!inventoryOpen;document.getElementById('inventory').style.display=inventoryOpen?'block':'none';renderInventory()}
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventEvent; if(e.code==='KeyE'||e.code==='Enter')interact();if(e.code==='KeyI'||e.code==='Escape')toggleInventory()});addEventListener('keyup',e=>keys[e.code]=false);
let touchDir=null;document.queryAllSelector&&document.querySelectorAll('.dpad').forEach(b=>{b.addEventListener('pointerdown',()=>touchDir=b.dataset.dir);b.addEventListener('pointerup',()=>touchDir=null);b.addEventListener('pointercancel',()=>touchDir=null)});document.getElementById('actionTouch').onclick=interact;
let last=performance.now();function loop(now){let dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();let h=Math.floor(minute/60),m=Math.floor(minute%60);document.getElementById('clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');document.getElementById('season').textContent=`${seasons[season]} ${day}`;document.getElementById('gold').textContent=`◆ ${gold} moedas`;requestAnimationFrame(loop)}requestAnimationFrame(loop);