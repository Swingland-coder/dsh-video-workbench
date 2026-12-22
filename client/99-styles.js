/* 掬月 · 江上行舟。容器查询以 DSH main 槽为准，不读取宿主窗口宽度。 */
const VW_STYLES = `
.vw-root {
  --vw-paper:#f9f9f6; --vw-side:#f0f2ef; --vw-surface:#ffffff; --vw-code:#f6f8f9;
  --vw-ink:#1e3543; --vw-sub:#405665; --vw-muted:#5e707b; --vw-line:#dbe2e3; --vw-edge:#778a98;
  --vw-blue:#14679b; --vw-btn:#1169a2; --vw-hover:#0b5688; --vw-on:#ffffff; --vw-tint:#e2eff8; --vw-select:#dcebf6;
  --vw-green:#236d55; --vw-green-bg:#e3f3eb; --vw-red:#aa3d34; --vw-red-bg:#fbece8;
  --vw-amber:#895813; --vw-amber-bg:#fff2dc; --vw-sun:#e18252;
  --vw-scene:#eef4f3; --vw-view:${vwScenery(false)};
  --vw-mask:rgba(20,37,48,.36); --vw-shadow:0 2px 4px #183b4e05;
  --vw-serif:"Songti SC","STSongti-SC-Bold","Noto Serif CJK SC","Source Han Serif SC","SimSun",Georgia,serif;
  --vw-sans:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  --vw-mono:ui-monospace,"SF Mono",Menlo,Consolas,"PingFang SC",monospace;
  color-scheme:light; container:vw / inline-size; position:relative; isolation:isolate;
  display:flex; width:100%; height:100%; min-height:0; min-width:0; overflow:hidden;
  background:var(--vw-paper); color:var(--vw-ink); font:14px/1.55 var(--vw-sans); font-variant-numeric:tabular-nums;
}
body[data-ds-dark-theme] .vw-root {
  --vw-paper:#151e25; --vw-side:#111a20; --vw-surface:#1b2831; --vw-code:#15222b;
  --vw-ink:#ecf2f5; --vw-sub:#cad9e2; --vw-muted:#a2b6c1; --vw-line:#344751; --vw-edge:#738e9e;
  --vw-blue:#8acbff; --vw-btn:#85caff; --vw-hover:#a7d9ff; --vw-on:#102b3e; --vw-tint:#263f51; --vw-select:#233d51;
  --vw-green:#85d8b4; --vw-green-bg:#1d3e36; --vw-red:#ffaca4; --vw-red-bg:#452d2e;
  --vw-amber:#f3c184; --vw-amber-bg:#403327; --vw-sun:#ffc28e;
  --vw-scene:#203846; --vw-view:${vwScenery(true)};
  --vw-mask:rgba(0,7,13,.62); --vw-shadow:0 2px 4px #00000011;
  color-scheme:dark;
}
.vw-root,.vw-root * { box-sizing:border-box; scrollbar-width:thin; scrollbar-color:color-mix(in srgb,var(--vw-muted) 46%, transparent) transparent }
.vw-root :is(h1,h2,h3,p,ul,pre) { margin:0; padding:0; color:inherit }
.vw-root [hidden] { display:none!important }
.vw-root :is(button,input,textarea,summary) { margin:0; color:inherit; font:inherit; letter-spacing:normal }
.vw-root button { padding:0; border:none; background:none; text-align:inherit; cursor:pointer; transition:background .15s,color .15s,border-color .15s }
.vw-root button:disabled { cursor:default }
.vw-root :is(button,summary,pre,textarea,input):focus-visible { outline:2px solid var(--vw-blue); outline-offset:2px }
.vw-root :is(pre,code) { font-family:var(--vw-mono) }
.vw-root svg { display:block; flex:none }
.vw-root h3 { font-size:16px; line-height:1.45; display:flex; align-items:center; gap:8px; font-weight:600 }
.vw-row,.vw-tools,.vw-head-actions,.vw-chips,.vw-logjob,.vw-card-head,.vw-rail-foot,.vw-preflight-row,.vw-doctor-head,.vw-rail-section,.vw-switch,.vw-brand,.vw-file,.vw-enginecard,.vw-hint,.vw-ok,.vw-tabs,.vw-headline,.vw-check,.vw-current { display:flex; align-items:center; gap:9px }
.vw-row,.vw-tools,.vw-chips,.vw-logjob,.vw-preflight-row,.vw-current,.vw-headline { flex-wrap:wrap }
.vw-tools { margin-left:auto }
.vw-root .vw-btn,.vw-root .vw-iconbtn,.vw-root .vw-back { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:0 15px; min-height:36px; font-size:13px; font-weight:500; text-align:center; line-height:1.4; border:1px solid var(--vw-line); background:var(--vw-surface); border-radius:8px; box-shadow:var(--vw-shadow); color:var(--vw-sub); flex:none; max-width:100% }
.vw-root .vw-iconbtn { padding:0; width:34px; min-height:34px; background:none; border-color:transparent; box-shadow:none }
.vw-root .vw-btn.is-sm { min-height:31px; padding:0 11px; font-size:12px; gap:5px; border-radius:7px }
.vw-root .vw-btn.is-danger { color:var(--vw-red); background:var(--vw-red-bg); border-color:color-mix(in srgb,var(--vw-red) 26%,transparent) }
.vw-root :is(.vw-btn,.vw-iconbtn):hover:enabled { color:var(--vw-blue); background:var(--vw-tint); border-color:transparent }
.vw-root .vw-btn.is-danger:hover:enabled { color:var(--vw-red); border-color:currentColor; background:var(--vw-red-bg) }
.vw-root .vw-btn.is-primary { color:var(--vw-on); background:var(--vw-btn); border-color:transparent; box-shadow:0 2px 4px #1e4c7014 }
.vw-root .vw-btn.is-primary:hover:enabled { color:var(--vw-on); background:var(--vw-hover) }
.vw-root :is(.vw-btn,.vw-iconbtn):disabled { background:var(--vw-code); color:var(--vw-muted); border-color:var(--vw-line); box-shadow:none }
.vw-dot { flex:none; width:6px; height:6px; border-radius:50%; background:currentColor }
.vw-spinner { display:inline-block; flex:none; width:1em; height:1em; border:2px solid currentColor; border-right-color:transparent; border-radius:50%; animation:vw-spin .9s linear infinite }
@keyframes vw-spin { to {transform:rotate(360deg)} }
.vw-hint,.vw-root p.vw-hint,.vw-field-hint { font-size:12px; color:var(--vw-muted); gap:5px; overflow-wrap:anywhere }
.vw-root .vw-alert { color:var(--vw-red); overflow-wrap:anywhere }
.vw-root .vw-warn { color:var(--vw-amber) }
.vw-root .vw-ok { color:var(--vw-green); gap:4px }
.vw-badge { display:inline-flex; align-items:center; justify-content:center; gap:5px; padding:3px 8px; font:500 12px/1.4 var(--vw-sans); background:var(--vw-side); color:var(--vw-sub); border-radius:5px }
.vw-badge.is-idle { color:var(--vw-blue); background:var(--vw-tint) }
.vw-badge.is-ok { color:var(--vw-green); background:var(--vw-green-bg) }
.vw-badge.is-warn { color:var(--vw-amber); background:var(--vw-amber-bg) }
.vw-badge.is-error { color:var(--vw-red); background:var(--vw-red-bg) }

/* 项目侧栏 */
.vw-rail { display:flex; flex:0 0 268px; flex-direction:column; min-width:0; min-height:0; overflow:hidden; background:var(--vw-side); border-right:1px solid var(--vw-line) }
.vw-rail-head { padding:26px 21px 20px; border-bottom:1px solid var(--vw-line) }
.vw-rail.is-collapsed { flex:0 0 56px; align-items:center }
.vw-rail-collapsed-head { display:flex; flex-direction:column; align-items:center; gap:12px; width:100%; padding:14px 0 12px; border-bottom:1px solid var(--vw-line) }
.vw-rail-collapsed-foot { display:flex; flex-direction:column; align-items:center; gap:6px; width:100%; margin-top:auto; padding:12px 0; border-top:1px solid var(--vw-line) }
.vw-rail.is-collapsed .vw-iconbtn { width:38px; min-height:38px }
.vw-rail-toggle { margin-left:auto; width:30px; min-height:30px }
.vw-rail.is-collapsed .vw-rail-toggle { margin:0 }
.vw-brand { color:var(--vw-blue); gap:10px }
.vw-brand h1 { color:var(--vw-ink); font:700 22px/1.3 var(--vw-serif); letter-spacing:.035em }
.vw-rail-head .vw-brand-sub { font-size:12px; line-height:1.75; margin:11px 0 13px; color:var(--vw-muted); text-wrap:balance }
.vw-root .vw-engine { display:inline-flex; align-items:center; gap:8px; color:var(--vw-sub); font:500 12px/1.5 var(--vw-sans); border-radius:30px; background:var(--vw-surface); border:1px solid var(--vw-line); padding:5px 9px 5px 12px; overflow-wrap:anywhere }
.vw-engine .vw-dot { color:var(--vw-green); box-shadow:0 0 0 3px var(--vw-green-bg); width:7px; height:7px }
.vw-engine.is-error .vw-dot { color:var(--vw-red); box-shadow:0 0 0 3px var(--vw-red-bg) }
.vw-engine.is-warn .vw-dot { color:var(--vw-amber); box-shadow:0 0 0 3px var(--vw-amber-bg) }
.vw-root .vw-engine:hover { border-color:var(--vw-blue) }
.vw-rail-section { padding:11px 15px 7px 21px; font-size:13px; gap:8px }
.vw-rail-count { color:var(--vw-muted); font:500 12px/1.5 var(--vw-mono) }
.vw-rail-section .vw-iconbtn { margin-left:auto }
.vw-rail-section .vw-input { height:32px }
.vw-proj-list { overflow:auto; min-height:0; flex:1; padding:0 10px 12px; overscroll-behavior:contain }
.vw-root .vw-proj { display:flex; align-items:center; width:100%; min-height:62px; margin:0 0 3px; padding:10px; border-radius:9px; position:relative; gap:11px; text-align:left }
.vw-proj:hover { background:var(--vw-paper) }
.vw-proj.is-active { background:var(--vw-select); color:var(--vw-blue) }
.vw-proj.is-active:before { content:''; position:absolute; width:3px; height:32px; border-radius:2px; background:var(--vw-blue); left:0 }
.vw-thumb { position:relative; flex:none; display:grid; place-items:center; width:60px; height:36px; background:var(--vw-line); color:var(--vw-muted); border-radius:5px; overflow:hidden }
.vw-thumb img { position:absolute; inset:0; z-index:1; object-fit:cover; width:60px; height:36px }
.vw-proj-main { min-width:0; display:flex; flex:1; flex-direction:column; gap:4px }
.vw-proj-title,.vw-path span,.vw-root-path { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0 }
.vw-proj-title { font-size:13.5px; font-weight:550; line-height:20px }
.vw-proj-meta { color:var(--vw-muted); white-space:pre-wrap; font-size:12px; line-height:17px }
.vw-proj.is-active .vw-proj-meta { color:var(--vw-sub) }
.vw-proj-final { display:grid; place-items:center; width:15px; height:15px; border-radius:50%; border:1.3px solid var(--vw-green); color:var(--vw-green) }
.vw-proj-final svg { stroke-width:2.2 }
.vw-rail-foot { padding:16px; border-top:1px solid var(--vw-line); gap:10px }
.vw-rail-foot .vw-btn { min-height:40px; flex:1; font-size:14px }
.vw-rail-foot .vw-iconbtn,.vw-head-actions .vw-iconbtn { width:40px; min-height:40px; border:1px solid var(--vw-line); background:var(--vw-surface) }
.vw-rail-foot .vw-iconbtn svg { width:19px; height:19px }

/* 主视图 */
.vw-main { container:desk / inline-size; flex:1; min-width:0; overflow:hidden }
.vw-detail { --pad:clamp(22px,3.55cqw,54px); height:100%; display:flex; flex-direction:column; max-width:1520px; margin:auto }
.vw-head { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; padding:32px var(--pad) 0 }
.vw-head-main { flex:1; min-width:0 }
.vw-headline { gap:10px 18px }
.vw-root .vw-title { font:700 26px/1.35 var(--vw-serif); letter-spacing:.02em; overflow-wrap:anywhere }
.vw-chips { gap:6px }
.vw-path { display:flex; gap:7px; margin-top:10px; align-items:center; font:12px/18px var(--vw-mono); color:var(--vw-muted) }
.vw-head-actions .vw-iconbtn { width:36px; min-height:36px }
.vw-root .vw-back { display:none }
.vw-tabs { padding:13px var(--pad) 0; gap:28px; border-bottom:1px solid var(--vw-line) }
.vw-root .vw-tab { display:flex; align-items:center; gap:8px; justify-content:center; position:relative; padding:15px 6px 14px; color:var(--vw-muted); font-size:14px; font-weight:500 }
.vw-root .vw-tab:hover,.vw-root .vw-tab[aria-selected=true] { color:var(--vw-blue) }
.vw-root .vw-tab[aria-selected=true] { font-weight:650 }
.vw-tab[aria-selected=true]:after { position:absolute; content:''; height:2.5px; border-radius:3px; background:currentColor; bottom:-1px; left:0; right:0 }
.vw-body { flex:1; overflow:auto; padding:24px var(--pad) 32px; overscroll-behavior:contain }
.vw-flow,.vw-output { display:flex; flex-direction:column; gap:20px }
.vw-flow { min-height:100% }
.vw-pipeline,.vw-logcard,.vw-script,.vw-card,.vw-draft,.vw-preflight { background:var(--vw-surface); border:1px solid var(--vw-line); border-radius:14px; box-shadow:var(--vw-shadow); min-width:0 }
.vw-pipeline { overflow:hidden; flex:none }
.vw-scene { background:linear-gradient(90deg,var(--vw-scene) 21%,transparent 53%),var(--vw-scene) var(--vw-view) no-repeat right center; background-size:100% 100%,min(79%,752px) 100%; padding:23px 28px 24px }
.vw-cap { display:flex; align-items:center; gap:11px; color:var(--vw-sub); font-size:12px; font-weight:500 }
.vw-bars { display:flex; gap:3px }
.vw-bars i { width:18px; height:5px; border-radius:3px; background:color-mix(in srgb,var(--vw-blue) 16%,transparent) }
.vw-bars .done { background:var(--vw-blue) }
.vw-bars .running { background:var(--vw-blue); opacity:.55 }
.vw-bars .failed { background:var(--vw-red) }
.vw-current { margin:11px 0 4px; gap:12px }
.vw-current h3 { font:700 26px/1.35 var(--vw-serif); letter-spacing:.025em }
.vw-current .vw-badge,.vw-logjob .vw-badge { border-radius:30px; padding:3px 9px; gap:6px }
.vw-current .vw-badge.is-idle { background:var(--vw-select) }
.vw-scene .vw-note { font-size:13px; line-height:21px; color:var(--vw-sub); overflow-wrap:anywhere; max-width:49%; text-wrap:pretty }
.vw-scene .vw-row { margin-top:19px }
.vw-scene .vw-btn { min-height:37px; font-size:14px; padding:0 17px }
.vw-scene.is-failed .vw-note,.vw-scene.is-failed .vw-current { color:var(--vw-red) }
.vw-scene.is-failed .vw-note { font:12.5px/20px var(--vw-mono); max-height:60px; overflow:auto }
.vw-steps { display:flex; align-items:stretch; padding:19px 11px 20px; border-top:1px solid var(--vw-line) }
.vw-root .vw-step { flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; position:relative; text-align:center; gap:3px; border-radius:8px; color:var(--vw-sub); padding:3px 4px }
.vw-step:not(:first-child):before { content:''; position:absolute; right:calc(50% + 25px); width:calc(100% - 50px); top:18px; background:var(--vw-line); height:1.5px }
.vw-step.is-done:before,.vw-step.is-ready:before,.vw-step.is-running:before,.vw-step.is-failed:before { background:color-mix(in srgb,var(--vw-blue) 50%,var(--vw-line)) }
.vw-step-idx { display:grid; place-items:center; height:31px; width:31px; background:var(--vw-code); color:var(--vw-muted); border:1px solid var(--vw-line); border-radius:50%; font:600 14px/1 var(--vw-mono); margin-bottom:6px }
.vw-step strong { font-size:14px; font-weight:600; line-height:1.45; overflow-wrap:anywhere }
.vw-step-status { font-size:12px; line-height:1.5; color:var(--vw-muted) }
.vw-step.is-done .vw-step-idx { background:var(--vw-tint); border-color:transparent; color:var(--vw-blue) }
.vw-step-idx svg { stroke-width:2.4 }
.vw-step:is(.is-running,.is-ready) .vw-step-idx { background:var(--vw-btn); color:var(--vw-on); border-color:transparent; box-shadow:0 0 0 4px var(--vw-tint) }
.vw-step:is(.is-running,.is-ready) :is(strong,.vw-step-status),.vw-step:enabled:hover strong { color:var(--vw-blue) }
.vw-step:enabled:hover .vw-step-idx { outline:2px solid var(--vw-blue); outline-offset:2px }
.vw-step.is-failed .vw-step-idx { border-color:currentColor; background:var(--vw-red-bg) }
.vw-step.is-failed :is(.vw-step-idx,strong,.vw-step-status) { color:var(--vw-red) }
.vw-step.is-pending strong { color:var(--vw-muted) }
.vw-banner,.vw-preflight { padding:16px 20px; font-size:13px }
.vw-banner { border-radius:10px; display:flex; align-items:center; flex-wrap:wrap; gap:10px; color:var(--vw-amber); background:var(--vw-amber-bg) }
.vw-banner .vw-btn { margin-left:auto }
.vw-preflight-row { margin-top:12px; gap:7px 18px }
.vw-preflight-row strong { font-weight:550; min-width:116px }
.vw-preflight-row+.vw-preflight-row { border-top:1px solid var(--vw-line); padding-top:12px }

/* 运行记录与代码编辑器 */
.vw-logcard { position:relative; display:flex; flex-direction:column; flex:1 0 196px; min-height:196px; max-height:400px; overflow:hidden }
.vw-logcard-head,.vw-script-bar { padding:14px 21px; display:flex; align-items:center; flex-wrap:wrap; gap:10px 16px; min-height:58px; border-bottom:1px solid var(--vw-line) }
.vw-logcard-head h3 svg,.vw-file svg { color:var(--vw-blue) }
.vw-logjob { border-left:1px solid var(--vw-line); padding-left:16px; font-size:12px; gap:12px }
.vw-logjob code { font-size:13px; color:var(--vw-sub) }
.vw-logcard .vw-log,.vw-doctor .vw-log { background:var(--vw-code); color:var(--vw-sub); flex:1; overflow:auto; max-height:340px; white-space:pre-wrap; overflow-wrap:anywhere; font:12.5px/2 var(--vw-mono); padding:16px 22px; overscroll-behavior:contain; outline-offset:-3px }
.vw-log-line { display:block }
.vw-log-line b { color:var(--vw-blue); font-weight:550 }
.vw-log-time { color:var(--vw-muted); margin-right:12px }
.vw-log-line.ok,.vw-log-line.ok b { color:var(--vw-green) }
.vw-log-line.error,.vw-log-line.error b { color:var(--vw-red) }
.vw-logcard.is-expanded { position:absolute; inset:18px; z-index:3; max-height:none; box-shadow:0 0 0 200vmax var(--vw-mask) }
.vw-logcard.is-expanded .vw-log { max-height:none }
.vw-logcard .vw-log-truncated { color:var(--vw-amber); padding:7px 18px; background:var(--vw-amber-bg); font-size:12px }
.vw-tail { position:absolute; right:18px; bottom:12px }
.vw-caret { display:block; width:7px; height:15px; background:var(--vw-blue); margin-top:4px }
.vw-rail-empty,.vw-log-empty,.vw-empty,.vw-loading { flex:1; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; color:var(--vw-muted); font-size:13px; gap:6px; padding:22px; text-align:center; overflow-wrap:anywhere }
.vw-empty { gap:11px; min-height:280px }
.vw-empty>svg,.vw-loading { color:var(--vw-blue) }
.vw-empty h3,.vw-empty .vw-empty-title { font:700 23px/1.5 var(--vw-serif); color:var(--vw-ink) }
.vw-empty .vw-btn { margin-top:8px }
.vw-rail-empty,.vw-log-empty { font-size:12px; line-height:1.7 }
.vw-rail-empty { height:auto }
.vw-rail-empty strong,.vw-log-empty strong { font-size:14px; font-weight:550; color:var(--vw-sub) }
.vw-loading { flex-direction:row; gap:10px }
.vw-script { overflow:hidden }
.vw-script-bar { font-size:12px }
.vw-script-bar>span { flex:1; min-width:140px; overflow-wrap:anywhere }
.vw-file { font:600 14px/1.4 var(--vw-mono) }
.vw-code-area { display:grid; grid-template-columns:56px minmax(0,1fr); height:max(380px,calc(100cqh - 103px)); min-height:380px; resize:vertical; overflow:hidden; background:var(--vw-surface) }
.vw-root .vw-editor,.vw-root .vw-mirror,.vw-root .vw-gutter { padding:19px 20px; font:13px/24px var(--vw-mono); white-space:pre; tab-size:2; margin:0; border:0; height:100%; overflow:hidden; min-height:0; grid-area:1/2; font-variant-ligatures:none }
.vw-root .vw-gutter { grid-area:1/1; user-select:none; background:var(--vw-code); border-right:1px solid var(--vw-line); text-align:right; padding:19px 10px 19px 0; color:var(--vw-muted) }
.vw-root .vw-editor { resize:none; color:transparent; background:none; caret-color:var(--vw-ink); overflow:auto; width:100%; outline-offset:-2px; position:relative }
.vw-root .vw-editor::selection { color:transparent; background:color-mix(in srgb,var(--vw-blue) 20%,transparent) }
.vw-root .vw-editor::placeholder { color:var(--vw-muted); white-space:pre-wrap }
.vw-mirror { pointer-events:none; user-select:none }
.vw-key { color:var(--vw-blue) }
.vw-number { color:var(--vw-amber) }
.vw-string { color:var(--vw-green) }
.vw-editor-foot { display:flex; justify-content:space-between; gap:10px; font-size:12px; padding:10px 18px; border-top:1px solid var(--vw-line); color:var(--vw-muted) }

/* 作品与素材 */
.vw-reel { display:grid; gap:18px }
.vw-reel.has-info { grid-template-columns:minmax(0,1fr) minmax(218px,24%) }
.vw-card { padding:18px 20px 20px }
.vw-card-head,.vw-doctor-head { justify-content:space-between; margin-bottom:14px; gap:12px }
.vw-video,.vw-image,.vw-sheet { display:block; width:100%; border-radius:9px; overflow:hidden }
.vw-video { max-height:460px; background:#070e13; aspect-ratio:16/9; object-fit:contain }
.vw-root .vw-sheet { cursor:zoom-in; border:1px solid var(--vw-line) }
.vw-timing { color:var(--vw-muted); font-size:12px }
.vw-timing>strong { font:500 28px/1.45 var(--vw-mono); color:var(--vw-ink) }
.vw-arrays { margin:18px 0 12px; padding:12px 0; border-block:1px solid var(--vw-line) }
.vw-arrays>div { display:flex; justify-content:space-between; gap:8px; font:13px/2.2 var(--vw-mono); overflow-wrap:anywhere }
.vw-arrays strong { color:var(--vw-ink) }
.vw-draft summary { display:flex; align-items:center; gap:9px; padding:15px 20px; font-weight:600; cursor:pointer }
.vw-draft summary svg:last-child { margin-left:auto }
.vw-draft[open] summary svg:last-child { transform:rotate(180deg) }
.vw-draft .vw-card { border:none; padding-top:0 }
.vw-draft .vw-card-head { display:none }
.vw-files,.vw-review { display:flex; flex-direction:column; gap:6px; padding:10px 2px 2px; font-size:13px }
.vw-review-empty { display:flex; flex-direction:column; gap:6px; padding:10px 2px 2px; font-size:13px }
.vw-review-empty .vw-alert { margin:0 }
.vw-review-empty .vw-hint { margin:0 }
.vw-review { list-style:none; font-size:13px }
.vw-files li,.vw-review li { padding:12px 0; overflow-wrap:anywhere }
.vw-files li+li,.vw-review li+li { border-top:1px solid var(--vw-line) }
.vw-files li { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap }
.vw-review .vw-issue { margin-top:8px; padding-left:10px; border-left:3px solid var(--vw-amber); color:var(--vw-amber) }

/* 表单与弹层 */
.vw-overlay { position:absolute; z-index:10; inset:0; background:var(--vw-mask); display:grid; place-items:center; padding:22px; grid-template:100%/100%; backdrop-filter:blur(2px) }
.vw-modal { display:flex; flex-direction:column; background:var(--vw-surface); border-radius:16px; border:1px solid var(--vw-line); color:var(--vw-ink); box-shadow:0 20px 80px #071b3030; max-width:100%; max-height:100%; min-width:0; overflow:hidden; font-size:13px }
.vw-modal-head { padding:16px 21px 15px 25px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--vw-line) }
.vw-modal .vw-modal-title { font:700 22px/1.4 var(--vw-serif) }
.vw-modal-body,.vw-fields { display:flex; flex-direction:column; gap:17px; min-width:0 }
.vw-modal-body { padding:20px 25px 0; overflow:auto; overscroll-behavior:contain }
.vw-modal-body>.vw-image { flex:none; margin-bottom:20px }
.vw-setting-label,.vw-field-label { font-size:13px; font-weight:600 }
.vw-setting>.vw-setting-label { display:none }
.vw-enginecard { background:var(--vw-green-bg); color:var(--vw-green); gap:12px; padding:13px 16px; border-radius:9px }
.vw-enginecard.is-warn,.vw-install { background:var(--vw-amber-bg); color:var(--vw-amber) }
.vw-enginecard.is-error { background:var(--vw-red-bg); color:var(--vw-red) }
.vw-enginecard-text { display:grid; gap:3px; min-width:0 }
.vw-enginecard-path { color:var(--vw-sub); font:11.5px/1.5 var(--vw-mono); overflow-wrap:anywhere }
.vw-switch { padding:4px; gap:4px; background:var(--vw-code); border-radius:9px; flex-wrap:wrap }
.vw-switch button { flex:auto; text-align:center; color:var(--vw-muted); font-weight:500; padding:7px; border-radius:6px; font-size:13px }
.vw-switch button[aria-pressed=true] { color:var(--vw-blue); background:var(--vw-surface); box-shadow:0 1px 4px #1128301f }
.vw-field { display:flex; flex-direction:column; gap:6px; min-width:0 }
.vw-root .vw-input { border:1px solid var(--vw-edge); border-radius:7px; width:100%; min-width:0; height:37px; flex:0 0 auto; background:var(--vw-surface); padding:0 11px; color:var(--vw-ink); font-size:13px; text-overflow:ellipsis }
.vw-input::placeholder { color:var(--vw-muted) }
.vw-rail-section .vw-input,.vw-row .vw-input { flex:1 }
.vw-root-list:empty { display:none }
.vw-root-row,.vw-location { display:flex; gap:10px; align-items:center }
.vw-root-row { justify-content:space-between; background:var(--vw-code); padding:0 7px 0 12px; border-radius:6px }
.vw-root-row+.vw-root-row { margin-top:4px }
.vw-location,.vw-install { padding:14px; border-radius:9px; overflow-wrap:anywhere }
.vw-modal p.vw-location { background:var(--vw-tint); color:var(--vw-sub); padding:13px; font:12px/1.7 var(--vw-mono) }
.vw-install .vw-row { margin-top:12px }
.vw-install { margin-bottom:20px }
.vw-check { cursor:pointer; font-size:13px }
.vw-check input { accent-color:var(--vw-btn) }
.vw-setting-actions,.vw-new-actions { position:sticky; bottom:0; z-index:1; padding:16px 25px; margin:1px -25px 0; border-top:1px solid var(--vw-line); background:var(--vw-surface); justify-content:flex-end }
.vw-setting-actions .is-primary { margin-left:auto }
.vw-new-actions .vw-alert { margin-right:auto }
.vw-doctor .vw-log { max-height:180px; line-height:1.7; border-radius:8px; padding:12px }
.vw-toast { position:absolute; z-index:20; bottom:26px; left:50%; transform:translateX(-50%); padding:11px 21px; border-radius:24px; background:#152f3f; color:#fff; box-shadow:0 5px 28px #19334620; font-size:13px; max-width:85%; overflow-wrap:anywhere; border:1px solid #ffffff40; pointer-events:none }
@container desk (max-width:850px) {
  .vw-detail { --pad:22px }
  .vw-head { padding-top:21px }
  .vw-tabs { padding-top:6px }
  .vw-headline { gap:8px }
  .vw-root .vw-title { font-size:24px }
  .vw-head-actions { gap:6px }
  .vw-head-actions .vw-btn { padding:0 11px }
  .vw-body { padding-top:18px; padding-bottom:20px }
  .vw-scene { padding:20px; background-image:linear-gradient(90deg,var(--vw-scene) 24%,transparent 67%),var(--vw-view); background-size:100% 100%,85% 100%; background-position:center,right -25px center }
  .vw-scene .vw-note { max-width:55% }
  .vw-steps { padding:14px 7px }
  .vw-step strong { font-size:13px }
  .vw-logcard-head { padding:10px 14px; gap:9px }
  .vw-logjob { padding-left:10px; gap:8px }
  .vw-flow,.vw-output { gap:15px }
  .vw-reel.has-info { grid-template-columns:100% }
  .vw-timing { display:flex; align-items:center; flex-wrap:wrap; gap:14px }
  .vw-arrays { display:flex; gap:15px; padding:0; margin:0; border:0; flex-wrap:wrap }
  .vw-arrays>div { font-size:12px }
  .vw-timing>strong { font-size:19px }
}
@container desk (max-width:650px) {
  .vw-detail { --pad:18px }
  .vw-headline { flex-direction:column; align-items:flex-start }
  .vw-root .vw-title { font-size:22px }
  .vw-scene { background-size:100% 100%,90% 100%; background-image:linear-gradient(90deg,var(--vw-scene) 32%,transparent 70%),var(--vw-view) }
  .vw-scene .vw-note { max-width:59% }
  .vw-logcard-head .vw-logjob { order:3; width:100%; border-left:0; padding-left:0 }
  .vw-logcard .vw-log { font-size:12px; padding:12px 15px }
  .vw-script-bar { gap:9px; padding:12px }
  .vw-code-area { grid-template-columns:40px minmax(0,1fr) }
  .vw-root .vw-mirror,.vw-root .vw-editor { padding:12px }
  .vw-root .vw-gutter { padding-block:12px }
  .vw-current h3 { font-size:23px }
}
@container vw (max-width:840px) { .vw-rail { flex-basis:222px } .vw-thumb,.vw-thumb img { width:46px; height:32px } }
@container vw (max-width:730px) {
  .vw-rail { display:none }
  .vw-root.is-list .vw-rail { display:flex; flex:1 }
  .vw-root.is-list .vw-main { display:none }
  .vw-root .vw-back { display:flex; border:none; background:none; padding:0; color:var(--vw-blue); box-shadow:none; min-height:28px; margin-bottom:6px }
}
@container desk (max-width:525px) {
  .vw-head { flex-wrap:wrap; gap:8px }
  .vw-head-main { flex-basis:100% }
  .vw-head-actions { flex-wrap:wrap }
  .vw-tabs { gap:8px }
  .vw-root .vw-tab { font-size:13px; gap:4px }
  .vw-scene { background-position:center,right bottom; background-size:100% 100%,110% 120px; background-image:linear-gradient(180deg,var(--vw-scene) 44%,transparent 100%),var(--vw-view); padding:17px 16px 70px }
  .vw-scene .vw-note { max-width:100% }
  .vw-steps { flex-direction:column; padding:8px }
  .vw-root .vw-step { flex-direction:row; gap:10px; padding:7px }
  .vw-step-idx { width:25px; height:25px; font-size:12px; margin:0 }
  .vw-step-status { margin-left:auto }
  .vw-step:not(:first-child):before { display:none }
  .vw-overlay { padding:8px }
  .vw-modal-body { padding:15px 16px 0 }
  .vw-setting-actions,.vw-new-actions { margin:0 -16px; padding:12px 16px }
  .vw-root .vw-editor,.vw-root .vw-mirror { font-size:12px }
}
@media(prefers-reduced-motion:reduce){ .vw-root * { animation:none!important;transition:none!important } }
@media(forced-colors:active){ .vw-root .vw-editor { color:CanvasText } .vw-root .vw-mirror { visibility:hidden } }
.vw-root .vw-step.is-unavailable .vw-step-idx { border-style:dashed }
.vw-terminal-placeholder { padding:12px; background:var(--vw-code) }
.vw-root .vw-btn.is-primary.is-running { background:var(--vw-tint); color:var(--vw-blue) }
.vw-current .vw-finished { color:var(--vw-green) }
.vw-steps:has(.vw-step:nth-child(4):last-child),.vw-steps:has(.vw-step:nth-child(3):last-child) { padding-inline:5% }
.vw-body { container-type:size }
.vw-root .vw-mirror { overflow:scroll; scrollbar-color:transparent transparent }
.vw-root .vw-editor { scrollbar-color:color-mix(in srgb,var(--vw-muted) 45%,transparent) transparent }
.vw-root .vw-log-empty { min-height:120px }
.vw-root .vw-rail-empty { text-wrap:pretty }
.vw-setting-actions>.vw-alert { flex-basis:100% }
.vw-root .vw-loading { color:var(--vw-muted) }
.vw-root .vw-step:focus-visible { outline-offset:0 }
@container desk (max-width:650px) {
  .vw-scene .vw-btn { font-size:13px; padding:0 11px }
  .vw-scene .vw-note { font-size:12.5px }
  .vw-head-actions .vw-btn { max-width:175px }
  .vw-preflight-row { gap:8px }
  .vw-preflight-row strong { min-width:0 }
}
@container desk (max-width:525px) { .vw-scene .vw-note { max-width:none } }
 .vw-modal-body>div { flex-shrink:0 }
`
