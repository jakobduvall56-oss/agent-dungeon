(function(){
"use strict";
var cv=document.getElementById("c"),ctx=cv.getContext("2d");
ctx.imageSmoothingEnabled=false;
var W=400,H=270;
var reduce=window.matchMedia("(prefers-reduced-motion:reduce)").matches;
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x|0,y|0,w|0,h|0);}
function fc(x,y,rad,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,rad,0,6.2832);ctx.fill();}
function rnd(s){s=Math.sin(s*127.1)*43758.5453;return s-Math.floor(s);}

var rooms=[
  {key:"research", x:16,  y:30,  w:120, h:84, accent:"#54e0c0", feeder:{x:136,y:86,dir:1}},
  {key:"command",  x:264, y:30,  w:120, h:84, accent:"#ff5d5d", feeder:{x:264,y:86,dir:-1}},
  {key:"analytics",x:16,  y:156, w:120, h:84, accent:"#5aa0ff", feeder:{x:136,y:180,dir:1}},
  {key:"fulfiller",x:264, y:156, w:120, h:84, accent:"#ffa64a", feeder:{x:264,y:180,dir:-1}}
];
function mk(rm,color,arm,type,sts){
  var fy=rm.y+rm.h-24;
  return {x:sts[0].x,y:fy,color:color,arm:arm,type:type,stations:sts,target:0,state:"work",
          ti:sts[0].dur,facing:1,phase:0,box:false,work:0,blink:0,nextBlink:60,bobSeed:rnd(rm.x)*6};
}
var R=rooms;
var chars={
  research: mk(R[0],"#54e0c0","#3bbfa2","research",[
    {x:R[0].x+72,act:"type",dur:140},{x:R[0].x+20,act:"inspect",dur:90},{x:R[0].x+100,act:"stir",dur:80}]),
  analytics:mk(R[2],"#7ab4ff","#4c82d2","analytics",[
    {x:R[2].x+30,act:"point",dur:120},{x:R[2].x+94,act:"type",dur:100},{x:R[2].x+84,act:"point",dur:90}]),
  command:  mk(R[1],"#ff7b7b","#d24c4c","command",[
    {x:R[1].x+60,act:"press",dur:120},{x:R[1].x+30,act:"watch",dur:100},{x:R[1].x+68,act:"press",dur:90}]),
  fulfiller:mk(R[3],"#ffb866","#d2873c","fulfiller",[
    {x:R[3].x+26,act:"pickup",dur:55,take:true},{x:R[3].x+50,act:"load",dur:65,drop:true}])
};

var stars=[];for(var i=0;i<90;i++){stars.push({x:rnd(i*1.3)*W,y:rnd(i*2.7)*H,b:0.3+rnd(i*5.1)*0.7,tw:rnd(i*9.9)*6.28});}
var neb=[];for(var n=0;n<28;n++){neb.push({x:rnd(n*3.1)*W,y:rnd(n*4.4)*H,r:7+rnd(n*7.2)*20,c:rnd(n)>0.5?"rgba(90,60,160,":"rgba(40,80,140,",a:0.04+rnd(n*2)*0.05});}
var grime=[];rooms.forEach(function(rm,ri){for(var g=0;g<22;g++){grime.push({x:rm.x+4+rnd(g*1.7+ri)*(rm.w-8),y:rm.y+4+rnd(g*2.3+ri*3)*(rm.h-8),d:rnd(g*5+ri)>0.6});}});

var L=148,Rr=252,T=86,B=180;
function loopPoint(s){s=((s%4)+4)%4;var e=Math.floor(s),f=s-e;
  if(e===0)return{x:L+(Rr-L)*f,y:T};if(e===1)return{x:Rr,y:T+(B-T)*f};
  if(e===2)return{x:Rr-(Rr-L)*f,y:B};return{x:L,y:B-(B-T)*f};}
