/* Four imaginary record sleeves, generated locally. No borrowed art or fonts. */
"use strict";
const sleeves = [
  {title: "Afterlight", artist: "Sol Moreno", note: "Sunset and violet hills"},
  {title: "Tidal", artist: "Blue Atlas", note: "Turquoise currents on a deep blue sea"},
  {title: "Soft Signal", artist: "Iris North", note: "A pink flower in a rose haze"},
  {title: "Orbit 04", artist: "Monoform", note: "Acid green orbital paths on charcoal"}
];

function sleeve(index) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 720;
  const g = canvas.getContext("2d", {willReadFrequently:true});
  let seed = 17 + index;
  const rand = () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
  function gradient(stops, x=0, y=0, x2=0, y2=720) {
    const paint = g.createLinearGradient(x,y,x2,y2);
    for(const [i,c] of stops.entries()) paint.addColorStop(i/(stops.length-1), c);
    return paint;
  }
  function fill(c) { g.fillStyle = c; g.fillRect(0,0,720,720); }
  function circle(x,y,r,c) {
    g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fill();
  }
  function type(t,x,y,font,ink,spacing=0,align="left"){
    g.fillStyle=ink; g.font=font; g.textAlign=align;
    if("letterSpacing" in g) g.letterSpacing=spacing+"px";
    g.fillText(t,x,y);
  }
  if(index===0) {
    fill(gradient(["#eb3744","#ff6332","#ff9549","#ffc36b","#ed5562","#733885"]));
    const halo=g.createRadialGradient(449,317,108,449,317,311);
    halo.addColorStop(0,"#fff67c98");halo.addColorStop(1,"#ffab0000");fill(halo);
    circle(449,317,141,"#ffe69e");
    // Layered, ragged silhouettes leave a narrow valley under the sun.
    function mountain(base,amplitude,slope,phase,ink){
      g.beginPath();g.moveTo(-1,721);
      let rough=0;
      for(let x=0;x<=722;x++){
        rough=rough*.96+(rand()-.5)*3.7;
        let v=Math.sin(x/82+phase)+.44*Math.sin(x/37+phase*.72)+.15*Math.sin(x/11+phase);
        g.lineTo(x,base+amplitude*v+rough+slope*(x-360));
      }
      g.lineTo(722,721); g.closePath(); g.fillStyle=ink; g.fill();
    }
    mountain(420,23,-.04,3.5,"#d34554");
    mountain(461,39,.22,1.5,"#aa315f");
    mountain(507,44,-.30,2.2,"#622776");
    mountain(560,47,.22,4.7,"#432272");
    mountain(638,33,-.22,4.4,"#251c55");
    mountain(688,24,.26,3.2,"#1c173e");
    type("AFTERLIGHT",37,96,"bold 78px Arial","#fff3cd",-4);
    type("SOL MORENO",43,130,"bold 18px Arial","#fff3cd",6);
    for(let i=0;i<3;i++){
      const x=140+36*i,y=276-(i%2)*22;
      g.beginPath();g.moveTo(x-11,y-5);g.quadraticCurveTo(x-4,y-5,x,y);g.quadraticCurveTo(x+4,y-8,x+11,y-9);g.strokeStyle="#532041";g.lineWidth=2.7;g.stroke();
    }
  } else if(index===1) {
    fill(gradient(["#0d1749","#1433be","#1fa9f7","#94fde3"]));
    for(let k=0;k<13;k++){
      g.beginPath();g.moveTo(0,720);
      for(let x=0;x<=722;x+=2){
        const y=225+41*k+82*Math.sin(x/161+k*.67)+47*Math.cos(x/77+k*.14);
        g.lineTo(x,y);
      }
      g.lineTo(720,720);g.closePath();
      g.fillStyle=gradient(["#a3feec","#228bee","#172891","#122055"],0,145+40*k,180,468+48*k);
      g.fill();
      g.lineWidth=3; g.strokeStyle="#74f9fc";g.stroke();
    }
    type("tidal",26,173,"italic 202px Georgia","#e2fdff",-11);
    type("BLUE ATLAS",680,80,"bold 18px Arial","#c2feff",5,"right");
  } else if(index===2) {
    fill(gradient(["#fcabae","#f993cc","#e26696"],0,0,720,720));
    g.save();g.translate(345,370);
    for(let i=0;i<10;i++){
      g.rotate(Math.PI/5);
      g.beginPath();g.ellipse(159,10,162,86,.18,0,2*Math.PI);
      g.fillStyle=gradient(["#672449","#bc144d","#ff2157","#ff9b75"],10,5,298,0);g.fill();
    }
    g.restore();
    circle(345,370,82,"#662345");circle(345,370,55,"#ff9e38");
    type("Soft",24,113,"italic 120px Georgia","#fff0d8",-6);
    type("Signal",683,675,"italic 127px Georgia","#fff0d8",-7,"right");
    type("IRIS NORTH",680,71,"bold 18px Arial","#802455",3,"right");
  } else {
    fill("#222425");
    g.save();g.translate(360,393);g.rotate(-.63);
    for(let i=0;i<29;i++){
      g.beginPath();g.ellipse(0,0,343-i*7.8,146,Math.PI*i/30,0,2*Math.PI);
      g.strokeStyle=i<19?"#b7ff2a":"#57d797";g.lineWidth=9;g.stroke();
    }
    g.restore();
    circle(360,393,81,"#d9f6bb");
    type("ORBIT 04",33,101,"bold 93px Arial","#dcffb7",-6);
    type("MONOFORM",686,686,"bold 21px Arial","#acff29",4,"right");
  }
  const pixels=g.getImageData(0,0,720,720), data=pixels.data;
  for(let p=0;p<data.length;p+=4){
    const grain=(rand()+rand()-1)*29;
    for(let j=0;j<3;j++)data[p+j]+=grain;
  }
  g.putImageData(pixels,0,0);
  return canvas;
}
