import projects from '../data/projects.json'
import createDisplay from './display.js'
import frames from './assets/layout.json'

const $=selector=>document.querySelector(selector)
const compact=matchMedia('(max-width:760px)')
function fitConsole(){
  const {ratio,display,keys,lamp,wheel}=compact.matches?frames.compact:frames.wide
  const style=$('.console').style
  style.setProperty('--frame',ratio.join('/'))
  for(const [part,values] of Object.entries({screen:display,keys,led:lamp,dial:wheel})){
    values.forEach((v,i)=>style.setProperty('--'+part+'-'+'ltwh'[i],v+'%'))
  }
}
fitConsole()
compact.addEventListener('change',fitConsole)
const screenArt=createDisplay($('#monitor'),$('#budget'))
const knob=$('#dial'),story=$('#story')
const slots=6
const buttons=projects.map((p,i)=>{
  const key=document.createElement('button')
  key.innerHTML='<svg aria-hidden="true"><use href="#'+p.icon+'"/></svg><span class="full">'+p.key+'</span><span class="compact">'+p.short+'</span>'
  key.setAttribute('aria-label',p.key+' · '+p.name)
  key.onclick=()=>activate(i)
  $('#keys').append(key)
  return key
})
let current=0,firstKey=0,example=0
const slug=item=>item.label.toLowerCase().replaceAll(' ','-')
const budgetControl=$('#budget')
const params=new URLSearchParams(location.search)
function projectInfo(p){
  $('#case-name').textContent='Fireside Labs / '+(p.id==='models'?p.name:p.key)
  $('#impact').textContent=p.headline||p.result
  const note=document.createElement('small')
  note.textContent=p.note||'The diagram uses sample conversations.'
  $('#account').replaceChildren(...[p.problem,p.method,p.detail].map(content=>{
    const line=document.createElement('p')
    line.textContent=content
    return line
  }),note)
  $('#next span').textContent=projects[(current+1)%buttons.length].key
}
function demonstration(p){
  const group=$('#examples'),list=p.examples||[]
  const modeling=p.id==='models'
  group.hidden=!list.length
  $('#budget').hidden=!modeling
  $('#response-chart').hidden=!modeling
  example=0
  $('.scope').setAttribute('aria-live',!modeling&&list.length&&!screenArt.paused?'off':'polite')
  $('.sidenote').hidden=!!list.length||!story.hidden
  $('.metal span').textContent=modeling?'Sample data':list.length?'Illustration':'Selected work'
  const title=document.createElement('span')
  title.textContent=modeling?'Models':'Examples'
  const choices=list.map((item,k)=>{
    const choice=document.createElement('button')
    choice.textContent=item.label
    choice.onclick=()=>{
      $('.scope').setAttribute('aria-live','polite')
      screenArt.choose(k)
      remember()
      revealAnswer()
    }
    return choice
  })
  group.replaceChildren(title,...choices)
  screenArt.show(p.display||p.id,list,k=>{
    example=k
    if(modeling){
      $('#project').textContent=list[k].name
      $('#budget').hidden=k!==0
      $('#response-chart').hidden=k!==0
      projectInfo({...p,...list[k]})
    }
    $('#statement').textContent=list[k].action
    $('#result').textContent=list[k].result
    $('#monitor').setAttribute('aria-label',list[k].alt)
    choices.forEach((el,n)=>el.setAttribute('aria-pressed',k===n))
  })
}
function select(i){
  current=(i%buttons.length+buttons.length)%buttons.length
  const p=projects[current]
  if(current<firstKey||current>=firstKey+slots){
    firstKey=Math.min(Math.floor(current/slots)*slots,Math.max(0,projects.length-slots))
  }
  const start=firstKey
  buttons.forEach((btn,k)=>{
    btn.hidden=k<start||k>=start+slots
    btn.setAttribute('aria-pressed',k===current)
  })
  $('.console').style.setProperty('--selected',current-start)
  $('#bank').hidden=projects.length<=slots
  $('#bank').onclick=()=>activate(start+slots>=projects.length?0:start+slots)
  $('#counter').textContent=String(current+1).padStart(2,'0')+' / '+String(buttons.length).padStart(2,'0')
  $('#project').textContent=p.name
  if(!p.examples){
    $('#statement').textContent=p.action
    $('#result').textContent=p.result
    $('#monitor').setAttribute('aria-label',p.alt)
  }
  $('#read').setAttribute('aria-label',(story.hidden?'How it works, ':'Hide details, ')+p.name)
  knob.setAttribute('aria-label','Next project, '+projects[(current+1)%projects.length].name)
  demonstration(p)
  if(p.id!=='models')projectInfo(p)
}
function expand(open){
  story.hidden=!open
  $('.sidenote').hidden=open||!!projects[current].examples
  $('#read').setAttribute('aria-expanded',open)
  $('#read span').textContent=open?'Hide details':'How it works'
  $('#read').setAttribute('aria-label',(open?'Hide details, ':'How it works, ')+projects[current].name)
  $('#share-url').hidden=true
  $('#copy span').textContent='Copy link'
}
function revealAnswer(){
  const panel=$('.screen').getBoundingClientRect()
  if(panel.top<0||panel.bottom>innerHeight){
    const target=panel.height>innerHeight-28?$('.plot'):$('.screen')
    target.scrollIntoView({block:'center'})
    if(document.activeElement.matches('#examples button:focus-visible'))$('#read').focus({preventScroll:true})
  }
}
function showCase(instant=false){
  expand(true)
  story.focus({preventScroll:true})
  story.scrollIntoView({block:'start',behavior:instant?'instant':'auto'})
}
function selection(){
  const p=projects[current]
  let path=p.id
  if(p.examples)path+='/'+slug(p.examples[example])
  if(p.id==='models'&&!example&&budgetControl.value!=='55')path+='/'+budgetControl.value
  return path
}
function remember(replace=false){
  const hash=(story.hidden?'#demo/':'#case/')+selection()
  if(hash!==location.hash)history[replace?'replaceState':'pushState'](null,'',hash)
  $('#share-url').hidden=true
  $('#copy span').textContent='Copy link'
}
function activate(i,replace=false){
  select(i)
  remember(replace)
  revealAnswer()
}
function closeDetails(){
  expand(false)
  remember(true)
  $('#read').focus({preventScroll:true})
  $('.screen').scrollIntoView({block:'center'})
}
function restore(initial=false){
  const [view,...parts]=location.hash.slice(1).split('/')
  const routed=view==='case'||view==='demo'
  const previous=history.state?.selection
  const [id,variant,value]=routed?parts:(previous||'').split('/')
  const requested=id||params.get('project')
  const selected=variant||params.get('example')
  const position=projects.findIndex(p=>p.id===requested)
  expand(false)
  if(routed||initial||!view||view==='home'||previous){
    select(Math.max(0,position))
    const options=projects[current].examples
    const choice=options?.findIndex(e=>slug(e)===selected)
    if(choice>=0)screenArt.choose(choice)
    if(!current&&!example){
      budgetControl.value=value??'55'
      screenArt.allocate(+budgetControl.value)
    }
  }
  if(!routed&&view&&!previous)history.replaceState({selection:selection()},'')
  if(view==='case'&&position>=0)showCase(initial)
  else if(view==='demo'){
    if(initial)$('#console').scrollIntoView({block:'start',behavior:'instant'})
    revealAnswer()
  }
  else if(view)document.getElementById(view)?.scrollIntoView({block:'start'})
  else if(!initial)window.scrollTo({top:0})
}
$('#read').onclick=()=>{
  if(!story.hidden)return closeDetails()
  if(projects[current].examples)screenArt.choose(example)
  showCase()
  remember()
}
$('#close').onclick=closeDetails
$('#next').onclick=()=>{
  select(current+1)
  showCase()
  remember()
}
$('#copy').onclick=async()=>{
  const url=location.href
  try{
    await navigator.clipboard.writeText(url)
    if(location.href===url)$('#copy span').textContent='Copied'
  }catch{
    const field=$('#share-url')
    field.value=url
    field.hidden=false
    field.select()
  }
}
budgetControl.oninput=()=>{
  screenArt.allocate(+budgetControl.value)
  remember(true)
}
function transport(){
  const text=screenArt.paused?'Play animation':'Pause animation'
  $('#pause').setAttribute('aria-label',text)
  $('#pause').title=text
  $('#pause path').setAttribute('d',screenArt.paused?'M8 6l9 6-9 6Z':'M8 6v12M16 6v12')
}
$('#pause').onclick=()=>{
  screenArt.pause(!screenArt.paused)
  transport()
}
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',e=>{screenArt.pause(e.matches);transport()})
let dialStart=null,moved=false
knob.onpointerdown=e=>{
  if(e.button!==0)return
  knob.setPointerCapture(e.pointerId)
  dialStart={x:e.clientX,y:e.clientY,index:current}
  moved=false
}
knob.onpointermove=e=>{
  if(!dialStart)return
  const delta=Math.round(((e.clientX-dialStart.x)+(dialStart.y-e.clientY))/25)
  if(delta)moved=true
  if(moved&&current!==((dialStart.index+delta)%buttons.length+buttons.length)%buttons.length)activate(dialStart.index+delta,true)
}
knob.onpointercancel=knob.onlostpointercapture=()=>{dialStart=null}
knob.onclick=e=>{
  if(!moved||!e.detail)activate(current+1)
  moved=false
}
$('.console').onkeydown=e=>{
  if(e.target===budgetControl||e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
  e.preventDefault()
  activate(current+(e.key==='ArrowRight'?1:-1))
  if(e.target!==knob)buttons[current].focus({preventScroll:true})
}
function menu(open){
  $('#nav').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
  if(open)$('#nav a').focus({preventScroll:true})
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu')&&$('#nav').classList.contains('open'))menu(false)
})
document.addEventListener('focusin',e=>{
  if($('#nav').classList.contains('open')&&!e.target.closest('#nav,#menu'))menu(false)
})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  if($('#nav').classList.contains('open')){
    menu(false)
    $('#menu').focus({preventScroll:true})
  }else if(!story.hidden&&e.target.closest('#console'))closeDetails()
})
for(const p of projects.filter(p=>p.feature)){
  $('#work').insertAdjacentHTML('beforeend','<a href="#case/'+p.id+'"><span><small>'+p.key+'</small>'+p.feature+'</span><svg aria-hidden="true"><use href="#right"/></svg></a>')
}
$('.dots').innerHTML='<i></i>'.repeat(87)+'<i class="asked"></i>'.repeat(10)+'<i class="missed"></i>'.repeat(3)
transport()
restore(true)
window.addEventListener('hashchange',()=>restore())
$('#work').addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(link&&link.hash===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    e.preventDefault()
    showCase()
  }
})
document.fonts.ready.then(()=>{
  if(!story.hidden)story.scrollIntoView({block:'start',behavior:'instant'})
})
