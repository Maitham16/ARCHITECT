function Harbor(canvas){
    const T=THREE,E=Architect,scene=new T.Scene()
    const cam=new T.PerspectiveCamera(36,1,.04,240)
    const gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(devicePixelRatio,2))
    scene.background=new T.Color(0xffddb4)
    scene.fog=new T.Fog(0xffdfb8,47,105)
    const sun=new T.DirectionalLight(0xffe1b5,2.4)
    sun.position.set(-16,29,12)
    scene.add(sun,new T.HemisphereLight(0xfffaff,0x93badb,1.9))
    gl.shadowMap.enabled=true
    gl.shadowMap.type=T.PCFShadowMap
    gl.shadowMap.autoUpdate=false
    sun.castShadow=true
    Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:69})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.mapSize.set(2048,2048)
    sun.shadow.normalBias=.018
    const box=new T.BoxGeometry()
    const temp=new T.Object3D()
    function batch(n,lit=true,shape=box){
        const m=lit?new T.MeshStandardMaterial():new T.MeshBasicMaterial()
        const mesh=new T.InstancedMesh(shape,m,n)
        mesh.frustumCulled=false
        mesh.castShadow=mesh.receiveShadow=lit
        mesh.count=0
        scene.add(mesh)
        return mesh
    }
    const land=batch(9000),trees=batch(600,true,new T.IcosahedronGeometry(1))
    const traffic=batch(1200,false),lines=batch(400,false)
    const route=batch(180,false)
    const white=0xf2eed9,steel=0x30455c,amber=0xff9d26
    function put(b,c,x,y,z,w,h,d,r=0){
        temp.position.set(x,y,z)
        temp.scale.set(w,h,d)
        temp.rotation.y=r
        temp.updateMatrix()
        b.setColorAt(b.count,new T.Color(c))
        b.setMatrixAt(b.count++,temp.matrix)
    }
    function send(b){
        b.instanceMatrix.needsUpdate=true
        if(b.instanceColor)b.instanceColor.needsUpdate=true
    }
    const X=i=>(E.x(i)-2.5)*3.5+(E.x(i)<3?-1.56:1.56)
    const Z=i=>(E.y(i)-2.5)*3.5
    const roadX=i=>X(i)+1.55,roadZ=i=>Z(i)+1.55
    const add=(...v)=>put(land,...v)
    function coast(){
        add(0x197e9e,0,-.52,0,190,.4,190)
        for(const x of [-6.81,6.81]){
            add(0xc5c5b7,x,-.12,0,11.38,.67,21.98)
            add(0x8ea6a1,x,.21,0,11.15,.12,21.82)
        }
        for(let i=0;i<650;i++)
            add(0x5bb7c4,Math.sin(i*532)*34,-.305,Math.cos(i*813)*33,.58,.02,.055)
        for(const s of [-1,1]){
            const a=s*8,z=s*11
            add(0x986552,a,.07,z+s*1.16,.83,.21,2.88)
            add(white,a+.21,.38,z+s*2.35,.17,.48,.17)
            add(0x15344a,a-1.1,-.12,z+s*1.3,1,.54,2.66)
            add(0xff5634,a-1.1,.19,z+s*1.3,.99,.16,2.6)
            add(white,a-1.1,.54,z+s*1.07,.8,.58,1)
        }
    }
    function street({u,v,fast,bridge}){
        if(v<u)return
        const a=roadX(u),b=roadZ(u)
        const dx=roadX(v)-a,dz=roadZ(v)-b,n=dx+dz
        const r=dz?Math.PI/2:0,w=fast?1:.64
        add(steel,a+dx/2,.295,b+dz/2,n+w,.06,w,r)
        for(let k=1;k<7;k++)
            add(0xd5d6b8,a+dx*k/7,.33,b+dz*k/7,.23,.015,.037,r)
        if(bridge)for(const d of [-1,1]){
            add(white,0,.411,b+d*w/2,3.54,.15,.07)
            add(steel,d*1.25,0,b,.37,.53,w)
        }
    }
    function rail(p,closed){
        for(let i=0;i<6;i++){
            const u=p.tram*6+i,a=roadX(u),b=roadZ(u)
            add(steel,a,.7,b,.16,1,.16)
            add(white,a,1.21,b,.69,.14,.5)
            if(i<5&&(i!==2||closed!==p.tram)){
                const d=roadX(u+1)-a
                add(0xff7b14,a+d/2,1.15,b,d,.14,.24)
            }
        }
        if(closed!==-1){
            const z=roadZ(closed*6)
            add(steel,3.23,.29,z,3.34,.06,.64)
            for(const x of [-1.55,1.55]){
                add(0xf13228,x,.65,z,.24,.71,1.46)
                add(white,x,1,z,.27,.12,1.48)
            }
        }
    }
    function lot(i,n){
        const x=X(i)-.19,z=Z(i)-.19
        const park=n>=27
        add(park?0x7db96a:0xcad3ca,x,.32,z,2.45,.1,2.45)
        for(let k=0;k<(park?9:2);k++){
            const a=x+.82*(k%3-1),b=z+.82*(Math.floor(k/3)-1)
            const h=.55+((k+i)%4)*.1
            add(0x6a462a,a,.59,b,.08,.51,.08)
            put(trees,k%2?0x419b70:0x288269,a,.47+h,b,.34,h*.64,.34)
        }
        if(park)return
        if(n>=24){
            for(const a of [-.65,0,.65]){
                add(steel,x+a,.71,z,.5,.75,1.17)
                add(amber,x+a,1.16,z,.48,.28,1.14)
            }
            return
        }
        const home=n<12,floors=(home?4:8)+n%5
        const h=floors*.37
        const color=home?0xe67349:0x468fbb
        add(color,x,.37+h/2,z,1.63,h,1.4)
        for(let k=0;k<floors;k++){
            const y=.5+k*.37
            add(home?0xffbe88:0x225d83,x,y,z,1.66,.19,1.44)
            if(home)add(white,x,y-.08,z+.72,1.7,.053,.31)
            else for(const s of [-1,1])
                add(0x9fe0ee,x+s*.84,y,z,.04,.27,1.45)
        }
        add(white,x,h+.41,z,1.73,.12,1.5)
        add(color,x-.25,h+.6,z,.74,.38,.63)
        add(steel,x+.42,h+.53,z+.33,.34,.19,.3)
    }
    let sim,focus,mode,pose,drag
    function build(p,r,closed){
        sim=r
        land.count=trees.count=lines.count=0
        coast()
        p.lots.forEach((n,i)=>lot(i,n))
        r.roads.flat().forEach(street)
        rail(p,closed)
        for(const {u,v,len} of r.cables){
            const c=len>2?0xff3636:0x36ffe0
            put(lines,c,X(u),3.22,Z(u),.077,5.7,.077)
            put(lines,c,(X(u)+X(v))/2,6,Z(u),Math.abs(X(u)-X(v))+.08,.11,.11)
            put(lines,c,X(v),6,(Z(u)+Z(v))/2,.11,.11,Math.abs(Z(u)-Z(v))+.08)
            put(lines,amber,X(v),3.62,Z(v),.19,5,.19)
        }
        for(const b of [land,trees,lines])send(b)
        gl.shadowMap.needsUpdate=true
    }
    function select(id){
        focus=sim.people[id]
        route.count=0
        for(const e of focus.log){
            const a=roadX(e.u),b=roadZ(e.u)
            const dx=roadX(e.v)-a,dz=roadZ(e.v)-b
            put(route,0xfffc8c,a+dx/2,1.65,b+dz/2,Math.abs(dx)+.12,.09,Math.abs(dz)+.12)
            put(route,0xff9238,a,1.67,b,.24,.2,.24)
        }
        send(route)
    }
    const ring=new T.Mesh(new T.TorusGeometry(.45,.084,8,32),
        new T.MeshBasicMaterial({color:0xff4c17}))
    ring.material.depthTest=false
    ring.renderOrder=10
    ring.rotation.x=Math.PI/2
    scene.add(ring)
    function motion(r,t){
        const e=r.log.find(e=>e.end>t)||r.log.at(-1)
        const f=clamp((t-e.leave)/(e.end-e.leave))
        const dx=roadX(e.v)-roadX(e.u),dz=roadZ(e.v)-roadZ(e.u)
        const side=.115+.096*(r.id%2)
        const x=roadX(e.u)+dx*f-Math.sign(dz)*side
        const z=roadZ(e.u)+dz*f+Math.sign(dx)*side
        const wait=t<e.leave
        const rail=e.mode==='Tram'
        if(t>=r.start&&t<r.end){
            const c=wait?0xff4510:rail?0xffda28:e.mode?0x68ffaf:0xfffaf1
            put(traffic,c,x,rail?1.39:.46,z,.19,.17,.13,dz?Math.PI/2:0)
        }
        if(r===focus)ring.position.set(x,1.84,z)
        return wait&&t>=r.start&&t<r.end
    }
    const clamp=t=>Math.max(0,Math.min(1,t))
    function view(name){
        mode=name
        pose={
            city:[.64,.66,52],canal:[.08,.41,34],
            power:[.04,1.27,47],rider:[-.56,1.13,18]
        }[mode].slice()
    }
    function draw(t){
        let arrived=0,waiting=0
        traffic.count=0
        for(const r of sim.people){
            if(motion(r,t))waiting++
            if(t>=r.end)arrived++
        }
        send(traffic)
        lines.visible=mode==='power'
        route.visible=ring.visible=mode==='rider'
        const w=canvas.clientWidth,h=canvas.clientHeight
        if(w&&h){
            if(Math.abs(w*gl.getPixelRatio()-canvas.width)>1||
               Math.abs(h*gl.getPixelRatio()-canvas.height)>1)gl.setSize(w,h,false)
            cam.aspect=w/h
            cam.updateProjectionMatrix()
            const [a,b,d]=pose
            const k=d*Math.max(1,1.37/cam.aspect)
            const reach=k*Math.cos(b)
            const {x,z}=ring.visible?ring.position:{x:0,z:0}
            cam.position.set(x+Math.sin(a)*reach,1.6+k*Math.sin(b),z+Math.cos(a)*reach)
            cam.lookAt(x,1.6,z)
            gl.render(scene,cam)
        }
        return {arrived,waiting}
    }
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag={x:e.clientX,y:e.clientY,a:pose[0],b:pose[1]}
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        pose[0]=drag.a-(e.clientX-drag.x)*.007
        pose[1]=Math.min(1.54,Math.max(.13,drag.b+(e.clientY-drag.y)*.006))
    }
    canvas.onpointerup=canvas.onpointercancel=()=>drag=null
    canvas.onwheel=e=>{
        e.preventDefault()
        pose[2]=Math.min(80,Math.max(7,pose[2]*Math.exp(e.deltaY*.001)))
    }
    return {build,view,select,draw}
}
