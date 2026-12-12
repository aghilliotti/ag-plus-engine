export const editorCSS = `
.ag-edit {
  --rule:#293039; --muted:#a4afbd; --mint:#96f5d1;
  position:fixed; inset:0; background:#101419; color:#edf1f7; color-scheme:dark;
  font:14px/1.4 system-ui,sans-serif; display:flex; flex-direction:column;
}
.ag-edit *, .ag-edit {box-sizing:border-box}
.ag-edit[hidden],.ag-edit [hidden]{display:none!important}
.ag-edit :is(button,input,select){
  background:#1b2128; color:inherit; border:1px solid var(--rule); border-radius:7px;
  font:inherit; font-size:13px; padding:8px 11px; height:36px; min-width:0;
}
.ag-edit button {display:inline-flex; gap:7px; align-items:center; justify-content:center; cursor:pointer; white-space:nowrap; font-weight:550}
.ag-edit svg {width:17px;height:17px;flex:none}
.ag-edit button:disabled {opacity:.38; cursor:default}
.ag-edit button:hover:enabled {background:#303a43;color:white}
.ag-edit :focus-visible {outline:2px solid var(--mint);outline-offset:-2px}
.ag-edit header,.ag-edit .bar,.ag-edit footer,.ag-edit .line{display:flex; align-items:center; gap:6px}
.ag-edit header {background:#14191f;padding:12px 18px;border-bottom:1px solid var(--rule)}
.ag-edit .brand {letter-spacing:-.6px;font-size:17px;white-space:nowrap;margin-right:12px}
.ag-edit .brand b {color:var(--mint);margin-right:6px;font-weight:900}
.ag-edit .fill {flex:1}
.ag-edit .accent {background:var(--mint);color:#0d231f;border-color:transparent;padding-inline:18px}
.ag-edit main {display:grid; grid-template-columns:clamp(190px,17vw,265px) minmax(0,1fr) clamp(232px,20vw,300px);flex:1;min-height:0}
.ag-edit aside{overflow:auto; scrollbar-width:thin; background:#14191f}
.ag-edit aside:first-child{border-right:1px solid var(--rule)}
.ag-edit aside:last-child{border-left:1px solid var(--rule)}
.ag-edit section {padding:16px;border-bottom:1px solid var(--rule)}
.ag-edit h2 {display:flex; align-items:center; justify-content:space-between; font-size:11px;letter-spacing:1.55px;text-transform:uppercase;color:var(--muted); margin:0 0 14px}
.ag-edit h3 {font-size:16px;margin:0;overflow-wrap:anywhere}
.ag-edit .scene {padding:10px 8px}
.ag-edit .scene button {display:flex; width:100%;justify-content:flex-start;border-color:transparent; background:none;gap:10px}
.ag-edit .scene span{overflow:hidden;text-overflow:ellipsis}
.ag-edit .scene button[aria-pressed=true],.ag-edit .bar button[aria-pressed=true]{color:var(--mint); background:#203832;border-color:#35584c}
.ag-edit .spawn {color:#8beec6}
.ag-edit .light {color:#ffda7d}
.ag-edit .sentry {color:#ff8b95}
.ag-edit .wall {color:#a9b7c5}
.ag-edit .exit {color:#b19dff}
.ag-edit .fields {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px; margin:18px 0}
.ag-edit label,.ag-edit p,.ag-edit footer {font-size:12px;color:var(--muted)}
.ag-edit p {line-height:1.6;margin:10px 0 14px}
.ag-edit :is(input,select){width:100%;color:white;margin-top:4px;background:#0e1217; font-variant-numeric:tabular-nums}
.ag-edit .danger {color:#ffabb0}
.ag-edit .stage{display:flex;flex-direction:column; min-height:0;background:#090e14}
.ag-edit .bar {padding:10px;justify-content:center;flex-wrap:wrap;border-bottom:1px solid var(--rule)}
.ag-edit .viewport {position:relative;flex:1;min-height:0}
.ag-edit .unavailable {position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0d131b;text-align:center;padding:12px;overflow:auto}
.ag-edit .unavailable p {max-width:280px}
.ag-edit canvas {display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
.ag-edit .placing canvas {cursor:crosshair}
.ag-edit .ghost {position:absolute;transform:translate(-50%,-50%);pointer-events:none;color:white;background:#16342fe8;border:1px solid var(--mint);border-radius:20px;padding:5px 10px}
.ag-edit footer{min-height:38px;padding:8px 14px;border-top:1px solid var(--rule);overflow-wrap:anywhere}
.ag-edit .error{color:#ffb4ab}
.ag-edit .bar button,.ag-edit header button {padding-inline:9px}
.ag-edit .model{display:flex;gap:6px;flex-wrap:wrap}
@media(max-width:1040px){
  .ag-edit header .compact,.ag-edit .bar .compact{display:none}
}
@media(max-width:820px){
  .ag-edit main {grid-template-columns:37% 63%;grid-template-rows:minmax(0,55%) minmax(0,45%)}
  .ag-edit .stage{grid-column:1/-1;grid-row:1}
  .ag-edit .bar{padding:5px}
  .ag-edit .bar .compact{display:inline}
  .ag-edit section {padding:11px}
  .ag-edit header{padding:8px;gap:4px}
  .ag-edit .brand {font-size:14px;margin:0}
  .ag-edit .scene{padding:4px}
  .ag-edit .scene button{padding-inline:5px;gap:5px}
  .ag-edit footer{min-height:30px;padding:6px 10px}
}
@media(max-width:550px){
  .ag-edit header button,.ag-edit .bar button{padding-inline:6px}
  .ag-edit .brand span,.ag-edit .bar .compact,.ag-edit .play-icon{display:none}
  .ag-edit .brand b{margin:0}
  .ag-edit .fields{margin:10px 0;gap:5px}
  .ag-edit h2{margin-bottom:8px}
  .ag-edit .model button {font-size:12px;padding:6px}
}
@media(max-width:345px){.ag-edit header{gap:2px;padding-inline:4px}.ag-edit header .accent{padding-inline:10px}}
@media(max-height:510px) and (orientation:landscape){
  .ag-edit main {grid-template-columns:22% minmax(0,1fr) 29%;grid-template-rows:100%}
  .ag-edit .stage {grid-column:2}
  .ag-edit .bar .compact{display:none}
}
`
