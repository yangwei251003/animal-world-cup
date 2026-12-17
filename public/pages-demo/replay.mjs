const open=document.querySelector('#review'), view=document.querySelector('#recap')
const range=view.querySelector('input'), ctx=Object.assign(document.createElement('canvas'),{width:700,height:454}).getContext('2d')
const roll=view.querySelector('#roll')
let pitch, latest=[], goal=[], clip=[], timer
function point(obj,game){
  const {x,y}=obj.position
  return [700*x/game.width,454*y/game.height]
}
setInterval(()=>{
  const g=window.__matchGame?.pitch
  if(!g?.redTeam?.players||!g.blueTeam?.players||!g.ball?.position||!g.height||!g.width)return
  if(g!==pitch){latest=[];goal=[];pitch=g}
  const score=[g.redTeam.score||0,g.blueTeam.score||0].join(' : ')
  const frame={score,time:g.time||0,ball:point(g.ball,g),
    players:[g.redTeam,g.blueTeam].map(team=>Array.from(team.players,p=>point(p,g)))}
  const prev=latest.at(-1)
  latest.push(frame)
  if(latest.length>75)latest.shift()
  if(prev&&prev.score!==score)goal=latest.slice()
  open.disabled=latest.length<3
  open.textContent=goal.length?'进球回看':'球路回看'
},100)
function stop(){clearInterval(timer);roll.textContent='播放'}
function draw(){
  const n=Number(range.value),f=clip[n]
  ctx.fillStyle='#176250';ctx.fillRect(0,0,700,454)
  ctx.strokeStyle='#99dfbe';ctx.lineWidth=3
  ctx.strokeRect(2,2,696,450);ctx.strokeRect(0,0,350,454)
  ctx.beginPath();ctx.arc(350,227,65,0,Math.PI*2);ctx.stroke()
  ctx.beginPath()
  let pen=false
  for(const {ball:[x,y]} of clip.slice(0,n+1)){
    if(x<0||x>700||y<0||y>454){pen=false;continue}
    if(pen)ctx.lineTo(x,y)
    else ctx.moveTo(x,y)
    pen=true
  }
  ctx.strokeStyle='white';ctx.stroke()
  function dot(x,y,color,r){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fill();ctx.stroke()
  }
  f.players.forEach((list,i)=>list.forEach(([x,y])=>dot(x,y,i?'#217aff':'#e73545',11)))
  dot(...f.ball,'#ffed72',7)
  view.querySelector('img').src=ctx.canvas.toDataURL()
  view.querySelector('output').textContent=f.time.toFixed(1)+' 秒 · '+f.score+' · '+(n+1)+' / '+clip.length+(pen?'':' · 球在场外')
}
open.onclick=()=>{
  clip=(goal.length?goal:latest).slice()
  view.querySelector('b').textContent=goal.length?'最近进球':'最近球路'
  range.max=clip.length-1;range.value=range.max
  view.showModal();draw()
}
range.oninput=()=>{stop();draw()}
roll.onclick=()=>{
  if(roll.textContent==='暂停')return stop()
  if(range.value===range.max)range.value=0
  draw();roll.textContent='暂停'
  timer=setInterval(()=>{
    range.stepUp();draw()
    if(range.value===range.max)stop()
  },100)
}
view.onclose=stop
view.querySelector('#back').onclick=()=>view.close()
