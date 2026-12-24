const sections=document.querySelectorAll('section')
function landscape(el,miami,dark){
 let seed=32
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const H=800*el.clientHeight/el.clientWidth
 const far=dark?'#615384':'#ec8976',mid=dark?'#393461':'#b65162',ink=dark?'#171933':'#512743',light=dark?'#ffc4ae':'#ffe4aa'
 let s=''
 const path=(d,c)=>s+='<path fill="'+c+'" d="'+d+'"/>'
 const rect=(x,y,w,h,c)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
 if(dark)for(let i=0;i<120;i++){
 const x=rand()*800,y=rand()*H*.72,r=rand()*2
 if(x<120||x>680||y<H*.17||y>H*.54)path(`M${x} ${y}l${r} -${r*3}l${r} ${r*3}l-${r} ${r*3}Z`,'#ffefeace')
 }
 const r=Math.min(46,H*.066)
 s+=`<g transform="translate(400 ${H*.135})"><circle r="${r*1.5}" fill="#fff6ce18"/><circle r="${r*2}" fill="#fff6ce0c"/>`
 if(dark)path(`M0 -${r}a${r} ${r} 0 1 0 ${r} ${r}A${r*.79} ${r*.79} 0 0 1 0 -${r}`,'#fff4cf')
 else s+=`<circle r="${r}" fill="#fff7c8"/>`
 s+='</g>'
 s+=`<g transform="translate(0 ${H*.8}) scale(1 ${H/1000})">`
 if(!miami)path('M0 -220Q100 -230 270 -145T540 -172T800 -205V200H0Z',far)
 for(let j=0;j<2;j++){
 const color=j?mid:far
 for(let x=0;x<800;){
 let w=18+rand()*44,h=25+rand()*(j?95:165)
 if(miami&&x<230)h*=.45
 rect(x,-h,w,h+4,color)
 rect(x+6,-h-9,w*.5,10,color)
 for(let y=-h+6;y<0;y+=11)for(let a=x+4;a<x+w-6;a+=9)if(rand()<.32)rect(a,y,5,4,light+'a0')
 x+=w-2
 }
 }
 if(!miami){
 path('M305 0V-165H315V-185H338V-165H348V0M325 -185L327 -250L329 -185Z',mid)
 path('M455 0V-93L477 -187L484 -94H520L540 -187L552 -93V0Z',ink)
 path('M474 -91Q490 -144 519 -91V0H474Z',ink)
 for(let x of [472,534])rect(x,-110,9,36,light)
 }
 rect(0,0,800,200,miami?mid:ink)
 for(let i=0;i<220;i++)rect(rand()*800,rand()*200,rand()*60,rand()*4,light+'44')
 path(miami?'M0 68Q160 42 310 149T800 136V200H0Z':'M0 45Q90 12 260 98T800 44V200H0Z',ink)
 function tree(x,y,k){
 s+=`<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})">`
 path('M-19 0Q25 -200 0 -350Q49 -210 16 0Z',ink)
 if(miami){
 for(let i=0;i<11;i++){
 s+=`<g transform="translate(4 -345) rotate(${i*30-230}) scale(${.65+rand()*.45})">`
 path('M0 0Q85 -97 192 41Q168 22 151 17L141 0L145 16L119 8L103 -18L110 5L88 0L74 -16L80 0Q40 -13 0 0',ink)
 s+='</g>'
 }
 }else{
 for(let i=0;i<10;i++){
 let a=rand()*300-140,b=-210-rand()*210
 path(`M10 -130Q18 ${b} ${a} ${b}Q26 ${b+30} 10 -100`,ink)
 for(let n=0;n<24;n++)s+=`<ellipse cx="${a+rand()*123-60}" cy="${b+rand()*50-25}" rx="${rand()*29+9}" ry="${rand()*18+6}" fill="${ink}"/>`
 }
 }
 s+='</g>'
 }
 if(miami){tree(668,159,.8);tree(787,160,-1.18);tree(36,94,.56)}
 else tree(42,90,.89)
 el.querySelector('svg').outerHTML=`<svg aria-hidden="true" viewBox="0 0 800 ${H}" preserveAspectRatio="none">${s}</g></svg>`
}
function tick(force=false){
 const now=new Date()
 sections.forEach((el,i)=>{
 const timeZone=['Australia/Adelaide','America/New_York'][i]
 const format=opts=>now.toLocaleString('en-US',{timeZone,...opts})
 const [t,p]=format({hour:'numeric',minute:'2-digit'}).split(' ')
 const hour=+format({hour:'numeric',hourCycle:'h23'})
 const dark=hour<6||hour>=18
 if(force||el.dataset.dark!==String(dark)){
 el.dataset.dark=dark;el.classList.toggle('night',dark)
 const badge=el.querySelector('.rain')
 el.innerHTML='<svg></svg><article><h1>'+['Adelaide','Miami'][i]+'</h1><time></time><footer></footer></article>'
 if(badge)el.append(badge)
 landscape(el,i,dark)
 }
 el.querySelector('time').innerHTML=t+'<b>'+p+'</b>'
 el.querySelector('footer').textContent=format({weekday:'long',month:'long',day:'numeric'})
 })
}
tick(true);setInterval(tick,1000);window.onresize=()=>tick(true)
const dialog=document.querySelector('dialog'),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),state=document.querySelector('#status')

