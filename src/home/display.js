const files=import.meta.glob('./assets/*.webp',{eager:true,import:'default'})
const assets=Object.fromEntries(['chip0','chip1','chip2','matches','archive','pairs','campaigns'].map(name=>[name,files['./assets/'+name+'.webp']]))

export default function createDisplay(canvas, split){
  const ctx=canvas.getContext('2d')
  const media=matchMedia('(max-width:760px)')
  const still=matchMedia('(prefers-reduced-motion:reduce)')
  const ink='#e9eee6',muted='#bec8bf',teal='#85f1ca',orange='#ff7433',peach='#ffac6c'
  const TAU=Math.PI*2
  const clamp=v=>Math.max(0,Math.min(1,v))
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v)}
  const mod=(a,n)=>(a%n+n)%n
  const image={}
  function bitmap(name){
    if(!image[name]){
      const img=new Image()
      image[name]=img
      img.onload=()=>paint()
      img.src=assets[name]
    }
    return image[name]
  }
  let W=900,H=185,small=false,screen='calls',t=0,last=0,anim=0,visible=true,stopped=still.matches
  const line=(x,y,u,v,color,width=1)=>{
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  const curve=(points,color,width=1,fill=false)=>{
    ctx.beginPath()
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
    else{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
  }
  const box=(x,y,w,h,r,color,stroke=null,width=1)=>{
    ctx.beginPath();ctx.roundRect(x,y,w,h,r)
    if(color){ctx.fillStyle=color;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  const dot=(x,y,r,color,border)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,TAU)
    ctx.fillStyle=color;ctx.fill()
    if(border){ctx.lineWidth=1;ctx.strokeStyle=border;ctx.stroke()}
  }
  function light(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  function shade(x,y,u,v,colors){
    const g=ctx.createLinearGradient(x,y,u,v)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function label(txt,x,y,color=ink,size=small?13.4:16.2,align='center',weight=535){
    ctx.font=weight+' '+size+'px "DM Sans",Arial,sans-serif'
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color
    ctx.fillText(txt,x,y)
  }
  function asset(id,x,y,w,h=w){
    const img=bitmap(id)
    if(img.naturalWidth)ctx.drawImage(img,x-w/2,y-h/2,w,h)
  }
  function wave(x,y,w,h,color,seed){
    const n=Math.max(9,Math.floor(w/3.3)),dx=w/n
    ctx.beginPath()
    for(let k=0;k<n;k++){
      const a=k/n
      const v=.07+.41*Math.abs(Math.sin(a*5.7+seed)*Math.cos(a*11.3-.3*seed)*Math.sin(a*18.1+seed))+Math.sin(a*3.14)*.066
      ctx.moveTo(x+(k-(n-1)/2)*dx,y-v*h);ctx.lineTo(x+(k-(n-1)/2)*dx,y+v*h)
    }
    ctx.strokeStyle=color;ctx.lineWidth=dx*.59;ctx.stroke()
  }
  function check(x,y,r,color){
    curve([[x-r*.53,y],[x-r*.137,y+r*.382],[x+r*.538,y-r*.417]],color,Math.max(1.7,r*.21))
  }
  function flag(x,y,r,color){
    line(x-r*.46,y-r*.78,x-r*.46,y+r*.78,color,r*.156)
    curve([[x-r*.46,y-r*.67],[x+r*.725,y-r*.67],[x+r*.472,y-r*.222],[x+r*.718,y+r*.119],[x-r*.46,y+r*.119]],color,1,true)
  }
  function arrow(x,y,l,color=muted){
    line(x-l/2,y,x+l/2,y,color,1.5)
    curve([[x+l/2-5,y-5],[x+l/2,y],[x+l/2-5,y+5]],color,1.5)
  }
  function audio(){
    const mid=H*.51,a=small?4:9,b=small?W*.708:W*.768
    const divider=W*(small?.367:.406),bend=divider+W*.048,finish=b-W*.146
    const rise=H*(small?.247:.254)
    const spread=small?15.9:22.5
    const tile=small?39:68
    const yAt=(x,lane)=>mid+lane*rise*smooth((x-bend)/(finish-bend))
    const nodes=(start,end,lane)=>{
      const out=[]
      for(let i=0;i<=54;i++){
        const x=start+i*(end-start)/54
        out.push([x,yAt(x,lane)])
      }
      return out
    }
    const paths=[nodes(a,bend,0),nodes(bend,b,-1),nodes(bend,b,1)]
    const pitch=small?6.6:10.2
    const spacing=(b-a)/(small?4.34:6.62)
    const speed=spacing/(small?1.21:1.01),shift=t*speed
    ctx.save()
    ctx.lineCap='butt'
    for(const [thick,color] of [[spread*2+7,'#0b0f0d'],[spread*2+4,'#77817b'],[spread*2+2,'#434b45'],[spread*2-3,'#111915']])
      for(const path of paths)curve(path,color,thick)
    for(const lane of [-1,1]){
      ctx.save()
      for(let x=a+mod(shift,pitch);x<b;x+=pitch){
        if(lane===1&&x<bend)continue
        const y=yAt(x,lane),slant=(yAt(x+1,lane)-yAt(x-1,lane))/2
        const f=.75/Math.sqrt(1+slant*slant)
        const d=(spread-3)*f
        line(x+d*slant,y-d,x-d*slant,y+d,'#343e38',pitch*.8)
        line(x+d*slant-pitch*.34,y-d,x-d*slant-pitch*.34,y+d,'#626b63',1.02)
      }
      const color=lane===1?orange:teal
      curve(nodes(bend+12,b,lane),color+'91',1.7)
      ctx.setLineDash([7,21]);ctx.lineDashOffset=-shift
      curve(nodes(bend+12,b,lane),color,2.45)
      ctx.restore()
    }
    ctx.restore()
    const upper=mid-rise,lower=mid+rise
    const titleSize=small?13.4:16.4
    label(small?'Calls':'Consultation calls',small?32:93,mid-spread-(small?17:21),ink,titleSize)
    const terminalX=b+(small?14:27)
    const titleX=terminalX+(small?0:22)
    for(const lane of [-1,1]){
      const y=lane<0?upper:lower,c=lane<0?teal:peach
      const dist=mod(shift+(lane<0?spacing:0)-(b-a)+spacing*.21,spacing*2)
      const glow=Math.exp(-dist/22)
      if(glow>.02){ctx.save();ctx.globalAlpha=glow;light(terminalX,y,40,c+'77');ctx.restore()}
      if(small){
        const center=(W+b)/2+3
        if(lane===-1)check(center,y-14,11,c);else flag(center,y-14,10,c)
        label(lane===-1?'Passed':'Review',center,y+5,c,14.1,'center',640)
        label(lane===-1?'Step agreed':'No next step',center,y+21,ink,12.9)
      }else{
        dot(terminalX,y,14,c+'14',c+'88')
        if(lane===-1)check(terminalX,y,12,c);else flag(terminalX,y,10,c)
        label(lane===-1?'Meets standards':'Manager review',titleX+3,y-8,c,17.6,'left',630)
        label(lane===-1?'Next step agreed':'No next step',titleX+3,y+12,muted,14.2,'left')
      }
    }
    const k0=Math.floor(shift/spacing)
    const scan=mod(shift-(divider-a)+spacing/2,spacing)-spacing/2
    const beamHot=Math.exp(-Math.pow(scan/(tile*.47),2))
    const sy=mid-spread-(small?8:12),ey=mid+spread+(small?9:13)
    light(divider,mid,small?45:74,'#ff834136')
    box(divider-9,sy-4,18,ey-sy+8,5,'#070b0a','#747b70')
    for(let k=k0+1;k>=k0-8;k--){
      const x=a+shift-spacing*k
      const alpha=clamp((x-a)/(.42*tile))*clamp((b-x)/(.5*tile))
      if(alpha<=0)continue
      const lane=mod(k,2)===0?1:-1
      const tagged=x>=divider
      const type=!tagged?0:lane>0?2:1
      const color=[ink,teal,peach][type]
      const y=yAt(x,lane)-2
      const size=tile*(.63+.37*alpha)
      ctx.save()
      ctx.globalAlpha=alpha
      box(x-size*.44,y-size*.21+7,size*.88,size*.5,5,'#0008')
      if(type===2)light(x,y,size*.665,'#ff5e1649')
      asset('chip'+type,x,y,size,size*.675)
      wave(x,y-1,size*.655,size*.337,color,k*17+t*2.35)
      if(tagged){
        const r=small?6.8:10.8,xx=x+size*.394,yy=y-size*.253
        dot(xx,yy,r,type===2?orange:teal,'#101211')
        if(type===2)flag(xx,yy,r*.804,'#211710');else check(xx,yy,r*.95,'#152921')
      }
      ctx.restore()
    }
    const beam=small?12:19
    for(const top of [sy,ey]){
      box(divider-beam,top-5,beam*2,11,3,'#141914','#858981')
      box(divider-beam*.73,top-1.6,beam*1.46,3.2,1,peach)
    }
    ctx.save()
    ctx.globalAlpha=.45+beamHot*.55
    ctx.fillStyle=shade(divider-beam,mid,divider+beam,mid,['#ff711400','#ff781abe','#ff711400'])
    ctx.fillRect(divider-beam,sy+2,2*beam,ey-sy-4)
    line(divider,sy+2,divider,ey-2,'#ffcf8e',2.34)
    ctx.restore()
    label('AI review',divider,ey+(small?18:20),peach,titleSize)
  }
  function follow(){
    const cycle=mod(t,8.8),s=mod(cycle,4.4),done=cycle>=4.4
    const hot=done?teal:peach
    const y=H*.518,x0=small?W*.163:W*.161,x1=W*.496,x2=small?W*.849:W*.845
    const size=small?13.5:17
    const bw=small?100:206,bh=small?50:64
    const tx=x0-bw/2
    box(tx,y-bh/2,bw,bh,9,'#383f37','#818a7f')
    curve([[tx+9,y+bh/2-2],[tx+9,y+bh/2+8],[tx+21,y+bh/2-2]],'#777d72',1,true)
    label(small?'“Call me':'“Call me on Friday.”',x0,y-(small?8:1),ink,size)
    if(small)label('Friday.”',x0,y+8,ink,size)
    label(small?'Monday':'Monday · Request',x0,y-bh/2-19,muted,size-.7)
    const start=x0+bw/2+3,end=x2-(small?19:32)
    line(start,y,end,y,'#637069',1.8)
    for(let x=start+mod(t*57,13);x<end;x+=13)dot(x,y,1.9,'#e5ede2')
    const delta=small?13.6:18.5,dx=small?29:56
    const nodes=[[-2,-1,0,1,2],[-2.7,-1.35,0,1.35,2.7],[-1.65,0,1.65]]
    ctx.save()
    light(x1,y,dx*2.12,'#fb6c2726')
    for(let i=0;i<2;i++){
      const p=x1+(i-1)*dx
      for(let j=0;j<nodes[i].length;j++)for(let k=0;k<nodes[i+1].length;k++){
        const v=y+nodes[i][j]*delta,z=y+nodes[i+1][k]*delta
        line(p,v,p+dx,z,'#a9b5a658',.94)
        if((j+k)%3===1){
          const u=mod(s*1.21-i*.32+j*.17,1)
          line(p,v,p+dx,z,hot+'76',1.2)
          dot(p+dx*u,v+(z-v)*u,2.1,hot)
        }
      }
    }
    nodes.forEach((col,i)=>col.forEach((v,k)=>{
      const x=x1+(i-1)*dx,py=y+v*delta
      const weight=(1+Math.sin(t*5-k-i*1.3))/2
      dot(x,py,(small?3.3:4.4)+weight*1.35,weight>.45?hot:'#eff5dc','#151b16')
    }))
    ctx.restore()
    label(small?'CRM history':'AI checks the CRM',x1,y-2.7*delta-17,muted,size-.7)
    const note=done?'Call logged':'No call logged'
    label(note,x1,y+2.7*delta+16,hot,small?13.1:16.6)
    const q=mod(t*1.22,1),dotX=q<.5?start+(x1-dx-start)*q*2:x1+dx+(end-x1-dx)*(q*2-1)
    light(dotX,y,12,hot+'68')
    dot(dotX,y,3,hot)
    const r=small?17:28
    const bump=1+.11*Math.exp(-Math.pow((s-.24)/.175,2))
    light(x2,y,1.91*r,hot+'37')
    dot(x2,y,r*bump,'#1b241f',hot)
    if(done)check(x2,y,r*.812,teal)
    else flag(x2,y,r*.776,peach)
    label('Friday',x2,y-bh/2-19,muted,size-.7)
    label(done?'Cleared':small?'Overdue':'Follow-up due',x2,y+bh/2+19,hot,small?14.8:17.8,'center',650)
  }

  const grids={campaigns:[3,3],matches:[3,3],archive:[5,3],pairs:[2,2]}
  function shot(sheet,row,col,x,y,w,h,options={}){
    const img=bitmap(sheet)
    if(!img.naturalWidth)return
    const [nx,ny]=grids[sheet]
    const {zoom=1,focusX=.5,focusY=.5,edge,dim=0,round=5}=options
    const cw=img.naturalWidth/nx,ch=img.naturalHeight/ny
    const ratio=Math.max(w/(cw-8),h/(ch-8))*zoom
    const sw=w/ratio,sh=h/ratio
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x-w/2,y-h/2,w,h,round)
    ctx.clip()
    ctx.drawImage(img,cw*col+4+(cw-sw-8)*focusX,ch*row+4+(ch-sh-8)*focusY,sw,sh,x-w/2,y-h/2,w,h)
    if(dim>0){
      ctx.fillStyle='rgba(8,17,17,'+dim+')'
      ctx.fillRect(x-w/2,y-h/2,w,h)
    }
    ctx.restore()
    if(edge)box(x-w/2,y-h/2,w,h,round,null,edge,1.7)
  }
  function flow(x0,x1,y,hue){
    if(x1-x0<12)return
    line(x0,y,x1,y,'#81908799',1.4)
    const x=x0+mod(t*.82,1)*(x1-x0)
    light(x,y,12,hue+'5a')
    dot(x,y,2.8,hue)
    arrow(x1-5,y,10,hue)
  }
  function sweep(x,y,h){
    ctx.fillStyle=shade(x-19,y,x+5,y,['#ffd28800','#ffc57644','#ffaf68a2','#ffb86400'])
    ctx.fillRect(x-19,y,24,h)
    line(x,y,x,y+h,'#ffe3a9',1.7)
  }
  function search(){
    const row=example,labels=small?scenario.shortStages:scenario.stages
    const cy=H*.435,base=H*.91,ref=small?W*.119:W*.113
    const size=small?13.8:16.5
    const ph=small?W*.205:H*.665
    const x0=small?W*.287:W*.269,x1=small?W*.586:W*.591
    const right=small?W*.818:W*.823
    const pw=small?W*.152:H*.639
    const a=mod(t/3.7,1)
    const cols=small?3:4
    const tw=(x1-x0)/cols,th=Math.min(tw*.976,H*.342)
    const tracking=[4,-1,0,2,3,1,-2,0]
    shot('matches',row,0,ref,cy,ph,ph,{edge:'#ffd59c'})
    label(labels[0],ref,base,ink,size)
    const top=cy-th
    ctx.save()
    ctx.beginPath();ctx.roundRect(x0,top,x1-x0,2*th,4);ctx.clip()
    const scan=x0+(x1-x0)*(.5-.49*Math.cos(a*TAU))
    for(let j=0;j<2;j++)for(let i=0;i<cols;i++){
      const ix=tracking[j*4+i]
      const u=x0+tw*(i+.5),y=top+th*(j+.5)
      const on=ix<0&&Math.abs(scan-u)<tw*.94
      if(i===3&&j===1){
        box(u-tw/2+2,y-th/2+2,tw-4,th-4,3,'#ffffff0a','#e2ddca30')
        for(const n of [-1,0,1])dot(u+n*9,y,2.5,muted)
      }else shot(ix<0?'matches':'archive',row,Math.abs(ix),u,y,tw-4,th-4,{round:3,dim:on?0:.175,edge:on?peach:null})
    }
    sweep(scan,top,2*th)
    ctx.restore()
    label(labels[1],(x0+x1)/2,base,ink,size)
    const gap=small?3.8:6
    flow(ref+ph/2+gap,x0-gap,cy,peach)
    flow(x1+gap,right-pw-gap*1.45,cy,teal)
    for(const k of [0,1]){
      const dx=right+(k-.5)*(pw+gap)
      const y=cy+(small?(k?10:-10):0)
      const r=small?7.8:11
      const glow=.5+.5*Math.cos((a-.22-k*.43)*TAU)
      shot('matches',row,k+1,dx,y,pw,pw,{edge:glow>.54?teal:'#68a08b'})
      if(scenario.records){
        const labelSize=small?11.9:15.5
        const height=labelSize*1.38
        const top=y+pw/2-height-1
        box(dx-pw/2+1,top,pw-2,height,[0,0,4,4],'#0b1f19df')
        label(scenario.records[k],dx,top+height*.51,ink,labelSize,'center',670)
      }
      const u=dx+pw/2-r*.56,v=y-pw/2+r*.56
      light(u,v,r*2,'#76ffcf36')
      dot(u,v,r,'#123729',teal)
      if(row===0)check(u,v,r*.963,teal)
      else{
        const s=r*.463
        line(u-s,v+s,u+s,v-s,teal,1.5)
        curve([[u-s,v-s],[u+s,v-s],[u+s,v+s]],teal,1.5)
      }
    }
    label(labels[2],right,base,teal,size)
  }
  function guides(x,y,w,h,at,alpha){
    ctx.save()
    ctx.globalAlpha=alpha
    for(const j of [-1,1])for(const k of [-1,1]){
      const dx=x+j*w*.442,dy=y+k*h*.438
      curve([[dx-j*w*.094,dy],[dx,dy],[dx,dy-k*h*.094]],'#fffde9',1.6)
    }
    ctx.setLineDash([3,3])
    line(x-w*.442,at,x+w*.442,at,'#fffcebde',1.2)
    ctx.restore()
  }
  function pair(){
    const row=example,cy=H*.436,base=H*.914
    const phase=mod(t/5.62,1)
    const progress=smooth((phase-.018)/.6)*(rotate?1:1-smooth((phase-.84)/.16))
    const size=small?14.1:16.2
    const w=small?Math.min(W*.41,H*.749):Math.min(W*.163,H*.704)
    const gap=small?12:8
    const from=small?0:W*.195,to=small?W*.5:W*.804
    const stop=cy+(row===0?-.008:.002)*w
    for(let i=0;i<2;i++){
      const offset=(i-.5)*(w+gap)
      const initial=i?1.65:1.145
      const final=row===0?(i?1.011:1.012):1.005
      const fx=row===0?(i?.29:.79):(i?.73:.23),fy=i?.28:.76
      if(!small)shot('pairs',row,i,from+offset,cy,w,w,{zoom:initial,focusX:fx,focusY:fy,dim:i?.22:0})
      const u=to+offset
      const z=initial+(final-initial)*progress
      const x=fx+(i?0:1-fx)*progress
      shot('pairs',row,i,u,cy,w,w,{zoom:z,focusX:x,focusY:fy,dim:i?.22*(1-progress):0,edge:progress>.97?teal:null})
      guides(u,cy,w,w,stop,.3+progress*.58)
    }
    if(small){
      label(scenario.shortStages[0],to-(w+gap)/2,base,ink,size)
      label(scenario.shortStages[1],to+(w+gap)/2,base,teal,size)
    }else{
      const c=W*.5
      const radius=24
      flow(from+w+13,c-radius-8,cy,peach)
      flow(c+radius+8,to-w-13,cy,teal)
      dot(c,cy,radius+2,'#19251d','#718a78')
      ctx.save()
      ctx.translate(c,cy)
      ctx.rotate((1-progress)*Math.PI/2)
      for(let j=0;j<4;j++){
        ctx.rotate(TAU/4)
        curve([[radius*.25,-radius*.67],[radius*.67,-radius*.67],[radius*.67,-radius*.25]],progress>.97?teal:peach,2)
      }
      ctx.restore()
      if(progress>.97)check(c,cy,13,teal)
      else dot(c,cy,3.4,peach)
      label(scenario.stages[0],from,base,ink,size)
      label(scenario.stages[1],c,base,peach,size)
      label(scenario.stages[2],to,base,teal,size)
    }
    const scan=to+(w+gap*.5)*(.997*Math.sin(t*1.37))
    if(progress<.97)line(scan,cy-w*.484,scan,cy+w*.484,'#e8ffefac',1.6)
  }
  function creative(x,y,w,h,i,beat){
    const row=example
    const frames=[[.5,.445,.52],[.56,.069,.21],[.51,.47,.28]]
    const tone=['#ffe0a6','#ff7043','#ffcf54'][row]
    shot('campaigns',row,i,x,y,w,h,{focusX:frames[row][i],round:5})
    const floor=y+h*.5,left=x-w*.5
    ctx.save()
    ctx.beginPath();ctx.roundRect(left,y-h*.5,w,h,5);ctx.clip()
    ctx.fillStyle=shade(x,y-h*.095,x,floor,['#080b1000','#0b100f5c','#0b0e10b8','#060d10ec'])
    ctx.fillRect(left,y-h*.095,w,h*.595)
    const copy=scenario.copy[i]
    const sz=row===0?Math.min(h*.193,w*.292):Math.min(h*.139,w/(.59*copy.length))
    const enter=1-smooth(beat/.21)
    ctx.translate(x,floor-h*.286-enter*5)
    ctx.font=row===0?'italic 540 '+sz+'px Newsreader,Georgia,serif':'850 '+sz+'px "DM Sans",Arial,sans-serif'
    ctx.fillStyle='#fffdf5';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(copy,0,0,w*.942)
    ctx.restore()
    const fs=small?Math.min(11,w*.161):Math.min(12.8,w*.145)
    const bw=Math.min(w*.898,scenario.cta.length*fs*.51+fs*1.55)
    const by=floor-h*.117
    box(x-bw/2,by-fs*.801,bw,fs*1.56,row===0?fs:2,tone)
    label(scenario.cta,x,by,'#201912',fs,'center',750)
    box(left,y-h/2,w,h,5,null,'#fff7dc80',1)
  }
  function video(){
    const phase=mod(t,6.6)/6.6
    const frame=Math.floor(phase*3)
    const y=H*.432,base=H*.909,size=small?13.5:16.2
    const l=small?3:9,w=small?W*.344:W*.449
    const h=small?Math.min(H*.703,W*.324):H*.713
    const x1=small?W*.568:W*.676,x2=small?W*.883:W*.886
    const gap=small?3:6,tw=(w-2*gap)/3,th=small?tw*1.35:tw*.636
    for(let j=0;j<3;j++){
      const x=l+tw/2+j*(tw+gap)
      shot('campaigns',example,j,x,y-th*.216,tw,th,{round:small?2.8:4,edge:j===frame?peach:null,dim:j===frame?0:.24})
    }
    const ty=y+th*.379,bh=small?7:10
    for(let i=0;i<3;i++)box(l+i*(tw+gap),ty,tw,bh,2,i===frame?orange:'#ca9771')
    wave(l+w*.5,ty+bh*2.21,w,bh*1.65,teal,4.888+example)
    const tick=l+w*phase
    line(tick,y-th*.728-3,tick,ty+bh*3.02,ink,2)
    curve([[tick-5,y-th*.728-7],[tick+5,y-th*.728-7],[tick,y-th*.728]],ink,1,true)
    for(const [x,ratio,format] of [[x1,.8,'4:5'],[x2,.5625,'9:16']]){
      creative(x,y,ratio*h,h,frame,phase*3-frame)
      label(small?format:format+(ratio===.8?' feed':' story'),x,base,teal,size)
    }
    flow(l+w+6,x1-.4*h-6,y,peach)
    label(small?'Storyboard':scenario.subject,l+w/2,base,ink,size)
  }

  let mix=split ? +split.value : 55
  const searchOrders=x=>300*(1-Math.exp(-x/18))
  const socialOrders=x=>360*(1-Math.exp(-x/58))
  const projected=x=>Math.round(searchOrders(x)+socialOrders(100-x))
  const responseLines=!split ? [] : [
    ['search',searchOrders],
    ['social',socialOrders]
  ].map(([name,orders])=>{
    const group=document.querySelector('#response-chart .'+name+'-line')
    const point=v=>[29+2.78*v,132-.4*orders(v)]
    group.querySelector('path').setAttribute('d','M'+Array.from({length:101},(_,i)=>point(i).join(',')).join('L'))
    return value=>{
      const [x,y]=point(value)
      const marker=group.querySelector('circle')
      marker.setAttribute('cx',x)
      marker.setAttribute('cy',y)
      document.querySelector('#'+name+'-value').textContent=(name==='search'?'Search':'Social')+' $'+value+'k'
    }
  })
  function budgetReadout(){
    if(!split)return
    responseLines[0](mix)
    responseLines[1](100-mix)
    split.style.setProperty('--mix',mix+'%')
    const cash=x=>'$'+(x*1000).toLocaleString('en-US')
    split.setAttribute('aria-valuetext',cash(mix)+' search, '+cash(100-mix)+' social, '+projected(mix)+' estimated orders. An 80 / 20 split gives '+projected(80)+'.')
  }
  function grid(x,y,w,h,n,m){
    for(let i=0;i<=n;i++)line(x+w*i/n,y,x+w*i/n,y+h,'#c0ead927')
    for(let i=0;i<=m;i++)line(x,y+h*i/m,x+w,y+h*i/m,'#c0ead927')
  }
  function beacon(x,y,tone){
    const wave=(1+Math.sin(t*3.4))*.5
    light(x,y,16+wave*7,tone+'64')
    dot(x,y,8+3*wave,tone+'20')
    dot(x,y,4.3,tone,'#161e19')
  }
  function marketingMix(){
    const l=small?6:10,r=small?192:289,m=(l+r)*.5
    const size=small?14.5:17,amount=small?23:31
    const totals=projected(mix),diff=totals-projected(80)
    for(const [x,align,key,value,tone] of [[l,'left','Search',mix,peach],[r,'right','Social',100-mix,teal]]){
      label(key,x,H*.155,tone,size,align,620)
      label('$'+value+'k',x,H*.326,ink,amount,align,620)
    }
    for(let j=0;j<=10;j++){
      const x=l+10+(r-l-20)*j/10
      line(x,H*.63,x,H*.63+(j%5===0?7:3),'#eae8d793')
    }
    label(small?'$100k budget':'$100,000 monthly budget',m,H*.836,ink,size)
    if(small){
      const q=mod(t/2,1)
      const u=l+12+(r-l-24)*mix/100
      box(u-12-q*9,H*.54-12-q*9,24+q*18,24+q*18,24,null,'rgba(253,246,213,'+(.4*(1-q))+')',1.5)
    }else{
      const x=345,y=H*.102,w=285,h=H*.61
      grid(x,y,w,h,10,4)
      for(const [fn,value,tone] of [[socialOrders,100-mix,teal],[searchOrders,mix,peach]]){
        const point=i=>[x+w*i/100,y+h*(1-fn(i)/330)]
        const path=Array.from({length:101},(_,i)=>point(i))
        curve(path,tone+'77',2)
        const section=path.slice(0,value+1)
        const [ux,uy]=point(value)
        const gradient=shade(x,y,x,y+h,[tone+'46',tone+'09'])
        curve([[x,y+h],...section,[ux,y+h]],gradient,1,true)
        ctx.save()
        ctx.setLineDash([2.5,4.5])
        line(ux,uy,ux,y+h,tone+'b5',1.35)
        ctx.restore()
        curve(section,tone,2.7)
        const [sx,sy]=point(value*mod(t*.44,1))
        light(sx,sy,12,tone+'ad')
        dot(sx,sy,2.6,'#fffae6')
        beacon(ux,uy,tone)
      }
      label('Orders by channel spend',x+w/2,H*.836,ink,16.5)
    }
    const divider=small?209:678,cx=small?282:794
    line(divider,H*.11,divider,H*.887,'#c0ead934',1.2)
    label(small?'Est. orders (demo)':'Estimated orders (demo)',cx,H*.174,ink,small?13.5:16.5)
    const tint=diff>0?teal:diff<0?peach:ink
    label(String(totals),cx,H*.454,tint,small?46:62,'center',620)
    const change=diff===0?'Same as':Math.abs(diff)+(diff<0?' fewer':' more')+' than'
    label(change,cx,H*.71,tint,small?14:16.8,'center',620)
    label('an 80/20 split',cx,H*.84,muted,small?13.8:16.4)
  }
  function appointments(){
    const x=small?4:25,bar=small?67:160,bw=small?74:210
    const c=small?272:679
    const phase=mod(t,6.6)
    const size=small?13.8:17.3
    const step=phase<1.9?0:phase<4?1:2
    const titles=['Confirm visit','Slot released','Offer opening']
    const next=['Call to check','Guest canceled','Next on waitlist']
    label('Visit',x,H*.113,muted,size,'left')
    label('No-show risk',bar,H*.113,muted,size,'left')
    for(const [i,risk] of [14,72,23].entries()){
      const y=H*(.308+i*.247),height=small?9:12
      const tone=i===1?peach:teal
      label(['9:00','9:30','10:00'][i],x,y,i===1?tone:ink,size+1,'left',625)
      box(bar,y-height/2,bw,height,2,'#c3efe51c')
      const v=smooth(.24+(phase-i*.062)/.76)
      box(bar,y-height/2,bw*risk*v/100,height,2,tone)
      label(risk+'%',bar+bw+(small?7:14),y,tone,size,'left')
    }
    const w=small?112:290,h=H*.74,edge=c-w/2
    if(!small)flow(bar+bw+76,edge-11,H*.55,peach)
    const tone=step===2?teal:peach
    box(edge,H*.13,w,h,9,tone+'08',tone+'58',1.2)
    const r=small?11:14
    dot(c,H*.313,r+4,tone+'1c')
    if(step===0){
      ctx.save()
      ctx.translate(c,H*.314)
      ctx.rotate(.092*Math.sin(t*18))
      ctx.strokeStyle=tone;ctx.lineWidth=2
      ctx.beginPath();ctx.moveTo(-r*.16,-r*.78);ctx.arc(0,0,r*.72,-1.6,1.6);ctx.stroke()
      box(-r*.45,-r*.92,r*.68,r*.42,2,tone)
      box(-r*.45,r*.5,r*.68,r*.42,2,tone)
      ctx.restore()
    }else if(step===1){
      line(c-r*.47,H*.313-r*.47,c+r*.47,H*.313+r*.47,tone,2.5)
      line(c+r*.47,H*.313-r*.47,c-r*.47,H*.313+r*.47,tone,2.5)
    }else check(c,H*.313,r*1.3,tone)
    label(small?titles[step]:'9:30  /  '+titles[step],c,H*.544,tone,small?13.8:19,'center',640)
    label(small?['9:30','Canceled','Waitlist'][step]:next[step],c,H*.722,ink,size)
  }
  function demand(){
    const actual=[87,111,94,112,103,139,81],future=[96,147,90,84,108,154,103]
    const values=actual.concat(future)
    const x=small?7:12,y=H*.089,w=small?218:605,h=H*.64
    const px=i=>x+i*w/(values.length-1),py=v=>y+h*(184-v)/125
    const threshold=py(125),mid=px(6)
    grid(x,y,w,h,13,4)
    const past=actual.map((v,i)=>[px(i),py(v)])
    const path=[[mid,py(actual[6])],...future.map((v,i)=>[px(i+7),py(v)])]
    const band=path.map(([u,v],i)=>[u,v-i*H*.009])
    const bottom=path.map(([u,v],i)=>[u,v+i*H*.009]).reverse()
    curve(band.concat(bottom),teal+'28',1,true)
    curve(past,peach,2.6)
    curve(path,teal,2.6)
    ctx.save()
    ctx.setLineDash([5,4])
    line(x,threshold,x+w,threshold,'#eff7ebc2',1.5)
    ctx.restore()
    for(const i of [8,12]){
      const u=px(i),v=py(values[i])
      line(u,threshold,u,v,teal+'99',2.7)
      beacon(u,v,teal)
    }
    const pos=mod(t*.185,1)*7,i=Math.floor(pos),a=path[i],b=path[i+1]
    const sweepX=mid+pos*w/13
    line(sweepX,y,sweepX,y+h,'#b2ffed80')
    dot(sweepX,a[1]+(b[1]-a[1])*(pos-i),3.5,ink)
    label(small?'Last week':'Last week’s orders',(x+mid)*.5,H*.876,peach,small?13.6:16.6)
    label(small?'Forecast':'Next week’s forecast',(x+w+mid)*.5,H*.876,teal,small?13.6:16.6)
    const cx=small?293:769
    label('Capacity',cx,H*.177,muted,small?13.5:17)
    label(small?'125 / day':'125 orders a day',cx,H*.35,ink,small?17.4:22,'center',600)
    line(cx-(small?46:96),H*.5,cx+(small?46:96),H*.5,'#c0ead934')
    label('Extra staffing',cx,H*.648,muted,small?13.5:17)
    label('Tue + Sat',cx,H*.821,teal,small?18.2:23,'center',630)
  }
  const modelViews=[marketingMix,appointments,demand]
  function models(){modelViews[example]()}

  let example=0,scenario=null,deck=[],elapsed=0,rotate=false,notify
  function pick(i,cycle){
    example=i
    scenario=deck[i]
    elapsed=0
    rotate=screen!=='models'&&cycle&&deck.length>1
    t=({models:stopped?3.6:0,calls:1.59,follow:.72,search:1.65,pair:stopped?3.62:0,video:stopped?1.21:0})[screen]
    if(scenario)notify(i)
    if(screen==='models'&&!i)budgetReadout()
  }
  const views={models,calls:audio,follow,search,pair,video}
  function paint(){
    ctx.clearRect(0,0,W,H)
    ctx.save()
    ctx.lineCap=ctx.lineJoin='round'
    views[screen]()
    ctx.restore()
  }
  function loop(now){
    const dt=last?Math.min(.08,(now-last)/1000):0
    t+=dt
    if(rotate){
      elapsed+=dt
      const duration=screen==='video'?6.6:screen==='pair'?5.62:7.4
      if(elapsed>=duration)pick((example+1)%deck.length,true)
    }
    last=now
    paint()
    anim=requestAnimationFrame(loop)
  }
  function sync(){
    cancelAnimationFrame(anim)
    last=0
    paint()
    if(!stopped&&!document.hidden&&visible)anim=requestAnimationFrame(loop)
  }
  function resize(){
    const rect=canvas.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    small=media.matches
    W=small?350:900
    H=Math.round(W*rect.height/rect.width)
    const scale=Math.min(2.5,devicePixelRatio||1)
    canvas.width=Math.round(rect.width*scale)
    canvas.height=Math.round(rect.height*scale)
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    paint()
  }
  const sizeObserver=new ResizeObserver(resize)
  const visibilityObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()})
  sizeObserver.observe(canvas)
  visibilityObserver.observe(canvas)
  document.addEventListener('visibilitychange',sync)
  document.fonts.ready.then(resize)
  return {
    show(id,examples=[],onExample){
      screen=id
      deck=examples
      notify=onExample
      pick(0,true)
      resize()
      sync()
    },
    choose(i){pick(i,false);sync()},
    allocate(value){mix=value;budgetReadout();paint()},
    pause(value){stopped=value;sync()},
    get paused(){return stopped},
    destroy(){
      sizeObserver.disconnect()
      visibilityObserver.disconnect()
      cancelAnimationFrame(anim)
      document.removeEventListener('visibilitychange',sync)
      for(const bitmap of Object.values(image))bitmap.onload=null
    }
  }
}