var packages=[];for(var p=0;p<6;p++){packages.push({s:p*(4/6),prevE:-1,c:["#54e0c0","#5aa0ff","#ff5d5d","#ffa64a","#bfae7a","#9be0c0"][p%6]});}
var units=0;

function beltH(x1,x2,y,t,accent){var lo=Math.min(x1,x2),hi=Math.max(x1,x2);
  r(lo-1,y-4,hi-lo+2,9,"#0d0c16");r(lo-1,y-5,hi-lo+2,1,"#3a3650");r(lo-1,y+4,hi-lo+2,1,"#3a3650");
  var off=(t*0.9)%8;for(var x=lo-8+off;x<hi;x+=8){r(x,y-1,4,2,"#403a5c");}r(lo-1,y-4,hi-lo+2,1,accent);}
function beltV(y1,y2,x,t,accent){var lo=Math.min(y1,y2),hi=Math.max(y1,y2);
  r(x-4,lo-1,9,hi-lo+2,"#0d0c16");r(x-5,lo-1,1,hi-lo+2,"#3a3650");r(x+4,lo-1,1,hi-lo+2,"#3a3650");
  var off=(t*0.9)%8;for(var y=lo-8+off;y<hi;y+=8){r(x-1,y,2,4,"#403a5c");}r(x-4,lo-1,1,hi-lo+2,accent);}

