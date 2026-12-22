/* 工程导航。列表独立滚动，固定缩略图占位，避免状态轮询触发重新加载。 */
function ProjectRow({ project:p, active, onSelect }) {
  const unit = T(VW_UNIT_KEY[p.mode] || 'unit.beats')
  const title=p.title || p.name
  return h('button',{type:'button',className:'vw-proj'+(active?' is-active':''),
    onClick:()=>onSelect(p.dir),'aria-current':active?'true':undefined,title:T('rail.title',{title,dir:p.dir})},
    h('span',{className:'vw-thumb'},p.contactMtime
      ? h('img',{src:vwFileUrl(p.dir,'contact.jpg',p.contactMtime),width:60,height:36,alt:'',loading:'lazy',decoding:'async',
          onError:e=>{e.currentTarget.hidden=true},onLoad:e=>{e.currentTarget.hidden=false}}):null,
      h(Icon,{name:'film',size:17})),
    h('span',{className:'vw-proj-main'},h('span',{className:'vw-proj-title'},title),
      h('span',{className:'vw-proj-meta'},p.pending ? T('rail.pending') :
        T(VW_MODE_KEY[p.mode] || p.mode)+'  ·  '+T('head.units',{n:p.count,unit}))),
    p.scriptError?h('span',{className:'vw-alert',role:'img','aria-label':p.scriptError,title:p.scriptError},h(Icon,{name:'warn'})):
    p.final?h('span',{className:'vw-proj-final',role:'img','aria-label':T('output.final'),title:T('output.final')},h(Icon,{name:'check',size:12})):null)
}

function ProjectList({state, selectedDir, onSelect, onNew, onSettings, collapsed, onToggleRail}) {
  const projects=state?.projects || [], engine=state?.engine
  const [search,setSearch]=useState(false), [query,setQuery]=useState('')
  const show=projects.filter(p=>(p.title+' '+p.name).toLowerCase().includes(query.trim().toLowerCase()))
  const list=useRef(null)
  useEffect(()=>{list.current?.querySelector('.is-active')?.scrollIntoView({block:'nearest'})},[selectedDir])
  if (collapsed) {
    return h('aside',{className:'vw-rail is-collapsed'},
      h('div',{className:'vw-rail-collapsed-head'},
        h('button',{type:'button',className:'vw-iconbtn vw-rail-toggle',title:T('rail.expand'),'aria-label':T('rail.expand'),onClick:onToggleRail},h(Icon,{name:'expand',size:16})),
        h(BrandMark,{size:30})),
      h('div',{className:'vw-rail-collapsed-foot'},
        h(IconBtn,{icon:'plus',title:T('rail.new'),onClick:onNew}),
        h(IconBtn,{icon:'settings',title:T('rail.settings'),onClick:onSettings})))
  }
  return h('aside',{className:'vw-rail'},
    h('div',{className:'vw-rail-head'},
      h('div',{className:'vw-brand'},h(BrandMark,{size:38}),h('h1',null,T('app.title')),
        h('button',{type:'button',className:'vw-iconbtn vw-rail-toggle',title:T('rail.collapse'),'aria-label':T('rail.collapse'),onClick:onToggleRail},h(Icon,{name:'collapse',size:15}))),
      h('p',{className:'vw-brand-sub'},T('app.subtitle')),
      h('button',{className:'vw-engine'+(!engine?.ok?' is-error':engine.deps===false?' is-warn':''),type:'button',
        onClick:onSettings,title:engine?.dir || T('rail.settings')},h('i',{className:'vw-dot'}),
        engine?.ok?T('rail.engine.ok',{version:engine.version||'?'})+(engine.deps===false?' · '+T('rail.engine.deps'):''):T('rail.engine.missing'),
        h(Icon,{name:'chevron',size:13}))),
    h('div',{className:'vw-rail-section'},
      search?h('input',{className:'vw-input',autoFocus:true,'aria-label':T('rail.search'),placeholder:T('rail.search'),value:query,
        onChange:e=>setQuery(e.target.value),onKeyDown:e=>{if(e.key==='Escape'){setQuery('');setSearch(false)}}}):
        h(React.Fragment,null,h('strong',null,T('rail.projects')),h('span',{className:'vw-rail-count'},projects.length)),
      h(IconBtn,{icon:search?'close':'search',title:T(search?'misc.close':'rail.search'),onClick:()=>{setSearch(!search);setQuery('')}})),
    h('div',{className:'vw-proj-list',ref:list},show.length?show.map(p=>h(ProjectRow,{key:p.dir,project:p,active:p.dir===selectedDir,onSelect})):
      h('div',{className:'vw-rail-empty'},h(Icon,{name:'film',size:24}),h('strong',null,T(query?'rail.none':'rail.empty.title')),query?null:h('p',null,T('rail.empty.hint')))),
    h('div',{className:'vw-rail-foot'},
      h(Btn,{variant:'primary',onClick:onNew},h(Icon,{name:'plus',size:18}),T('rail.new')),
      h(IconBtn,{icon:'settings',title:T('rail.settings'),onClick:onSettings})))
}
