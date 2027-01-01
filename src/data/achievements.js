let steamFilter='all',steamSort='recent',steamQuery='',steamChoice=''
const steamRevealed=new Set()
function steamRender(){
 $('chips').innerHTML=''
 const data=research.achievements,report=$('report')
 if(!data?.rows?.length){
  report.innerHTML='<section class="box"><h2>'+mt('未找到当前账号的 Steam 成就缓存','No Steam achievement cache for this account')+'</h2><p>'+
   mt('请确认所选存档属于本机登录的 Steam 账号。在 Steam 中打开本游戏的成就页，等待同步后刷新图鉴。','Select a save owned by the local Steam account. Open this game’s achievements in Steam, wait for sync, then refresh Wild Atlas.')+'</p></section>'
  return
 }
 const rows=data.rows,total=rows.length,done=rows.filter(x=>x.unlocked).length
 const date=t=>new Date(t*1000).toLocaleString(isEnglish?'en-US':'zh-CN',{hour12:false})
 const covered=x=>x.hidden&&!x.unlocked&&!steamRevealed.has(x.code)
 const status=x=>x.unlocked===null?mt('待核实','Unknown'):x.unlocked?mt('已解锁','Unlocked'):mt('未解锁','Locked')
 const title=x=>covered(x)?mt('隐藏成就','Hidden achievement'):missionText(x.title)||x.code
 const filters=[
  ['all',mt('全部','All'),()=>true],['done',mt('已解锁','Unlocked'),x=>x.unlocked],
  ['locked',mt('未解锁','Locked'),x=>x.unlocked===false],['goals',mt('有进度记录','With progress'),x=>x.goals?.length],
  ['hidden',mt('隐藏成就','Hidden'),x=>x.hidden],['unknown',mt('待核实','Unknown'),x=>x.unlocked===null]
 ]
 const goals=x=>x.goals?.length>1?[x.goals.filter(g=>g.count===1).length,x.goals.length]:[x.goals?.[0].count,x.goals?.[0].goal]
 const art=x=>!covered(x)&&x.icon?'<img alt="" width="44" height="44" src="data:image/jpeg;base64,'+x.icon+'">':'<i aria-hidden="true">'+(covered(x)?'?':x.unlocked?'✓':'◇')+'</i>'
 report.innerHTML=`<section class="box steamSummary"><div class="line"><h2>Steam　·　${done} / ${total}　${(100*done/total).toFixed(1)}%</h2><small>${mt('本机缓存更新于','Local cache updated')} ${date(data.updated)}</small></div>
 <progress value="${done}" max="${total}"></progress>
 <small>${data.pending?mt('Steam 有待同步的更改。','Steam has pending changes. '):''}${mt('解锁状态与时间来自当前存档账号的本机 Steam 缓存，可能晚于线上记录。游戏保存并同步后请刷新。','Unlocks and dates come from the save owner’s local Steam cache. Refresh after the game saves and Steam syncs.')}</small></section>
 <section class="box"><div class="line missionTools" id="steamChips"></div>
 <div class="line missionTools"><input type="search" id="steamFind" placeholder="${mt('搜索成就、说明或编号','Search achievements, descriptions or IDs')}">
 <select id="steamOrder" aria-label="${mt('排序','Sort')}"><option value="recent">${mt('最近解锁优先','Newest unlocks')}</option><option value="old">${mt('最早解锁优先','Oldest unlocks')}</option><option value="id">${mt('按成就编号','Achievement ID')}</option></select><small id="steamCount"></small></div>
 <div class="missionPane"><div id="missionRows" class="steamList"></div><article id="missionInfo"></article></div></section>`
 const list=$('missionRows'),detail=$('missionInfo'),search=$('steamFind')
 search.value=steamQuery
 $('steamOrder').value=steamSort
 function draw(){
  $('steamChips').innerHTML=filters.map(([v,label,test])=>{
   const count=rows.filter(test).length
   return !count&&v==='unknown'?'':'<button data-filter="'+v+'" class="'+(steamFilter===v?'on':'')+'">'+label+' · '+count+'</button>'
  }).join('')
  const q=steamQuery.trim().toLowerCase()
  const sorted=rows.filter((filters.find(f=>f[0]===steamFilter)||filters[0])[2])
   .filter(x=>!q||[x.code,title(x),...(covered(x)?[]:[...x.title,...x.desc])].join(' ').toLowerCase().includes(q))
   .sort((a,b)=>(steamSort==='id'?0:Number(!!b.time)-Number(!!a.time)||(steamSort==='old'?a.time-b.time:b.time-a.time))||a.code.localeCompare(b.code))
  $('steamCount').textContent=sorted.length+' / '+total
  list.innerHTML=sorted.map((x,i)=>`<button data-idx="${i}">${art(x)}<strong>${esc(title(x))}</strong><small>${status(x)}${x.time?' · '+date(x.time):!covered(x)&&x.goals?' · '+goals(x).join(' / '):''}</small></button>`).join('')
  if(!sorted.length){detail.textContent=mt('没有符合条件的成就。','No matching achievements.');return}
  function select(i){
   const x=sorted[i],hidden=covered(x)
   steamChoice=x.code
   list.querySelector('[aria-current]')?.removeAttribute('aria-current')
   const active=list.children[i]
   active.setAttribute('aria-current','true')
   if(active.offsetTop<list.scrollTop||active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=active.offsetTop
   let progress=''
   if(!hidden&&x.goals){
    const [count,goal]=goals(x)
    progress=`<div class="missionGoal"><div><b>${mt('游戏存档进度','Game save progress')}</b><span>${count} / ${goal}</span></div>
     <progress value="${count}" max="${goal}"></progress>
     ${x.goals.flatMap(g=>g.species.map(n=>`<button data-species="${n}">${g.count>=g.goal?'✓ ':'○ '}${esc(names[n]||n)} ↗</button>`)).join('')}
     <p><small>${mt('只显示能核对的目标计数。点击物种查看百科。解锁结果以 Steam 为准。','Only verified objective counters are shown. Select a species to open the field guide. Steam determines unlocks.')}</small></p></div>`
   }
   detail.innerHTML=`<small>${esc(x.code.toUpperCase())}　·　${status(x)}</small><h2>${esc(title(x))}</h2>
   ${hidden?'':'<p>'+esc(missionText(x.desc))+'</p>'}
   ${x.time?'<p>'+mt('解锁时间','Unlocked on')+'　'+date(x.time)+'</p>':''}
   ${x.hidden&&!x.unlocked?'<button id="steamReveal">'+(hidden?mt('查看隐藏内容','Reveal achievement'):mt('重新隐藏','Hide details'))+'</button>':''}${progress}`
   if($('steamReveal'))$('steamReveal').onclick=()=>{if(hidden)steamRevealed.add(x.code);else steamRevealed.delete(x.code);draw()}
   detail.querySelectorAll('[data-species]').forEach(b=>b.onclick=()=>{bookAnimal=b.dataset.species;visit(8)})
   detail.scrollTop=0
  }
  list.onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.idx)}
  select(Math.max(0,sorted.findIndex(x=>x.code===steamChoice)))
 }
 $('steamChips').onclick=e=>{if(e.target.dataset.filter){steamFilter=e.target.dataset.filter;steamChoice='';draw()}}
 search.oninput=()=>{steamQuery=search.value;steamChoice='';draw()}
 $('steamOrder').onchange=e=>{steamSort=e.target.value;steamChoice='';draw()}
 draw()
}