function face(x,y,col,arm,bl){
  r(x-4,y-3,9,8,col);r(x-3,y-4,7,1,col);
  if(bl){r(x-2,y,3,1,arm);r(x+2,y,3,1,arm);}
  else{r(x-2,y-1,3,3,"#fff");r(x+2,y-1,3,3,"#fff");r(x-1,y,1,1,"#141420");r(x+3,y,1,1,"#141420");}
}
function drawChar(c,t){
  var walking=c.state==="walk";
  var step=walking?Math.round(Math.sin(c.phase)):0;
  var bob=walking?-Math.abs(step):Math.round(Math.sin(t/16+c.bobSeed));
  var x=c.x,y=c.y+bob,bl=c.blink>0;
  var aL=0,aR=0;
  if(c.box){aL=0;aR=0;}
  else if(walking){aL=step*-1;aR=step;}
  else if(c.act==="type"){var j=-1+Math.round(Math.sin(t*0.8))*-1;aL=j;aR=j;}
  else if(c.act==="inspect"||c.act==="stir"||c.act==="point"){aR=-5;}
  else if(c.act==="press"){aR=(Math.floor(t/7)%2)?-2:0;}
  else if(c.act==="pickup"){aL=2;aR=2;}
  else if(c.act==="load"){aL=-1;aR=-1;}
  else{aL=aR=Math.round(Math.sin(t/4))*-1;}

  ctx.save();
  if(c.facing<0){ctx.translate(x*2,0);ctx.scale(-1,1);}
  r(c.x-6,c.y+18,13,2,"rgba(0,0,0,.5)");
  var lx=x-3+step, rx=x+1-step;

  if(c.type==="research"){
    var sh="#6fe0cc",vt="#1f7a68";
    r(lx,y+15,3,4,"#5a5440");r(rx,y+15,3,4,"#5a5440");
    r(lx-1,y+18,4,2,"#3a2a1a");r(rx,y+18,4,2,"#3a2a1a");
    r(x-6,y+5+aL,2,6,sh);r(x+5,y+5+aR,2,6,sh);
    r(x-6,y+11+aL,2,2,c.color);r(x+5,y+11+aR,2,2,c.color);
    r(x-4,y+5,9,11,sh);
    r(x-4,y+5,3,11,vt);r(x+2,y+5,3,11,vt);r(x-4,y+5,9,1,vt);
    r(x-3,y+12,2,2,"#155a4c");r(x+2,y+12,2,2,"#155a4c");
    r(x,y+6,1,5,"#155a4c");r(x,y+10,1,1,c.color);
    face(x,y,c.color,c.arm,bl);
    r(x-4,y-5,9,3,vt);r(x-3,y-6,7,1,vt);r(x+5,y-2,1,3,"#ffd166");
  }
  else if(c.type==="analytics"){
    var ct="#e9edf6",cs="#c2c8d8",st="#3a6db5";
    r(lx,y+15,3,4,"#2c3650");r(rx,y+15,3,4,"#2c3650");
    r(lx-1,y+18,4,2,"#15131c");r(rx,y+18,4,2,"#15131c");
    r(x-6,y+5+aL,2,7,ct);r(x+5,y+5+aR,2,7,ct);
    r(x-6,y+12+aL,2,2,c.color);r(x+5,y+12+aR,2,2,c.color);
    r(x-4,y+5,9,12,ct);
    r(x-4,y+5,1,12,cs);r(x+4,y+5,1,12,cs);
    r(x-1,y+5,2,3,st);
    r(x,y+9,1,6,cs);r(x,y+10,1,1,"#5aa0ff");r(x,y+13,1,1,"#5aa0ff");
    r(x-2,y+4,2,1,cs);r(x+1,y+4,2,1,cs);r(x+1,y+12,2,2,cs);
    face(x,y,c.color,c.arm,bl);
    r(x-4,y-5,9,2,"#3a3548");
    r(x-4,y-2,9,1,"#2c4a6a");r(x-3,y-2,3,3,"#5aa0ff");r(x+2,y-2,3,3,"#5aa0ff");
    r(x-3,y-2,1,1,"#bcdcff");r(x+2,y-2,1,1,"#bcdcff");
  }
  else if(c.type==="command"){
    var pl="#6a6f82",ph="#9097a8",pd="#3c4150",ac="#ff5d5d";
    r(lx,y+15,3,4,pd);r(rx,y+15,3,4,pd);
    r(lx-1,y+18,4,2,"#15131c");r(rx,y+18,4,2,"#15131c");
    r(x-6,y+5+aL,2,6,pl);r(x+5,y+5+aR,2,6,pl);
    r(x-6,y+11+aL,2,2,ph);r(x+5,y+11+aR,2,2,ph);
    r(x-4,y+5,9,11,pl);r(x-4,y+5,9,1,ph);r(x,y+6,1,9,pd);
    r(x-7,y+4,3,3,ph);r(x+5,y+4,3,3,ph);r(x-7,y+4,3,1,ac);r(x+5,y+4,3,1,ac);
    r(x-1,y+8,3,3,ac);r(x,y+9,1,1,"#2a1418");
    r(x-3,y+4,7,1,pd);r(x-3,y+13,7,1,pd);
    r(x-4,y-4,9,8,pl);r(x-4,y-4,9,1,ph);
    r(x-3,y-1,7,2,"#2a1418");r(x-3,y,7,1,(t%24<12)?"#ff8a6b":ac);
    r(x+3,y-7,1,4,ac);r(x+2,y-7,2,2,(t%20<10)?"#ffd0d0":ac);
  }
  else{
    var sb="#3a5a8a",hv="#ffb347",rf="#fff2c0";
    r(lx,y+15,3,4,"#3a4a6a");r(rx,y+15,3,4,"#3a4a6a");
    r(lx-1,y+18,4,2,"#3a2a1a");r(rx,y+18,4,2,"#3a2a1a");
    r(x-6,y+5+aL,2,6,sb);r(x+5,y+5+aR,2,6,sb);
    r(x-6,y+11+aL,2,2,"#6b4a2a");r(x+5,y+11+aR,2,2,"#6b4a2a");
    r(x-4,y+5,9,11,sb);r(x-1,y+5,1,11,"#2a4366");r(x-4,y+8,9,1,"#2a4366");
    r(x-4,y+5,3,11,hv);r(x+2,y+5,3,11,hv);r(x-4,y+5,9,1,hv);
    r(x-4,y+8,3,1,rf);r(x+2,y+8,3,1,rf);r(x-4,y+11,3,1,rf);r(x+2,y+11,3,1,rf);
    face(x,y,c.color,c.arm,bl);
    r(x-4,y-5,9,3,"#d2873c");r(x-4,y-5,9,2,c.color);
    r(x-8,y-3,4,1,"#a86a2a");r(x,y-6,1,1,"#a86a2a");
  }

  if(c.box){ // carried crate held in front
    r(x+3,y+7,7,7,"#6b4a2a");r(x+3,y+7,7,1,"#8a6238");r(x+4,y+8,5,5,"#5a3e22");
    r(x+6,y+8,1,5,"#3e2a16");r(x+3,y+10,7,1,"#3e2a16");
    r(x+2,y+10,2,2,c.color);r(x+9,y+10,2,2,c.color); // gloved hands
  }
  ctx.restore();
}

