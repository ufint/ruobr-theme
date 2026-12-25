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
    notice.textContent='Локальный прогноз оценок';
    const panel = el('section','');
    panel.hidden=true;
    const body = el('div','',panel);
    // Leave the cell background, colour and original DOM intact, including hover styles.
    el('style', `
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
    function draw() {
      if (!ready) return;
      document.querySelectorAll('[data-rb-sim],[data-rb-pick]').forEach(e=>{
        e.removeAttribute('data-rb-sim'); e.removeAttribute('data-rb-pick');
      });
      rows.clear();
      body.replaceChildren();
      panel.hidden=true;
      if (!on) {notice.remove();return;}
      const period=scope();
      const table=document.querySelector('table#mark-tbl') || document.querySelector(col('avg_mark'))?.closest('table');
      const averages=[...document.querySelectorAll(col('avg_mark'))];

      for (const tr of table?.rows || []) {
        const subj=tr.querySelector(col('subject')), avg=tr.querySelector(col('avg_mark'));
        if (!subj || !avg) continue;
        const subject=label(subj);
        const group=JSON.stringify([period, tr.id, subject]);
        const row={subject,group,items:[],tr};
        let total=0, original=0, n=0, changed=false;
        for(const td of tr.cells) {
          const d=date.exec(td.getAttribute('aria-describedby'));
          if(!d) continue;
          const raw=(td.title || td.querySelector('.pointer')?.textContent || td.textContent).trim();
          if(!/^[1-5](?:[\s,;]+[1-5])*$/.test(raw)) continue;
          const marks=raw.match(/[1-5]/g).map(Number);
          const id=JSON.stringify([group,d[0],marks]);
          const values=marks.map((v,i)=>edits[id]?.[i] ?? v);
          const item={td,id,marks,values,day:d[2]+'.'+d[1],row};
          rows.set(td,item);
          td.dataset.rbPick='1';

          for(let i=0;i<marks.length;i++){
            original+=marks[i]; total+=values[i]; n++;
          }
          if(values.some((v,i)=>v!==marks[i])){
            td.dataset.rbSim=values.join(',');
            changed=true;
          }
        }
        if(!n) continue;
        row.n=n;
        row.base=fmt(original/n);
        row.next=fmt(total/n);
        row.actual=label(avg);
        row.diff=fmt(Number(row.actual.replace(',','.')))!==row.base;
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
        el('p','Дневник '+row.actual+' · прогноз '+row.next+' ('+row.n+' оц.)',body);
        if(row.diff)el('p','Без замен по найденным оценкам выходит '+row.base+'. Возможны веса или неполные данные.',body);
        marks.forEach((v,i)=>{
          const line=el('div','',body);
          el('span',v+' → ',line);
          for(const x of [1,2,3,4,5]){
            const b=button(x,()=>{
              const copy=values.slice(); copy[i]=x;
              if(copy.every((a,j)=>a===marks[j]))delete edits[id];
              else edits[id]=copy;
              save();
            },line);
            b.setAttribute('aria-pressed',String(values[i]===x));
          }
        });
        button('Вернуть за день',()=>{delete edits[id];save()});
        button('Сбросить предмет',()=>{
          for(const k of Object.keys(edits))if(JSON.parse(k)[0]===row.group)delete edits[k];
          save();
        });
      }
      if(item && Object.keys(edits).length)button('Сбросить все прогнозы',()=>{
        if(confirm('Удалить все локальные замены за все периоды?')){edits={};selected=null;save()}
      });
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
      if(on && list.some(m=>(m.target.parentElement?.closest('.ui-jqgrid, #mark-tbl, select') || m.target.closest?.('.ui-jqgrid, #mark-tbl, select')) || [...m.addedNodes].some(n=>n.matches?.('#mark-tbl,select') || n.querySelector?.('#mark-tbl,select'))))refresh();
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
