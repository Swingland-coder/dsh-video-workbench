/* 台本草稿留在当前工作台实例中，切换页面不写入磁盘。 */
function vwHighlight(text) {
  if(text.length>100000) return text
  const re=/("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|-?\b\d+(?:\.\d+)?\b|\b(?:null|true|false)\b)/g
  return text.split(re).map((token,i,arr)=>i%2===0 ? token :
    h('span',{key:i,className:token[0]!=='"'?'vw-number':/^\s*:/.test(arr[i+1])?'vw-key':'vw-string'},token))
}

function ScriptTab({detail,onSave,drafts}) {
  const original=detail.scriptText||'', id=detail.dir+'/'+detail.scriptFile
  const [text,setText]=useState(()=>drafts?.get(id)?.text??original)
  const [saving,setSaving]=useState(false)
  const gutter=useRef(null), mirror=useRef(null), input=useRef(null)
  const dirty=text!==original, lines=text.split('\n').length
  const formatted=useMemo(()=>vwHighlight(text),[text])
  const conflict=dirty && drafts?.has(id) && drafts.get(id).base!==original
  useEffect(()=>{if(!drafts?.has(id)) setText(original)},[original,id])
  const change=value=>{
    if(value===original) drafts?.delete(id)
    else drafts?.set(id,{text:value,base:drafts.get(id)?.base??original})
    setText(value)
  }
  let problem=''
  if(dirty) {
    try { JSON.parse(text) } catch(e) { problem=T('script.invalid',{message:e.message}) }
  } else if(detail.scriptError) problem=T('script.parseError',{message:detail.scriptError})
  const save=async()=>{
    if(!dirty||saving||problem||(conflict&&!window.confirm(T('script.conflict'))))return
    setSaving(true)
    try { if(await onSave(text)!==false) drafts?.delete(id) } finally { setSaving(false) }
  }
  const sync=()=>{
    const el=input.current
    mirror.current.scrollTop=el.scrollTop
    mirror.current.scrollLeft=el.scrollLeft
    gutter.current.scrollTop=el.scrollTop
  }
  return h('div',{className:'vw-script'},
    h('div',{className:'vw-script-bar'},
      h('strong',{className:'vw-file'},h(Icon,{name:'code',size:18}),detail.scriptFile),
      h('span',{className:problem?'vw-alert':dirty?'vw-warn':'vw-hint',role:'status'},
        problem || (conflict?T('script.changed'):dirty?T('script.dirty'):detail.pending?T('rail.pending'):T('script.hint'))),
      dirty?h(Btn,{size:'sm',disabled:saving,onClick:()=>change(original)},T('script.discard')):null,
      h(Btn,{variant:'primary',disabled:!dirty||!!problem||saving,onClick:save},h(Icon,{name:'save'}),T(saving?'misc.saving':'script.save'))),
    h('div',{className:'vw-code-area'},
      h('pre',{className:'vw-gutter',ref:gutter,'aria-hidden':true},Array.from({length:lines},(_,i)=>i+1).join('\n')),
      h('pre',{className:'vw-mirror',ref:mirror,'aria-hidden':true},formatted,'\n'),
      h('textarea',{className:'vw-editor',value:text,ref:input,wrap:'off','aria-label':detail.scriptFile,'aria-invalid':!!problem,
        readOnly:saving,spellCheck:false,placeholder:detail.pending?T('script.pending'):'',onScroll:sync,
        onChange:e=>{change(e.target.value);requestAnimationFrame(()=>{if(input.current)sync()})},onKeyDown:e=>{
          if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}
        }})),
    h('div',{className:'vw-editor-foot'},h('span',null,T('script.line',{n:lines})),!problem&&text?h('span',{className:'vw-ok'},h(Icon,{name:'check'}),T('script.ready')):null))
}

function jobTone(job) {
  return ({done:'ok',failed:'error',cancelled:'warn'})[job.status]||'idle'
}
function jobStatusText(job) {
  return T(job.status==='cancelled'?'flow.stopped':'flow.status.'+job.status)
}
function vwClock(s) {
  const mm=Math.floor(s/60)
  return String(mm).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
}
function vwLogColor(log) {
  return log.split('\n').map((line,i)=>{
    const [,time,tag,body]=line.match(/^(\[?\d\d:\d\d:\d\d\]?\s*)?(\[[^\]]{1,18}\]\s*|[$✓✔✗›>]\s*)?(.*)$/s)||[]
    const kind=/error|failed|错误|失败|✗/i.test(line)?'error':/✓|✔|done|success|完成|\[ok\]/i.test(line)?'ok':''
    return h('span',{key:i,className:'vw-log-line '+kind},time?h('span',{className:'vw-log-time'},time):null,
      tag?h('b',null,tag):null,body||(!time&&!tag?'\u200b':''))
  })
}