function updateChar(c,t){
  c.nextBlink--;if(c.nextBlink<=0){c.blink=6;c.nextBlink=80+rnd(t+c.x)*160;}if(c.blink>0)c.blink--;
  if(c.work>0)c.work--;
  var st=c.stations[c.target];
  if(c.state==="walk"){
    var dx=st.x-c.x, sp=(c.work>0?1.2:0.62);
    if(Math.abs(dx)<=sp){c.x=st.x;c.state="work";c.ti=st.dur;}
    else{c.facing=dx<0?-1:1;c.x+=sp*(dx<0?-1:1);c.phase+=0.55;}
  } else {
    c.ti-=(c.work>0?2:1);
    if(c.ti<=0){
      if(st.take)c.box=true;
      if(st.drop)c.box=false;
      c.target=(c.target+1)%c.stations.length;
      c.state="walk";
    }
  }
}

function roomShell(rm){
  r(rm.x-2,rm.y-2,rm.w+4,rm.h+4,"#0d0c16");
  r(rm.x,rm.y,rm.w,rm.h,"#221f2c");
  r(rm.x,rm.y,rm.w,2,"#332e42");r(rm.x,rm.y,2,rm.h,"#332e42");
  r(rm.x,rm.y+rm.h-2,rm.w,2,"#15131c");r(rm.x+rm.w-2,rm.y,2,rm.h,"#15131c");
  r(rm.x+3,rm.y+rm.h-12,rm.w-6,9,"#1a1822");
  for(var fx=rm.x+5;fx<rm.x+rm.w-4;fx+=10){r(fx,rm.y+rm.h-12,1,9,"#13111a");}
  [[rm.x+3,rm.y+3],[rm.x+rm.w-5,rm.y+3],[rm.x+3,rm.y+rm.h-5],[rm.x+rm.w-5,rm.y+rm.h-5]].forEach(function(p){r(p[0],p[1],2,2,"#46415c");});
  r(rm.x+2,rm.y+2,rm.w-4,1,rm.accent);
  ctx.globalAlpha=0.09;r(rm.x,rm.y,rm.w,rm.h,rm.accent);ctx.globalAlpha=1;
}
function monitor(x,y,w,h,scr,accent){r(x-1,y-1,w+2,h+2,"#0c0b13");r(x,y,w,h,scr);r(x,y,w,1,accent);}

