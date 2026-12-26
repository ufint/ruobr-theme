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
    el('style',`
      section{max-width:min(460px,90vw);padding:10px}
      .entry{display:flex;align-items:center;gap:2px;flex-wrap:wrap;border-top:1px solid #35445a;padding:4px 0}
      .entry span{min-width:62px;font-variant-numeric:tabular-nums}
      .entry[draggable],.insert button{cursor:grab}
      .entry button{margin:0;padding:6px 4px;min-width:28px}
      .entry button:last-child{color:#ffcaca}
      .insert{position:sticky;top:-10px;background:#121c30;padding:8px 0}
      input,select{width:60px;background:#253750;color:white;border:1px solid #637797;border-radius:6px;font:inherit;padding:5px}
      .over{box-shadow:inset 0 3px #8fbbff;background:#213753}
    `);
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
      td[data-rb-sim]:not([data-rb-journal]) {position:relative!important;overflow:hidden!important;text-indent:-9999px!important;white-space:nowrap!important}
      td[data-rb-sim]:not([data-rb-journal]) > * {visibility:hidden!important}
      td[data-rb-sim]:not([data-rb-journal])::after {
        content:attr(data-rb-sim)!important;position:absolute!important;inset:0!important;
        display:flex!important;align-items:center;justify-content:center;text-indent:0!important;
        background:transparent!important;color:inherit!important;font:inherit!important;
        text-shadow:inherit!important;white-space:nowrap;pointer-events:none
      }
      td[data-rb-sim]:not([data-rb-journal])[aria-describedby="mark-tbl_avg_mark"]::after {
        justify-content:flex-start!important;text-align:left!important;padding-left:inherit!important
      }
      /* In-flow replacement keeps Firefox collapsed borders and cell padding intact. */
      body td[data-rb-journal][data-rb-sim] {
        vertical-align:top!important;text-align:left!important;
        --rb-j-hidden:0px;font-size:0!important;line-height:0!important;text-shadow:none!important;
      }
      td[data-rb-journal][data-rb-sim] > * {display:none!important}
      td[data-rb-journal][data-rb-sim]::after {
        content:attr(data-rb-sim);display:block;text-align:left;
        font:bold var(--rb-j-size,14px)/1.2 "Segoe UI",sans-serif;
        color:inherit;text-shadow:0 1px 2px #000;pointer-events:none;
      }
      td[data-rb-journal="absence"][data-rb-sim]::after {
        padding-top:var(--rb-a-offset,0px);
        font-family:var(--rb-a-font-family);
        font-size:var(--rb-a-font-size);
        font-weight:var(--rb-a-font-weight);
        font-style:var(--rb-a-font-style);
        line-height:var(--rb-a-line-height);
        letter-spacing:var(--rb-a-letter-spacing);
        text-shadow:var(--rb-a-text-shadow);
        color:var(--rb-a-color);
      }
      td[data-rb-journal][data-rb-order]::before,
      td[data-rb-journal][data-rb-order]::after {
        display:inline;white-space:pre;vertical-align:baseline;
        font:bold var(--rb-j-grade,20px)/1 "Segoe UI",sans-serif;
        color:red;text-shadow:1px 1px 1px #000,-1px -1px 1px #000;
      }
      td[data-rb-order][data-rb-first]::before {content:attr(data-rb-first)}
      td[data-rb-order][data-rb-second]::after {content:attr(data-rb-second)}
      td[data-rb-journal][data-rb-order="absence"]::before,
      td[data-rb-journal][data-rb-order="grade"]::after {
        font-family:var(--rb-a-font-family,inherit);
        font-size:var(--rb-a-font-size,14px);
        font-weight:var(--rb-a-font-weight,bold);
        color:var(--rb-a-color,inherit);
        text-shadow:var(--rb-a-text-shadow,none);
      }
      td[data-rb-journal="grade"][data-rb-sim]:not([data-rb-order])::after {
        font-size:var(--rb-j-grade,20px);line-height:1;color:#f00;
        text-shadow:1px 1px 1px #000,-1px -1px 1px #000;
      }
      td[data-rb-pick="journal"] {
        box-shadow:inset 1px 0 var(--rb-j-line,#686868)!important;
      }
      td[data-rb-pick="journal"][data-rb-sim]{
        box-shadow:inset 1px 0 var(--rb-j-line,#686868),inset 0 1px var(--rb-j-line,#686868)!important;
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
    const journal=/\/child\/studies\/journal(?:\/|$)/.test(location.pathname);
    const absenceProps=["font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-shadow", "color"];
    function readJournal(){
      const text=e=>e?.textContent.replace(/\s+/g,' ').trim()||'';
      const counts=new Map();
      for(const table of document.querySelectorAll('table')){
        if(!/отметк|оценк/i.test(table.textContent))continue;
        const carry=[],headers=new Map();
        const marks=[];
        let normalSize, absenceSample;
        for(const tr of table.rows){
          const line=[];
          for(const [x,a] of carry.entries())if(a?.left>0){line[x]=a.cell;a.left--}
          let x=0;
          for(const cell of tr.cells){
            while(line[x])x++;
            for(let i=0;i<cell.colSpan;i++,x++){
              line[x]=cell;
              carry[x]={cell,left:cell.rowSpan-1};
            }
          }
          let subj=-1,day=-1,header=false;
          line.forEach((cell,j)=>{
            const title=text(cell).toLowerCase();
            if(title==='предмет')subj=j;
            if(title==='дата'||title==='день')day=j;
            if(subj>=0 && /^(отметк[аи]|оценк[аи])$/.test(title)){
              headers.set(j,{subj,day:day>=0?day:subj-2});
              header=true;
            }
          });
          if(header)continue;
          for(const [j,h] of headers){
            const td=line[j],subject=text(line[h.subj]),day=text(line[h.day]);
            if(!td||td.tagName!=='TD'||td.colSpan!==1||td.parentElement!==tr||!subject||!day||! /\d/.test(day))continue;
            const raw=text(td).toUpperCase();
            const base=raw?raw.split(/[\s,;]+/).map(x=>Number(x)||x):[];
            if(!base.every(v=>/^(?:[1-5]|Н|УП|Б|ОП)$/.test(v)))continue;
            const lesson=text(line[h.subj-1]);
            const stamp=JSON.stringify([day,subject,lesson]);
            const index=counts.get(stamp)||0;
            counts.set(stamp,index+1);
            const id=JSON.stringify(['journal',stamp,index,base]);
            const seq=base.map((v,i)=>({i,v:edits[id]?.[i]??v}));
            for(const v of edits[id]?.slice(base.length)||[])if(v)seq.push({v});
            const c={day,key:id},groups=new Map([[c,seq]]);
            const clear=()=>{delete edits[id]};
            const commit=()=>{
              const values=seq.map(e=>e.v);
              if(JSON.stringify(values)===JSON.stringify(base))clear();
              else edits[id]=values;
              save();
            };
            rows.set(td,{c,entries:seq.slice(),seq,base,subject,commit,clear,groups,dated:true,journal:true,actual:raw||'—'});
            td.dataset.rbPick='journal';
            const style=getComputedStyle(td);
            if(style.borderLeftStyle!=='none' && style.borderLeftColor!=='rgba(0, 0, 0, 0)')
              td.style.setProperty('--rb-j-line',style.borderLeftColor);
            let size;
            if(base.some(v=>typeof v==='number')){
              const number=[...td.querySelectorAll('*')].reverse().find(e=>/^[1-5]/.test(text(e)));
              if(number || /^rgb\(255, 0, 0\)$/.test(style.color)){
                size=getComputedStyle(number||td).fontSize;
                normalSize ||= size;
              }
            }
            let absence;
            if(base.some(v=>typeof v==='string')){
              const node=[...td.querySelectorAll('*')].reverse().find(e=>/^(Б|УП|Н|ОП)$/.test(text(e).toUpperCase()))||td;
              const cs=getComputedStyle(node);
              absence=absenceProps.map(k=>cs.getPropertyValue(k));
              // Measure the original text before the replacement hides its wrappers.
              const range=document.createRange();
              range.selectNodeContents(node);
              const rect=range.getBoundingClientRect();
              const leading=Math.max(0,((parseFloat(cs.lineHeight)||rect.height)-rect.height)/2);
              absence.top=rect.top-td.getBoundingClientRect().top-td.clientTop-leading;
              absenceSample ||= absence;
            }
            if(edits[id])marks.push({td,seq,size,absence});
          }
        }
        for(const {td,seq,size:originalSize,absence} of marks){
              td.style.setProperty('--rb-j-grade',originalSize||normalSize||'20px');
              const values=seq.map(e=>e.v).filter(Boolean);
              const size=parseFloat(getComputedStyle(td).fontSize)||14;
              td.style.setProperty('--rb-j-size',size+'px');
              td.dataset.rbJournal=values.some(v=>typeof v==='number')?'grade':'absence';
              if(values.some(v=>typeof v==='string')){
                const source=absence||absenceSample;
                const style=getComputedStyle(td);
                if(source){
                  absenceProps.forEach((k,i)=>td.style.setProperty('--rb-a-'+k,source[i]));
                  const padding=parseFloat(style.paddingTop)||0;
                  td.style.setProperty('--rb-a-offset',Math.max(0,source.top-padding)+'px');
                }
                else{
                  td.style.setProperty('--rb-a-font-size',size+'px');
                  td.style.setProperty('--rb-a-line-height','1.2');
                  td.style.setProperty('--rb-a-font-weight','bold');
                }
              }
              if(values.length===2 && typeof values[0]!==typeof values[1]){
                td.dataset.rbFirst=values[0]+', ';
                td.dataset.rbSecond=values[1];
                td.dataset.rbOrder=typeof values[0]==='number'?'grade':'absence';
              }
              td.dataset.rbSim=values.join(', ');
        }
      }
    }
    function draw() {
      if (!ready) return;
      document.querySelectorAll('[data-rb-sim],[data-rb-pick]').forEach(e=>{
        e.removeAttribute('data-rb-sim'); e.removeAttribute('data-rb-pick'); e.removeAttribute('data-rb-list');
        e.style.removeProperty('--rb-j-grade');e.style.removeProperty('--rb-j-line');
        if(e.hasAttribute('data-rb-journal')){delete e.dataset.rbFirst;delete e.dataset.rbSecond;delete e.dataset.rbOrder;e.style.removeProperty('--rb-a-offset');absenceProps.forEach(k=>e.style.removeProperty('--rb-a-'+k));e.removeAttribute('data-rb-journal');e.style.removeProperty('--rb-j-size')}
      });
      let migrate=false;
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
      if (!on)return;
      if(journal)readJournal();
      const averages=[...document.querySelectorAll(col('avg_mark'))];

      for (const tr of table?.rows || []) {
        const subj=tr.querySelector(col('subject')), avg=tr.querySelector(col('avg_mark'));
        if (!subj || !avg) continue;
        const subject=label(subj);
        const group=JSON.stringify([period, tr.id, subject]);
        const cells=[];
        for(const td of tr.cells){
          const d=date.exec(td.getAttribute('aria-describedby'));
          if(dated ? !d : td.cellIndex<=subj.cellIndex || td.cellIndex>=avg.cellIndex)continue;
          const raw=td.title.trim() || td.textContent.trim();
          const tokens=raw ? raw.toUpperCase().split(/[\s,;]+/) : [];
          if(!tokens.every(t=>/^(?:[1-5]|Н|УП|Б|ОП)$/.test(t)))continue;
          const marks=tokens.map(t=>Number(t)||t);
          cells.push({td,marks,key:d?.[0] || 'list',day:d ? d[2]+'.'+d[1] : 'Подряд'});
        }
        if(!cells.length)continue;
        const base=cells.flatMap(c=>c.marks);
        const owners=cells.flatMap(c=>c.marks.map(()=>c));
        const id=JSON.stringify(['shared',period,subject]);
        const saved=edits[id];
        const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
        const reversed=saved && !same(saved.base,base) && same(saved.base,base.slice().reverse());
        let seq=base.map((v,i)=>({i,v}));
        const legacy=k=>JSON.parse(k)[0]===group;
        if(saved && (same(saved.base,base)||reversed)){
          seq=saved.seq.map(e=>({...e}));
          if(reversed){
            seq.reverse();
            for(const e of seq)if(e.i!=null)e.i=base.length-1-e.i;
          }
        }else if(!saved){
          const prior=edits[JSON.stringify([group,'list',base])];
          if(prior)seq.forEach(e=>e.v=prior[e.i]??e.v);
          if(dated){
            let offset=0;
            for(const c of cells){
              const prev=edits[JSON.stringify([group,c.key,c.marks.length?c.marks:['']])];
              if(prev && !c.marks.length && prev[0])seq.splice(offset++,0,{v:prev[0],day:c.key});
              else if(prev)c.marks.forEach((v,j)=>seq[offset+j].v=prev[j]??v);
              offset+=c.marks.length;
            }
          }
        }
        if(!saved && !same(seq,base.map((v,i)=>({i,v})))){
          edits[id]={base,seq};
          migrate=true;
        }
        const groups=new Map(cells.map(c=>[c,[]]));
        for(const [j,e] of seq.entries()){
          const next=e.i==null && dated ? seq.slice(j+1).find(x=>x.i!=null) : null;
          const target=!dated ? cells[0] : e.i!=null ? owners[e.i] :
            cells.find(c=>c.key===e.day) || owners[next?.i] || owners.at(-1) || cells[0];
          groups.get(target).push(e);
        }
        const clear=()=>{
          delete edits[id];
          for(const k of Object.keys(edits))if(legacy(k))delete edits[k];
        };
        const commit=()=>{
          clear();
          if(!same(seq,base.map((v,i)=>({i,v}))))edits[id]={base,seq};
          save();
        };
        const average=arr=>{
          const nums=arr.filter(v=>typeof v==='number');
          return nums.length?fmt(nums.reduce((a,b)=>a+b,0)/nums.length):'—';
        };
        const next=average(seq.map(e=>e.v));
        let changed=false;
        for(const [c,entries] of groups){
          const {td,marks}=c;
          rows.set(td,{c,entries,seq,base,subject,commit,clear,groups,dated,next,actual:label(avg)||'—'});
          td.dataset.rbPick='1';
          if(!dated)td.dataset.rbList='1';
          const values=entries.map(e=>e.v).filter(Boolean);
          if(!same(values,marks)){
            td.dataset.rbSim=values.join(dated?',':', ');
            changed=true;
          }
        }
        if(changed && next!==average(base)){
          for(const cell of averages){
            const other=cell.closest('tr');
            if(other===tr || (other.closest('table')!==table && label(other.querySelector(col('subject')) || other)===subject))cell.dataset.rbSim=next;
          }
        }
      }
      if(migrate)store.set({[key]:{edits}}).catch(()=>{failure=true});

      const item=rows.get(selected);
      if(item){
        panel.hidden=false;
        const {c,entries,seq,base,subject,commit,clear,groups,dated,next,actual}=item;
        button('Закрыть',closeEditor);
        el('strong',subject+' · '+c.day,body);
        el('p',item.journal?'Локальные изменения · в дневнике '+actual:'Локальные изменения · '+next+' · дневник '+actual,body);
        const choices=[1,2,3,4,5,'Н','УП','Б','ОП'];
        const add=(v,pos)=>{
          seq.splice(pos,0,dated?{v,day:c.key}:{v});
          commit();
        };
        const visible=entries.filter(e=>e.v);
        let drag;
        if(!dated){
          const bar=el('div','',body);
          bar.className='insert';
          const what=el('select','',bar);
          what.setAttribute('aria-label','Новая отметка');
          choices.forEach(v=>el('option',v,what));
          what.value='5';
          el('span',' на место ',bar);
          const pos=el('input','',bar);
          pos.type='number';pos.min=1;pos.max=visible.length+1;pos.value=pos.max;pos.required=true;
          pos.setAttribute('aria-label','Номер позиции');
          const insert=n=>add(choices[what.selectedIndex],visible[n-1]?seq.indexOf(visible[n-1]):seq.length);
          const plus=button('＋ Добавить',()=>{if(pos.reportValidity())insert(+pos.value)},bar);
          let target, suppress=false;
          function handle(node,value){
            node.style.touchAction='none';node.style.userSelect='none';
            node.style.cursor='grab';
            node.onpointerdown=ev=>{
              if(ev.button!==0)return;
              suppress=false;
              const y=ev.clientY;
              node.setPointerCapture(ev.pointerId);
              node.onpointermove=m=>{
                if(!drag && Math.abs(y-m.clientY)<5)return;
                drag=value;
                target?.classList.remove('over');
                target=root.elementFromPoint(m.clientX,m.clientY)?.closest('[data-slot]');
                target?.classList.add('over');
                const r=panel.getBoundingClientRect();
                if(m.clientY>r.bottom-45)panel.scrollTop+=14;
                if(m.clientY<r.top+90)panel.scrollTop-=14;
              };
              node.onlostpointercapture=()=>{
                target?.classList.remove('over');
                drag=target=null;
                node.onpointermove=null;
              };
              node.onpointerup=()=>{
                if(!drag)return;
                suppress=true;
                if(!target)return;
                const n=Number(target.dataset.slot);
                if(drag==='new')insert(n+1);
                else if(drag!==visible[n]){
                  seq.splice(seq.indexOf(drag),1);
                  const rest=visible.filter(x=>x!==drag);
                  seq.splice(rest[n]?seq.indexOf(rest[n]):seq.length,0,drag);
                  delete drag.day;
                  commit();
                }
              };
            };
          }
          handle(plus,'new');
          plus.addEventListener('click',ev=>{if(suppress && ev.detail)ev.stopImmediatePropagation()},true);
          el('p','Укажи номер или перетащи «＋ Добавить» на строку. За ⋮⋮ можно переместить добавленную запись.',body);
          visible.forEach((e,i)=>{
            const line=render(e,i);
            line.dataset.slot=i;
            if(e.i==null)handle(line.firstElementChild,e);
          });
          el('p','В конец списка',body).dataset.slot=visible.length;
        }else{
          if(entries.length){
            entries.forEach(render);
            if(item.journal && entries.length===1 && entries[0].v)render(null,1);
          }
          else render(null,0);
        }
        function render(e,i){
          const line=el('div','',body);
          line.className='entry';
          el('span',(dated?'':(i+1)+'. ')+(e?.v||(i?'Добавить':'—'))+(!dated && e && e.i==null?' ⋮⋮':''),line);
          for(const v of [...choices,'']){
            const b=button(v||'×',()=>{
              if(!e){
                const later=[...groups.keys()].slice([...groups.keys()].indexOf(c)+1).flatMap(x=>groups.get(x))[0];
                if(v)add(v,later?seq.indexOf(later):seq.length);
                return;
              }
              if(!v && e.i==null)seq.splice(seq.indexOf(e),1);
              else e.v=v;
              commit();
            },line);
            b.setAttribute('aria-pressed',String(e?.v===v));
            if(!v)b.title='Убрать';
          }
          return line;
        }
        if(dated && !item.journal)button('Вернуть за день',()=>{
          for(const e of entries)if(e.i==null)seq.splice(seq.indexOf(e),1);else e.v=base[e.i];
          commit();
        });
        button(item.journal?'Вернуть отметки урока':'Сбросить предмет',()=>{clear();save()});
      }
      if(item && Object.keys(edits).length)button('Сбросить все замены',()=>{
        if(confirm('Удалить все локальные замены за все периоды?')){edits={};selected=null;save()}
      });
      panel.scrollTop=scroll;
      if(failure)el('p','Не удалось сохранить изменения на устройстве.',body);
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
      if(journal || list.some(m=>(m.target.parentElement?.closest('.ui-jqgrid, #mark-tbl, select') || m.target.closest?.('.ui-jqgrid, #mark-tbl, select')) || [...m.addedNodes].some(n=>n.matches?.('#mark-tbl,select') || n.querySelector?.('#mark-tbl,select'))))refresh();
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
    if(/\/child\/studies\/journal(?:\/|$)/.test(location.pathname)){start();return;}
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