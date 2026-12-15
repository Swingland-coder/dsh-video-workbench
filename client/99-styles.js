/* 工作台样式：掬月纸风 —— 暖纸底、蓝墨字、靛青主色与宋体标题；深色主题自动切换。 */

const VW_STYLES = `
.vw-root {
  --vw-paper: #F5F3E9;
  --vw-side: #EEEBE1;
  --vw-surface: #FAF9F3;
  --vw-ink: #233E4B;
  --vw-muted: #536970;
  --vw-line: #D6DCD6;
  --vw-blue: #176EA5;
  --vw-brand: #2A93DE;
  --vw-tint: #E3EFF4;
  --vw-hover: #D4E8F1;
  --vw-secondary: #DCE6E6;
  --vw-green: #386957;
  --vw-green-bg: #E7EFE8;
  --vw-red: #A94F40;
  --vw-red-bg: #F7E9E0;
  --vw-amber: #84571F;
  --vw-amber-bg: #F6EEDB;
  --vw-serif: "Songti SC", "STSongti-SC-Bold", "Songti TC", Georgia, "Noto Serif CJK SC", serif;
  --vw-sans: var(--dsw-font-family, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif);
  --vw-mono: var(--ds-font-family-code, ui-monospace, "SF Mono", Menlo, Consolas, monospace);
  position: relative;
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--vw-paper);
  color: var(--vw-ink);
  font-family: var(--vw-sans);
  font-size: 13px;
  line-height: 1.55;
  font-variant-numeric: tabular-nums;
}
body[data-ds-dark-theme] .vw-root {
  --vw-paper: #1B262C;
  --vw-side: #151F24;
  --vw-surface: #202E35;
  --vw-ink: #E4ECEE;
  --vw-muted: #9FB1B7;
  --vw-line: #33454D;
  --vw-blue: #6BB6DF;
  --vw-brand: #4AA7DD;
  --vw-tint: #22363F;
  --vw-hover: #2A424C;
  --vw-secondary: #2B3E46;
  --vw-green: #7DB69A;
  --vw-green-bg: #1E3229;
  --vw-red: #E08B7C;
  --vw-red-bg: #3A2420;
  --vw-amber: #D9A55F;
  --vw-amber-bg: #3A2F1D;
}
.vw-root, .vw-root * { box-sizing: border-box; }
.vw-root h1, .vw-root h2, .vw-root h3, .vw-root p { margin: 0; }
.vw-root button { font: inherit; }
.vw-root svg { flex: none; }

/* ---------- 侧栏 ---------- */
.vw-rail {
  display: flex;
  flex-direction: column;
  width: 268px;
  flex: none;
  min-height: 0;
  background: var(--vw-side);
  border-right: 1px solid var(--vw-line);
}
.vw-rail-head { padding: 18px 16px 12px; display: flex; flex-direction: column; gap: 12px; }
.vw-brand { display: flex; align-items: center; gap: 9px; min-width: 0; }
.vw-brand-text { min-width: 0; }
.vw-brand-title {
  font-family: var(--vw-serif);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.6px;
  line-height: 1.25;
  white-space: nowrap;
}
.vw-brand-sub { font-size: 11px; color: var(--vw-muted); margin-top: 2px; line-height: 1.4; }
.vw-engine {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 5px 9px;
  border: 1px solid var(--vw-line);
  border-radius: 8px;
  background: transparent;
  color: var(--vw-muted);
  font-size: 11px;
  text-align: left;
  cursor: pointer;
}
.vw-engine:hover { background: rgba(23, 110, 165, 0.06); }
.vw-engine-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-engine-warn { flex: none; color: var(--vw-amber); }
.vw-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--vw-green); flex: none; }
.vw-engine.is-warn .vw-dot { background: var(--vw-amber); }
.vw-engine.is-error .vw-dot { background: var(--vw-red); }
.vw-engine.is-error { color: var(--vw-red); }

.vw-rail-section { display: flex; align-items: baseline; justify-content: space-between; padding: 6px 16px 6px; }
.vw-rail-label { font-size: 12px; font-weight: 600; letter-spacing: 0.4px; }
.vw-rail-count { font-size: 11px; color: var(--vw-muted); }
.vw-proj-list { flex: 1; min-height: 0; overflow: auto; padding: 2px 8px 10px; display: flex; flex-direction: column; gap: 2px; }
.vw-proj {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.vw-proj:hover { background: rgba(23, 110, 165, 0.06); }
.vw-proj.is-active { background: var(--vw-tint); }
.vw-proj.is-active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 2.5px;
  border-radius: 2px;
  background: var(--vw-blue);
}
.vw-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 36px;
  flex: none;
  border: 1px solid var(--vw-line);
  border-radius: 6px;
  background: var(--vw-surface);
  color: var(--vw-muted);
  overflow: hidden;
}
.vw-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.vw-proj-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.vw-proj-title { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-proj-meta { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--vw-muted); white-space: nowrap; }
.vw-proj-sep { opacity: 0.6; }
.vw-proj-final { display: inline-flex; color: var(--vw-green); margin-left: 2px; }
.vw-proj-err { display: inline-flex; align-items: center; justify-content: center; width: 13px; height: 13px; border-radius: 50%; background: var(--vw-red); color: #fff; font-size: 10px; font-weight: 700; margin-left: 2px; }
.vw-rail-empty { padding: 28px 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--vw-muted); }
.vw-rail-empty-title { font-size: 12px; color: var(--vw-ink); }
.vw-rail-empty-hint { font-size: 11px; line-height: 1.5; }
.vw-rail-foot { display: flex; align-items: center; gap: 6px; padding: 10px 12px; border-top: 1px solid var(--vw-line); }
.vw-rail-foot .vw-btn.is-primary { flex: 1; justify-content: center; }

/* ---------- 按钮 / 徽标 / 输入 ---------- */
.vw-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid var(--vw-line);
  border-radius: 7px;
  background: var(--vw-surface);
  color: var(--vw-ink);
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}
.vw-btn:hover:not(:disabled) { background: var(--vw-hover); border-color: var(--vw-blue); }
.vw-btn:disabled { opacity: 0.45; cursor: default; }
.vw-btn.is-primary { background: var(--vw-blue); border-color: var(--vw-blue); color: #fff; }
.vw-btn.is-primary:hover:not(:disabled) { background: #165B85; border-color: #165B85; }
.vw-btn.is-danger { border-color: var(--vw-red); color: var(--vw-red); background: var(--vw-red-bg); }
.vw-btn.is-sm { padding: 3px 9px; font-size: 11.5px; }
.vw-iconbtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--vw-muted);
  cursor: pointer;
}
.vw-iconbtn:hover:not(:disabled) { background: var(--vw-hover); color: var(--vw-blue); }
.vw-iconbtn:disabled { opacity: 0.4; cursor: default; }
.vw-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--vw-line);
  background: var(--vw-surface);
  color: var(--vw-muted);
  font-size: 11px;
  line-height: 1.5;
  white-space: nowrap;
}
.vw-badge.is-ok { color: var(--vw-green); border-color: color-mix(in srgb, var(--vw-green) 40%, transparent); background: var(--vw-green-bg); }
.vw-badge.is-error { color: var(--vw-red); border-color: color-mix(in srgb, var(--vw-red) 40%, transparent); background: var(--vw-red-bg); }
.vw-badge.is-warn { color: var(--vw-amber); border-color: color-mix(in srgb, var(--vw-amber) 40%, transparent); background: var(--vw-amber-bg); }
.vw-badge.is-idle { color: var(--vw-muted); }
.vw-badge.is-explainer, .vw-badge.is-cut, .vw-badge.is-talk, .vw-badge.is-demo {
  color: var(--vw-blue);
  border-color: color-mix(in srgb, var(--vw-blue) 35%, transparent);
  background: var(--vw-tint);
}
.vw-input {
  flex: 1;
  min-width: 0;
  padding: 6px 9px;
  border: 1px solid var(--vw-line);
  border-radius: 7px;
  background: var(--vw-surface);
  color: var(--vw-ink);
  font: inherit;
  font-size: 12px;
  outline: none;
}
.vw-input:focus { border-color: var(--vw-blue); }
.vw-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 14px; }
.vw-field-label { font-size: 12px; font-weight: 600; }
.vw-field-hint { font-size: 11px; color: var(--vw-muted); line-height: 1.5; }
.vw-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.vw-hint { font-size: 11.5px; color: var(--vw-muted); }
.vw-alert { font-size: 11.5px; color: var(--vw-red); }
.vw-dirty { font-size: 11.5px; color: var(--vw-amber); }

.vw-spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1.6px solid color-mix(in srgb, currentColor 25%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: vw-spin 0.8s linear infinite;
  flex: none;
}
@keyframes vw-spin { to { transform: rotate(360deg); } }
.vw-loading { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 48px; color: var(--vw-muted); }

/* ---------- 主区 ---------- */
.vw-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.vw-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 40px; text-align: center; color: var(--vw-muted); }
.vw-empty-title { font-family: var(--vw-serif); font-size: 17px; font-weight: 700; color: var(--vw-ink); letter-spacing: 0.4px; }
.vw-detail { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.vw-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 20px 26px 10px; }
.vw-head-main { min-width: 0; }
.vw-title {
  font-family: var(--vw-serif);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.5px;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vw-chips { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
.vw-path { margin-top: 6px; font-family: var(--vw-mono); font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-head-actions { flex: none; padding-top: 2px; }
.vw-pending {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
  border: 1px solid color-mix(in srgb, var(--vw-blue) 30%, transparent);
  border-radius: 8px;
  background: var(--vw-tint);
  color: var(--vw-ink);
  font-size: 12px;
}
.vw-pending-text { flex: 1; min-width: 0; }
.vw-preflight {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
}
.vw-preflight-title { font-size: 11px; font-weight: 600; color: var(--vw-muted); letter-spacing: 0.4px; }
.vw-preflight-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; }
.vw-preflight-name { min-width: 112px; color: var(--vw-muted); }
.vw-preflight-actions { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.vw-preflight-skipped { display: inline-flex; align-items: center; gap: 6px; color: var(--vw-muted); }
.vw-ok { display: inline-flex; align-items: center; gap: 4px; color: var(--vw-green); font-size: 12px; }
.vw-warn { color: var(--vw-amber); }
.vw-row-2 { margin-bottom: 8px; gap: 6px; }
.vw-row-2 .vw-field-label { width: 64px; flex: none; font-size: 12px; font-weight: 600; }
.vw-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--vw-muted); }
.vw-banner {
  margin: 0 26px 8px;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 11px;
  border: 1px solid color-mix(in srgb, var(--vw-amber) 40%, transparent);
  border-radius: 8px;
  background: var(--vw-amber-bg);
  color: var(--vw-amber);
  font-size: 12px;
}
.vw-tabs { display: flex; gap: 2px; padding: 0 26px; border-bottom: 1px solid var(--vw-line); flex: none; }
.vw-tab {
  padding: 8px 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  background: transparent;
  color: var(--vw-muted);
  font-size: 13px;
  cursor: pointer;
}
.vw-tab:hover { color: var(--vw-ink); }
.vw-tab.is-active { color: var(--vw-blue); border-bottom-color: var(--vw-blue); font-weight: 600; }
.vw-body { flex: 1; min-height: 0; overflow: auto; padding: 18px 26px 32px; }

/* ---------- 流程 ---------- */
.vw-flow { display: flex; flex-direction: column; gap: 12px; }
.vw-flow-hint { font-size: 11.5px; color: var(--vw-muted); }
.vw-steps { display: flex; flex-wrap: wrap; gap: 8px; }
.vw-step {
  flex: 1 1 150px;
  min-width: 148px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 9px 11px 8px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
.vw-step:hover:not(:disabled) { border-color: var(--vw-blue); }
.vw-step:disabled { cursor: default; }
.vw-step.is-ready { border-color: var(--vw-blue); box-shadow: var(--vw-step-shadow, 0 1px 0 rgba(23, 110, 165, 0.12)); }
.vw-step.is-running { border-color: var(--vw-blue); box-shadow: 0 0 0 2px color-mix(in srgb, var(--vw-blue) 22%, transparent); }
.vw-step.is-failed { border-color: var(--vw-red); background: var(--vw-red-bg); }
.vw-step.is-done { background: color-mix(in srgb, var(--vw-tint) 55%, var(--vw-surface)); }
.vw-step-top { display: flex; align-items: center; gap: 6px; }
.vw-step-idx {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  border: 1px solid var(--vw-line);
  background: var(--vw-side);
  color: var(--vw-muted);
  font-size: 10px;
  flex: none;
}
.vw-step.is-done .vw-step-idx,
.vw-step.is-ready .vw-step-idx { background: var(--vw-blue); border-color: var(--vw-blue); color: #fff; }
.vw-step.is-failed .vw-step-idx { background: var(--vw-red); border-color: var(--vw-red); color: #fff; }
.vw-step-label { flex: 1; min-width: 0; font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-step-state { flex: none; display: inline-flex; width: 15px; height: 15px; align-items: center; justify-content: center; color: var(--vw-green); }
.vw-step.is-running .vw-step-state { color: var(--vw-blue); }
.vw-step-desc { font-size: 11px; color: var(--vw-muted); line-height: 1.45; min-height: 16px; }
.vw-step-foot { font-size: 10.5px; color: var(--vw-muted); }
.vw-step.is-ready .vw-step-foot { color: var(--vw-blue); }

.vw-flow-actions { display: flex; align-items: center; }
.vw-next {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border: 1px solid var(--vw-blue);
  border-radius: 8px;
  background: var(--vw-blue);
  color: #fff;
  font-size: 12.5px;
  cursor: pointer;
}
.vw-next:hover:not(:disabled) { background: #165B85; }
.vw-next.is-running { opacity: 0.8; cursor: default; }
.vw-all-done { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--vw-green); font-weight: 600; }

/* 日志 */
.vw-logcard { border: 1px solid var(--vw-line); border-radius: 10px; background: var(--vw-surface); overflow: hidden; }
.vw-logcard-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 7px 12px; border-bottom: 1px solid var(--vw-line); }
.vw-logcard-title { font-size: 12px; font-weight: 600; }
.vw-logjob { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.vw-logjob code { font-family: var(--vw-mono); font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 320px; }
.vw-logjob .vw-btn { margin-left: auto; }
.vw-log {
  margin: 0;
  padding: 12px;
  max-height: 340px;
  overflow: auto;
  background: transparent;
  color: var(--vw-ink);
  font-family: var(--vw-mono);
  font-size: 11.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}
.vw-log-sm { max-height: 180px; padding: 8px 10px; }
.vw-log-empty { padding: 24px 14px; text-align: center; display: flex; flex-direction: column; gap: 4px; }
.vw-log-empty-title { font-size: 12px; color: var(--vw-ink); }
.vw-log-truncated { padding: 6px 12px; border-top: 1px solid var(--vw-line); font-size: 11px; color: var(--vw-amber); }

/* ---------- 台本 ---------- */
.vw-script { display: flex; flex-direction: column; gap: 8px; min-height: 420px; }
.vw-script-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.vw-file { display: inline-flex; align-items: center; gap: 5px; font-family: var(--vw-mono); font-size: 11.5px; color: var(--vw-muted); }
.vw-script-bar .vw-hint, .vw-script-bar .vw-dirty, .vw-script-bar .vw-alert { flex: 1; min-width: 120px; }
.vw-editor {
  flex: 1;
  min-height: 380px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
  color: var(--vw-ink);
  font-family: var(--vw-mono);
  font-size: 12px;
  line-height: 1.6;
  resize: vertical;
  outline: none;
  tab-size: 2;
}
.vw-editor:focus { border-color: var(--vw-blue); }

/* ---------- 产物 ---------- */
.vw-output { display: flex; flex-direction: column; gap: 12px; }
.vw-output-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 48px 20px; text-align: center; color: var(--vw-muted); }
.vw-output-empty-title { font-size: 13px; color: var(--vw-ink); }
.vw-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
}
.vw-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.vw-card-head h3 { font-size: 13px; font-weight: 650; }
.vw-video { width: 100%; max-height: 460px; border-radius: 8px; background: #000; }
.vw-image { width: 100%; border-radius: 8px; border: 1px solid var(--vw-line); display: block; }
.vw-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.vw-review { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.vw-review-item { display: flex; flex-direction: column; gap: 3px; padding-bottom: 8px; border-bottom: 1px solid var(--vw-line); }
.vw-review-item:last-child { border-bottom: none; padding-bottom: 0; }
.vw-review-head { display: flex; align-items: center; gap: 8px; }
.vw-issue { font-size: 12px; padding-left: 10px; border-left: 2px solid var(--vw-amber); }
.vw-files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.vw-files li { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 12px; }
.vw-file-name { font-family: var(--vw-mono); font-size: 11.5px; }

/* ---------- 弹层 ---------- */
.vw-overlay {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 7vh 20px 20px;
  background: rgba(35, 62, 75, 0.32);
  backdrop-filter: blur(2px);
}
body[data-ds-dark-theme] .vw-overlay { background: rgba(0, 0, 0, 0.5); }
.vw-modal {
  width: min(560px, 100%);
  max-height: 86vh;
  overflow: auto;
  border: 1px solid var(--vw-line);
  border-radius: 14px;
  background: var(--vw-surface);
  box-shadow: 0 18px 60px rgba(35, 62, 75, 0.28);
  padding: 16px 20px 18px;
}
.vw-modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.vw-modal-title { font-family: var(--vw-serif); font-size: 17px; font-weight: 700; letter-spacing: 0.4px; }
.vw-setting { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
.vw-setting-label { font-size: 11px; font-weight: 600; color: var(--vw-muted); letter-spacing: 0.4px; }
.vw-enginecard {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid var(--vw-line);
  border-radius: 8px;
  background: var(--vw-paper);
}
.vw-enginecard.is-warn { border-color: color-mix(in srgb, var(--vw-amber) 45%, transparent); }
.vw-enginecard.is-error { border-color: color-mix(in srgb, var(--vw-red) 45%, transparent); }
.vw-enginecard-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.vw-enginecard-text strong { font-size: 12px; font-weight: 600; }
.vw-enginecard-path { font-family: var(--vw-mono); font-size: 10.5px; color: var(--vw-muted); word-break: break-all; }
.vw-root-list { display: flex; flex-direction: column; gap: 2px; margin-bottom: 6px; }
.vw-root-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 0; }
.vw-root-path { font-family: var(--vw-mono); font-size: 11px; color: var(--vw-ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-setting-actions { margin-top: 2px; }
.vw-install {
  margin-top: 10px;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--vw-amber) 40%, transparent);
  border-radius: 8px;
  background: var(--vw-amber-bg);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
}
.vw-doctor { margin-top: 12px; }
.vw-doctor-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.vw-doctor .vw-log { border: 1px solid var(--vw-line); border-radius: 8px; background: var(--vw-paper); }

.vw-toast {
  position: absolute;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);
  z-index: 40;
  max-width: 70%;
  padding: 8px 14px;
  border-radius: 9px;
  background: var(--vw-ink);
  color: var(--vw-paper);
  font-size: 12px;
  box-shadow: 0 8px 24px rgba(35, 62, 75, 0.25);
}
`
