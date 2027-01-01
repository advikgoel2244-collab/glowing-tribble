"use strict";

(() => {
  // Change this hex colour to customise the bedspread.
  const blanket = "#1648ff";

  const toggle = $("roomToggle");
  const view = $("roomView");
  const angle = $("angle");
  const mount = $("mount");
  const stage = $("scene");
  const notice = $("roomError");
  const night = $("night");
  const nightOn = () => night.getAttribute("aria-pressed")==="true";
  // Storage can be unavailable when index.html is opened directly.
  const layoutKey = "albumGlowLayout";
  try {
    const savedLayout = localStorage.getItem(layoutKey);
    if ([...mount.options].some(option => option.value === savedLayout)) {
      mount.value = savedLayout;
    }
  } catch { /* Keep the default layout. */ }

  function saveLayout() {
    try {
      if (mount.selectedIndex === 0) localStorage.removeItem(layoutKey);
      else localStorage.setItem(layoutKey, mount.value);
    } catch { /* The selection still works for this visit. */ }
  }
  mount.addEventListener("change", saveLayout);
  $("default").addEventListener("click", () => {
    mount.selectedIndex = 0;
    saveLayout();
    angle.value = angle.defaultValue;
    angle.style.removeProperty("--pos");
    night.setAttribute("aria-pressed","true");
    room?.refresh(true);
  });
  let room, loading;

  function showActions(){
    $("saveRoom").hidden=view.hidden || !notice.hidden;
    $("copyRoom").hidden=$("saveRoom").hidden || cursor>=sleeves.length;
  }
  function roomStatus(text=""){
    notice.hidden=!text;
    notice.textContent=text;
    $("roomControls").hidden=$("layoutNote").hidden=stage.parentElement.hidden=!!text;
    $("mountLabel").hidden=view.hidden || !!text;
    showActions();
  }

  function start() {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.localClippingEnabled=true;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Bedroom with a desk, bed and 50 lights reflecting the current cover");
    stage.replaceChildren(canvas);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-4,4,3,-3,.1,50);
    const cube = new T.BoxGeometry();
    const paint = new Map();
    function box(x,y,z,w,h,d,tint) {
      if (!paint.has(tint)) paint.set(tint,new T.MeshStandardMaterial({color:tint}));
      const obj = new T.Mesh(cube,paint.get(tint));
      obj.scale.set(w,h,d);
      obj.position.set(x,y,z);
      scene.add(obj);
      return obj;
    }
    function panel(x,y,z,w,h,material) {
      const obj = new T.Mesh(new T.PlaneGeometry(w,h),material);
      obj.position.set(x,y,z);
      scene.add(obj);
      return obj;
    }
    const key = new T.DirectionalLight(0xffe1d5,1.95);
    key.position.set(3,6,4);
    const fill = new T.HemisphereLight(0xd8deff,0xb090bd,1.55);
    scene.add(key,fill);
    const wood = "#ac7054", dark = "#231f33", white = "#edeafa";
    // The back wall is five metres wide. The front and right sides are open.
    box(0,-.12,0,5.2,.24,4.22,dark);
    for (let i=0;i<16;i++) box(0,0,-1.875+i*.25,5,.026,.244,i%3?"#846054":"#906858");
    box(0,1.45,-2.06,5.2,2.9,.12,"#62597b");
    box(-2.56,1.45,0,.12,2.9,4.02,"#514d68");
    box(0,2.91,-2.06,5.2,.045,.14,dark);
    box(-2.56,2.91,0,.14,.045,4.02,dark);
    // Window with a midnight city skyline.
    box(-2.46,1.76,-.36,.09,1.71,2.23,dark);
    const sky=box(-2.40,1.76,-.36,.04,1.58,2.10,"#476dcb");
    sky.material.emissive.set("#222c68");
    const moon=new T.Mesh(new T.CircleGeometry(.135,32),new T.MeshBasicMaterial({color:0xfff3dc}));
    moon.position.set(-2.37,2.29,-.86);
    moon.rotation.y=Math.PI/2;
    scene.add(moon);
    for(let i=0;i<12;i++) {
      const height=.19+(i*7%9)*.067;
      const z=-1.31+i*.17;
      box(-2.36,1+height/2,z,.035,height,.17,"#262341");
      for(let j=0;j<height-.1;j+=.14) {
        const windowLight=box(-2.33,1.06+j,z,.025,.045,.052,i%3?"#ffd6a6":"#969bf9");
        windowLight.material.emissive.set(i%3?"#db9353":"#6274db");
      }
    }
    box(-2.31,1.76,-.36,.055,1.65,.055,dark);
    box(-2.31,1.94,-.36,.055,.055,2.15,dark);
    box(-2.36,.93,-.36,.28,.08,2.28,wood);
    // Woven rug and low platform bed.
    box(-.08,.03,.55,3.83,.022,2.29,"#363451");
    for(let i=0;i<5;i++) box(-.08,.045,1.24+i*.082,3.83,.004,.024,"#a78d92");
    const platform=box(1.26,.22,-.39,1.81,.33,2.68,wood);
    const pedestal=box(1.26,.15,-.39,1.02,.29,1.78,dark);
    box(1.26,.65,-1.77,1.83,1.06,.11,wood);
    box(1.26,.51,-.39,1.76,.26,2.62,white);
    box(1.26,.67,.08,1.8,.17,1.78,blanket);
    for(const z of [.61,.67,.73])box(1.26,.758,z,1.8,.006,.021,"#839cf0");
    box(1.26,.77,-.71,1.81,.065,.25,"#b3adcf");
    for (const x of [.84,1.68]) box(x,.74,-1.32,.71,.19,.53,white).rotation.x=.12;
    // Desk and speakers.
    box(-1.13,.8,-1.37,2.06,.09,.87,wood);
    for(const x of [-2.03,-.23]) for(const z of [-1.69,-1.06]) box(x,.4,z,.075,.8,.075,dark);
    box(-1.13,1,-1.53,.09,.33,.08,dark);
    box(-1.13,1.35,-1.52,1.15,.65,.075,dark);
    box(-1.13,1.35,-1.47,1.08,.58,.03,"#64539f");
    box(-1.13,.869,-1.13,.66,.04,.21,dark);
    for(let i=0;i<4;i++) box(-1.13,.893,-1.2+i*.045,.58,.009,.022,"#aaa6bb");
    for(const x of [-1.91,-.35]) {
      box(x,1.035,-1.42,.23,.38,.24,dark);
      const driver = new T.Mesh(new T.CircleGeometry(.078,24),new T.MeshBasicMaterial({color:0x625975}));
      driver.position.set(x,1.025,-1.293);
      scene.add(driver);
    }
    box(-1.14,.48,-.47,.59,.11,.55,"#393247");
    box(-1.14,.26,-.47,.09,.46,.09,dark);
    box(-1.14,.078,-.47,.52,.05,.43,dark);
    box(-1.14,.85,-.18,.59,.8,.09,"#393247").rotation.x=.1;
    // The poster and monitor share one texture from the existing player.
    const art = new T.CanvasTexture($("cover"));
    art.colorSpace = T.SRGBColorSpace;
    const image = new T.MeshBasicMaterial({map:art});
    box(1.25,1.92,-1.94,1.05,1.05,.09,dark);
    panel(1.25,1.92,-1.885,.96,.96,image);
    panel(-1.13,1.35,-1.448,.54,.54,image);
    // Plant by the window.
    box(-2.06,.29,1.44,.47,.53,.47,"#d99570");
    const leaf = new T.SphereGeometry(1,12,8);
    for(let i=0;i<11;i++) {
      const a=i*2.4;
      const sprig = new T.Mesh(leaf,new T.MeshStandardMaterial({color:i%2?0x60aa84:0x327263}));
      sprig.scale.set(.09,.39,.085);
      sprig.position.set(-2.06+.19*Math.cos(a),.8+i*.022,1.44+.19*Math.sin(a));
      sprig.rotation.z=-.75*Math.cos(a);
      sprig.rotation.x=.75*Math.sin(a);
      scene.add(sprig);
    }
    // Each straight run joins two [x,z] points. One zone covers 10 cm.
    const back=[[-2.5,-1.96],[2.5,-1.96]];
    const layouts={
      high:{note:"5 m · Across the back wall",y:2.78,path:back},
      low:{note:"5 m · Along the base of the back wall",y:.13,path:back},
      loop:{note:"18 m · Four sides · Multiple strips simulated by repeating the 50 zones",
        y:2.78,path:[[-2.5,-2],[2.5,-2],[2.5,2],[-2.5,2],[-2.5,-2]]},
      bed:{note:"5 m · Under the foot and both sides of the bed",
        y:.238,path:[[.46,-.84],[.46,.86],[2.06,.86],[2.06,-.84]]},
      desk:{note:"5 m · Around the desktop",y:.855,
        path:[[-1.98,-1.77],[-.28,-1.77],[-.28,-.97],[-1.98,-.97],[-1.98,-1.77]]}
    };
    // One soft light texture shared across all the zones.
    const wash=document.createElement("canvas");
    wash.width=wash.height=128;
    const g=wash.getContext("2d");
    const fade=g.createRadialGradient(64,64,0,64,64,64);
    fade.addColorStop(0,"#fff");
    fade.addColorStop(.32,"#ffffff66");
    fade.addColorStop(1,"#ffffff00");
    g.fillStyle=fade;
    g.fillRect(0,0,128,128);
    const washTexture=new T.CanvasTexture(wash);
    // Feathered shadows anchor the furniture even when the room is dim.
    function shadow(x,z,w,d){
      const material=new T.MeshBasicMaterial({map:washTexture,color:0x080618,
        transparent:true,depthWrite:false,opacity:.75});
      const shade=panel(x,.049,z,w,d,material);
      shade.rotation.x=-Math.PI/2;
      shade.renderOrder=-1;
    }
    shadow(-1.14,-.42,1.45,1.1);
    shadow(1.25,-.34,2.5,3.25);
    shadow(-2.04,1.43,.92,.95);
    const lights=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),180);
    const glow=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
      map:washTexture,transparent:true,depthWrite:false,
      side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true,
      clippingPlanes:[
        new T.Plane(new T.Vector3(0,-1,0),2.9),
        new T.Plane(new T.Vector3(0,1,0),0),
        new T.Plane(new T.Vector3(-1,0,0),2.5),
        new T.Plane(new T.Vector3(1,0,0),2.5),
        new T.Plane(new T.Vector3(0,0,-1),2),
        new T.Plane(new T.Vector3(0,0,1),2)
      ]
    }),180);
    scene.add(lights,glow);
    const spill=Array.from({length:4},()=>{
      const lamp=new T.PointLight(0xffffff,1,3);
      scene.add(lamp);
      return lamp;
    });
    const pose=new T.Object3D();
    function instance(mesh,i,x,y,z,yaw,flat,w,h,d=1){
      pose.position.set(x,y,z);
      pose.rotation.set(flat?-Math.PI/2:0,yaw,0,"YXZ");
      pose.scale.set(w,h,d);
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
    }
    let active;
    // Associate each spill light with nearby LEDs on the physical layout.
    const anchors=[];
    function place(name){
      const {path,y,note}=layouts[name];
      const bed=name==="bed", desk=name==="desk", loop=name==="loop";
      $("layoutNote").textContent=note;
      canvas.setAttribute("aria-label","Bedroom lighting · "+note);
      platform.scale.y=bed? .12:.33;
      platform.position.y=bed? .325:.22;
      pedestal.visible=bed;
      const points=[];
      let i=0;
      for(let side=0;side<path.length-1;side++){
        const [x0,z0]=path[side],[x1,z1]=path[side+1];
        const dx=x1-x0,dz=z1-z0;
        const count=Math.round(10*Math.hypot(dx,dz));
        const yaw=Math.atan2(-dz,dx);
        // Two walls are cut away. Keep their ceiling edges visible.
        const open=loop && (side===1 || side===2);
        for(let j=0;j<count;j++,i++){
          const t=(j+.5)/count;
          let x=x0+t*dx,z=z0+t*dz;
          if(loop && side===0) z+=.04;
          if(loop && side===1) x-=.025;
          if(loop && side===2) z-=.025;
          if(loop && side===3) x+=.04;
          points.push([x,z]);
          instance(lights,i,x,y,z,yaw,false,.098,desk? .025:bed? .04:.068,desk? .026:.052);
          if(bed || desk){
            instance(glow,i,x,bed? .052:.848,z,yaw,true,bed? .59:.39,bed?1.63:.68);
          }else{
            instance(glow,i,x,open?y:name==="low"? .14:2.76,z,yaw,false,
              open? .38:.60,open? .45:2.93);
          }
        }
      }
      for(const mesh of [lights,glow]){
        mesh.count=i;
        mesh.instanceMatrix.needsUpdate=true;
        mesh.computeBoundingSphere();
      }
      glow.material.opacity=bed? .44:desk? .38:.39;
      const positions=bed?[[.47,-.36],[.56,.88],[1.95,.88],[2.06,-.36]]:
        desk?[[-1.85,-1.64],[-.41,-1.64],[-.41,-1.08],[-1.85,-1.08]]:
        loop?[[0,-1.3],[1.9,0],[0,1.4],[-1.9,0]]:
        [[-1.87,-1.25],[-.62,-1.25],[.62,-1.25],[1.87,-1.25]];
      spill.forEach((lamp,k)=>{
        lamp.position.set(positions[k][0],bed? .16:desk?1.04:name==="low"? .38:2.52,positions[k][1]);
        lamp.intensity=bed? .10:desk? .17:1.65;
        lamp.distance=bed?1.35:desk?1.6:3.7;
        const [px,pz]=positions[k];
        const radiusSquared=loop ? .53 : .12;
        const weights=points.map(([x,z])=>Math.exp(-((x-px)**2+(z-pz)**2)/radiusSquared));
        const total=weights.reduce((a,b)=>a+b,0);
        anchors[k]=weights.map(w=>w/total);
      });
      active=name;
    }
    const tint=new T.Color();
    function updateLights(){
      if(active!==mount.value)place(mount.value);
      key.intensity=nightOn() ? .56 : 1.95;
      fill.intensity=nightOn() ? .52 : 1.55;
      moon.visible=nightOn();
      spill.forEach(lamp=>lamp.color.set(0));
      const n=lights.count;
      for(let i=0;i<n;i++){
        tint.set(current[i%current.length]);
        lights.setColorAt(i,tint);
        glow.setColorAt(i,tint);
        for(let k=0;k<spill.length;k++){
          const w=anchors[k][i];
          if(w<.0001)continue;
          const colour=spill[k].color;
          colour.r+=tint.r*w;
          colour.g+=tint.g*w;
          colour.b+=tint.b*w;
        }
      }
      lights.instanceColor.needsUpdate=glow.instanceColor.needsUpdate=true;
    }
    function frameRoom(w,h){
      const a=angle.value*Math.PI/180;
      camera.position.set(10*Math.sin(a),7.6,10*Math.cos(a));
      camera.lookAt(0,1.35,0);
      const half=Math.max(3.20,3.55*h/w);
      Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half});
      camera.updateProjectionMatrix();
    }
    function render(){
      if(view.hidden || lost || !stage.clientWidth || !stage.clientHeight) return;
      const w=stage.clientWidth,h=stage.clientHeight;
      frameRoom(w,h);
      if(canvas.clientWidth!==w || canvas.clientHeight!==h) renderer.setSize(w,h);
      renderer.render(scene,camera);
    }
    let cover=null, previous="", lastPaint=0, lost=false;
    function refresh(force=false){
      const time=performance.now();
      if(view.hidden || lost || (!force && time-lastPaint<50))return;
      lastPaint=time;
      const key=current.join("");
      if(!force && key===previous && cover===cards[cursor]) return;
      if(cover!==cards[cursor]) {
        cover=cards[cursor];
        art.needsUpdate=true;
      }
      previous=key;
      updateLights();
      render();
    }
    angle.oninput=()=>{
      angle.style.setProperty("--pos",angle.value/angle.max*100+"%");
      render();
    };
    let drag=null;
    canvas.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      drag={x:e.clientX,angle:Number(angle.value),id:e.pointerId};
    };
    canvas.onpointermove=e=>{
      if(!drag || drag.id!==e.pointerId)return;
      angle.value=drag.angle+(drag.x-e.clientX)*100/stage.clientWidth;
      angle.oninput();
    };
    canvas.onlostpointercapture=()=>{drag=null};
    night.onclick=()=>{
      night.setAttribute("aria-pressed",String(!nightOn()));
      refresh(true);
    };
    mount.onchange=()=>refresh(true);
    // Draw a fresh high resolution frame before the WebGL back buffer clears.
    // Restore the live canvas even if a mobile browser runs out of memory.
    $("saveRoom").onclick=()=>{
      if(lost || view.hidden)return;
      const poster=document.createElement("canvas");
      poster.width=1600;
      poster.height=1200;
      const p=poster.getContext("2d");
      const ratio=renderer.getPixelRatio();
      try{
        refresh(true);
        const bg=p.createRadialGradient(800,510,90,800,510,840);
        bg.addColorStop(0,"#343047");
        bg.addColorStop(1,"#100f19");
        p.fillStyle=bg;
        p.fillRect(0,0,1600,1200);
        renderer.setDrawingBufferSize(1600,980,1);
        frameRoom(1600,980);
        renderer.render(scene,camera);
        p.drawImage(canvas,0,0);
        p.fillStyle="#ffffff";
        p.font="600 40px system-ui";
        p.fillText(cards[cursor].title,80,1045);
        p.textAlign="right";
        p.fillStyle="#cdc9db";
        p.font="500 30px system-ui";
        p.fillText("AlbumGlow  /  "+mount.selectedOptions[0].text,1520,1045);
        current.forEach((hex,i)=>{
          p.fillStyle=hex;
          p.fillRect(Math.round(80+i*28.8),1090,27,52);
        });
        downloadPNG(poster,"albumglow-"+mount.value+".png");
      }catch{
        message("Couldn’t save this room. Try Save light strip instead.");
      }finally{
        renderer.setDrawingBufferSize(stage.clientWidth,stage.clientHeight,ratio);
        render();
      }
    };
    canvas.addEventListener("webglcontextlost",()=>{
      lost=true;
      roomStatus("3D graphics paused. The strip still works while the browser restores the room.");
    });
    canvas.addEventListener("webglcontextrestored",()=>{
      lost=false;
      roomStatus();
      refresh(true);
    });
    new ResizeObserver(render).observe(stage);
    window.addEventListener("stripchange",()=>refresh(paused));
    return {refresh};
  }

  async function loadRoom(){
    if(!window.THREE){
      await new Promise((resolve,reject)=>{
        const script=document.createElement("script");
        script.src="vendor/three.min.js";
        script.onload=resolve;
        script.onerror=()=>{script.remove();reject(new Error("Missing Three.js"))};
        document.head.append(script);
      });
    }
    return start();
  }

  toggle.onclick=async ()=>{
    view.hidden=!view.hidden;
    document.body.classList.toggle("room-open",!view.hidden);
    toggle.setAttribute("aria-expanded",String(!view.hidden));
    $("roomAction").textContent=view.hidden?"3D Room":"Hide room";
    $("mountLabel").hidden=view.hidden || !room || !notice.hidden;
    showActions();
    if(view.hidden || loading)return;
    if(!room){
      roomStatus("Loading 3D room…");
      try {
        loading=loadRoom();
        room=await loading;
        roomStatus();
      } catch(error) {
        console.error(error);
        const reason=window.THREE?"The 3D room needs WebGL.":"Couldn’t load vendor/three.min.js. Check the extracted folder or your connection.";
        roomStatus(reason+" Hide and reopen the room to retry. The strip still works.");
      } finally {
        loading=null;
      }
    }
    if(view.hidden)return;
    room?.refresh(true);
    if(matchMedia("(max-width: 1039px)").matches)view.scrollIntoView({block:"nearest"});
  };

  // Only built-in sleeves can be shared by URL. Never include local image data,
  // names, paths, or the query string from the page that opened the demo.
  const sampleIds=["afterlight","tidal","soft-signal","orbit-04"];
  const sliders=["speed","blend","brightness","angle"];
  $("copyRoom").onclick=async ()=>{
    if(!sampleIds[cursor])return;
    const params=new URLSearchParams({room:mount.value,cover:sampleIds[cursor]});
    if(!nightOn())params.set("night","0");
    if(look==="classic")params.set("look","classic");
    for(const id of sliders)if($(id).value!==$(id).defaultValue)params.set(id,$(id).value);
    const url="https://advikgoel2244-collab.github.io/glowing-tribble/#"+params;
    try{
      await navigator.clipboard.writeText(url);
      message("Room link copied");
    }catch{
      $("roomURL").value=url;
      $("manualLink").showModal();
      $("roomURL").select();
    }
  };
  $("closeLink").onclick=()=>$("manualLink").close();
  function openSharedRoom(){
    const params=new URLSearchParams(location.hash.slice(1));
    const sampleIndex=sampleIds.indexOf(params.get("cover"));
    if(sampleIndex<0 || ![...mount.options].some(o=>o.value===params.get("room")))return;
    mount.value=params.get("room");
    for(const id of sliders){
      const e=$(id),v=params.get(id);
      e.value=v && /^\d+$/.test(v) && +v>=+e.min && +v<=+e.max ? v : e.defaultValue;
    }
    angle.style.setProperty("--pos",angle.value/angle.max*100+"%");
    night.setAttribute("aria-pressed",String(params.get("night")!=="0"));
    look=params.get("look")==="classic"?"classic":"balanced";
    settings();
    select(sampleIndex);
    if(!paused)redrawStill();
    if(view.hidden)toggle.click();
    else room?.refresh(true);
  }
  window.addEventListener("hashchange",openSharedRoom);
  openSharedRoom();
})();
