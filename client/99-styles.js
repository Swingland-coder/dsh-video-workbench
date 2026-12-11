/* 工作台样式：全部走宿主主题 token，浅色 / 深色自动跟随。 */

const VW_STYLES = `
.vw-root {
  --vw-bg: var(--dsw-alias-bg-base, #ffffff);
  --vw-surface: var(--dsw-alias-bg-layer-1, #f7f7f8);
  --vw-surface-2: var(--dsw-alias-bg-layer-2, #f0f0f2);
  --vw-border: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  --vw-text: var(--dsw-alias-label-primary, #1c1c1e);
  --vw-muted: var(--dsw-alias-label-secondary, #6b6b70);
  --vw-brand: var(--dsw-alias-brand-primary, #2f6f7e);
  --vw-ok: var(--dsw-alias-state-success-primary, #2e8b57);
  --vw-warn: var(--dsw-alias-state-warn-primary, #b7791f);
  --vw-error: var(--dsw-alias-state-error-primary, #c0392b);
  --vw-idle: var(--dsw-alias-state-idle-primary, #8a8a90);
  --vw-hover: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--vw-bg);
  color: var(--vw-text);
  font-size: 13px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
.vw-root, .vw-root * { box-sizing: border-box; }
.vw-root h1, .vw-root h2, .vw-root h3, .vw-root p { margin: 0; }
.vw-root button { font: inherit; }
.vw-root svg { flex: none; }

/* ---------- 顶栏 ---------- */
.vw-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--vw-border);
  background: var(--vw-surface);
  flex: none;
}
.vw-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.vw-brand-text { min-width: 0; }
.vw-brand-text h1 { font-size: 14.5px; font-weight: 650; white-space: nowrap; }
.vw-brand-text p { font-size: 11px; color: var(--vw-muted); white-space: nowrap; }
.vw-engine { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; font-size: 12px; overflow: hidden; }
.vw-engine-ok { color: var(--vw-ok); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vw-engine-missing { color: var(--vw-error); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vw-header-actions { display: flex; gap: 6px; flex: none; }

/* ---------- 基础控件 ---------- */
.vw-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid var(--vw-border);
  border-radius: 7px;
  background: var(--vw-bg);
  color: var(--vw-text);
  cursor: pointer;
  white-space: nowrap;
}
.vw-btn:hover:not(:disabled) { background: var(--vw-hover); }
.vw-btn:disabled { opacity: 0.5; cursor: default; }
.vw-btn.is-sm { padding: 3px 9px; font-size: 12px; }
.vw-btn.is-primary { background: var(--vw-brand); border-color: var(--vw-brand); color: #fff; }
.vw-btn.is-primary:hover:not(:disabled) { filter: brightness(1.08); background: var(--vw-brand); }
.vw-btn.is-danger { border-color: var(--vw-error); color: var(--vw-error); }

.vw-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--vw-border);
  background: var(--vw-surface-2);
  color: var(--vw-muted);
  font-size: 11px;
  white-space: nowrap;
}
.vw-badge.is-ok { color: var(--vw-ok); border-color: color-mix(in srgb, var(--vw-ok) 40%, transparent); }
.vw-badge.is-error { color: var(--vw-error); border-color: color-mix(in srgb, var(--vw-error) 40%, transparent); }
.vw-badge.is-warn { color: var(--vw-warn); border-color: color-mix(in srgb, var(--vw-warn) 40%, transparent); }
.vw-badge.is-idle { color: var(--vw-idle); }
.vw-badge.is-explainer, .vw-badge.is-cut, .vw-badge.is-talk, .vw-badge.is-demo { color: var(--vw-brand); border-color: color-mix(in srgb, var(--vw-brand) 40%, transparent); }

.vw-input {
  flex: 1;
  min-width: 0;
  padding: 5px 9px;
  border: 1px solid var(--vw-border);
  border-radius: 7px;
  background: var(--vw-bg);
  color: var(--vw-text);
  font: inherit;
}
.vw-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
.vw-field-label { font-size: 12px; font-weight: 600; }
.vw-field-hint { font-size: 11px; color: var(--vw-muted); }
.vw-row { display: flex; align-items: center; gap: 8px; }

.vw-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid var(--vw-border);
  border-top-color: var(--vw-brand);
  border-radius: 50%;
  animation: vw-spin 0.8s linear infinite;
}
@keyframes vw-spin { to { transform: rotate(360deg); } }

.vw-hint { color: var(--vw-muted); font-size: 12px; }
.vw-alert { color: var(--vw-error); font-size: 12px; }
.vw-empty { padding: 28px 18px; text-align: center; color: var(--vw-muted); display: flex; flex-direction: column; gap: 6px; align-items: center; }
.vw-loading { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 40px; color: var(--vw-muted); }

/* ---------- 主体 ---------- */
.vw-main { flex: 1; min-height: 0; display: flex; }
.vw-side { width: 280px; flex: none; border-right: 1px solid var(--vw-border); background: var(--vw-surface); overflow: auto; }
.vw-content { flex: 1; min-width: 0; overflow: auto; }

/* ---------- 工程列表 ---------- */
.vw-list { display: flex; flex-direction: column; min-height: 0; }
.vw-list-head { display: flex; align-items: baseline; justify-content: space-between; padding: 12px 14px 6px; }
.vw-list-title { font-weight: 650; }
.vw-list-count { font-size: 11px; color: var(--vw-muted); }
.vw-roots { padding: 0 14px 8px; display: flex; flex-direction: column; gap: 3px; }
.vw-root { font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-projects { display: flex; flex-direction: column; padding: 0 8px 12px; gap: 3px; }
.vw-project {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.vw-project:hover { background: var(--vw-hover); }
.vw-project.is-active { background: var(--vw-bg); border-color: var(--vw-border); }
.vw-project-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.vw-project-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-project-sub { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--vw-muted); min-width: 0; }
.vw-project-path { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-dots { display: inline-flex; gap: 3px; flex: none; }
.vw-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--vw-border); }
.vw-dot.is-ok { background: var(--vw-ok); }
.vw-dot.is-error { background: var(--vw-error); }

/* ---------- 详情 ---------- */
.vw-detail { display: flex; flex-direction: column; min-height: 100%; }
.vw-detail-head { padding: 14px 18px 8px; display: flex; flex-direction: column; gap: 4px; }
.vw-detail-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
.vw-detail-title h2 { font-size: 15px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-detail-sub { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.vw-path { font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-tabs { display: flex; gap: 2px; padding: 0 18px; border-bottom: 1px solid var(--vw-border); }
.vw-tab {
  padding: 7px 12px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--vw-muted);
  cursor: pointer;
}
.vw-tab.is-active { color: var(--vw-text); border-bottom-color: var(--vw-brand); font-weight: 600; }
.vw-detail-body { flex: 1; min-height: 0; padding: 14px 18px 24px; }

/* ---------- 台本 ---------- */
.vw-script { display: flex; flex-direction: column; gap: 8px; height: 100%; min-height: 320px; }
.vw-script-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.vw-file { font-family: var(--ds-font-family-code, ui-monospace, monospace); font-size: 12px; color: var(--vw-muted); }
.vw-editor {
  flex: 1;
  min-height: 320px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--vw-border);
  border-radius: 8px;
  background: var(--vw-surface);
  color: var(--vw-text);
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 12px;
  line-height: 1.55;
  resize: vertical;
  tab-size: 2;
}

/* ---------- 流水线 ---------- */
.vw-pipeline { display: flex; flex-direction: column; gap: 10px; }
.vw-steps { display: flex; flex-wrap: wrap; gap: 6px; }
.vw-job { border: 1px solid var(--vw-border); border-radius: 8px; overflow: hidden; }
.vw-job-head { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: var(--vw-surface); border-bottom: 1px solid var(--vw-border); }
.vw-job-title { font-family: var(--ds-font-family-code, ui-monospace, monospace); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0; }
.vw-log {
  margin: 0;
  padding: 10px 12px;
  max-height: 360px;
  overflow: auto;
  background: var(--vw-bg);
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

/* ---------- 产物 ---------- */
.vw-artifacts { display: flex; flex-direction: column; gap: 12px; }
.vw-card { border: 1px solid var(--vw-border); border-radius: 8px; padding: 12px; background: var(--vw-surface); display: flex; flex-direction: column; gap: 8px; }
.vw-card h3 { font-size: 13px; font-weight: 650; }
.vw-video { width: 100%; max-height: 460px; border-radius: 6px; background: #000; }
.vw-image { width: 100%; border-radius: 6px; border: 1px solid var(--vw-border); }
.vw-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.vw-review, .vw-files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.vw-review-item { display: flex; flex-direction: column; gap: 3px; padding-bottom: 8px; border-bottom: 1px solid var(--vw-border); }
.vw-review-item:last-child { border-bottom: none; padding-bottom: 0; }
.vw-review-head { display: flex; align-items: center; gap: 8px; }
.vw-issue { font-size: 12px; color: var(--vw-text); padding-left: 10px; border-left: 2px solid var(--vw-warn); }
.vw-files li { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 12px; }

/* ---------- 面板 / 确认 / 提示 ---------- */
.vw-panel, .vw-confirm { padding: 14px 18px; border-bottom: 1px solid var(--vw-border); background: var(--vw-surface-2); }
.vw-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.vw-root-list { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
.vw-root-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
.vw-confirm { display: flex; flex-direction: column; gap: 10px; }
.vw-toast {
  position: absolute;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  max-width: 70%;
  padding: 8px 14px;
  border-radius: 8px;
  background: var(--vw-text);
  color: var(--vw-bg);
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
}
`
