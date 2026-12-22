/* 江上行舟。固定种子生成两张离线矢量背景，整页复用，不在轮询时重绘路径。 */
function vwLandscape(night = false) {
  let seed = 6353
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const n = v => Math.round(v * 10) / 10
  const col = (day, dusk) => night ? dusk : day
  const haze = col('#eef4f3','#203846')
  const ink = col('#183f50','#081f2d')
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 222" preserveAspectRatio="xMidYMid slice">'
  const path = (d,fill,opacity=1,extra='') => {
    s += '<path d="'+ d +'" fill="'+fill+'" opacity="'+opacity+'" '+extra+'/>'
  }
  const gradient = (id,a,b,alpha=1) => {
    s += '<defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'" stop-opacity="'+alpha+'"/></linearGradient></defs>'
    return 'url(#'+id+')'
  }
  path('M0 0H800V222H0Z',gradient('sky',col('#dfecee','#233f53'),col('#fffbf0','#476372')))
  s += '<defs><radialGradient id="halo"><stop stop-color="'+col('#ffe1b7','#a3cec8')+'" stop-opacity=".74"/><stop offset="1" stop-color="'+haze+'" stop-opacity="0"/></radialGradient></defs><ellipse cx="444" cy="78" rx="201" ry="153" fill="url(#halo)"/>'
  gradient('sun',col('#ee8257','#fff3dd'),col('#ffc990','#fbd6a5'))
  s += '<circle cx="444" cy="73" r="31" fill="url(#sun)"/>'
  // 递归细分山脊，在脊线背光面叠加皴线。
  const chain = (pts,rough) => {
    const result = []
    function segment(a,b) {
      const w=b[0]-a[0]
      if(w<3.8){result.push(a);return}
      const mid=[a[0]+w*.5,(a[1]+b[1])*.5+(rand()-.5)*Math.pow(w,.7)*rough]
      segment(a,mid)
      segment(mid,b)
    }
    for(let i=1;i<pts.length;i++) segment(pts[i-1],pts[i])
    return [...result,pts[pts.length-1]]
  }
  let layer=0
  function mountain(pts,base,top,foot,rough=1,texture=0) {
    const line=chain(pts,rough)
    const wash=gradient('h'+layer++,top,foot)
    path('M'+line.map(([x,y])=>n(x)+' '+n(y)).join(' L')+'L'+pts.at(-1)[0]+' '+base+'H'+pts[0][0]+'Z',wash)
    let shade='',light=''
    for(const [x,y] of line) {
      if(rand()>texture)continue
      let len=(base-y)*(.15+rand()*.68),dx=len*(rand()-.05)*.6
      let p='M'+n(x)+' '+n(y)+'q'+n(-dx*.15)+' '+n(len*.42)+' '+n(-dx)+' '+n(len)+'l'+n(dx*.75)+' '+n(-len*.6)+'Z'
      if(rand()>.39) shade+=p
      else light+=p
    }
    if(shade)path(shade,ink,.085)
    if(light)path(light,haze,.14)
    return line
  }
  const fog=col('#f5f6ed','#496875'), far=col('#a6c0c8','#627f8e')
  mountain([[0,160],[94,113],[189,123],[242,76],[266,85],[299,65],[371,99],[386,91],[413,105],[470,94],[488,79],[510,92],[571,57],[607,66],[686,13],[711,35],[721,27],[800,64]],157,far,fog,1.25,.22)
  mountain([[0,135],[174,114],[255,137],[321,94],[341,103],[371,110],[404,128],[442,122],[530,105],[612,95],[800,48]],160,col('#95b5bf','#547889'),fog,1,.3)
  mountain([[420,150],[487,134],[538,94],[551,96],[594,45],[606,55],[622,72],[640,63],[672,94],[718,74],[800,120]],159,col('#638d9e','#31546a'),fog,1.6,.8)
  mountain([[0,136],[142,119],[191,87],[208,101],[241,112],[264,133],[295,121],[344,154],[432,162]],168,col('#6696a6','#284c62'),fog,1.2,.53)
  mountain([[334,164],[443,143],[500,124],[538,136],[589,105],[662,92],[737,15],[755,36],[796,9],[800,21]],168,col('#336c82','#163a4c'),col('#cbdedf','#486573'),1.25,.7)
  function mist(y,w,x,opacity){
    path('M'+x+' '+y+'q'+n(w*.35)+' -6 '+w+' -1q'+n(-w*.3)+' 0 '+n(-w*.64)+' 6Z',fog,opacity)
  }
  for(let i=0;i<19;i++)mist(n(110+rand()*45),n(rand()*170+70),n(119+rand()*580),.25)
  path('M0 163H800V222H0Z',gradient('river',fog,col('#b2ced4','#25475b')))
  let water='',shine=''
  for(let i=0;i<200;i++) {
    const y=rand()*58,x=rand()*690+50
    const d='M'+n(x)+' '+n(163+y)+'l'+n(3+rand()*54)+' -.4l-3 .85Z'
    if(rand()>.35)water+=d
    else shine+=d
  }
  path(water,col('#6594a5','#acc4cc'),.27)
  path(shine,'#fff5d7',.65)
  // 岸边林梢、塔影。
  s+='<defs><path id="fir" d="M0 0l-.7 3L-2 5l1.3-.3L-3 8l2-.4-2.6 3.4 2-.5-2.5 3 3.7-.7.3 3.2.4-3.2 3.7.7-2.7-3 2.1.5L1 7.4l2 .6-2.4-3.3L2 5 .6 3Z"/></defs>'
  function forest(line,color,scale) {
    s+='<g fill="'+color+'">'
    for(const [x,y] of line){
      const k=n((.14+rand()*.85)*scale)
      s+='<use href="#fir" transform="translate('+n(x)+' '+n(y-11*k)+') scale('+k+')"/>'
    }
    s+='</g>'
  }
  let ridge=mountain([[0,130],[97,128],[189,142],[230,151],[251,150],[300,169],[350,172]],173,col('#426e83','#163344'),col('#9dbac0','#3c5b6b'),.75)
  forest(ridge,col('#507e90','#1c4154'),.96)
  ridge=mountain([[485,176],[552,160],[590,153],[614,133],[637,132],[700,99],[766,49],[800,74]],179,col('#245972','#112e3d'),col('#97b3b6','#395568'),1,.45)
  forest(ridge,col('#37657a','#143445'),1.22)
  s+='<g transform="translate(627 127)" fill="'+ink+'"><path d="M-10 6V0H10V6ZM-.6 -33L0 -44l.8 11Z"/>'
  for(let i=0;i<4;i++) {
    s+='<g transform="translate(0 '+(-8*i)+') scale('+(1-i*.13)+' 1)"><path d="M-8 1V-6L-17-9Q-10-8 0-14Q10-8 17-9L8-6V1Z"/><path fill="#f9d298" d="M-5-5h1v3h-1zm5 0h1v3H0zm5 0h1v3H5z"/></g>'
  }
  s+='</g>'
  ridge=mountain([[530,203],[586,189],[630,173],[666,176],[715,142],[742,145],[800,104]],208,col('#124561','#081d2c'),col('#508599','#193a4d'),1.25,.54)
  forest(ridge,col('#1b4c60','#0b2432'),2)
  path('M506 208Q594 199 649 201L800 178V222H728L745 218H625L666 215Z',col('#315e70','#0c2431'))
  ridge=mountain([[676,222],[723,206],[740,184],[768,176],[800,163]],224,ink,ink,1.2)
  forest(ridge,ink,3.55)
  // 江面一叶篷舟，远雁。
  s+='<g transform="translate(384 191)" fill="'+ink+'"><path d="M-29-5Q-15-1 28-4L21 0H-20Z M-3-4Q0-16 15-11L21-4Z M-13-3L-12-12L-9-14L-6-4Z M-16-12L-10-16L-5-13Z"/><path d="M-9 -9L-28 3M-27 1H26M-17 3H6" stroke="'+ink+'" stroke-width=".85"/><path d="M3-9h4v4H3Z" fill="#ffd591"/></g>'
  for(const [x,y,k] of [[310,65,1.2],[336,55,.98],[350,49,.65],[349,70,.8],[367,60,.55],[526,68,.7],[540,62,.5]]) {
    s+='<path transform="translate('+x+' '+y+')scale('+k+')" d="M-8 -3Q-2 -3 0 0Q3 -5 9 -5Q3 -3 0 2Q-3 -1 -8 -3" fill="'+ink+'"/>'
  }
  s+='<defs><filter id="grain"><feTurbulence baseFrequency=".76" numOctaves="3" stitchTiles="stitch"/></filter><linearGradient id="fade"><stop stop-color="'+haze+'"/><stop offset=".16" stop-color="'+haze+'" stop-opacity=".86"/><stop offset=".44" stop-color="'+haze+'" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" filter="url(#grain)" opacity=".13"/><rect width="100%" height="100%" fill="url(#fade)"/></svg>'
  return s
}

const vwScenery = night => 'url("data:image/svg+xml,' + encodeURIComponent(vwLandscape(night)) + '")'