function LogCard({job,onCopyLog,copied,onCancel,emptyHint}) {
  const ref=useRef(null), stick=useRef(true)
  const [expanded,setExpanded]=useState(false),[paused,setPaused]=useState(false)
  const limit=24000, raw=job?.log||''
  const recent=raw.slice(-limit).replace(/\r\n?/g,'\n')
  const tail=recent.split('\n').slice(-450).join('\n')
  const formatted=useMemo(()=>vwLogColor(tail),[tail])
  useEffect(()=>{stick.current=true;setPaused(false)},[job?.id])
  useEffect(()=>{if(stick.current&&ref.current)ref.current.scrollTop=ref.current.scrollHeight},[job?.log,expanded])
  return h('section',{className:'vw-logcard'+(expanded?' is-expanded':''),onKeyDown:e=>{if(e.key==='Escape')setExpanded(false)}},
    h('div',{className:'vw-logcard-head'},
      h('h3',null,h(Icon,{name:'terminal',size:19}),T('flow.recent')),
      job?h('div',{className:'vw-logjob'},
        h('code',null,job.title),h(Badge,{tone:jobTone(job)},job.status==='running'?h(Spinner):h('i',{className:'vw-dot'}),jobStatusText(job)),
        h('span',{className:'vw-hint'},h(Icon,{name:'clock',size:14}),T('flow.elapsed',{s:vwElapsed(job)})),
        job.status==='failed'?h('span',{className:'vw-alert'},T('flow.exit',{code:job.code??'?'})):null):null,
      job?h('div',{className:'vw-tools'},
        raw?h(Btn,{size:'sm',onClick:onCopyLog},h(Icon,{name:copied?'check':'copy',size:15}),T(copied?'flow.copied':'flow.copy')):null,
        job.status==='running'?h(Btn,{size:'sm',variant:'danger',onClick:onCancel},h(Icon,{name:'stop',size:14}),T('flow.cancel')):null,
        h(IconBtn,{icon:expanded?'collapse':'expand',title:T(expanded?'flow.collapse':'flow.expand'),onClick:()=>setExpanded(!expanded)})):null),
    job?h('pre',{className:'vw-log',ref,tabIndex:0,'aria-label':T('flow.log'),onScroll:e=>{
      const el=e.currentTarget
      stick.current=el.scrollHeight-el.offsetHeight-el.scrollTop<26
      setPaused(!stick.current)
    }},formatted,job.status==='running'?h('i',{className:'vw-caret'}):null):
    h('div',{className:'vw-log-empty'},h('strong',null,T('flow.empty')),h('p',null,emptyHint||T('flow.emptyHint'))),
    paused?h('div',{className:'vw-tail'},h(Btn,{size:'sm',onClick:()=>{ref.current.scrollTop=ref.current.scrollHeight}},h(Icon,{name:'down'}),T('flow.tail'))):null,
    job?.truncated||raw.length>limit||recent.length>tail.length?h('p',{className:'vw-log-truncated'},T('flow.truncated')):null)
}

