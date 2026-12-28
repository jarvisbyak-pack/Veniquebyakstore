const TAU = Math.PI * 2;
export function mountOrbit(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  let width = 0, height = 0, dpr = 1, frame = 0, raf = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.7);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  resize();
  const stars = Array.from({length:105},(_,i)=>({a:Math.random()*TAU,r:.23+Math.random()*.75,s:.4+Math.random()*1.5,p:Math.random()*TAU}));
  function draw() {
    frame += reduced ? 0 : .0038;
    ctx.clearRect(0,0,width,height);
    const cx=width/2, cy=height/2, base=Math.min(width*.38,height*.42);
    const glow=ctx.createRadialGradient(cx,cy,2,cx,cy,base*.9);
    glow.addColorStop(0,"rgba(70,112,80,.12)");glow.addColorStop(.55,"rgba(41,75,53,.045)");glow.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    stars.forEach((s,i)=>{const x=cx+Math.cos(s.a+frame*.04)*base*s.r,y=cy+Math.sin(s.a+frame*.04)*base*s.r*.55;ctx.fillStyle="rgba(216,207,177,"+(.14+.35*(.5+.5*Math.sin(frame*2+s.p)))+")";ctx.beginPath();ctx.arc(x,y,s.s*.55,0,TAU);ctx.fill();});
    const rings=[{rx:base*1.03,ry:base*.39,rot:-.17,color:"rgba(207,177,113,.45)",lw:1.1},{rx:base*.82,ry:base*.31,rot:.25,color:"rgba(111,183,139,.35)",lw:.8},{rx:base*1.18,ry:base*.46,rot:.1,color:"rgba(207,177,113,.18)",lw:.7}];
    rings.forEach((r,idx)=>{
      ctx.save();ctx.translate(cx,cy);ctx.rotate(r.rot+Math.sin(frame*.22+idx)*.025);
      ctx.beginPath();ctx.ellipse(0,0,r.rx,r.ry,0,0,TAU);ctx.strokeStyle=r.color;ctx.lineWidth=r.lw;ctx.stroke();
      const a=frame*(idx%2?-.62:.43)+idx*1.9,px=Math.cos(a)*r.rx,py=Math.sin(a)*r.ry;
      const dot=ctx.createRadialGradient(px,py,0,px,py,8);dot.addColorStop(0,idx===1?"rgba(135,221,169,1)":"rgba(245,214,151,1)");dot.addColorStop(1,"rgba(245,214,151,0)");
      ctx.fillStyle=dot;ctx.beginPath();ctx.arc(px,py,8,0,TAU);ctx.fill();
      ctx.restore();
    });
    // A quiet central halo keeps the orbital scene readable beneath the JARVIS mark.
    const halo=ctx.createRadialGradient(cx,cy,base*.08,cx,cy,base*.58);
    halo.addColorStop(0,"rgba(201,169,107,.12)");halo.addColorStop(.45,"rgba(77,128,91,.045)");halo.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=halo;ctx.beginPath();ctx.arc(cx,cy,base*.58,0,TAU);ctx.fill();
    if(!reduced) raf=requestAnimationFrame(draw);
  }
  draw();
  return ()=>{cancelAnimationFrame(raf);ro.disconnect();};
}
