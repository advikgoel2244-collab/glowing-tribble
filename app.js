"use strict";
const $ = id => document.getElementById(id);
const ctx = $("cover").getContext("2d");
const small = document.createElement("canvas");
small.width=small.height=160;
const sample = small.getContext("2d",{willReadFrequently:true});
const animator = new Glow.Animator();
const cards = sleeves.map((meta,i)=>({...meta,image:sleeve(i)}));
const zones = [], halos=[];
let cursor=0, look="balanced", colors=[], current=[], selected=0, inspecting=false;
let paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
let fileToken=0, last=0, toastTimer;
function message(t){
  clearTimeout(toastTimer); $("toast").textContent=t;
  toastTimer=setTimeout(()=>$("toast").textContent="",3300);
}
function add(parent,tag){
  const e=document.createElement(tag);$(parent).append(e);return e;
}
function describe(btn,label){
  btn.setAttribute("aria-label",label);btn.title=label;
}
for(let z=0;z<50;z++){
  zones.push(add("strip","i"));halos.push(add("bloom","i"));
}
function thumbnail(card,i){
  const btn=add("samples","button");
  describe(btn,"Show "+card.title);
  const art=document.createElement("canvas");
  art.width=art.height=88;art.getContext("2d").drawImage(card.image,0,0,88,88);
  btn.append(art);btn.onclick=()=>select(i);
}
cards.forEach(thumbnail);
function refreshPalette(raw){
  colors=Glow.styled(raw,look);
  const pct=Glow.percentages(colors);
  $("palette").replaceChildren();
  colors.forEach(([rgb],i)=>{
    const hex=Glow.hex(rgb).toUpperCase();
    const btn=add("palette","button");
    const dot=document.createElement("i");dot.style.background=hex;
    btn.append(dot,pct[i]+"%");
    describe(btn,hex+" · "+pct[i]+"% · Copy colour");
    btn.onclick=async()=>{
      try{await navigator.clipboard.writeText(hex);message("Copied "+hex)}
      catch{message("Colour "+hex)}
    };
  });
  document.querySelectorAll("[data-look]").forEach(b=>b.setAttribute("aria-pressed",String(look===b.dataset.look)));
  const accent=colors.reduce((a,b)=>Math.max(...a[0])>Math.max(...b[0])?a:b)[0];
  document.body.style.setProperty("--halo",Glow.hex(colors[0][0]));
  document.body.style.setProperty("--accent",Glow.hex(accent.map(c=>.62*c+.38)));
  if(paused) redrawStill();
}
function select(i){
  cursor=(i+cards.length)%cards.length;
  const card=cards[cursor];
  ctx.drawImage(card.image,0,0);
  $("cover").setAttribute("aria-label",card.note);
  $("number").textContent=cursor===4?"Your cover":"Sample cover   /   0"+(cursor+1)+" of 04";
  $("title").textContent=card.title;
  $("artist").textContent=card.artist;
  Array.from($("samples").children).forEach((b,n)=>b.setAttribute("aria-pressed",String(n===cursor)));
  if(!card.palette){
    sample.drawImage(card.image,0,0,160,160);
    card.palette=Glow.extract(sample.getImageData(0,0,160,160).data,160,160);
  }
  refreshPalette(card.palette);
}
function inspect(z){
  zones[selected].classList.remove("focused");
  selected=Math.max(0,Math.min(49,z));
  zones[selected].classList.toggle("focused",inspecting);
  $("strip").setAttribute("aria-valuenow",selected+1);
  const value="Zone "+String(selected+1).padStart(2,"0")+" / "+current[selected];
  $("strip").setAttribute("aria-valuetext",value);
  $("zone").textContent=inspecting?value:"50 zones  /  5 metres";
}
function draw(frame){
  const b=Number($("brightness").value)/100;
  current=frame.map((rgb,i)=>{
    const color=Glow.hex(rgb.map(c=>c*b)).toUpperCase();
    if(color!==current[i])zones[i].style.backgroundColor=halos[i].style.backgroundColor=color;
    return color;
  });
  if(inspecting)inspect(selected);
}
function redrawStill(){
  animator.last=animator.old=animator.palette=null;
  draw(animator.tick(colors,0));
}
function tick(now){
  if(!paused&&!document.hidden)draw(animator.tick(colors,last?Math.min(.1,(now-last)/1000):0));
  last=now;requestAnimationFrame(tick);
}
function playback(){
  describe($("pause"),paused?"Resume animation":"Pause animation");
  $("pause").firstChild.firstChild.setAttribute("href",paused?"#play":"#stop");
  $("state").textContent=paused?"Paused":"Live preview";
  $("dot").classList.toggle("paused",paused);
}
$("pause").onclick=()=>{paused=!paused;playback()};
$("prev").onclick=()=>select(cursor-1);
$("forward").onclick=()=>select(cursor+1);
document.querySelectorAll("[data-look]").forEach(btn=>{
  btn.onclick=()=>{look=btn.dataset.look;refreshPalette(cards[cursor].palette)};
});
function settings(){
  for(const id of ["speed","blend","brightness"]){
    const r=$(id);r.style.setProperty("--pos",100*(r.value-r.min)/(r.max-r.min)+"%");
  }
  animator.speed=Number($("speed").value)/100;
  animator.blend=Number($("blend").value)/100;
  $("rate").textContent=animator.speed.toFixed(2)+"×";
  $("mix").textContent=$("blend").value+"%";
  $("level").textContent=$("brightness").value+"%";
  if(paused && colors.length)redrawStill();
}
document.querySelectorAll('input[type="range"]').forEach(e=>e.oninput=settings);
$("default").onclick=()=>{
  for(const id of ["speed","blend","brightness"])$(id).value=$(id).defaultValue;
  look="balanced";settings();refreshPalette(cards[cursor].palette);message("Settings reset");
};
$("strip").onpointermove=$("strip").onpointerdown=e=>{
  const area=$("strip").getBoundingClientRect();inspecting=true;
  inspect(Math.floor(50*(e.clientX-area.left)/area.width));
};
$("strip").onfocus=()=>{inspecting=true;inspect(selected)};
$("strip").onblur=$("strip").onpointerleave=()=>{inspecting=false;inspect(selected)};
$("strip").onkeydown=e=>{
  const move={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:49};
  if(Object.hasOwn(move,e.key)){e.preventDefault();inspecting=true;inspect(move[e.key])}
};
$("about").onclick=()=>$("notes").showModal();
$("close").onclick=()=>$("notes").close();
$("upload").onclick=()=>$("file").click();
async function openImage(file){
  if(!file)return;
  const token=++fileToken;
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>15*1024*1024){
    message("Choose a JPG, PNG or WebP up to 15 MB.");return;
  }
  let bitmap;
  try{
    bitmap=await createImageBitmap(file);
    if(token!==fileToken)return;
    if(bitmap.width*bitmap.height>32e6){message("Choose an image up to 32 megapixels.");return}
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=720;
    const g=canvas.getContext("2d"), side=Math.min(bitmap.width,bitmap.height);
    g.fillStyle="#15151b";g.fillRect(0,0,720,720);
    g.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,720,720);
    const card={title:"Your artwork",artist:"Local image",note:"Your uploaded cover",image:canvas};
    if(cards.length===5)$("samples").lastChild.remove();
    cards[4]=card;thumbnail(card,4);select(4);
  }catch{message("Couldn’t open that image. Try a different file.")}
  finally{bitmap?.close()}
}
$("file").onchange=e=>{openImage(e.target.files[0]);e.target.value=""};
window.addEventListener("dragover",e=>{e.preventDefault();document.body.classList.add("drag")});
window.addEventListener("dragleave",e=>{if(!e.relatedTarget)document.body.classList.remove("drag")});
window.addEventListener("drop",e=>{e.preventDefault();document.body.classList.remove("drag");openImage(e.dataTransfer.files[0])});
$("export").onclick=()=>{
  const canvas=document.createElement("canvas");canvas.width=1800;canvas.height=360;
  const g=canvas.getContext("2d");
  current.forEach((color,i)=>{g.fillStyle=color;g.fillRect(36*i,0,36,360)});
  const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="albumglow-strip.png";a.click();
};
settings();select(0);playback();draw(animator.tick(colors,0));requestAnimationFrame(tick);
