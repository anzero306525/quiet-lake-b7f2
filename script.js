// Настройки истории. В заголовках можно выделить слова тегом em.
const cfg = {
  answer: '29', music: 'assets/music.mp3', brand: 'для даши',
  intro: 'это тебе, даш',
  home: '<em>даша,</em> привет',
  welcome: 'короче, я тут кое-что сделал для тебя. но сначала давай проверим одну вещь',
  question: 'помнишь, какого числа мы познакомились?',
  hints: ['попробуй ещё разок', 'не, другое число', 'даш, ну ты точно знаешь)'],
  reveal: 'вот я обычно даты вообще не запоминаю. а эту почему-то помню',
  stories: [
    'прикинь, если бы я в тот день не написал тебе <em>«не хотите принять камшот в рот?»</em>, мы бы с тобой, может, вообще не общались)',
    'и кому бы я тогда скидывал всякую фигню со словами <em>«смотри ахахах»</em>',
    'а если серьёзно, мне с тобой легко. могу написать что угодно и не думать, <em>как это звучит</em>'
  ],
  mail: 'тут ещё кое-что. нажми на конверт',
  letter: [
    'даш, я вот пока делал этот сайт, думал, как это всё нормально написать. короче, скажу как есть',
    'мне реально нравится с тобой общаться. особенно когда начинаем с какой-то ерунды, а потом уже непонятно, как мы вообще дошли до этой темы)',
    'бывает, что за день ничего особо не произошло, а мы с тобой поболтали, посмеялись, и уже как-то получше',
    'я такое редко говорю, но я очень ценю нашу дружбу. и мне бы хотелось, чтобы мы с тобой ещё долго общались'
  ],
  signature: 'спасибо тебе за это, даш)',
  end: 'в общем, хорошо, что мы тогда всё-таки <em>познакомились</em>',
  start: 'начать', scroll: 'листай вниз', check: 'проверить', open: 'открыть письмо', secret: 'и ещё кое-что...',
  musicOn:'включить музыку', musicOff:'выключить музыку', day:'число', error:'не удалось включить музыку'
}
const $ = s=>document.querySelector(s), main=$('main'), audio=$('audio'), sound=$('#sound')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const scenes=['intro','home','quiz','answer','story1','story2','story3','mail','letter','end']
let step=0, busy=false, misses=0, burst=0
$('.brand span').textContent=cfg.brand
$('footer').innerHTML='<b></b>'.repeat(7)
audio.src=cfg.music
let context,gain,playing=false,timer
function label(){
  sound.setAttribute('aria-pressed',playing)
  sound.title=playing?cfg.musicOff:cfg.musicOn
  sound.setAttribute('aria-label',sound.title)
}
label()
sound.onclick=async()=>{
  clearTimeout(timer)
  playing=!playing
  label()
  try{
    if(!context && location.protocol!=='file:' && window.AudioContext){
      context=new AudioContext()
      gain=context.createGain()
      gain.gain.value=0
      context.createMediaElementSource(audio).connect(gain).connect(context.destination)
    }
    if(playing){
      context?.resume()
      if(!gain && audio.paused) audio.volume=0
      const promise=audio.play()
      if(gain) gain.gain.setTargetAtTime(.55,context.currentTime,.55)
      else gsap.to(audio,{volume:.55,duration:2,overwrite:true})
      await promise
    }else{
      if(gain) gain.gain.setTargetAtTime(0,context.currentTime,.14)
      else gsap.to(audio,{volume:0,duration:.7,overwrite:true})
      timer=setTimeout(()=>audio.pause(),750)
    }
  }catch{
    playing=false; label()
    const msg=document.createElement('p')
    msg.textContent=cfg.error
    sound.before(msg);setTimeout(()=>msg.remove(),3000)
  }
}
const arrow='<svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 8H24M17 1L24 8L17 15"/></svg>'
const button=(text)=>'<button class="cta">'+text+arrow+'</button>'
const title=text=>'<h2>'+text+'</h2>'
function markup(scene){
  switch(scene){
    case 'intro':return title(cfg.intro)
    case 'home':return '<h1>'+cfg.home+'</h1><p>'+cfg.welcome+'</p>'+button(cfg.start)
    case 'quiz':return '<form>'+title(cfg.question)+'<input aria-label="'+cfg.day+'" aria-describedby="hint" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="2" placeholder="··"><p id="hint" role="status"></p>'+button(cfg.check)+'</form>'
    case 'answer':return '<div class="number">'+cfg.answer+'</div>'+title(cfg.reveal)
    case 'mail':return '<button id="mail" aria-label="'+cfg.open+'"><span class="sheet"></span><span class="pocket"></span><span class="flap"></span><span class="seal">✦</span></button>'+title(cfg.mail)
    case 'letter':return '<article>'+cfg.letter.map(p=>'<p>'+p+'</p>').join('')+'<div class="signature">'+cfg.signature+'</div></article>'+button(cfg.secret)
    case 'end':return title(cfg.end)+'<div class="number">'+cfg.answer+'</div>'
    default:return title(cfg.stories[scenes.indexOf(scene)-4])
  }
}
function next(){
  if(busy||step===9)return
  busy=true
  gsap.to(deck?$('.stage'):main,{opacity:0,y:-12,filter:'blur(8px)',duration:reduced?0:.55,onComplete:()=>{step++;show()}})
}
history.scrollRestoration='manual'
let progress=0, panels=[], deck=false
let wheelTime=-1000, wheelSum=0, wheelLock=false
addEventListener('wheel',e=>{
  if(!deck||e.ctrlKey||!e.deltaY)return
  e.preventDefault()
  const now=performance.now()
  if(now-wheelTime>180){wheelSum=0;wheelLock=false}
  wheelTime=now
  if(busy||wheelLock)return
  wheelSum+=e.deltaY*(e.deltaMode?35:1)
  if(Math.abs(wheelSum)<12)return
  const target=Math.max(0,Math.min(4,Math.round(progress)+Math.sign(wheelSum)))
  wheelLock=true
  window.scrollTo({top:target*$('.stop').offsetHeight,behavior:reduced?'instant':'smooth'})
},{passive:false})
const clamp=v=>Math.min(1,Math.max(0,v))
function updateDeck(){
  if(!deck||busy)return
  const gap=$('.stop').offsetHeight
  const dest=Math.max(0,Math.min(4,scrollY/gap))
  if(dest===progress && panels[0].style.visibility)return
  progress+= (dest-progress)*(reduced?1:.24)
  if(Math.abs(dest-progress)<.002)progress=dest
  const index=Math.round(progress)
  if(step!==index+3){
    step=index+3
    document.body.dataset.scene=scenes[step]
    document.querySelectorAll('footer b').forEach((el,i)=>el.classList.toggle('on',i===step-1))
  }
  panels.forEach((el,i)=>{
    const delta=i-progress, distance=Math.abs(delta)
    const alpha=clamp(1.17-distance*2.18)
    el.style.opacity=alpha
    el.style.visibility=alpha?'visible':'hidden'
    el.inert=i!==index
    if(!reduced) el.style.transform='translateY('+delta*24+'vh) scale('+(1-distance*.09)+')'
  })
  $('.cue').style.opacity=clamp(4-progress*4)
  $('#sky').style.background='radial-gradient(ellipse at '+(50+42*Math.sin(progress*1.7))+'% '+(68+42*Math.cos(progress*1.9))+'%, hsl('+(280+20*Math.sin(progress*2))+' 31% 29%),#0b0819 78%)'
  $('#lake').style.opacity=.42*clamp(progress-3)
}
function buildDeck(){
  deck=true
  progress=0
  main.innerHTML='<div class="stage">'+scenes.slice(3,8).map(scene=>'<section class="'+scene+'">'+markup(scene)+'</section>').join('')+'<div class="cue">'+cfg.scroll+arrow+'</div></div>'+'<div class="stop"></div>'.repeat(5)
  panels=Array.from(main.querySelectorAll('section'))
  document.documentElement.classList.add('reading')
  window.scrollTo(0,0)
  updateDeck()
  if(!reduced){
    burst=performance.now()
    gsap.from('.number',{scale:.27,opacity:0,duration:1.25,ease:'power3.out'})
    gsap.from('.answer h2',{opacity:0,y:18,delay:.8,duration:.85})
  }
}
function show(){
  const scene=scenes[step]
  document.body.dataset.scene=scene
  if(deck){
    deck=false
    document.documentElement.classList.remove('reading')
    $('#sky').style.background=''
    $('#lake').style.opacity=''
  }
  main.innerHTML='<section>'+markup(scene)+'</section>'
  window.scrollTo(0,0)
  gsap.set(main,{clearProps:'all'})
  if(step===1){
    $('header').hidden=$('footer').hidden=false
    gsap.from('header,footer',{opacity:0,duration:reduced?0:1.6})
  }
  document.querySelectorAll('footer b').forEach((el,i)=>el.classList.toggle('on',i===step-1))
  busy=false
  if(step===3)buildDeck()
  const heading=deck?null:$('h1,h2')
  if(heading){
    const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT), nodes=[]
    while(walker.nextNode())nodes.push(walker.currentNode)
    for(const node of nodes){
      const parts=node.data.split(/(\s+)/).map(w=>{
        if(!w.trim())return w
        const span=document.createElement('span');span.className='word';span.textContent=w;return span
      })
      node.replaceWith(...parts)
    }
  }
  if(!reduced&&!deck){
    if(heading)gsap.from('.word',{delay:step===0?.65:.15,y:16,opacity:0,filter:'blur(6px)',stagger:.05,duration:.95,ease:'power2.out'})
    if($('.number'))gsap.from('.number',{scale:.27,opacity:0,duration:1.25,delay:step===9?1:0,ease:'power3.out'})

    if(step===8)gsap.from('article',{y:90,scale:.82,duration:.85,opacity:0})
    const extras=document.querySelectorAll('section>p,input,#mail,.cta')
    if(extras.length)gsap.from(extras,{autoAlpha:0,y:14,duration:.8,delay:.65,stagger:.18})
  }
  busy=false
  if(step===0)setTimeout(next,reduced?1800:3300)
  else if(step===2){
    const input=$('input')
    input.oninput=()=>{input.value=input.value.replace(/\D/g,'');$('#hint').textContent=''}
    $('form').onsubmit=e=>{
      e.preventDefault()
      if(input.value===cfg.answer){input.blur();next();return}
      $('#hint').textContent=cfg.hints[misses++%cfg.hints.length]
      input.focus();input.select()
      if(!reduced)gsap.fromTo(input,{x:-5},{x:5,duration:.065,repeat:5,yoyo:true,onComplete:()=>gsap.set(input,{x:0})})
    }
  }else if(deck){
    $('#mail').onclick=()=>{
      if(busy||step!==7)return
      if(reduced)return next()
      busy=true
      gsap.timeline({onComplete:()=>{busy=false;next()}})
        .to('.seal',{scale:.3,opacity:0,duration:.28})
        .to('.flap',{rotationX:180,duration:.8,ease:'power2.inOut'})
        .set('.flap',{zIndex:-1},.68)
        .to('#mail',{y:65,duration:.8},.32)
        .to('.mail h2',{opacity:0,duration:.4},.32)
        .to('.sheet',{yPercent:-85,duration:.85,ease:'power2.inOut'})
        .set('.sheet',{zIndex:2}).to('.sheet',{scale:1.35,yPercent:-55,duration:.45})
    }
  }else if($('.cta'))$('.cta').onclick=next
  const cta=$('.cta')
  if(cta&&!reduced&&matchMedia('(pointer:fine)').matches){
    cta.onpointermove=e=>{
      const r=cta.getBoundingClientRect()
      gsap.to(cta,{x:(e.clientX-r.left-r.width/2)*.11,y:(e.clientY-r.top-r.height/2)*.2,duration:.35,overwrite:'auto'})
    }
    cta.onpointerleave=()=>gsap.to(cta,{x:0,y:0,duration:.5})
  }
}
show()