function Preflight({engine,onOpenSettings,onInstallDeps,job,skipSee,onSkipSee}) {
  const installing=job?.cmd==='engine'&&job.status==='running'
  if(!engine?.ok)return h('div',{className:'vw-banner'},h(Icon,{name:'warn'}),T('settings.noEngine'),
    h(Btn,{onClick:onOpenSettings,variant:'primary',size:'sm'},T('rail.settings')))
  if(engine.deps!==false&&engine.model!==false)return null
  const ok=key=>h('span',{className:'vw-ok'},h(Icon,{name:'check'}),T(key))
  return h('section',{className:'vw-preflight'},
    h('h3',null,h(Icon,{name:'tune',size:18}),T('preflight.title')),
    h('div',{className:'vw-preflight-row'},h('strong',null,T('preflight.deps')),
      engine.deps!==false?ok('preflight.depsOk'):h(React.Fragment,null,
        h('span',{className:'vw-warn'},T('preflight.depsMissing')),
        h('div',{className:'vw-tools'},h(Btn,{size:'sm',onClick:onInstallDeps,variant:'primary',disabled:job?.status==='running'},
          installing?h(Spinner):null,T(installing?'settings.wait':'preflight.installDeps')))),
      job?.cmd==='engine'&&job.status!=='done'?h(Btn,{size:'sm',onClick:()=>onOpenSettings('logs')},T('settings.viewLog')):null),
    h('div',{className:'vw-preflight-row'},h('strong',null,T('preflight.visual')),
      engine.model!==false?ok('preflight.visualOk'):skipSee?h(React.Fragment,null,h('span',null,T('preflight.skipped')),
        h(Btn,{size:'sm',onClick:()=>onSkipSee(false)},T('preflight.unskip'))):
        h(React.Fragment,null,h('span',null,T('preflight.visualMissing')),
        h('div',{className:'vw-tools'},h(Btn,{size:'sm',onClick:()=>onOpenSettings('vision')},T('preflight.configure')),
          h(Btn,{size:'sm',onClick:()=>onSkipSee(true)},T('preflight.skip'))))))
}

function StepCard({step,index,state,disabled,onClick}) {
  const label=T(step.label),desc=T(step.desc),status=T(state==='unavailable'?'flow.disabled':'flow.status.'+state)
  return h('button',{className:'vw-step is-'+state,type:'button',disabled,onClick,
    'aria-label':[T('flow.step',{n:index+1}),label,desc,status].join(' · '),
    'aria-current':/ready|running|failed/.test(state)?'step':undefined,
    title:desc+(disabled?'':' · '+T('flow.single'))},
    h('span',{className:'vw-step-idx'},state==='done'?h(Icon,{name:'check',size:19}):state==='running'?h(Spinner):state==='failed'?'!':index+1),
    h('strong',null,label),h('span',{className:'vw-step-status'},status))
}

function FlowTab(props) {
  const {detail,state,job,results,onRun,onGoScript,onGoOutput,modelAvailable,sessionBusy,onKickoffSession,globalJob}=props
  const steps=vwStepsFor(detail,modelAvailable), states=vwStepStates(detail,results,job,modelAvailable)
  const unavailable=!state?.engine?.ok||state.engine.deps===false
  const waiting=detail.pending||!!detail.scriptError
  const running=job?.status==='running', other=globalJob?.status==='running'&&globalJob.id!==job?.id
  const locked=unavailable||waiting||running||other||props.starting
  const focus=['running','failed','ready'].map(x=>states.indexOf(x)).find(i=>i>=0)??-1
  const step=steps[focus], failed=states[focus]==='failed', complete=states.every(x=>x==='done')&&steps.length>0
  const run=i=>{if(!locked&&steps[i])onRun(steps[i].cmd,['.'])}
  const count=states.filter(x=>x==='done').length
  const error=failed&&job?.cmd===step.cmd?vwLastLogLine(job.log).replace(/^(?:\[?\d\d:\d\d:\d\d\]?\s*)?(?:\[error\]\s*)?/i,''):''
  const heading=waiting?T(detail.pending?'rail.pending':'flow.broken'):complete?T('flow.allDone'):
    failed?T('flow.failed',{label:T(step.label)}):step?T(step.label):T('flow.blocked')
  const desc=waiting?T(detail.pending?'flow.pending':'flow.fixHint'):
    complete?T('flow.doneHint'):error||T(step?.desc||'flow.blockedHint')
  return h('div',{className:'vw-flow'},
    h(Preflight,{...props,job:globalJob||job,engine:state?.engine}),
    h('section',{className:'vw-pipeline'},
      h('div',{className:'vw-scene'+(failed&&!waiting?' is-failed':'')},
        h('div',{className:'vw-cap'},
          h('span',{className:'vw-bars','aria-hidden':true},steps.map((s,i)=>h('i',{key:s.cmd,className:waiting?'':states[i]}))),
          waiting?T('flow.progress'):T('flow.count',{n:count,total:steps.length})),
        h('div',{className:'vw-current',role:'status'},
          h('h3',null,complete&&!waiting?h('span',{className:'vw-finished'},h(Icon,{name:'check',size:25})):null,heading),
          !waiting&&!complete&&step&&!unavailable&&!running&&!failed?h(Badge,{tone:'idle'},h('i',{className:'vw-dot'}),T('flow.status.'+states[focus])):null),
        h('p',{className:'vw-note',title:desc},desc),
        h('div',{className:'vw-row'},waiting?h(React.Fragment,null,
          h(Btn,{variant:'primary',onClick:onGoScript},h(Icon,{name:'script'}),T(detail.pending?'flow.goScript':'script.fix')),
          detail.pending?h(Btn,{onClick:onKickoffSession,disabled:sessionBusy},h(Icon,{name:'spark'}),T('session.kickoff')):null):
          complete?h(Btn,{variant:'primary',onClick:onGoOutput},h(Icon,{name:'play'}),T('flow.preview')):
          h(Btn,{variant:running?'primary is-running':'primary',onClick:()=>run(focus),disabled:locked||!step,title:step?T('flow.next',{label:T(step.label)}):undefined},
            running?h(Spinner):h(Icon,{name:failed?'refresh':'play'}),
            T(running?'flow.active':unavailable?'flow.blocked':other?'flow.other':failed?'flow.again':'flow.start')))),
      h('div',{className:'vw-steps'},steps.map((s,i)=>h(StepCard,{key:s.cmd,index:i,step:s,state:waiting?'pending':unavailable&&states[i]==='ready'?'unavailable':states[i],disabled:locked,onClick:()=>run(i)})))),
    h(LogCard,{...props,emptyHint:waiting?T('flow.notReady'):unavailable?T('flow.blockedHint'):null}))
}

