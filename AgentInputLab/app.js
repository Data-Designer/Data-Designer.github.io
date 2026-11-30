"use strict";
const $ = id => document.getElementById(id);
const familyNames = {reformulate:"Reformulation",decompose:"Decomposition",acquire:"Acquisition",clarify:"Clarification",curate:"Curation",recipe:"Composite recipe"};
const el = (tag, text, cls) => {const n=document.createElement(tag); if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const clear = n => n.replaceChildren();
const safeLink = (url,text) => {const a=el("a",text);try{const u=new URL(url);if(["https:","http:"].includes(u.protocol))a.href=u.href;}catch{}return a;};
let catalog, results;
function renderMethods(){const q=$("method-query").value.toLowerCase().trim(),family=$("method-family").value;const rows=catalog.methods.filter(m=>(family==="all"||m.family===family)&&(m.name+" "+m.id).toLowerCase().includes(q));clear($("method-list"));$("method-count").textContent=`${rows.length} of ${catalog.methods.length} published method identities`;
 for(const m of rows){const box=el("article",undefined,"method");box.append(el("span",familyNames[m.family]||m.family,"family"),el("h3",m.name),el("p",m.title),el("code",m.id));box.append(el("p",`${m.profiles.length} release profiles · ${m.in_paper?"Included in the paper's main study":"Additional package method"}`));const links=el("div",undefined,"method-links");if(m.paper_url)links.append(safeLink(m.paper_url,"Paper"));if(m.upstream_url)links.append(safeLink(m.upstream_url,"Upstream code"));box.append(links);$("method-list").append(box);}if(!rows.length)$("method-list").append(el("p","No matching method.","empty"));}
function renderDatasets(){const q=$("dataset-query").value.toLowerCase().trim();const rows=catalog.benchmarks.filter(d=>(d.id+" "+d.suite+" "+d.task).toLowerCase().includes(q));clear($("dataset-list"));$("dataset-count").textContent=`${rows.length} of ${catalog.benchmarks.length} registered benchmark entries`;
 for(const d of rows){const tr=el("tr"),name=el("td");name.append(el("strong",d.suite),el("span",d.id,"dataset-code"));const task=el("td",d.task);if(d.paused)task.append(el("small","Real acceptance paused"));tr.append(name,task,el("td",d.size),el("td",d.metrics.join(", "),"metric"));$("dataset-list").append(tr);}if(!rows.length){const tr=el("tr"),td=el("td","No matching benchmark.");td.colSpan=4;tr.append(td);$("dataset-list").append(tr);}}
function score(v){return typeof v==="number"?v.toFixed(1):"—";}
function renderResults(){const arena=$("result-arena").value,model=$("result-model").value,q=$("result-query").value.toLowerCase().trim();const arenas=results.arenas.filter(a=>arena==="all"||a.id===arena),models=results.models.filter(m=>model==="all"||m.id===model),rows=results.rows.filter(r=>r.name.toLowerCase().includes(q));clear($("result-head"));clear($("result-body"));const top=el("tr"),sub=el("tr");const f=el("th","Family"),method=el("th","Method");f.rowSpan=2;method.rowSpan=2;top.append(f,method);for(const a of arenas){const h=el("th",a.name);h.colSpan=models.length;h.scope="colgroup";top.append(h);for(const m of models){const mh=el("th",m.id);mh.scope="col";mh.title=m.name;sub.append(mh);}}$("result-head").append(top,sub);
 for(const r of rows){const tr=el("tr",undefined,r.name==="OPT0"?"reference":"");tr.append(el("td",r.family,"family-cell"));const name=el("th",r.name);name.scope="row";tr.append(name);for(const a of arenas)for(const m of models){const c=r.cells.find(c=>c.arena===a.id&&c.model===m.id),td=el("td");td.dataset.resultCell=`${r.name}|${a.id}|${m.id}`;td.append(el("span",score(c?.official),"score official"),el("span",score(c?.valid),"score valid"));td.setAttribute("aria-label",`${r.name}, ${a.name}, ${m.name}: Official ${score(c?.official)}, Valid ${score(c?.valid)}`);tr.append(td);}$("result-body").append(tr);}$("result-count").textContent=`${rows.length} pipelines · ${arenas.length} arenas · ${models.length} backbones · ${rows.length*arenas.length*models.length} Official / Valid pairs`;
 if(!rows.length){const tr=el("tr"),td=el("td","No matching method.");td.colSpan=2+arenas.length*models.length;tr.append(td);$("result-body").append(tr);}}
async function copy(text){try{await navigator.clipboard.writeText(text);$("notification").textContent="Copied to clipboard";}catch{$("notification").textContent="Select and copy the code directly.";}$("notification").style.display="block";setTimeout(()=>$("notification").style.display="none",2200);}
async function init(){try{const loads=await Promise.all([fetch("./catalog.json"),fetch("./paper-results.json")]);if(loads.some(r=>!r.ok))throw new Error("Data files could not be loaded");[catalog,results]=await Promise.all(loads.map(r=>r.json()));$("catalog-count").textContent=`${catalog.methods.length} / ${catalog.benchmarks.length}`;for(const a of results.arenas){const o=el("option",a.name);o.value=a.id;$("result-arena").append(o);}for(const m of results.models){const o=el("option",`${m.id} · ${m.name}`);o.value=m.id;$("result-model").append(o);}$("paper-title").textContent=results.paper_title;$("citation-title").textContent=results.paper_title;$("citation-code").textContent=`@misc{zhao2026agentinputlab,\n  title = {${results.paper_title}},\n  author = {Zhao, Chuang and Li, Xiaomeng},\n  year = {2026},\n  eprint = {2611.37373},\n  archivePrefix = {arXiv},\n  primaryClass = {cs.CL},\n  url = {https://arxiv.org/abs/2611.37373}\n}`;
 for(const id of ["method-family","method-query"])$(id).addEventListener("input",renderMethods);$("dataset-query").addEventListener("input",renderDatasets);for(const id of ["result-arena","result-model","result-query"])$(id).addEventListener("input",renderResults);renderMethods();renderDatasets();renderResults();}catch(e){for(const id of ["method-list","dataset-count","result-count"]){$(id).textContent="Data could not be loaded. Please reload the page, or download the linked JSON files.";$(id).classList.add("error");}console.error(e);}}
async function refreshPyPIDownloads() {
  const count = $("pypi-download-count");
  const snapshot = $("pypi-download-snapshot");
  if (!count || !snapshot) return;
  try {
    const url = "https://api.pepy.tech/personalized-badge/agentinputlab?period=TOTAL&units=NONE&left_color=blue&right_color=green&left_text=PyPI%20downloads";
    const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!response.ok) return;
    const badge = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
    if (badge.documentElement.localName !== "svg") return;
    const values = new Set([...badge.querySelectorAll("text")].map(node => node.textContent.trim()).filter(text => /^\d+$/.test(text)));
    if (values.size !== 1) return;
    const total = Number([...values][0]);
    if (!Number.isSafeInteger(total) || total <= 0) return;
    count.textContent = total.toLocaleString("en-US");
    snapshot.hidden = true;
  } catch {
    // Keep the dated Pepy snapshot when the live source is unavailable.
  }
}
document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>copy(b.dataset.copy)));$("copy-citation").addEventListener("click",()=>copy($("citation-code").textContent));init();
refreshPyPIDownloads();
