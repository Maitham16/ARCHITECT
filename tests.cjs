const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('./city.js')
const q=E.planner(),mine=E.mine()
for(let i=0;i<30;i++)q.advance()
const win=q.book.at(-1).p
const plans=[mine,win]
const stats=(p,c=-1)=>E.rush(p,c,true)
test('Thirty rounds preserve the land, budget and initial plan',()=>{
    assert.deepEqual(mine,q.book[0].p)
    assert.equal(q.book.length,31)
    for(const [i,{p,result}] of q.book.entries()){
        assert.deepEqual([...p.lots].sort((a,b)=>a-b),E.list(36,j=>j))
        assert.equal(new Set(p.wide).size,2)
        assert.ok([...p.wide,p.tram].every(k=>E.bridges.includes(k)))
        assert.ok(p.ave>=0&&p.ave<6)
        if(i)assert.ok(result.score<=q.book[i-1].result.score)
    }
})
test('The same optimizer choices reproduce round 30 and leave the input unchanged',()=>{
    const home=E.mine()
    const alt=E.planner(home)
    for(let i=0;i<30;i++)alt.advance()
    assert.deepEqual(win,alt.book[30].p)
    assert.deepEqual(home,mine)
    assert.notDeepEqual(win,mine)
})
test('The open city has exactly three crossings and retains routes after any single closure',()=>{
    for(const p of plans)for(const c of [-1,1,3,5]){
        const net=E.map(p,c)
        const crossings=net.flat().filter(e=>e.bridge)
        assert.equal(crossings.length,c<0?6:4)
        assert.ok(crossings.every(e=>E.y(e.u)!==c))
        assert.ok(net.every((_,i)=>E.routes(net,i).times.every(Number.isFinite)))
    }
})
test('Every workplace and home has one hundred commuters. The shift assignments match across cities.',()=>{
    const assign=p=>{
        const homes=Array(12).fill(0),jobs=Array(12).fill(0)
        const out=stats(p).people.map(r=>{
            const h=p.lots[r.log[0].u],j=p.lots[r.log.at(-1).v]-12
            homes[h]++
            jobs[j]++
            assert.ok(r.start>=0&&r.start<=14)
            return [r.id,h,j,r.start]
        })
        assert.ok([...homes,...jobs].every(n=>n===100))
        return out
    }
    assert.deepEqual(assign(mine),assign(win))
})
test('Street and rail departures respect directed capacity. The ledger conserves travel time.',()=>{
    for(const p of plans)for(const c of [-1,1,3,5]){
        const volume=new Map()
        const sim=stats(p,c)
        for(const r of sim.people){
            let t=r.start,total=0
            for(const e of r.log){
                assert.equal(e.t,t)
                assert.ok(e.t<=e.leave&&e.leave<e.end)
                assert.equal(Math.abs(E.x(e.u)-E.x(e.v))+Math.abs(E.y(e.u)-E.y(e.v)),1)
                if(Math.min(E.x(e.u),E.x(e.v))===2&&E.x(e.u)!==E.x(e.v))
                    assert.notEqual(E.y(e.u),c)
                t=e.end
                total+=e.cost
                const k=e.key+'-'+e.leave
                volume.set(k,(volume.get(k)||0)+1)
                assert.ok(volume.get(k)<=e.cap)
            }
            assert.equal(t,r.end)
            assert.equal(r.end-r.start,total+r.wait)
        }
        assert.equal(sim.people.filter(r=>r.end-r.start>15).length,sim.late)
    }
})
test('The first change saves time on average and makes more commuters late',()=>{
    const [a,b]=q.book.map(e=>e.result)
    assert.equal(a.late,42)
    assert.equal(b.late,56)
    assert.ok(b.avg<a.avg)
})
test('All 24 buildings draw power from the nearest substation',()=>{
    for(const p of plans){
        const {wire,cables}=E.power(p)
        assert.equal(cables.length,24)
        assert.equal(wire,cables.reduce((s,e)=>s+e.len,0))
        for(const e of cables){
            assert.equal(E.kind(p.lots[e.v]),'Power')
            assert.equal(e.len,Math.min(...[24,25,26].map(n=>p.lots.indexOf(n)).map(i=>
                Math.abs(E.x(i)-E.x(e.u))+Math.abs(E.y(i)-E.y(e.u)))))
        }
    }
})
test('The bridge experiment compares frozen layouts',()=>{
    for(const [c,a,b] of [[-1,42,4],[1,237,261],[3,214,61],[5,110,55]]){
        assert.equal(stats(mine,c).late,a)
        assert.equal(stats(win,c).late,b)
    }
    assert.deepEqual(plans.map(p=>stats(p).tram),[160,250])
})
test('Commuter 289 loses a tram crossing and waits 17 minutes at D4',()=>{
    const a=stats(win).people[288],b=stats(win,1).people[288]
    assert.equal(a.end-a.start,11)
    assert.ok(a.log.some(e=>e.mode==='Tram'))
    assert.equal(b.end-b.start,43)
    assert.equal(b.wait,26)
    const stop=b.log.find(e=>e.u===21&&e.v===15)
    assert.equal(stop.leave-stop.t,17)
})
test('Rerouting the AI tram changes the test without changing the saved plan',()=>{
    const edited={...win,tram:3}
    assert.deepEqual([stats(edited,1).late,stats(win,1).late],[212,261])
    assert.equal(win.tram,1)
})
