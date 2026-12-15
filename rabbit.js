(() => {
  'use strict';
  const button = document.querySelector('.hero-photo');
  const canvas = document.getElementById('gaze');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const x = clamp(n); return x*x*(3-2*x); };

  // Coordinates in the 460px painting, starting at each ear's attachment.
  // Each cross-section stores its centre and the outer and inner radii.
  const ears = [
    [[205,254,11,0],[201,230,11,4],[193,210,14,6],[185,190,17,8],
     [179,170,19,10],[172,149,19,10],[163,128,19,11],[156,108,17,10],
     [150,91,13,8],[147,81,11,5],[145,72,8,0],[144,68,0,0]],
    [[252,254,10,0],[259,232,11,5],[265,214,12,7],[270,196,14,8],
     [274,177,16,10],[277,157,18,11],[277,137,19,12],[275,117,21,13],
     [273,103,20,11],[272,94,16,6],[272,84,11,0],[272,81,0,0]]
  ];
  // The background is only visible while the ears move. Keep the source
  // photograph unchanged so every return to rest is pixel-identical.
  const meadow = document.createElement('canvas');
  meadow.width = meadow.height = 460;
  const bg = meadow.getContext('2d');
  const grass = bg.createLinearGradient(0,65,0,246);
  grass.addColorStop(0,'#cad487');
  grass.addColorStop(.55,'#cbd686');
  grass.addColorStop(1,'#c0d180');
  const mask = new Path2D('M195 245 Q144 153 135 95 C128 59 151 48 171 89 Q206 142 216 241Z M240 241 Q260 193 249 119 C240 57 294 63 298 104 Q306 183 263 246Z');
  bg.fillStyle = bg.strokeStyle = grass;
  bg.lineWidth = 3;
  bg.filter = 'blur(2px)';
  bg.fill(mask); bg.stroke(mask);
  bg.filter = 'none';
  bg.clip(mask);
  // A very light paper grain inside the two uncovered areas.
  let seed = 7;
  const random = () => (seed = (seed*16807)%2147483647)/2147483647;
  for (let i=0; i<5300; i++) {
    bg.fillStyle = i%2 ? '#fff3c30c' : '#82904408';
    bg.fillRect(124+random()*186,60+random()*184,1+random()*2,1+random()*2);
  }

  const earLayer = document.createElement('canvas');
  earLayer.width = 460; earLayer.height = 285;
  const brush=earLayer.getContext('2d');
  const merge=brush.createLinearGradient(0,231,0,254);
  merge.addColorStop(0,'#000'); merge.addColorStop(1,'transparent');
  function ribbon(points,fill) {
    brush.beginPath();
    const last = points[points.length-1];
    brush.moveTo((last[0]+points[0][0])/2, (last[1]+points[0][1])/2);
    points.forEach(([x,y],i) => {
      const [nx,ny] = points[(i+1)%points.length];
      brush.quadraticCurveTo(x,y,(nx+x)/2,(ny+y)/2);
    });
    brush.closePath();
    brush.fillStyle=fill;
    brush.fill();
  }

  function bendEar(rig,side,time) {
    // Rotate successive segments, with more flex and a small delay at the
    // tip. Segment lengths stay fixed as the ear folds and springs back.
    let [x,y] = rig[0];
    const shell=[], lining=[];
    for(let i=0;i<rig.length;i++) {
      const [cx,cy,r,inside] = rig[i];
      const t = i/(rig.length-1);
      const ms = time - 95*t;
      const release = Math.max(0,ms-620);
      const flex = release ? Math.exp(-release/158)*(Math.cos(release/108)+.68*Math.sin(release/108)) : ease(ms/385);
      const theta = side * (.07 + 2.48*ease(t)) * flex;
      const cos = Math.cos(theta), sin = Math.sin(theta);
      if (i) {
        const dx=cx-rig[i-1][0], dy=cy-rig[i-1][1];
        x+=dx*cos-dy*sin;
        y+=dx*sin+dy*cos;
      }
      for(const [outline,w] of [[shell,r],[lining,inside]]) {
        if (outline===lining && (i===0 || i===rig.length-1)) continue;
        outline.push([x+w*cos,y+w*sin]);
        outline.unshift([x-w*cos,y-w*sin]);
      }
    }
    const rim=brush.createLinearGradient(rig[0][0],249,x,y);
    rim.addColorStop(0,'#e2d5b6');rim.addColorStop(.5,'#efdaba');rim.addColorStop(1,'#ebdab4');
    brush.save();
    brush.shadowColor='#6b603c22';brush.shadowBlur=4;brush.shadowOffsetY=2;
    ribbon(shell,rim);
    brush.shadowColor='transparent';
    const pink=brush.createLinearGradient(rig[0][0],249,x,y);
    pink.addColorStop(0,'#d9ad90');pink.addColorStop(.6,'#f0bfa6');pink.addColorStop(1,'#e9af90');
    ribbon(lining,pink);
    brush.restore();
  }

  function eye(x,y,mirror,blink,dx,dy) {
    ctx.save();ctx.translate(x,y);ctx.scale(mirror,1);
    // Match the two different lid angles and the pink shading in the portrait.
    const blush=ctx.createRadialGradient(0,0,10,0,0,20);
    blush.addColorStop(0,'#efd4bf');blush.addColorStop(.32,'#eecabc');
    blush.addColorStop(1,'#efb3ab00');
    ctx.fillStyle=blush;ctx.fillRect(-21,-19,43,39);
    const upper = -8.7 + 16*blink;
    const edge = 4.3 + 1.9*blink;
    ctx.beginPath();
    ctx.moveTo(-14,edge);
    ctx.bezierCurveTo(-6,upper+3,2,upper-4,12,upper+4);
    ctx.bezierCurveTo(9,12,-5,12,-14,edge);
    ctx.save();ctx.clip();
    ctx.fillStyle='#f9e7d6';ctx.fillRect(-16,-11,32,22);
    const px=dx*mirror*4.9, py=dy*3.4;
    const iris=ctx.createRadialGradient(px,py-2,1,px,py,9.3);
    iris.addColorStop(0,'#2e1b14');iris.addColorStop(.8,'#53372a');iris.addColorStop(1,'#39231d');
    ctx.fillStyle=iris;ctx.beginPath();ctx.arc(px,py,9.3,0,2*Math.PI);ctx.fill();
    ctx.fillStyle='#fff7daaf';ctx.beginPath();ctx.arc(px-3*mirror,py-3,1.45,0,2*Math.PI);ctx.fill();
    ctx.restore();
    // A single tapered brush stroke doubles as the lash when the lid shuts.
    ctx.fillStyle='#472d21';ctx.beginPath();ctx.moveTo(-21,4.4);
    ctx.bezierCurveTo(-12,4,-5,upper-4,6,upper+.1);
    ctx.quadraticCurveTo(11,upper+.7,13,upper+5);
    ctx.bezierCurveTo(3,upper-3,-6,upper+7,-14,edge);
    ctx.quadraticCurveTo(-18,5,-21,4.4);
    ctx.fill();
    ctx.restore();
  }

  let active=false, began=-2000, leaveAt=-2000, frame=0, previous=0;
  let gazeX=0, gazeY=0, destX=0, destY=0, touchTimer;
  function tick(now) {
    frame=0;
    const time=now-began;
    const alpha=active?1:1-ease((now-leaveAt)/240);
    const speed=1-Math.exp(-Math.min(48,now-previous)/78);
    previous=now;
    gazeX+=(destX-gazeX)*speed; gazeY+=(destY-gazeY)*speed;
    ctx.clearRect(0,0,460,460);
    if(alpha<=0||reduced.matches) return;
    const amount=ease((time-65)/145)*(1-ease((time-1180)/210));
    if (amount>0) {
      ctx.globalAlpha=amount*alpha;
      brush.clearRect(0,0,460,285);
      brush.drawImage(meadow,0,0);
      bendEar(ears[0],-1,time-90);
      bendEar(ears[1],1,time-172);
      brush.save();
      brush.globalCompositeOperation='destination-in';
      brush.fillStyle=merge;
      brush.fillRect(0,0,460,285);
      brush.restore();
      ctx.filter='blur(1.15px)';
      ctx.drawImage(earLayer,0,0);
      ctx.filter='none';
    }
    ctx.globalAlpha=ease(time/95)*alpha;
    ctx.filter='blur(.45px)';
    const blink=ease(time/100)*(1-ease((time-155)/155));
    eye(190,322,1,blink,gazeX,gazeY);
    eye(264,320,-1,blink,gazeX,gazeY);
    ctx.filter='none';
    ctx.globalAlpha=1;
    if(!active||time<1400||Math.abs(destX-gazeX)+Math.abs(destY-gazeY)>.003) requestTick();
  }
  function requestTick() {if(!frame) frame=requestAnimationFrame(tick)}
  function move(event){
    if(!active||reduced.matches) return;
    const rect=button.getBoundingClientRect();
    destX=Math.tanh((event.clientX-rect.left-rect.width*.5)*4/rect.width);
    destY=Math.tanh((event.clientY-rect.top-rect.height*.7)*4/rect.height);
    requestTick();
  }
  function enter() {
    if (active||reduced.matches) return;
    active=true;began=performance.now();previous=began;requestTick();
  }
  function leave(){
    if(!active)return;
    clearTimeout(touchTimer);
    active=false;leaveAt=performance.now();destX=destY=0;requestTick();
  }
  function playOnce(){
    enter();clearTimeout(touchTimer);touchTimer=setTimeout(leave,1650);
  }
  button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){enter();move(e)}});
  button.addEventListener('pointermove',move);
  button.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()});
  button.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){playOnce();move(e)}});
  button.addEventListener('pointercancel',leave);
  button.addEventListener('click',e=>{if(e.detail===0)playOnce()});
  window.addEventListener('blur',leave);
  reduced.addEventListener('change',leave);
})();