function OutputTab({detail:d,onGoFlow}) {
  const {dir,timeline:t,review,files=[]}=d
  const [zoom,setZoom]=useState(false)
  const section=(key,meta,content,cls='')=>h('section',{className:'vw-card '+cls},
    h('div',{className:'vw-card-head'},h('h3',null,T('output.'+key)),meta),content)
  const video=kind=>section(kind,h('span',{className:'vw-hint'},vwFormatBytes(d[kind].bytes)),
    h('video',{className:'vw-video',controls:true,preload:'metadata','aria-label':T('output.'+kind),src:vwFileUrl(dir,'out/'+kind+'.mp4',d[kind].mtime)}),'vw-film')
  const sheet=d.contactMtime?h('img',{className:'vw-image',src:vwFileUrl(dir,'contact.jpg',d.contactMtime),alt:T('output.contact')}):null
  const media=d.final||d.draft
  const info=t?section('timeline',h(Icon,{name:'clock',size:17}),
    h('div',{className:'vw-timing'},
      h('strong',null,vwClock(t.seconds)),h('p',null,T('output.seconds',t)),
      h('div',{className:'vw-arrays'},Object.entries(t.arrays||{}).map(([key,val])=>h('div',{key},key,h('strong',null,val)))),
      d.snapCount?h('p',{className:'vw-hint'},T('output.snapCount',{n:d.snapCount})):null),'vw-timeline'):null
  if(!media&&!t&&!review&&!sheet)return h('div',{className:'vw-empty'},h(Icon,{name:'image',size:34}),
    h('h3',null,T('output.none')),h('p',null,T('output.noneHint')),h(Btn,{onClick:onGoFlow},h(Icon,{name:'back'}),T('output.toFlow')))
  return h('div',{className:'vw-output'},
    h('div',{className:'vw-reel'+(media&&t?' has-info':'')},media?video(d.final?'final':'draft'):null,info),
    d.draft&&d.final?h('details',{className:'vw-draft'},h('summary',null,h(Icon,{name:'film'}),T('output.draft'),
      h('span',{className:'vw-hint'},vwFormatBytes(d.draft.bytes)),h(Icon,{name:'down'})),video('draft')):null,
    sheet?section('contact',h(IconBtn,{icon:'expand',title:T('output.enlarge'),onClick:()=>setZoom(true)}),
      h('button',{className:'vw-sheet','aria-label':T('output.enlarge'),onClick:()=>setZoom(true)},sheet)):null,
    review?section('review',
      review.errors&&review.errors===review.total
        ? h('span',{className:'vw-warn'},T('output.reviewSummaryErr',review))
        : h('span',{className:review.failed||review.errors?'vw-warn':'vw-ok'},T(review.errors?'output.reviewSummaryErr':'output.reviewSummary',review)),
      review.errors&&review.errors===review.total
        ? h('div',{className:'vw-review-empty'},h(Icon,{name:'warn',size:17}),h('p',{className:'vw-alert'},T('output.reviewAllFailed',{total:review.total})),
            h('p',{className:'vw-hint'},review.items[0]?.error||''),h('p',{className:'vw-hint'},T('output.reviewConfigureHint')))
        : h('ul',{className:'vw-review'},review.items.map((item,i)=>h('li',{key:i},
            h('div',{className:'vw-row'},h('strong',null,item.id||'—'),
              h(Badge,{tone:item.ok===true?'ok':item.ok===false?'warn':'error'},T(item.ok===true?'output.reviewOk':item.ok===false?'output.reviewFail':'output.reviewError')),
              item.score!=null?h('span',{className:'vw-hint'},T('output.score',item)):null),
            item.error?h('p',{className:'vw-alert'},item.error):null,
            (item.issues||[]).map((issue,j)=>h('p',{key:j,className:'vw-issue'},'['+issue.kind+'] '+issue.detail)))))):null,
    section('files',null,h('ul',{className:'vw-files'},files.map(file=>h('li',{key:file.name},
      h('code',null,file.name),h('span',{className:'vw-hint'},vwFormatBytes(file.bytes)+' · '+vwFormatTime(file.mtime)))))),
    zoom?h(Modal,{title:T('output.contact'),width:'1160px',onClose:()=>setZoom(false)},sheet):null)
}

