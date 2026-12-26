const api = typeof browser !== 'undefined' ? browser : chrome;
document.getElementById('edit').onclick = async () => {
  const url = api.runtime.getURL('settings.html');
  try {
    const [t] = await api.tabs.query({ url });
    if (t) {
      await api.tabs.update(t.id, { active: true });
      await api.windows.update(t.windowId, { focused: true });
      window.close();
      return;
    }
  } catch (e) {}
  await api.tabs.create({ url });
  window.close();
};

const get=id=>document.getElementById(id);
const defaults={bg:false,font:true,rbForecastEnabled:true,scale:1.15};
const keys=Object.keys(defaults);
let pct=115;
function render(data){
  for(const id of keys){
    if(!(id in data))continue;
    if(id==='scale'){
      pct=Math.round(data.scale*100);
      get(id).textContent=pct+'%';
      get('down').disabled=pct<=100;
      get('up').disabled=pct>=140;
    }else{
      get(id).checked=data[id];
      get(id).disabled=false;
    }
  }
}
function error(){get('status').textContent='Не удалось обновить настройки.'}
async function set(data){
  get('status').textContent='';
  render(data);
  try{await api.storage.local.set(data)}
  catch{error();render(await api.storage.local.get(defaults))}
}
for(const id of keys.filter(k=>k!=='scale')){
  get(id).onchange=async e=>{
    const checked=e.target.checked;
    if(id==='bg' && checked && !(await api.storage.local.get('img')).img){
      get(id).checked=false;
      get('edit').click();
      return;
    }
    await set({[id]:checked});
  };
}
get('down').onclick=()=>set({scale:Math.max(100,pct-5)/100});
get('up').onclick=()=>set({scale:Math.min(140,pct+5)/100});
api.storage.onChanged.addListener((changes,area)=>{
  if(area==='local')for(const k of keys)if(changes[k])render({[k]:changes[k].newValue??defaults[k]});
});
api.storage.local.get(defaults).then(render).catch(error);
