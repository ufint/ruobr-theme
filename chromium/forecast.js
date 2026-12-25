(() => {
  function start() {
    if(document.getElementById("rb-forecast"))return;
    const api = typeof browser !== 'undefined' ? browser : chrome;
    const store = api.storage.local, key = 'rbForecast';
    const date = /^mark-tbl_(\d\d)_(\d\d)$/;
    const col = name => 'td[aria-describedby="mark-tbl_' + name + '"]';
    const fmt = n => n.toFixed(2).replace('.', ',');
    const label = e => (e.title || e.textContent).trim();
    const host = document.createElement('div');
    host.id = 'rb-forecast';
    const root = host.attachShadow({mode:'open'});
    const el = (tag, text, parent = root) => {
      const node = document.createElement(tag);
      node.textContent = text;
      parent.append(node);
      return node;
    };
    el('style', ':host{all:initial;position:fixed;right:14px;bottom:14px;z-index:2147483645;font:14px/1.45 system-ui;color:#f7fafc} section{background:#121c30;border:1px solid #536985;border-radius:14px;box-shadow:0 6px 26px #0005;padding:10px;max-width:min(310px,85vw);max-height:70vh;overflow:auto} button{cursor:pointer;background:#293b56;border:1px solid #536985;color:white;border-radius:8px;padding:7px 10px;margin:2px;font:inherit}button:hover,button[aria-pressed=true]{background:#eef2fa;color:#082436}p{margin:6px;color:#cad9ed}strong{display:block;color:#fff;margin:6px}button:focus-visible{outline:2px solid orange}');
    const notice=document.createElement('div');
    notice.id='rb-forecast-notice';
    notice.style.cssText='display:block;margin:6px 0;font:600 13px system-ui';
    notice.textContent='Локальный прогноз оценок и посещаемости';
    const panel = el('section','');
    panel.hidden=true;
    const body = el('div','',panel);
    // Leave the cell background, colour and original DOM intact, including hover styles.
    el('style', `
      #gbox_mark-tbl, #gbox_mark-tbl :is(.ui-jqgrid-view,.ui-jqgrid-bdiv,.ui-jqgrid-titlebar,.ui-jqgrid-hdiv,.ui-jqgrid-htable th) {
        background:var(--rb-grid,#fff)!important;color:var(--rb-ink,#20242a)!important;text-shadow:none!important;
      }
      #gbox_mark-tbl :is(th,td) {border-color:var(--rb-line,#aaa)!important;vertical-align:middle!important}
      #gbox_mark-tbl :is(th,td,.ui-jqgrid-titlebar) * {color:inherit!important;text-shadow:none!important}
      #gbox_mark-tbl .ui-jqgrid-htable th > div {display:flex;align-items:center;justify-content:center;min-height:1.55em}
      #gbox_mark-tbl .ui-jqgrid-htable th {padding-block:2px!important}
      #gbox_mark-tbl:has(#mark-tbl) .frozen-div {display:none!important}
      #gbox_mark-tbl:has(#mark-tbl[data-dated]) :is(th[id="mark-tbl_subject"],th[id="mark-tbl_avg_mark"]) {
        position:sticky!important;left:0;z-index:3
      }
      #gbox_mark-tbl:has(#mark-tbl[data-dated]) th[id="mark-tbl_avg_mark"] {left:var(--rb-subject-width)}
      #mark-tbl td[data-rb-list]::after {
        display:block!important;text-align:left!important;padding-inline:2px;overflow:hidden;text-overflow:ellipsis;
        align-content:center;
      }
      /* Keep pinned cells in their own rows instead of overlaying a second table. */
      #gbox_mark-tbl:has(#mark-tbl) .frozen-bdiv {display:none!important}
      #mark-tbl tr.jqgrow, #mark-tbl tr.jqgrow > td {
        background:var(--rb-grid,#fff)!important;color:var(--rb-ink,#20242a)!important;text-shadow:none!important;
      }
      #mark-tbl tr.jqgrow > td {white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis}
      #mark-tbl tr.jqgrow:is(:hover,.ui-state-hover,.ui-state-highlight,[aria-selected=true]) > td {
        background:var(--rb-hover,#e9e9e9)!important
      }
      #mark-tbl[data-dated] tr.jqgrow > td:is([aria-describedby="mark-tbl_subject"],[aria-describedby="mark-tbl_avg_mark"]) {
        position:sticky!important;left:0;z-index:2
      }
      #mark-tbl[data-dated] tr.jqgrow > td[aria-describedby="mark-tbl_avg_mark"] {left:var(--rb-subject-width)}
      td[data-rb-sim] {position:relative!important;overflow:hidden!important;text-indent:-9999px!important;white-space:nowrap!important}
      td[data-rb-sim] > * {visibility:hidden!important}
      td[data-rb-sim]::after {
        content:attr(data-rb-sim)!important;position:absolute!important;inset:0!important;
        display:flex!important;align-items:center;justify-content:center;text-indent:0!important;
        background:transparent!important;color:inherit!important;font:inherit!important;
        text-shadow:inherit!important;white-space:nowrap;pointer-events:none
      }
      td[data-rb-sim][aria-describedby="mark-tbl_avg_mark"]::after {
        justify-content:flex-start!important;text-align:left!important;padding-left:inherit!important
      }
      td[data-rb-pick]{cursor:pointer!important}
      td[data-rb-pick]:hover{outline:1px dotted currentColor;outline-offset:-2px}
    `, document.head);
    host.style.cssText='all:initial!important;display:block!important;position:fixed!important;right:14px!important;bottom:14px!important;z-index:2147483646!important;font:14px system-ui!important;color:white!important';
    document.documentElement.append(host);
    function mount(){
      if(!host.isConnected)document.documentElement.append(host);
    }
    function closeEditor(){selected=null;panel.hidden=true}
    window.addEventListener('keydown',e=>{if(e.key==='Escape')closeEditor()});
    window.addEventListener('pointerdown',e=>{if(e.target!==host)closeEditor()},true);
    let on=false, edits={}, selected, rows=new Map(), ready=false, failure=false;
    const button=(name,fn,parent=body)=>{
      const b=el('button',name,parent);
      b.onclick=fn;
      return b;
    };
    function scope() {
      const filters = [...document.querySelectorAll('select')].filter(s =>
        /year|period|год|полугоди|четверт|триместр|20\d\d/i.test(s.name+' '+s.id+' '+s.textContent));
      return JSON.stringify([location.pathname, ...filters.map(s=>s.value || s.selectedOptions[0]?.textContent)]);
    }
    let observed;
    const measure=()=>{
      if(observed)(observed.closest('#gbox_mark-tbl') || observed.closest('table'))?.style.setProperty('--rb-subject-width',observed.getBoundingClientRect().width+'px');
    };
    const resize=new ResizeObserver(measure);
    function draw() {
      if (!ready) return;
      document.querySelectorAll('[data-rb-sim],[data-rb-pick]').forEach(e=>{
        e.removeAttribute('data-rb-sim'); e.removeAttribute('data-rb-pick'); e.removeAttribute('data-rb-list');
      });
      rows.clear();
      const scroll=panel.hidden ? 0 : panel.scrollTop;
      body.replaceChildren();
      panel.hidden=true;

      const period=scope();
      const table=document.querySelector('table#mark-tbl') || document.querySelector(col('avg_mark'))?.closest('table');
      const dated=!!table?.querySelector('td[aria-describedby^="mark-tbl_0"],td[aria-describedby^="mark-tbl_1"]');
      table?.toggleAttribute('data-dated',dated);
      const first=table?.querySelector('tr.jqgrow '+col('subject'));
      if(first!==observed){
        resize.disconnect();
        observed=first;
        if(first){measure();resize.observe(first)}
      }
      if (!on) {notice.remove();return;}
      const averages=[...document.querySelectorAll(col('avg_mark'))];

      for (const tr of table?.rows || []) {
        const subj=tr.querySelector(col('subject')), avg=tr.querySelector(col('avg_mark'));
        if (!subj || !avg) continue;
        const subject=label(subj);
        const group=JSON.stringify([period, tr.id, subject]);
        const row={subject,group,items:[],tr};
        let total=0, original=0, n=0, originalN=0, changed=false;
        for(const td of tr.cells) {
          const d=date.exec(td.getAttribute('aria-describedby'));
          if(dated && !d) continue;
          if(!dated && (td.cellIndex<=subj.cellIndex || td.cellIndex>=avg.cellIndex))continue;
          const raw=td.title.trim() || td.textContent.trim();
          const tokens=raw ? raw.toUpperCase().split(/[\s,;]+/) : [];
          if(!tokens.every(t=>/^(?:[1-5]|Н|УП|Б|ОП)$/.test(t)))continue;
          const marks=tokens.length ? tokens.map(t=>Number(t)||t) : [''];
          const id=JSON.stringify([group,d ? d[0] : 'list',marks]);
          const values=marks.map((v,i)=>edits[id]?.[i] ?? v);
          rows.set(td,{td,id,marks,values,day:d ? d[2]+'.'+d[1] : 'Подряд',row,list:!d});
          td.dataset.rbPick='1';
          if(!d)td.dataset.rbList='1';
          marks.forEach((v,i)=>{
            if(typeof v==='number'){original+=v;originalN++}
            if(typeof values[i]==='number'){total+=values[i];n++}
          });
          if(values.some((v,i)=>v!==marks[i])){
            td.dataset.rbSim=values.filter(Boolean).join(d ? ',' : ', ');
            if(values.some((v,i)=>v!==marks[i] && (typeof v==='number'||typeof marks[i]==='number')))changed=true;
          }
        }
        row.n=n;
        row.base=originalN ? fmt(original/originalN) : '—';
        row.next=n ? fmt(total/n) : '—';
        row.actual=label(avg)||'—';
        row.diff=originalN && fmt(Number(row.actual.replace(',','.')))!==row.base;
        if(changed){

          for(const cell of averages){
            const other=cell.closest('tr');
            if(other===tr || (other.closest('table')!==table && label(other.querySelector(col('subject')) || other)===subject)){
              cell.dataset.rbSim=row.next;
            }
          }
        }
      }
      const grid=table?.closest('.ui-jqgrid') || table;
      if(grid && table.querySelector('[data-rb-sim]')){
        if(notice.nextElementSibling!==grid)grid.before(notice);
      }else notice.remove();
      const item=rows.get(selected);
      if(item){
        panel.hidden=false;
        button('Закрыть',closeEditor);
        el('p','Локальный прогноз',body);
        const {row,day,marks,values,id}=item;
        el('strong',row.subject+' · '+day,body);
        if(row.n)el('p','Дневник '+row.actual+' · прогноз '+row.next+' ('+row.n+' оц.)',body);
        if(row.diff)el('p','Без замен по найденным оценкам выходит '+row.base+'. Возможны веса или неполные данные.',body);
        marks.forEach((v,i)=>{
          const line=el('div','',body);
          el('span',(item.list ? (i+1)+'. ' : '')+(v || 'Пусто')+' → ',line);
          for(const x of (typeof v==='number' ? [1,2,3,4,5] : [1,2,3,4,5,'Н','УП','Б','ОП',''])){
            const b=button(x || "Убрать",()=>{
              const copy=values.slice(); copy[i]=x;
              if(copy.every((a,j)=>a===marks[j]))delete edits[id];
              else edits[id]=copy;
              save();
            },line);
            b.setAttribute('aria-pressed',String(values[i]===x));
          }
        });
        button(item.list ? 'Вернуть список' : 'Вернуть за день',()=>{delete edits[id];save()});
        button('Сбросить предмет',()=>{
          for(const k of Object.keys(edits))if(JSON.parse(k)[0]===row.group)delete edits[k];
          save();
        });
      }
      if(item && Object.keys(edits).length)button('Сбросить все прогнозы',()=>{
        if(confirm('Удалить все локальные замены за все периоды?')){edits={};selected=null;save()}
      });
      panel.scrollTop=scroll;
      if(failure)el('p','Не удалось сохранить прогноз на устройстве.',body);
    }
    function save(){
      draw();
      store.set({[key]:{edits}}).catch(()=>{failure=true;draw()});
    }
    window.addEventListener('click',e=>{
      if(!on || !ready || e.shiftKey)return;
      const td=e.target.closest?.('td[data-rb-pick]');
      if(!td || !rows.has(td))return;
      e.preventDefault();e.stopImmediatePropagation();
      selected=td;draw();
    },true);
    let timer;
    const refresh=()=>{
      if(timer)return;
      timer=setTimeout(()=>{timer=0;draw()},30);
    };
    new MutationObserver(list=>{
      if(list.some(m=>m.type==='childList'))mount();
      if(list.some(m=>(m.target.parentElement?.closest('.ui-jqgrid, #mark-tbl, select') || m.target.closest?.('.ui-jqgrid, #mark-tbl, select')) || [...m.addedNodes].some(n=>n.matches?.('#mark-tbl,select') || n.querySelector?.('#mark-tbl,select'))))refresh();
    }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title']});
    document.addEventListener('change',refresh);
    window.addEventListener('pageshow',refresh);
    api.storage.onChanged.addListener((changes,area)=>{
      if(area!=='local')return;
      if(changes.rbForecastEnabled){
        on=changes.rbForecastEnabled.newValue ?? true;
        closeEditor();
      }
      if(changes[key])edits=changes[key].newValue?.edits || {};
      if(changes.rbForecastEnabled || changes[key])draw();
    });
    store.get([key,'rbForecastEnabled']).then(data=>{
      edits=data[key]?.edits || {};
      on=data.rbForecastEnabled ?? true;
      ready=true;
      draw();
    }).catch(()=>{failure=true;ready=true;draw()});
  }
  function boot(){
    if(location.hostname!=='cabinet.ruobr.ru' && !location.pathname.includes('/studies/'))return;
    const init=()=>{
      if(!document.querySelector('#mark-tbl,td[aria-describedby="mark-tbl_avg_mark"]'))return;
      watcher.disconnect();
      start();
    };
    const watcher=new MutationObserver(init);
    watcher.observe(document.body,{subtree:true,childList:true});
    init();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
