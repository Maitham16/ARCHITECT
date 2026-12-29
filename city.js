const Architect=(()=>{
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
    const x=i=>i%6,y=i=>Math.floor(i/6)
    const bridges=[1,3,5]
    const distance=(i,j)=>Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j))
    function mine(){
        const lots=[
            0,12,27, 1,13,28,
            14,24,2, 15,25,3,
            4,16,5, 17,6,18,
            19,7,29, 8,20,30,
            31,21,26, 22,9,10,
            11,32,33, 23,34,35
        ]
        return {lots,wide:[1,3],ave:2,tram:3}
    }
    const kind=n=>n<12?'Home':n<24?'Office':n<27?'Power':'Park'
    const copy=p=>({...p,wide:p.wide.slice(),lots:p.lots.slice()})
    const link=(a,b)=>a*36+b
    function map(p,closed){
        const roads=list(36,()=>[])
        function add(a,b,fast,bridge){
            const cost=(fast?1:2)+Number(bridge)
            const cap=fast?10:4
            for(const [u,v] of [[a,b],[b,a]]){
                roads[u].push({u,v,cost,cap,fast,bridge,key:link(u,v)})
            }
        }
        roads.forEach((_,i)=>{
            const r=y(i),c=x(i),gap=c===2
            if(c<5&&(!gap||bridges.includes(r)&&closed!==r))
                add(i,i+1,p.wide.includes(r),gap)
            if(r<5)add(i,i+6,p.ave===c,false)
        })
        return roads
    }
    function routes(roads,start){
        const times=list(36,i=>i===start?0:Infinity)
        const paths=list(36,()=>[])
        const seen=new Set()
        while(seen.size<36){
            let i
            for(let j=0;j<36;j++)
                if(!seen.has(j)&&(i==null||times[j]<times[i]))i=j
            seen.add(i)
            for(const e of roads[i]){
                const t=times[i]+e.cost
                if(t<times[e.v]){
                    times[e.v]=t
                    paths[e.v]=[...paths[i],e]
                }
            }
        }
        return {paths,times}
    }
    function trip(a,b,dirs,p,closed){
        const dx=x(b)-x(a),t=p.tram
        const walk=Math.abs(y(a)-t)+Math.abs(y(b)-t)
        const cost=walk*3+Math.abs(dx)+2
        const cross=(x(a)<3)!==(x(b)<3)
        if(!dx||t===closed&&cross||cost>dirs.times[b]+2)
            return dirs.paths[b].map((e,i,h)=>i===h.length-1?
                {...e,cost:e.cost+2}:e)
        const legs=[]
        let u=a
        function go(v,cost,rail){
            const key=rail?1296+link(u,v):2592+link(u,v)
            legs.push({u,v,key,cost,cap:rail?18:1200,
                mode:rail?'Tram':'Walk'})
            u=v
        }
        while(y(u)!==t)go(u+6*Math.sign(t-y(u)),3)
        for(let i=0;i<Math.abs(dx);i++)
            go(u+Math.sign(dx),i?1:3,true)
        while(y(u)!==y(b))go(u+6*Math.sign(y(b)-y(u)),3)
        return legs
    }
    function power(p){
        const at=i=>p.lots.indexOf(i)
        const subs=list(3,i=>at(24+i))
        const cables=list(24,i=>{
            const u=at(i)
            const v=subs.reduce((a,b)=>distance(u,b)<distance(u,a)?b:a)
            return {u,v,len:distance(u,v)}
        })
        const wire=cables.reduce((s,e)=>s+e.len,0)
        const far=cables.filter(e=>e.len>2).length
        return {wire,far,cables}
    }
    function rush(p,closed=-1,detail=false){
        const roads=map(p,closed)
        const at=i=>p.lots.indexOf(i)
        const offsets=[0,0,0,1,1,2,3,5,8,11]
        const paths=list(12,h=>{
            const a=at(h),dir=routes(roads,a)
            return offsets.map(o=>trip(a,at(12+(h+o)%12),dir,p,closed))
        })
        const events=[]
        const send=(t,r)=>(events[t]??=[]).push(r)
        const people=list(1200,id=>{
            const h=id%12,k=Math.floor(id/12)%10
            const start=(id*7+Math.floor(id/12)*2)%15
            const r={id,start,path:paths[h][k],i:0,wait:0}
            if(detail)r.log=[]
            send(start,r)
            return r
        })
        const next=new Int32Array(3888)
        const times=[]
        let sum=0,late=0,tram=0,finish=0
        for(let t=0;t<events.length;t++){
            for(const r of events[t]||[]){
                const e=r.path[r.i++]
                if(e){
                    const slot=Math.max(t*e.cap,next[e.key])
                    next[e.key]=slot+1
                    const leave=Math.floor(slot/e.cap)
                    const end=leave+e.cost
                    r.wait+=leave-t
                    if(detail)r.log.push({...e,t,leave,end})
                    send(end,r)
                    continue
                }
                r.end=t
                finish=t
                const duration=t-r.start
                times.push(duration)
                sum+=duration
                if(duration>15)late++
                if(r.path.some(e=>e.mode==='Tram'))tram++
            }
        }
        times.sort((a,b)=>a-b)
        const avg=sum/1200,p90=times[1079]
        const grid=power(p)
        const score=avg+.3*p90+late/120+.04*grid.wire+.5*grid.far
        return {avg,p90,late,tram,finish,score,...grid,
            people:detail?people:null,roads}
    }
    function planner(start=mine()){
        let seed=17
        function pick(n){
            seed=(Math.imul(seed,1664525)+1013904223)>>>0
            return Math.floor(seed/4294967296*n)
        }
        const row=()=>bridges[pick(3)]
        function mutate(p){
            const op=pick(6)
            if(op<3){
                const a=pick(36),b=pick(36),l=p.lots
                const t=l[a]
                l[a]=l[b]
                l[b]=t
            }else if(op===3)p.tram=row()
            else if(op===4)p.ave=pick(6)
            else{
                const r=row()
                if(!p.wide.includes(r))p.wide[pick(2)]=r
            }
        }
        const book=[]
        function assess(p){
            const result=rush(p)
            return {p,result}
        }
        book.push(assess(copy(start)))
        function advance(){
            const current=book.at(-1)
            let best=current
            for(let i=0;i<16;i++){
                const p=copy(current.p)
                for(let n=1+pick(3);n;n--)mutate(p)
                const option=assess(p)
                if(option.result.score<best.result.score)best=option
            }
            book.push(best)
            return best
        }
        return {advance,book}
    }
    return {x,y,list,mine,kind,copy,bridges,map,routes,power,rush,planner}
})()
if(typeof module!=='undefined')module.exports=Architect