function drawResearch(rm,t,c,P){var X=rm.x,Y=rm.y;
  r(X+6,Y+8,24,52,"#15131d");r(X+6,Y+8,24,1,"#3a3550");
  for(var s=0;s<7;s++){r(X+9,Y+12+s*6,18,4,"#0e0c16");r(X+10,Y+13+s*6,2,2,(Math.floor(t/10)+s)%4?"#1d6b58":"#54e0c0");r(X+13,Y+13+s*6,2,2,(s%2)?"#6b5a1d":"#ffd166");}
  r(X+38,Y+46,74,4,"#2c2838");r(X+40,Y+50,3,10,"#211e2a");r(X+107,Y+50,3,10,"#211e2a");
  for(var m=0;m<3;m++){var mx=X+40+m*24;monitor(mx,Y+26,20,18,"#0e1a18","#54e0c0");for(var ln=0;ln<4;ln++){var lw=((Math.floor(t/8)+ln+m)%5<3?14:7);r(mx+2,Y+29+ln*4,lw,2,"rgba(84,224,192,"+(0.35+P*0.5)+")");}}
  r(X+52,Y+50,32,4,"#1a1822");for(var k=0;k<7;k++){r(X+54+k*4,Y+51,2,2,"#33303e");}r(X+88,Y+51,3,3,"#33303e");
  var fx=X+98,fy=Y+8;r(fx+2,fy,4,2,"#3a3648");r(fx,fy+2,8,8,"rgba(84,224,192,.5)");r(fx+1,fy+8,6,2,c.color);for(var b=0;b<3;b++){var by=fy+8-((t/6+b*7)%9);r(fx+2+b*2,by,1,1,"#aef5e6");}
  r(X+34,Y+6,2,40,"#1d3b35");
  drawChar(c,t);
}
function drawCommand(rm,t,c,P){var X=rm.x,Y=rm.y;
  r(X+6,Y+7,72,30,"#0c0a12");
  monitor(X+8,Y+9,32,12,"#10202a","#ff5d5d");for(var gx=0;gx<5;gx++)for(var gy=0;gy<2;gy++){if(rnd(gx*3+gy)>0.5)r(X+10+gx*6,Y+11+gy*5,4,3,"#1d3b45");}
  var bx=X+56,by=Y+15;monitor(X+44,Y+9,30,18,"#150b0e","#ff5d5d");ctx.globalAlpha=0.3;for(var rr=3;rr<11;rr+=3){r(bx-rr,by,rr*2,1,"#ff5d5d");}ctx.globalAlpha=1;var ra=(t/12)%6.28;r(Math.round(bx+Math.cos(ra)*8),Math.round(by+Math.sin(ra)*6),1,1,"#ffd0d0");r(bx-1,by-1,2,2,"#ff5d5d");
  monitor(X+8,Y+23,32,12,"#150b0e","#ff5d5d");for(var sb=0;sb<3;sb++){r(X+10,Y+25+sb*3,2+Math.abs(Math.sin(t/15+sb))*22,2,"#ff8a6b");}
  r(X+92,Y+6,22,30,"#2a1418");r(X+92,Y+6,22,1,"#ff5d5d");r(X+99,Y+12,8,8,"#ff5d5d");r(X+101,Y+14,4,4,"#2a1418");r(X+98,Y+22,12,2,"#7a3a3e");
  r(X+44,Y+44,40,3,"#2a1418");r(X+58,Y+30,14,16,"#3a1c20");r(X+57,Y+28,16,4,"#4a2428");r(X+58,Y+30,14,2,"#ff5d5d");r(X+59,Y+44,12,3,"#241216");
  r(X+30,Y+50,66,8,"#241216");r(X+30,Y+50,66,1,"#ff5d5d");for(var bn=0;bn<9;bn++){var on=(Math.floor(t/10)+bn)%3===0;r(X+34+bn*6,Y+52,3,3,on?"#ff5d5d":"#3a1e22");}
  ctx.globalAlpha=0.12;r(X+30,Y+58,66,2,"#ff5d5d");ctx.globalAlpha=1;
  drawChar(c,t);
}
function drawAnalytics(rm,t,c,P){var X=rm.x,Y=rm.y;
  r(X+6,Y+7,52,34,"#e9ecf4");r(X+6,Y+7,52,1,"#5aa0ff");r(X+6,Y+7,1,34,"#b9c2d6");
  for(var ax=0;ax<8;ax++){r(X+10+ax*5,Y+12,1,26,"rgba(90,120,160,.25)");}
  for(var gx2=0;gx2<46;gx2+=3){var gy2=Y+34-Math.round((Math.sin((gx2+t)/9)+1)*8)-2;r(X+10+gx2,gy2,2,2,"#3a7adc");}
  r(X+44,Y+12,2,2,"#ff5d5d");r(X+46,Y+14,2,2,"#ff5d5d");r(X+48,Y+16,2,2,"#ff5d5d");
  r(X+62,Y+7,52,34,"#e9ecf4");r(X+62,Y+7,52,1,"#5aa0ff");
  for(var bc=0;bc<6;bc++){var bh=4+Math.abs(Math.sin(t/22+bc))*18*(0.5+P);r(X+66+bc*7,Y+38-bh,5,bh,"#5aa0ff");}
  for(var eq=0;eq<3;eq++){r(X+66,Y+10+eq*4,10+eq*3,1,"#7a86a0");}
  r(X+8,Y+44,8,8,"#ffd166");r(X+18,Y+45,8,8,"#ff8aa0");r(X+28,Y+44,8,8,"#9be0c0");
  r(X+80,Y+48,32,3,"#2c2838");r(X+88,Y+40,18,9,"#2a2735");monitor(X+89,Y+41,16,7,"#0e1626","#5aa0ff");r(X+87,Y+49,20,2,"#1a1822");
  drawChar(c,t);
}
function drawFulfiller(rm,t,c,P){var X=rm.x,Y=rm.y;
  r(X+58,Y+22,42,30,"#cfcad6");r(X+58,Y+22,42,1,"#eef0f6");r(X+58,Y+51,42,2,"#9a95a6");r(X+58,Y+34,42,2,"#ffa64a");
  r(X+52,Y+22,6,30,"#b6b1c0");r(X+50,Y+22,2,30,"#8a8596");
  r(X+60,Y+24,8,26,"#1a1620");r(X+61,Y+38,6,5,"#6b4a2a");r(X+61,Y+44,6,5,"#7a5630");
  r(X+100,Y+28,14,24,"#bdb8c8");r(X+100,Y+28,14,1,"#eef0f6");monitor(X+102,Y+31,9,8,"#10202a","#ffa64a");r(X+112,Y+40,2,8,"#9a95a6");
  fc(X+66,Y+54,4,"#15131c");fc(X+66,Y+54,2,"#3a3548");fc(X+104,Y+54,4,"#15131c");fc(X+104,Y+54,2,"#3a3548");
  r(X+113,Y+44,1,3,(t%24<12)?"#fff2c0":"#8a7a3a");
  for(var ds=0;ds<5;ds++){r(X+8+ds*9,Y+60,5,2,(ds%2)?"#ffa64a":"#3a2c14");}
  function crate(cx,cy){r(cx,cy,11,10,"#6b4a2a");r(cx,cy,11,1,"#8a6238");r(cx+1,cy+1,9,8,"#5a3e22");r(cx+4,cy+1,1,8,"#3e2a16");r(cx,cy+4,11,1,"#3e2a16");}
  crate(X+10,Y+40);crate(X+22,Y+40);crate(X+16,Y+29);r(X+8,Y+50,26,3,"#3a2c14");
  r(X+38,Y+46,16,3,"#2c2412");r(X+42,Y+40,8,6,"#3a2c14");r(X+45,Y+42,2,2,"#ffa64a");
  var arrow=Math.floor(t/6)%3;for(var aw=0;aw<3;aw++){r(X+38+aw*5,Y+10,2,2,aw<=arrow?"#ffa64a":"#3a2c14");}
  drawChar(c,t);
}