// Звёзды, вспышки и объёмные фигуры с перспективной проекцией
const canvas=$('canvas'), ctx=canvas.getContext('2d')
let w,h,x=0,y=0,last=-100
const stars=Array.from({length:850},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28])
function resize(){
  w=innerWidth;h=innerHeight
  const d=Math.min(devicePixelRatio,1.6)
  canvas.width=w*d;canvas.height=h*d;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.scale(d,d)
}
resize();addEventListener('resize',resize)
if(!reduced)addEventListener('pointermove',e=>{
  x=e.clientX/w-.5;y=e.clientY/h-.5
  gsap.to('#lake',{x:-x*10,y:-y*8,duration:1.3,overwrite:true})
})
function dot(a,b,r,alpha){
  ctx.globalAlpha=Math.min(1,Math.max(0,alpha))
  ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill()
}
function sculpture(t){
  const phase=progress
  const fade=Math.min(1,phase,4-phase)
  if(fade<=0)return
  const r=Math.min(w*.46,h*.36), angle=t*.18
  ctx.save();ctx.translate(w/2+x*32,h/2+y*32)
  ctx.strokeStyle='#e6c6ff';ctx.lineWidth=.6
  for(let j=0;j<14;j++){
    ctx.beginPath()
    for(let i=0;i<=120;i++){
      const u=i*Math.PI/60,v=j*Math.PI/7
      // Каждая точка сохраняет своё место в сетке при смене формы.
      const m=clamp(phase-1),n=clamp(phase-2)
      const weights=[1-m,m-n,n]
      const mix=(a,b,c)=>a*weights[0]+b*weights[1]+c*weights[2]
      const a=mix(Math.cos(u)*Math.cos(v+angle),Math.cos(u)*1.8,(1+.22*Math.cos(v))*Math.cos(u))
      const b=mix(Math.sin(u),.5*Math.sin(2*u+angle)+.25*Math.cos(v+u*3),(1+.22*Math.cos(v))*Math.sin(u))
      const c=mix(Math.cos(u)*Math.sin(v+angle),Math.sin(v+u*3),.22*Math.sin(v)+.33*Math.sin(3*u+angle))
      const tilt=mix(.42,-.28,.7+.23*Math.sin(angle))
      const depth=c*Math.cos(tilt)+b*Math.sin(tilt),k=r/(1.3-depth*.26)
      const px=a*k,py=(b*Math.cos(tilt)-c*Math.sin(tilt))*k
      if(i%3===0){ctx.globalAlpha=fade*(.22+depth*.15);ctx.fillRect(px,py,1.6,1.6)}
      ctx.lineTo(px,py)
    }
    ctx.globalAlpha=fade*.115;ctx.stroke()
  }
  ctx.restore()
}
function draw(now){
  requestAnimationFrame(draw)
  if(now-last<32)return
  last=now
  updateDeck()
  const t=reduced?0:now/1000
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#ffe2f2'
  const n=step===9?850:w<600?105:240
  for(let i=0;i<n;i++){
    const [a,b,z,p]=stars[i]
    const X=a*w+x*z*24+Math.sin(t*.2+p)*8,Y=(b*h+h-(t*z*4)%h)%h+y*z*18
    const light=(.55+.4*Math.sin(t+p))*Math.min(1,now/1300)
    const pull=deck?Math.sin(progress*Math.PI/4)*.24:0
    dot(X+(w/2-X)*pull,Y+(h/2-Y)*pull,.35+z*z*1.1,light)
    if(z>.94)dot(X+(w/2-X)*pull,Y+(h/2-Y)*pull,4,light*.11)
  }
  if(deck)sculpture(t)
  const k=(now-burst)/2800
  if(step===3&&burst&&k<1){
    for(let i=0;i<110;i++){
      const [a,b,z,p]=stars[i],R=(.15+a)*Math.sqrt(k)*Math.min(w,h)*.6
      const X=w/2+R*Math.cos(p),Y=h/2+R*Math.sin(p)-h*.08
      dot(X,Y,2*z,(1-k)*1.5)
      if(i<4){ctx.font='20px serif';ctx.globalAlpha=.32*(1-k);ctx.fillText('♡',X,Y)}
      if(i%9===0)dot(X,Y,8*z,.24*(1-k))
    }
  }
}
requestAnimationFrame(draw)
