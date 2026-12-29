const E=require('./city.js')
const q=E.planner(),n=Number(process.argv[2]||0)
for(let i=0;i<n;i++)q.advance()
const a=q.book.at(-1).result
console.log('Round',n,'Average',a.avg.toFixed(2))
console.log('Late',a.late,'Tram',a.tram)
console.log('Cable',a.wire,'Long',a.far)