function ProjectDetail(props) {
  const {detail:d,state,tab,setTab,job,onRefresh,sessionBusy,hasSession,onOpenSession,onKickoffSession,onBack}=props
  const projectJob=job?.projectDir===d.dir?job:null
  const unit=T(VW_UNIT_KEY[d.mode]||'unit.beats')
  const tabs=['flow','script','output']
  const changeTab=(e,i)=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
    e.preventDefault()
    const next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3
    setTab(tabs[next])
    e.currentTarget.parentElement.children[next].focus()
  }
  return h('div',{className:'vw-detail'},
    h('div',{className:'vw-head'},
      h('div',{className:'vw-head-main'},
        h('button',{className:'vw-back',onClick:onBack},h(Icon,{name:'back'}),T('misc.back')),
        h('div',{className:'vw-headline'},h('h2',{className:'vw-title'},d.title||d.name),
          h('div',{className:'vw-chips'},
            h(Badge,{tone:'idle'},T(VW_MODE_KEY[d.mode]||d.mode)),
            d.aspect?h(Badge,null,h(Icon,{name:'aspect',size:14}),d.aspect):null,
            !d.pending&&d.count?h(Badge,null,h(Icon,{name:'film',size:14}),T('head.units',{n:d.count,unit})):null,
            d.timeline?.seconds?h(Badge,null,h(Icon,{name:'clock',size:13}),vwClock(d.timeline.seconds)):null)),
        h('div',{className:'vw-path',title:d.dir},h(Icon,{name:'folder',size:15}),h('span',null,d.dir))),
      h('div',{className:'vw-head-actions'},
        h(Btn,{onClick:hasSession?onOpenSession:onKickoffSession,disabled:sessionBusy},h(Icon,{name:'chat',size:17}),
          T(sessionBusy?'session.preparing':hasSession?'session.open':'session.create')),
        h(IconBtn,{icon:'refresh',title:T('head.refresh'),onClick:onRefresh}))),
    h('div',{className:'vw-tabs',role:'tablist','aria-label':d.title||d.name},tabs.map((id,i)=>
      h('button',{key:id,role:'tab',type:'button',className:'vw-tab','aria-selected':tab===id,tabIndex:tab===id?0:-1,
        onKeyDown:e=>changeTab(e,i),onClick:()=>setTab(id)},h(Icon,{name:id,size:17}),T('tabs.'+id)))),
    h('div',{className:'vw-body',role:'tabpanel',key:tab,'aria-label':T('tabs.'+tab)},
      tab==='flow'?h(FlowTab,{...props,job:projectJob,globalJob:props.globalJob||job,
        onGoScript:()=>setTab('script'),onGoOutput:()=>setTab('output'),modelAvailable:state?.engine?.model!==false&&!props.skipSee}):
      tab==='script'?h(ScriptTab,{...props}):h(OutputTab,{detail:d,onGoFlow:()=>setTab('flow')})))
}