function drawRoom(rm,t){
  var c=chars[rm.key];
  var P=(c.state==="work")?(Math.sin(t/4)*0.5+0.5):0.3;
  roomShell(rm);
  if(rm.key==="research")drawResearch(rm,t,c,P);
  else if(rm.key==="command")drawCommand(rm,t,c,P);
  else if(rm.key==="analytics")drawAnalytics(rm,t,c,P);
  else drawFulfiller(rm,t,c,P);
  grime.forEach(function(g){if(g.x>=rm.x&&g.x<=rm.x+rm.w&&g.y>=rm.y&&g.y<=rm.y+rm.h)r(g.x,g.y,1,1,g.d?"rgba(0,0,0,.35)":"rgba(80,60,40,.25)");});
}

function frame(t){
  var grd=ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,"#0c0a18");grd.addColorStop(0.6,"#08070f");grd.addColorStop(1,"#050509");
  ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
  neb.forEach(function(nb){ctx.fillStyle=nb.c+nb.a+")";ctx.beginPath();ctx.arc(nb.x,nb.y,nb.r,0,6.28);ctx.fill();});
  stars.forEach(function(st){ctx.globalAlpha=st.b*(0.6+0.4*Math.sin(t/18+st.tw));r(st.x,st.y,1,1,"#dfe3ff");});ctx.globalAlpha=1;
  ctx.globalAlpha=0.55;fc(202,135,24,"#241a3a");fc(196,129,24,"#2e2350");
  ctx.globalAlpha=0.4;r(180,138,40,1,"#3a2d5c");r(184,144,34,1,"#3a2d5c");ctx.globalAlpha=1;

  beltH(L,Rr,T,t,"#4a4660");beltV(T,B,Rr,t,"#4a4660");beltH(Rr,L,B,t,"#4a4660");beltV(B,T,L,t,"#4a4660");
  [[L,T],[Rr,T],[Rr,B],[L,B]].forEach(function(p){r(p[0]-5,p[1]-5,10,10,"#1a1726");r(p[0]-5,p[1]-5,10,1,"#3a3650");});
  rooms.forEach(function(rm){var f=rm.feeder;if(f.dir===1)beltH(f.x,f.x+12,f.y,t,rm.accent);else beltH(f.x-12,f.x,f.y,t,rm.accent);});

  packages.forEach(function(pk){
    pk.s+=reduce?0.004:0.0075;
    var e=Math.floor(((pk.s%4)+4)%4);
    if(pk.prevE!==-1&&e!==pk.prevE){
      var cr=["research","command","fulfiller","analytics"][e];
      if(chars[cr])chars[cr].work=26;
      if(e===0){units++;document.getElementById("units").textContent=("00"+units).slice(-3);}
    }
    pk.prevE=e;var pt=loopPoint(pk.s);
    r(pt.x-2,pt.y-2,4,4,"#0d0c16");r(pt.x-2,pt.y-2,4,4,pk.c);r(pt.x-2,pt.y-2,4,1,"#fff");r(pt.x-1,pt.y-1,1,1,"rgba(255,255,255,.4)");
  });

  rooms.forEach(function(rm){drawRoom(rm,t);});
  Object.keys(chars).forEach(function(k){updateChar(chars[k],t);});
}
var tt=0;function loop(){tt+=reduce?0.6:1;frame(tt);requestAnimationFrame(loop);}loop();

function placeLabels(){
  function set(id,rm){var el=document.getElementById(id);el.style.left=((rm.x+rm.w/2)/W*100)+"%";el.style.top=((rm.y-1)/H*100)+"%";}
  set("lblR",rooms[0]);set("lblC",rooms[1]);set("lblA",rooms[2]);set("lblF",rooms[3]);
}
placeLabels();window.addEventListener("resize",placeLabels);
cv.addEventListener("click",function(e){
  var rect=cv.getBoundingClientRect();
  var x=(e.clientX-rect.left)/rect.width*W,y=(e.clientY-rect.top)/rect.height*H;
  rooms.forEach(function(rm){if(x>=rm.x&&x<=rm.x+rm.w&&y>=rm.y&&y<=rm.y+rm.h)chars[rm.key].work=40;});
});
})();