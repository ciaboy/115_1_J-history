/* Modular pixel sprites. Coordinates are on an 80 × 64 virtual pixel grid. */
window.BOSS_ART = (function () {
  const ink = "#16121a";
  const palettes = {
    earth: ["#35232a","#624231","#92613d","#bb8d57","#e4bc80"],
    sea: ["#172234","#263b56","#385c76","#64899b","#b6d8d8"],
    iron: ["#24212b","#41404a","#62606a","#92919a","#cbc2ab"],
    gold: ["#42302c","#745039","#a77a40","#d4a75c","#f2d58e"],
    red: ["#321e29","#652b30","#943e3b","#c7624d","#f19c70"],
    green: ["#18282a","#28443e","#3c6354","#668771","#a4b89a"],
    purple: ["#251d32","#43304e","#67476e","#906389","#c29bb1"],
    bone: ["#46363b","#776455","#a99475","#d0ba94","#eee1bd"],
    white: ["#26384d","#496379","#7294a5","#a4bbc2","#d9e1d5"]
  };
  const configs = {
    "5-1": ["earth","gold","earth"], "5-2": ["sea","white","sea"],
    "5-3": ["iron","earth","gold"], "5-all": ["sea","gold","gold"],
    "6-1": ["red","iron","red"], "6-2": ["green","purple","green"],
    "6-3": ["iron","gold","bone"], "6-all": ["purple","red","purple"],
    final: ["sea","red","gold"]
  };
  const hash = (x,y,s) => ((x*37 + y*71 + s*13 + (x*y)%17) % 29 + 29) % 29;
  class Pixels {
    constructor() { this.data = new Array(80*64).fill(null); }
    dot(x,y,c) {
      x=Math.round(x); y=Math.round(y);
      if(x>=0 && x<80 && y>=0 && y<64) this.data[y*80+x]=c;
    }
    // Scan-converted polygons with a one-pixel ink contour and directional bevel.
    poly(points, palette, texture=0) {
      const p=palettes[palette], xs=points.map(v=>v[0]), ys=points.map(v=>v[1]);
      const x0=Math.max(0,Math.floor(Math.min(...xs))-1), x1=Math.min(79,Math.ceil(Math.max(...xs))+1);
      const y0=Math.max(0,Math.floor(Math.min(...ys))-1), y1=Math.min(63,Math.ceil(Math.max(...ys))+1);
      const inside=(x,y)=>{
        let hit=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++){
          const [a,b]=points[i], [c,d]=points[j];
          if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) hit=!hit;
        }
        return hit;
      };
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
        const a=inside(x+.5,y+.5);
        if(!a) {
          if(inside(x+1.5,y+.5)||inside(x-.5,y+.5)||inside(x+.5,y+1.5)||inside(x+.5,y-.5)) this.dot(x,y,ink);
          continue;
        }
        const top=!inside(x+.5,y-.5), left=!inside(x-.5,y+.5);
        const bottom=!inside(x+.5,y+1.5), right=!inside(x+1.5,y+.5);
        let shade=2;
        if(top || left) shade=4;
        else if(bottom || right) shade=0;
        else if(!inside(x+.5,y-2.5)||!inside(x-2.5,y+.5)) shade=3;
        else if(!inside(x+.5,y+3.5)||!inside(x+3.5,y+.5)) shade=1;
        else {
          const n=hash(x,y,texture);
          if(texture===1 && ((x+2*y)%7===0)) shade=1;
          else if(texture===2 && ((x%5===0 && y%4===0)||(x%5===1 && y%4===1))) shade=3;
          else if(n<3) shade=1;
          else if(n>25) shade=3;
        }
        this.dot(x,y,p[shade]);
      }
    }
    line(points,c,w=1) {
      for(let i=1;i<points.length;i++){
        let [x,y]=points[i-1]; const [a,b]=points[i];
        const n=Math.max(Math.abs(a-x),Math.abs(b-y),1);
        for(let k=0;k<=n;k++) for(let u=0;u<w;u++)
          this.dot(x+(a-x)*k/n+u,y+(b-y)*k/n,c);
      }
    }
    rect(x,y,w,h,c) { for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) this.dot(i,j,c); }
    svg() {
      const runs={};
      for(let y=0;y<64;y++) for(let x=0;x<80;){
        const c=this.data[y*80+x]; let end=x+1;
        while(end<80 && this.data[y*80+end]===c) end++;
        if(c) (runs[c]||(runs[c]=[])).push("M"+x+" "+y+"h"+(end-x)+"v1H"+x+"z");
        x=end;
      }
      return Object.entries(runs).map(([c,d])=>'<path fill="'+c+'" d="'+d.join("")+'"/>').join("");
    }
  }
  function renderBossSVG(stageId, phase) {
    const id=Object.prototype.hasOwnProperty.call(configs,stageId)?stageId:"5-1";
    const state=phase===2||phase===3?phase:1;
    const [body,trim,accent]=configs[id];
    const back=new Pixels(), torso=new Pixels(), head=new Pixels(), front=new Pixels();
    const P=(layer,points,pal,tex=0)=>layer.poly(points,pal,tex);
    if(id==="5-all" || id==="final" || state===2) {
      // Pixel coin / sun wheel, behind the creature.
      const cx=40,cy=19,r=id==="final"?16:13;
      for(let a=0;a<32;a++){
        const t=a*Math.PI/16;
        back.dot(cx+Math.cos(t)*r,cy+Math.sin(t)*r,palettes.gold[3]);
        if(a%2===0) {
          back.line([[cx+Math.cos(t)*(r+1),cy+Math.sin(t)*(r+1)],
            [cx+Math.cos(t)*(r+3),cy+Math.sin(t)*(r+3)]],palettes.gold[2]);
          back.rect(Math.round(cx+Math.cos(t)*r)-1,Math.round(cy+Math.sin(t)*r),2,2,palettes.gold[4]);
        }
      }
    }
    // Torn, billowing cloak or smoke behind the silhouette.
    P(back,[[39,15],[27,17],[19,22],[14,31],[5,41],[2,48],[13,45],[9,51],[22,48],[31,51],[42,43],[53,41],[59,31],[54,22]],trim,1);
    P(back,[[30,21],[23,24],[17,36],[8,43],[19,40],[24,34],[21,44],[30,39],[37,28]],body,1);
    if(id==="5-2") {
      P(back,[[7,40],[12,31],[17,28],[21,22],[27,20],[32,23],[30,27],[26,25],[22,27],[20,33],[26,32],[20,39],[12,44]],"white",1);
    }
    for(let i=0;i<12;i++){
      const x=3+(i*13%73), y=13+(i*7%35);
      back.rect(x,y,2,1,palettes[accent][2]); back.dot(x+1,y-1,palettes[accent][3]);
    }
    const dragon=["5-1","5-2","5-all","final"].includes(id);
    const humanoid=["6-1","6-all"].includes(id);
    if(dragon) {
      // Coiled neck and plated belly.
      P(torso,[[13,43],[21,34],[30,31],[35,23],[43,18],[53,18],[58,24],[54,31],[48,31],[44,38],[37,44],[25,48],[14,47],[8,49]],body,2);
      P(torso,[[14,44],[27,41],[36,35],[42,26],[50,23],[54,26],[48,29],[43,38],[35,43],[24,46]],trim,1);
      for(let i=0;i<5;i++){
        const x=25+i*4,y=37-i*3;
        P(torso,[[x,y],[x-2,y-5],[x+1,y-8],[x+4,y-2]],accent);
      }
      if(id==="5-all" || id==="final") {
        P(torso,[[33,24],[27,18],[29,13],[35,18],[38,24],[43,25],[42,32]],trim,2);
      }
    } else if(id==="5-3") {
      // Armored steam hull, bridge and riveted stacks.
      P(torso,[[7,36],[19,37],[28,34],[55,32],[72,27],[67,39],[57,46],[26,49],[13,44]],body,1);
      P(torso,[[12,38],[28,41],[52,38],[69,32],[65,38],[49,43],[25,46],[14,42]],trim,2);
      P(torso,[[23,34],[23,26],[31,23],[47,24],[54,32],[53,36]],body,2);
      for(const x of [27,42]) {
        P(torso,[[x,26],[x-1,15],[x+5,14],[x+7,26]],trim,1);
        P(back,[[x-1,15],[x-5,12],[x-4,9],[x-9,7],[x-4,5],[x+2,9],[x+5,13]],"iron",1);
      }
      for(let x=21;x<63;x+=5){torso.rect(x,40-Math.floor((x-21)/12),2,2,palettes.gold[3]);}
    } else if(id==="6-3") {
      P(torso,[[15,25],[23,19],[40,17],[55,22],[61,32],[58,44],[53,51],[46,51],[43,38],[32,38],[29,51],[21,51],[18,41],[12,35]],body,1);
      P(torso,[[22,23],[35,19],[48,21],[56,27],[53,33],[38,30],[23,34]],trim,2);
      P(torso,[[18,33],[29,32],[31,41],[27,49],[19,49]],body,1);
      for(let x=21;x<56;x+=4) torso.rect(x,24+Math.floor(Math.abs(36-x)/7),2,1,palettes.gold[4]);
      for(let i=0;i<5;i++) P(back,[[12+i*10,53],[15+i*10,49],[19+i*10,51],[18+i*10,55]],"iron",1);
    } else if(id==="6-2") {
      P(torso,[[22,28],[27,22],[34,19],[43,19],[51,22],[57,29],[55,37],[50,40],[53,46],[46,45],[42,51],[37,48],[31,51],[29,45],[21,46],[24,39],[19,35]],body,1);
      P(torso,[[28,28],[36,24],[47,27],[51,34],[46,40],[39,43],[30,39],[25,35]],"green",2);
      for(let i=0;i<4;i++){
        const y=32+i*3;
        torso.line([[29,y],[35,y+2],[43,y+1],[49,y-1]],palettes.green[i%2?1:3]);
      }
    } else {
      // Low stance, layered armor, fur mantle.
      P(torso,[[23,33],[20,27],[25,22],[32,20],[46,20],[54,24],[59,32],[53,38],[47,40],[48,45],[38,49],[27,44]],body,1);
      P(torso,[[24,23],[29,20],[36,22],[33,28],[26,30],[21,28]],trim,2);
      P(torso,[[45,22],[51,20],[57,25],[60,31],[52,33],[46,28]],trim,2);
      for(let i=0;i<4;i++){
        const y=30+i*3;
        P(torso,[[30-i,y],[40,y+2],[49+i,y-1],[47+i,y+2],[40,y+5],[30-i,y+2]],i%2?body:trim,1);
      }
      P(torso,[[29,42],[39,45],[36,50],[28,53],[20,54],[21,50]],body,1);
      P(torso,[[40,45],[49,42],[56,48],[57,53],[50,54],[42,50]],trim,1);
      P(torso,[[19,52],[28,50],[30,53],[27,56],[17,56]],"iron",1);
      P(torso,[[49,52],[56,50],[61,54],[60,56],[49,56]],"iron",1);
    }
    const dragonHead=(layer,x,y,flip,pal)=>{
      const pts=arr=>arr.map(([a,b])=>[x+(flip?-a:a),y+b]);
      const q=(arr,p,t=0)=>P(layer,pts(arr),p,t);
      q([[0,8],[-4,3],[-6,-3],[-3,-2],[1,2],[0,-5],[2,-8],[5,-2],[7,2],[11,4]],"bone",1);
      q([[0,5],[5,1],[13,1],[17,5],[23,6],[25,10],[21,13],[15,14],[11,18],[4,17],[-1,12]],pal,2);
      q([[2,5],[7,2],[14,3],[17,6],[11,7],[6,6],[2,9]],trim,1);
      q([[9,11],[16,12],[23,10],[21,15],[13,17],[8,15]],"iron",1);
      q([[14,12],[16,15],[18,12],[20,14],[22,11]],"bone");
      const [ex,ey]=pts([[10,7]])[0];
      layer.rect(ex-1,ey,3,2,state===3?"#ff4a25":"#e7a94f");
      layer.dot(ex,ey,state===3?"#fff096":"#fff2b7");
    };
    if(dragon) {
      if(id==="final") {
        dragonHead(head,49,13,false,"red");
        dragonHead(head,29,14,true,"sea");
      } else dragonHead(head,48,13,false,body);
      // Grounded claws extend in front of the coil.
      for(const x of [24,48]){
        P(front,[[x,35],[x+5,36],[x+6,41],[x+10,44],[x+9,47],[x+3,46],[x-3,44]],body,1);
        for(let j=0;j<3;j++) P(front,[[x+j*3,43],[x+2+j*3,44],[x+1+j*3,48],[x-1+j*3,46]],"bone");
      }
    } else if(id==="5-3") {
      P(head,[[59,30],[63,25],[68,26],[72,30],[70,35],[65,38],[61,35]],"gold",1);
      head.rect(63,29,2,2,state===3?"#ff4a25":"#ffe28a");
      head.rect(68,29,2,2,state===3?"#ff4a25":"#ffe28a");
      P(front,[[63,34],[67,35],[70,32],[68,37],[65,38]],"iron");
    } else if(id==="6-3") {
      P(head,[[16,24],[20,21],[27,22],[31,27],[29,33],[26,35],[25,41],[22,45],[18,44],[20,40],[20,34],[16,31]],"iron",1);
      P(head,[[16,26],[11,25],[9,30],[11,35],[16,36],[20,31]],body,1);
      P(head,[[18,32],[14,38],[10,39],[13,40],[19,37],[22,33]],"bone");
      head.rect(20,27,3,2,state===3?"#ff4a25":"#eab75d");
      head.dot(20,27,"#fff0aa");
      front.line([[11,40],[14,40]],palettes.bone[4]);
    } else if(id==="6-2") {
      P(head,[[29,18],[32,14],[38,12],[44,13],[49,17],[50,22],[46,26],[41,29],[35,27],[30,24]],"green",1);
      P(head,[[30,18],[36,17],[39,20],[43,17],[48,18],[45,22],[41,23],[38,22],[33,23]],"iron");
      const eye=state===3?"#ff4a25":"#a0f091";
      head.rect(33,19,4,2,eye); head.rect(42,19,4,2,eye);
      head.dot(34,19,"#e2ffcb"); head.dot(43,19,"#e2ffcb");
      head.line([[36,25],[39,26],[44,24]],palettes.green[3]);
      P(front,[[20,28],[24,30],[26,35],[23,39],[17,39],[13,36],[15,32]],"green",1);
      P(front,[[54,28],[59,29],[64,34],[63,38],[57,40],[53,36]],"green",1);
      for(const x of [9,66]) {
        P(front,[[x,20],[x+3,17],[x+5,21],[x+3,25],[x,24]],"bone");
        front.line([[x+2,19],[x+2,23],[x+4,21]],palettes.green[0]);
      }
    } else {
      // Horned mask, glowing eyes and fangs.
      P(head,[[33,15],[36,12],[43,12],[48,16],[48,22],[45,27],[39,29],[34,26],[31,21]],body,1);
      P(head,[[33,17],[29,14],[28,9],[31,12],[36,14],[37,17]],"bone");
      P(head,[[43,16],[47,12],[49,8],[50,13],[47,18]],"bone");
      P(head,[[33,18],[38,17],[40,19],[44,17],[47,18],[45,21],[41,22],[38,21],[34,22]],trim);
      const eye=state===3?"#ff4a25":id==="6-2"?"#a0f091":"#f7b852";
      head.rect(34,19,4,2,eye); head.rect(42,19,4,2,eye);
      head.dot(35,19,"#fff2c2"); head.dot(43,19,"#fff2c2");
      P(head,[[35,23],[39,22],[44,23],[42,26],[37,26]],"iron");
      head.dot(36,23,palettes.bone[4]); head.dot(43,23,palettes.bone[4]);
      {
        // Raised sword, gripping arm and torch / standard.
        P(front,[[24,29],[21,25],[19,19],[23,16],[27,19],[29,25],[30,30]],body,1);
        P(front,[[18,20],[21,16],[25,16],[28,19],[26,23],[21,23]],"bone",1);
        P(front,[[9,17],[12,15],[23,12],[24,15],[13,19]],"iron");
        P(front,[[22,11],[27,9],[29,12],[25,16]],"gold");
        P(front,[[27,10],[48,3],[59,2],[54,6],[29,13]],"iron",1);
        P(front,[[53,30],[58,29],[62,34],[60,39],[55,40],[51,36]],body,1);
        P(front,[[57,36],[60,34],[64,35],[65,39],[61,41],[57,39]],"bone");
        P(front,[[62,36],[65,23],[67,23],[65,38]],"earth");
        P(front,[[63,23],[62,19],[65,16],[66,12],[69,17],[69,21],[66,25]],"red");
        if(id==="6-all"){
          // Second pair of arms, command banner and hanging lantern.
          P(front,[[26,29],[22,27],[17,29],[13,34],[9,36],[11,40],[18,39],[25,35]],"purple",1);
          P(front,[[50,28],[55,25],[60,26],[65,23],[68,25],[63,31],[56,34]],"purple",1);
          P(front,[[65,25],[66,10],[68,10],[68,26]],"earth");
          P(front,[[68,11],[76,10],[74,15],[76,20],[68,19]],"red",1);
          P(front,[[8,36],[9,26],[11,26],[11,38]],"iron");
          P(front,[[5,25],[8,22],[12,22],[15,25],[14,31],[7,32]],"gold",1);
          front.rect(9,25,3,4,"#f4a34d");
        }
      }
    }
    if(id==="5-1") {
      // Dry antler branches and drifting sand.
      head.line([[48,16],[44,11],[43,6],[40,3]],palettes.bone[2],2);
      head.line([[44,11],[39,9],[37,5]],palettes.bone[3]);
      head.line([[49,15],[51,10],[50,6]],palettes.bone[3],2);
    }
    if(id==="5-2" || id==="5-all" || id==="final") {
      for(let i=0;i<3;i++){
        const x=3+i*24;
        P(front,[[x,51],[x+5,50],[x+9,46],[x+12,45],[x+11,48],[x+16,50],[x+22,48],[x+19,53],[x+9,55],[x,54]],"white",1);
      }
    }
    if(id==="final") {
      P(back,[[28,13],[32,7],[41,4],[50,7],[55,12],[49,11],[42,8],[35,9]],"gold",1);
    }
    const seal=new Pixels();
    if(state===2) {
      const gold="#d7a84d", bright="#f5d990";
      seal.line([[5,13],[9,8],[20,8],[25,4],[55,4],[60,8],[71,8],[75,13],[75,48],[70,55],[10,55],[5,48],[5,13]],gold,1);
      for(const [x,y,pattern] of [[8,12,7],[68,12,0],[8,46,5],[68,46,2],[25,5,3],[50,5,6],[25,52,1],[50,52,4]]){
        for(let r=0;r<3;r++){
          if((pattern>>r)&1) seal.rect(x,y+r*2,5,1,bright);
          else { seal.rect(x,y+r*2,2,1,bright); seal.rect(x+3,y+r*2,2,1,bright); }
        }
      }
    }
    const group=(name,layer)=>'<g class="'+name+'">'+layer.svg()+'</g>';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 64" class="nishiki-boss pixel-boss" data-phase="'+state+'" role="img" aria-label="關卡魔王" shape-rendering="crispEdges">'+
      group("pixel-cloak",back)+group("pixel-torso",torso)+group("pixel-head",head)+group("pixel-weapon",front)+group("pixel-seal",seal)+'</svg>';
    if(state!==3) return svg;
    const rageColors=new Map();
    for(const palette of Object.values(palettes)) for(const color of palette) {
      const n=parseInt(color.slice(1),16), rgb=[n>>16,(n>>8)&255,n&255];
      const red=[Math.min(255,rgb[0]*1.13+12),rgb[1]*.72,rgb[2]*.72];
      rageColors.set(color,"#"+red.map(v=>Math.round(v).toString(16).padStart(2,"0")).join(""));
    }
    return svg.replace(/#[0-9a-f]{6}/g,color=>rageColors.get(color)||color);
  }
  return { renderBossSVG };
})();