const valid=k=>/^[a-f0-9]{48}$/.test(k||'')
const supplied=location.hash.slice(1)
const key=valid(supplied)?supplied:valid(localStorage.maeveRoom)?localStorage.maeveRoom:
 Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
localStorage.maeveRoom=key
window.onhashchange=()=>location.reload()

let erasing=false,active=null,last,started=false,live=false
const pending=new Map()
function draw([id,mode,points]){
 ctx.globalCompositeOperation=mode?'destination-out':'source-over'
 ctx.strokeStyle='#ffa5cf';ctx.lineWidth=mode?84:14
 ctx.lineCap=ctx.lineJoin='round';ctx.beginPath()
 for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i]*1800,points[i+1]*1800)
 if(points.length===2)ctx.lineTo(points[0]*1800+.01,points[1]*1800)
 ctx.stroke()
}

let timer,send,tail
async function connect(){
 try{
 const {initializeApp}=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js')
 const {getDatabase,ref,push,onChildAdded,onValue}=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js')
 const db=getDatabase(initializeApp({databaseURL:'https://maeveclock-78b28-default-rtdb.firebaseio.com'}))
 const room=ref(db,'boards/'+key)
 let failed=false
 const fail=()=>{failed=true;live=false;state.textContent='Unavailable';note.textContent='Unable to sync. Reload to retry.'}
 send=op=>push(room,JSON.stringify(op)).catch(fail)
 onChildAdded(room,s=>{
 try{
 const op=JSON.parse(s.val()),p=op[2]
 if(Array.isArray(p)&&p.length>=2&&p.length%2===0&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))draw(op)
 }catch{}
 },fail)
 onValue(ref(db,'.info/connected'),s=>{
 if(failed)return
 live=s.val()===true
 state.textContent=live?'Live':'Connecting'
 })
 note.textContent='Use Copy link to invite someone. Anyone with the link can draw.'
 }catch{state.textContent='Unavailable';note.textContent='Check your connection and reload.'}
}
function flush(){
 if(timer)return
 timer=setTimeout(()=>{
 timer=null;tail=null
 for(const op of pending.values())send(op)
 pending.clear()
 },65)
}

function mark(e){
 const box=canvas.getBoundingClientRect()
 const point=[(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height].map(x=>Math.round(Math.min(1,Math.max(0,x))*10000)/10000)
 const id=Date.now()+'-'+Math.random(),op=[id,+erasing,[...(last||[]),...point]]
 last=point;draw(op)
 if(key){
 if(tail && tail[1]===op[1] && op[2].length===4 && tail[2].length<500)tail[2].push(...point)
 else{tail=op;pending.set(id,op)}
 flush()
 }
}
canvas.onpointerdown=e=>{
 if(active!==null||e.button!==0||key&&!live)return
 active=e.pointerId;canvas.setPointerCapture(active);last=null;tail=null;mark(e)
}
canvas.onpointermove=e=>{if(active===e.pointerId)mark(e)}
canvas.onlostpointercapture=()=>active=null
openBoard.onclick=()=>{
 dialog.showModal()
 if(started)return
 started=true
 state.textContent='Connecting';connect()
}
back.onclick=()=>dialog.close()
erase.onclick=()=>{erasing=!erasing;erase.setAttribute('aria-pressed',erasing);erase.lastChild.textContent=erasing?'Chalk':'Erase'}
share.onclick=async()=>{
 const url=location.href.split('#')[0]+'#'+key
 try{await navigator.clipboard.writeText(url);note.textContent='Link copied. Anyone with this link can draw.'}
 catch{prompt('Copy your shared board link',url)}
}

const rainLabels=['Crafers West','Westchester'].map((name,i)=>{
 const badge=document.createElement('a')
 badge.className='rain'
 badge.href='https://open-meteo.com/'
 badge.target='_blank'
 badge.rel='noopener noreferrer'
 badge.hidden=true
 badge.textContent='☂  Raining in '+name
 badge.title='Estimated rain · Weather data by Open-Meteo'
 sections[i].append(badge)
 return badge
})
async function weather(){
 try{
 const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude=-34.99,25.75&longitude=138.68,-80.33&current=rain,showers',{signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error()
 const data=await res.json()
 rainLabels.forEach((badge,i)=>{
 const c=data[i]?.current
 badge.hidden=!(c?.rain>0||c?.showers>0)
 })
 }catch{rainLabels.forEach(b=>b.hidden=true)}
}
weather()
setInterval(weather,300000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)weather()})


