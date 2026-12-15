// Each flower grows outwards from its neck. Sample the silhouette in type cells
// so the stems, shadows and petals share a continuous grid.
export const FLOWERS = [
  { cat:'web', tag:'web', head:[90,128], neck:[101,321,177,260,96,232], angle:-2.04 },
  { cat:'3d', tag:'3d', head:[346,75], neck:[299,147,300,135,300,117], angle:-.87 },
  { cat:'game', tag:'games', head:[321,348], neck:[140,310,208,300,223,368], angle:-.18 },
  { cat:'other', tag:'ml', head:[455,222], neck:[242,277,318,206,362,280], angle:-.55 },
]
const W = 540, H = 410, R = 66
// The lower left corner lies on the tangent of this curve.
const STEM = [-10,421,101,224,274,391,299,147]
const shoots = [
  [[62,340,95,298,46,269,47,240],-1.72,39],
  [[122,294,157,252,185,245,182,212],-1.68,39],
  [[211,292,247,246,197,184,229,148],-.92,49],
  [[289,203,316,167,362,182,386,149],-.68,32],
  [[299,147,300,117,274,106,267,88],-2.04,35],
  [[353,249,402,251,408,292,455,290],-.12,37],
  [[195,321,229,327,267,307,283,291],-.52,30],
]

// Long, folded leaves follow the movement of the main stem.
const leaves = [
  [16,383,15,331,54,319,23,275,42,317,2,346],
  [47,351,108,312,131,369,187,367,125,394,100,343],
  [125,270,140,216,115,202,145,164,133,206,174,230],
  [178,302,221,269,165,276,199,231,190,262,247,273],
  [268,250,286,214,255,177,275,145,237,178,272,222],
  [279,252,306,201,362,241,381,190,349,219,314,183],
  [235,341,255,356,257,388,304,388,275,380,277,353],
]
const LETTERS = 'XNOAVKZYURHLTJwuvbyrnxkq0127/<>+'
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x) }
const mix = (a, b, k) => a + (b - a) * k
const hash = (x, y, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) }
const bez = (p, t) => {
  const s = 1 - t, a = s * s * s, b = 3 * s * s * t, c = 3 * s * t * t, d = t * t * t
  return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]]
}


// A tapered calyx, folded petals and a scalloped lip in local coordinates.
function bell(c, x, y, angle, length, opening) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(length/80, length/80)
  const spread = smooth((opening-.47)/.53)
  const r = 10 + opening*26 + spread*9
  const shade = c.createLinearGradient(9,-12,73,14)
  shade.addColorStop(0,'#bbb')
  shade.addColorStop(.32,'#fff')
  shade.addColorStop(.6,'#888')
  shade.addColorStop(1,'#111')
  c.fillStyle = shade
  c.beginPath()
  c.moveTo(-3,-3)
  c.bezierCurveTo(26,-6,40,-9,68,-r)
  // Separate the three tips as the bell opens, keeping the base attached.
  const notch = 77-26*spread
  c.bezierCurveTo(85,-r-7,74,-r*.6,notch,-r*.31)
  c.bezierCurveTo(81,-r*.56,84,-r*.25,86+spread*5,0)
  c.bezierCurveTo(82,r*.23,79,r*.52,notch,r*.32)
  c.bezierCurveTo(80,r*.65,86,r+8,66,r)
  c.bezierCurveTo(43,10,30,12,-3,3)
  c.closePath()
  c.fill()
  c.strokeStyle='#fff'
  c.lineWidth=1.5+spread*2
  c.stroke()
  c.save()
  c.clip()
  c.fillStyle='#eee'
  c.beginPath()
  c.moveTo(16,1)
  c.quadraticCurveTo(54,5,81,-r*.64)
  c.quadraticCurveTo(55,10,38,9)
  c.fill()
  c.fillStyle='#222'
  c.beginPath()
  c.moveTo(25,-6)
  c.quadraticCurveTo(52,-11,78,-r)
  c.lineTo(53,-6)
  c.fill()
  c.restore()
  c.restore()
}
function drawStem(c, p, w0, w1) {
  const N = 22, L = [], Q = [], M = []
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = bez(p, t), [x2, y2] = bez(p, t + 0.01), l = Math.hypot(x2 - x, y2 - y) || 1
    const w = mix(w0, w1, Math.pow(t, 0.8)) * 0.5 * (1 + 0.14 * Math.sin(t * 17 + p[0])), nx = -(y2 - y) / l, ny = (x2 - x) / l
    L.push([x + nx * w, y + ny * w]); Q.unshift([x - nx * w, y - ny * w]); M.push([x - Math.abs(nx) * w * 0.35, y])
  }
  c.fillStyle = '#ddd'; c.beginPath(); [...L, ...Q].forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...v)); c.closePath(); c.fill()
  c.strokeStyle = '#888'; c.lineWidth = (w0 + w1) * 0.24; c.beginPath(); M.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...v)); c.stroke()
}


