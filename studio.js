const E=Architect
const $=id=>document.getElementById(id)
function show(id,v){
    if($(id).textContent!==String(v))$(id).textContent=v
}
const harbor=Harbor($('harbor'))
let human,search,index,side,closed,override,plans,runs
let playing,training,t,rate,then,person=288
const rows={1:'North',3:'Center',5:'South'}
const num=v=>v.toLocaleString('en-US')
function clock(m,short=true){
    const sec=Math.round(m*60)
    const two=n=>String(n).padStart(2,'0')
    const s=two(8+Math.floor(sec/3600))+':'+two(Math.floor(sec/60)%60)
    return short?s:s+':'+two(sec%60)
}
const selected=()=>runs[side]
const traveler=()=>selected().people[person]
const best=()=>search.book[index]
function result(id,title,a){
    const values=[a.avg.toFixed(2),a.p90,a.late,a.tram,a.wire,a.far,clock(a.finish)]
    $(id).innerHTML='<b>'+title+'</b>'+values.map(v=>'<span>'+v+'</span>').join('')
}
function mark(k,v){
    for(const b of document.querySelectorAll('[data-'+k+']'))
        b.setAttribute('aria-pressed',String(v)===b.dataset[k])
}
function passenger(){
    const a=traveler()
    $('person').value=person+1
    show('trip',a.end-a.start+' min')
    show('mode',a.log.some(e=>e.mode==='Tram')?'Tram':'Drive')
    show('start',clock(a.start)+' → '+clock(a.end))
    show('leave',a.wait+' min waiting')
    harbor.select(person)
}
function panel(){
    const p=plans[side]
    mark('side',side)
    mark('close',closed)
    show('round','Round '+index)
    show('score',selected().score.toFixed(2))
    show('roads',p.wide.map(v=>rows[v]).join(' · ')+' · Ave '+(p.ave+1))
    show('tram',rows[p.tram])
    $('line').value=override
    $('gen').max=search.book.length-1||1
    $('gen').value=index
    $('gen').disabled=training||search.book.length===1
    for(const id of ['step','train'])$(id).disabled=training||index===30
    for(const id of ['edit','play','line','time','detail','longest','person','rules','csv'])$(id).disabled=training
    passenger()
}
const duration=()=>Math.max(...runs.map(r=>r.finish))
function draw(){
    const a=harbor.draw(t)
    show('arrived',num(a.arrived))
    show('waiting',num(a.waiting))
    show('clock',clock(t,false))
    $('time').value=Math.round(t*10)
}
function play(on){
    playing=on
    show('play',on?'Pause':'Run')
}
function go(m){
    play(false)
    t=Math.min(duration(),Math.max(0,m))
    draw()
}
function rebuild(){
    const p=E.copy(best().p)
    if(override!==-1)p.tram=override
    plans=[human,p]
    runs=plans.map(plan=>E.rush(plan,closed,true))
    result('player','My city',runs[0])
    result('machine','AI city',runs[1])
    $('time').max=duration()*10
    display(side)
}
function display(i){
    side=i
    harbor.build(plans[i],runs[i],closed)
    panel()
    go(t)
}
function camera(name){
    mark('view',name)
    harbor.view(name)
    const labels={
        city:'Apartments in coral · Offices in blue',
        canal:'Raised tram in orange',
        power:'Red cables run over two blocks',
        rider:'Route in yellow · Commuter in red'
    }
    show('legend',labels[name])
}
function bind(k,f){
    for(const b of document.querySelectorAll('[data-'+k+']'))
        b.onclick=()=>{if(!training)f(b.dataset[k])}
}
bind('view',camera)
bind('side',n=>display(+n))
bind('close',n=>{
    closed=+n
    t=0
    rebuild()
})
$('line').onchange=e=>{
    override=+e.target.value
    side=1
    t=0
    rebuild()
}
function choose(n){
    index=n
    override=closed=-1
    side=1
    t=0
    rebuild()
}
function advance(){
    if(index===search.book.length-1)search.advance()
    choose(index+1)
}
$('gen').oninput=e=>choose(+e.target.value)
$('step').onclick=advance
$('train').onclick=()=>{
    training=true
    play(false)
    panel()
}
function rateTo(n){
    rate=n
    show('speed',n+'×')
}
$('speed').onclick=()=>rateTo(rate===1?3:rate===3?.5:1)
$('rewind').onclick=()=>go(0)
$('end').onclick=()=>go(duration())
$('time').oninput=e=>go(+e.target.value/10)
$('play').onclick=()=>{
    if(t>=duration())go(0)
    play(!playing)
}
function follow(id){
    person=Math.max(0,Math.min(1199,id))
    passenger()
    camera('rider')
}
$('person').onchange=e=>follow(Math.round(+e.target.value)-1)
$('person').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
$('longest').onclick=()=>{
    const a=selected().people.reduce((a,b)=>a.end-a.start>=b.end-b.start?a:b)
    follow(a.id)
    go(a.start)
}
function modal(title,text){
    play(false)
    show('title',title)
    $('body').innerHTML=text
    $('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('rules').onclick=()=>modal('Rush hour model',$('about').innerHTML)
const row=(k,v)=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>'
const block=i=>'ABCDEF'[E.x(i)]+(E.y(i)+1)
$('detail').onclick=()=>{
    const r=traveler()
    let text=row('Travel time',r.end-r.start+' min')+row('Time in queues',r.wait+' min')
    for(const e of r.log){
        const mode=e.mode||'Drive'
        text+=row(block(e.u)+' → '+block(e.v)+' · '+mode,
            clock(e.t)+' · '+(e.leave-e.t)+' min wait')
    }
    modal('Commuter '+(person+1),text+row('Arrived',clock(r.end)))
}
function select(id,label,choices,value){
    const opts=Object.entries(choices).map(([v,k])=>
        '<option value="'+v+'" '+(+v===value?'selected':'')+'>'+k+'</option>')
    return '<label class="row">'+label+'<select id="'+id+'">'+opts.join('')+'</select></label>'
}
$('edit').onclick=()=>{
    const lots=human.lots.map((n,i)=>block(i)+' · '+E.kind(n)+' '+(n+1))
    const roads=E.bridges.find(r=>!human.wide.includes(r))
    const avenues=E.list(6,i=>'Avenue '+(i+1))
    modal('Design my city',
        '<p>Swap two blocks or keep both selectors the same. Apply starts a new contest.</p>'+
        select('one','First block',lots,0)+select('two','Second block',lots,0)+
        select('narrow','Narrow crossing',rows,roads)+
        select('ave','Wide avenue',avenues,human.ave)+
        select('trainline','Tram line',rows,human.tram)+
        '<button id="apply">Apply and restart</button>')
    $('apply').onclick=()=>{
        const val=id=>+$(id).value
        const p=E.copy(human),a=val('one'),b=val('two')
        p.lots[a]=human.lots[b]
        p.lots[b]=human.lots[a]
        p.wide=E.bridges.filter(k=>k!==val('narrow'))
        p.ave=val('ave')
        p.tram=val('trainline')
        $('modal').close()
        reset(p)
    }
}
function reset(p){
    human=p
    search=E.planner(p)
    t=side=index=0
    closed=override=-1
    training=false
    camera('city')
    rateTo(1)
    rebuild()
}
$('restart').onclick=()=>{person=288;reset(E.mine())}
$('csv').onclick=()=>{
    const lines=['city,person,start,end,minutes,waiting,tram,route']
    runs.forEach((v,i)=>{
        for(const r of v.people){
            const tram=r.log.some(e=>e.mode==='Tram')
            const stops=[r.log[0].u,...r.log.map(e=>e.v)].map(block)
            lines.push([i?'AI':'Mine',r.id+1,r.start,r.end,
                r.end-r.start,r.wait,tram,stops.join(' ')].join(','))
        }
    })
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}))
    a.download='Meridian-'+index+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function frame(ms){
    const dt=Math.min(.25,(ms-(then??ms))/1000)
    then=ms
    if(training){
        if(index>=29)training=false
        advance()
    }else{
        if(playing){
            t=Math.min(duration(),t+dt*rate)
            if(t===duration())play(false)
        }
        draw()
    }
    requestAnimationFrame(frame)
}
reset(E.mine())
requestAnimationFrame(frame)
