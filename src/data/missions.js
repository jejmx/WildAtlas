// Campaign and mission IDs together identify a task.
let missionMap='*',missionKind='*',missionStatus='*',missionQuery='',missionId=''
const mt=(zh,en)=>isEnglish?en:zh
const missionText=t=>t?.[isEnglish?1:0]||t?.[isEnglish?0:1]||''
const missionState=s=>({
 4:mt('已完成','Completed'),2:mt('进行中','In progress'),0:mt('尚未开启','Not started'),
 3:mt('特殊状态','Special state')
})[s]||mt('待核实','Unverified')
function missionSelect(m,id=''){
 missionMap=String(m);missionId=String(id);missionStatus=missionKind='*';missionQuery=''
 show();$('missionFind').closest('section').scrollIntoView({block:'nearest'})
}
function missionRender(){
 const data=research.missions, maps=data?.maps||{}, report=$('report')
 $('chips').innerHTML=''
 const ids=Object.keys(maps)
 if(!ids.length){
  report.innerHTML='<section class="box"><h2>'+mt('暂无任务进度','No mission progress available')+'</h2><p>'+
   (data?mt('尚未在当前存档中找到任务。','No missions were found in this save.'):
   mt('无法读取任务存档或游戏任务表。请检查本机 Steam 游戏安装和存档，游戏保存完成后刷新。','Mission data is unavailable. Check your local Steam installation and save, then refresh after saving.'))+'</p></section>'
  return
 }
 if(!ids.includes(missionMap))missionMap='*'
 const all=ids.flatMap(m=>maps[m].map(x=>({...x,m,key:m+'-'+x.id})))
 const done=rows=>rows.filter(x=>x.state===4).length
 const summary=(m,rows)=>{
  const count=done(rows)
  const split=[false,true].map(side=>{
   const part=rows.filter(x=>x.side===side)
   return (side?mt('支线','Side'):mt('主线','Main'))+' '+(part.length?done(part)+'/'+part.length:'—')
  }).join('　')
  return `<button class="missionCard" aria-pressed="${missionMap===m}" onclick="missionSelect('${m}')"><strong>${m==='*'?mt('全部保护区','All reserves'):esc(mapName(m))}</strong><span>${count} / ${rows.length}</span><progress value="${count}" max="${rows.length}"></progress><small>${split}</small></button>`
 }
 const opt=(v,s,current)=>'<option value="'+v+'" '+(current===v?'selected':'')+'>'+s+'</option>'
 report.innerHTML=`<section class="box missionOverview"><div class="line"><h2>${mt('保护区任务','Reserve missions')}</h2><small>${mt('只统计存档中有进度的保护区，隐藏触发项不计入。','Only reserves with saved progress are shown. Hidden triggers are excluded.')}</small></div>
 <div class="missionGrid">${summary('*',all)}${ids.map(m=>summary(m,maps[m])).join('')}</div>
 ${data.missing.length?'<p>'+mt('未能匹配任务表','Missing mission definitions')+' · '+data.missing.map(m=>esc(mapName(m))).join(' / ')+'</p>':''}</section>
 <section class="box"><div class="line missionTools">
 <input id="missionFind" type="search" placeholder="${mt('搜索任务、目标或编号','Search missions, objectives or IDs')}">
 <select id="missionKind" aria-label="${mt('任务类型','Type')}">${['*','main','side'].map((v,i)=>opt(v,[mt('全部类型','All types'),mt('主线','Main'),mt('支线','Side')][i],missionKind)).join('')}</select>
 <select id="missionStatus" aria-label="${mt('任务状态','Status')}">${opt('*',mt('全部状态','All states'),missionStatus)+['2','0','4','3','?'].map(v=>opt(v,missionState(v),missionStatus)).join('')}</select>
 <button onclick="missionSelect(missionMap)">${mt('重置筛选','Reset filters')}</button><small id="missionCount"></small></div>
 <div class="missionPane"><div id="missionRows"></div><article id="missionInfo"></article></div></section>`
 const find=$('missionFind')
 find.value=missionQuery
 function renderList(){
  const q=missionQuery.trim().toLowerCase()
  const filtered=all.filter(x=>(missionMap==='*'||x.m===missionMap)&&
   (missionKind==='*'||x.side===(missionKind==='side'))&&
   (missionStatus==='*'||missionState(x.state)===missionState(missionStatus))&&
   (!q||[x.code,...x.title,...x.summary,...x.objectives.flatMap(o=>o.title)].join(' ').toLowerCase().includes(q)))
   .sort((a,b)=>rank(a)-rank(b))
  function rank(x){return ({2:0,0:1,3:2,4:4})[x.state]??3}
  $('missionCount').textContent=filtered.length+' '+mt('项任务','missions')
  const list=$('missionRows'),detail=$('missionInfo')
  list.innerHTML=filtered.map((x,i)=>`<button data-idx="${i}"><small>${esc(mapName(x.m))} · ${x.side?mt('支线','Side'):mt('主线','Main')}</small><strong>${esc(missionText(x.title)||x.code)}</strong><span class="ms${x.state}">${missionState(x.state)}</span></button>`).join('')
  if(!filtered.length){detail.textContent=mt('没有符合筛选条件的任务。','No matching missions.');return}
  function select(i){
   const x=filtered[i]
   missionId=x.key
   list.querySelector('[aria-current]')?.removeAttribute('aria-current')
   const active=list.children[i]
   active.setAttribute('aria-current','true')
   const offset=active.offsetTop
   if(offset<list.scrollTop||offset+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=offset
   const links=(keys,title)=>{
    const items=maps[x.m].filter(y=>keys.includes(y.id))
    return !items.length?'':'<p>'+title+' '+items.map(y=>`<button onclick="missionSelect('${x.m}','${x.m}-${y.id}')">${esc(missionText(y.title)||y.code)} · ${missionState(y.state)}</button>`).join(' ')+'</p>'
   }
   const objective=(o,n)=>{
    const species=o.species.map(key=>{
     const row=A.find(r=>r[0]==x.m&&speciesKey(r[1])===key)
     if(!row)return ''
     return `<button class="missionJump" data-row="${A.indexOf(row)}">${mt('查看种群','Population')} · ${esc(cn(row[1]))} ↗</button>`
    }).join(' ')
    const progress=o.count!=null&&o.goal>1?o.count+' / '+o.goal:''
    return `<div class="missionGoal"><div><b>${esc(missionText(o.title)||mt('目标 ','Objective ')+(n+1))}</b><span class="ms${o.state}">${progress}　${missionState(o.state)}</span></div>
     ${progress?'<progress max="'+o.goal+'" value="'+Math.min(o.goal,o.count)+'"></progress>':''}${species}</div>`
   }
   const desc=missionText(x.description),summary=missionText(x.summary)
   detail.innerHTML=`<small>${esc(mapName(x.m))}　/　${esc(x.code)}　·　${missionState(x.state)}</small>
    <h2>${esc(missionText(x.title)||x.code)}</h2><p>${esc(summary)}</p>
    ${x.state===3?'<p>'+mt('可能涉及分支选择，未计入已完成，请以游戏日志为准。','May depend on a story choice. Excluded from completed counts. Check the game journal.')+'</p>':''}
    ${desc&&desc!==summary?'<details><summary>'+mt('任务说明','Description')+'</summary><p>'+esc(desc)+'</p></details>':''}
    ${links(x.required,mt('前置任务','Prerequisites'))}${links(x.optional,mt('可选前置','Optional prerequisites'))}
    <h3>${mt('任务目标','Objectives')}</h3>${x.objectives.map(objective).join('')||mt('没有公开的子目标。','No visible objectives.')}
    <small>${mt('前置关系仅列出可见任务。种群跳转仅筛选保护区和物种，时间、装备等条件请对照目标。','Only visible prerequisites are listed. Population links filter by reserve and species. Check time and equipment requirements separately.')}</small>`
   detail.scrollTop=0
   detail.querySelectorAll('.missionJump').forEach(b=>b.onclick=()=>{const r=A[b.dataset.row];visit(0,r[0],r[1])})
  }
  list.onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.idx)}
  select(Math.max(0,filtered.findIndex(x=>x.key===missionId)))
 }
 find.oninput=()=>{missionQuery=find.value;renderList()}
 $('missionKind').onchange=e=>{missionKind=e.target.value;renderList()}
 $('missionStatus').onchange=e=>{missionStatus=e.target.value;renderList()}
 renderList()
}