export function createFlower(canvas, buttons, garden = false) {
  const ctx = canvas.getContext('2d')
  const mask = document.createElement('canvas')
  const ink = mask.getContext('2d',{willReadFrequently:true})
  const bloom = FLOWERS.map(()=>0)
  const samples = 4
  let w,h,k,ky,oy,cw,ch,last=-1,lastFall=-1

  function resize() {
    const dpr = Math.min(2,devicePixelRatio || 1)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w*dpr)
    canvas.height = Math.round(h*dpr)
    ctx.setTransform(dpr,0,0,dpr,0,0)
    k = Math.min(w/W,h/H)
    ky = Math.min(h/H, k*1.24)
    oy = h-H*ky
    cw = Math.max(4,Math.min(7,Math.round(k*5.8)))
    ch = cw+2
    mask.width = Math.ceil(w/cw)*samples
    mask.height = Math.ceil(h/ch)*samples
    ink.setTransform(k*samples/cw,0,0,ky*samples/ch,0,oy*samples/ch)
    FLOWERS.forEach(({head:[x,y]},i)=>{
      if (!buttons[i]) return
      Object.assign(buttons[i].style,{
        left:(canvas.offsetLeft+x*k)+'px',top:(canvas.offsetTop+oy+y*ky)+'px',
        width:2*R*k+'px',height:2*R*ky+'px',
      })
    })
    last=-1
  }

  function silhouette(time) {
    ink.clearRect(0,-oy/ky,w/k+2,h/ky+2)
    ink.lineCap=ink.lineJoin='round'
    drawStem(ink,STEM,22,7)
    for(const [x,y,a,b,c,d,tx,ty,e,f,g,h] of leaves) {
      ink.beginPath()
      ink.moveTo(x,y)
      ink.bezierCurveTo(a,b,c,d,tx,ty)
      ink.bezierCurveTo(e,f,g,h,x,y)
      ink.fillStyle='#eee'
      ink.fill()
      ink.strokeStyle='#bbb'
      ink.lineWidth=1.8
      ink.stroke()
    }
    for (const [p,angle,length] of shoots) {
      drawStem(ink,p,6,3)
      bell(ink,p[6],p[7],angle,length,.21)
    }
    FLOWERS.forEach(({neck,head,angle},i)=>{
      const b=smooth(bloom[i])
      const a=angle+.035*Math.sin(time*.75+i)-.13*b
      const length=66+24*b
      const x=head[0]-Math.cos(a)*length*.62
      const y=head[1]-Math.sin(a)*length*.62
      drawStem(ink,[...neck,x,y],i===3?11:9,5)
      bell(ink,x,y,a,length,.47+.53*b)
    })
  }

  function typeset(colors,fall) {
    const px=ink.getImageData(0,0,mask.width,mask.height).data
    const paper=colors.bg
    const light=colors.fg
    ctx.font=(ch+1)+'px "JetBrains Mono", monospace'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    for(let y=0;y<h/ch;y++) for(let x=0;x<w/cw;x++) {
      let alpha=0, value=0
      for(let j=0;j<samples;j++) for(let i=0;i<samples;i++) {
        const n=((y*samples+j)*mask.width+x*samples+i)*4
        alpha+=px[n+3]
        value+=px[n]*px[n+3]
      }
      const coverage=alpha/(255*samples*samples)
      if(coverage<.035 || hash(x,y)<fall) continue
      const tone=value/(alpha*255)
      const X=x*cw,Y=y*ch
      // Let the folds read as larger areas of light and shadow when open.
      let opening=0
      for(let i=0;i<FLOWERS.length;i++) {
        if(bloom[i]<.1) continue
        const [hx,hy]=FLOWERS[i].head
        const dx=X/k-hx, dy=(Y-oy)/ky-hy
        if(dx*dx+dy*dy<60*60) opening=Math.max(opening,smooth(bloom[i]))
      }
      const solid=tone>.5
      const block=hash(x,y,3)
      const glyph=LETTERS[Math.floor(hash(x,y,5)*LETTERS.length)]
      ctx.globalAlpha=Math.min(1,coverage*1.65)
      if (coverage<.6 && solid) {
        // Keep the sub-cell contour on diagonal stems.
        ctx.globalAlpha*=.4
      }
      ctx.fillStyle=solid?light:paper
      ctx.fillRect(X,Y,cw-.55,ch-.55)
      ctx.globalAlpha=Math.min(1,coverage*2)
      ctx.fillStyle=solid && coverage>=.6?paper:light
      if(block<.025) {
        ctx.globalAlpha*=.45
        ctx.fillRect(X,Y,cw-.5,ch-.5)
      } else if (block > .12 + opening * (cw < 6 ? .52 : .37) && (solid || tone > .25 || block > .48)) {
        ctx.fillText(glyph,X+cw*.48,Y+ch*.52,cw-.5)
      }
      if (!solid) {
        ctx.globalAlpha*=.24
        ctx.strokeStyle=light
        ctx.lineWidth=.5
        ctx.strokeRect(X,Y,cw,ch)
      }
    }
    ctx.globalAlpha=1
  }

  function draw({time,dt,pointer,fall,colors,reduced}) {
    const box=canvas.getBoundingClientRect()
    const touch=!matchMedia('(hover: hover)').matches
    let moving=false
    FLOWERS.forEach(({head:[x,y]},i)=>{
      const active=buttons[i]?.matches(':focus-visible, :hover')
      let target=garden || active ? 1 : 0
      if(!target && pointer) {
        const distance=Math.hypot((pointer.x-box.left)/k-x,(pointer.y-box.top-oy)/ky-y)
        target=1-smooth((distance-40)/90)
      } else if(!target && touch && !reduced) {
        target=smooth(1.4-Math.abs((time*.35+4-i)%4-1.5))
      }
      moving ||= Math.abs(target-bloom[i])>.01
      bloom[i]=reduced?target:mix(bloom[i],target,1-Math.exp(-dt*5))
      buttons[i]?.classList.toggle('on',bloom[i]>.6)
    })
    if(last>=0 && !moving && fall===lastFall && (reduced || time-last<.11)) return
    last=time
    lastFall=fall
    ctx.clearRect(0,0,w,h)
    if(fall>=1 || !k) return
    silhouette(reduced?0:time)
    ctx.globalAlpha=.85*(1-fall)
    ctx.drawImage(mask,0,0,mask.width*cw/samples,mask.height*ch/samples)
    ctx.globalCompositeOperation='source-in'
    ctx.fillStyle=colors.fg
    ctx.fillRect(0,0,w,h)
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=1
    typeset(colors,fall)
    ctx.globalCompositeOperation='destination-over'
    ctx.save()
    ctx.translate(0,oy)
    ctx.scale(k,ky)
    ctx.globalAlpha=1-fall
    drawHalo(ctx,colors.bg)
    ctx.restore()
    ctx.globalCompositeOperation='source-over'
  }
  // soft dark pocket behind the branch, so the whirl does not eat it
  function drawHalo(c, bg) {
    c.globalAlpha *= 0.42; c.strokeStyle = c.fillStyle = bg; c.lineCap = 'round'
    for (const s of [0.4, 0.6, 0.8, 1, 1.2]) {
      c.lineWidth = 74 * s; c.beginPath()
      for (const p of [STEM, ...FLOWERS.map((f) => [...f.neck, ...f.head])]) { c.moveTo(p[0], p[1]); c.bezierCurveTo(...p.slice(2)) }
      c.stroke()
      c.beginPath(); for (const { head: [x, y] } of FLOWERS) { c.moveTo(x, y + 14); c.arc(x, y + 14, 92 * s, 0, 7) }
      c.fill()
    }
    c.globalAlpha = 1
  }
  resize()
  return { draw, resize }
}
