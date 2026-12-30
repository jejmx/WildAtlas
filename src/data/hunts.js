let huntPeriod=null
let huntMode='',huntQuery='',managerRange=''
const hunts=research.hunts
const difficultySamples=(research.difficultySamples||[]).filter(s=>/^[0-9a-f]{32}$/.test(s.id))
const measuredLevel=v=>Number.isInteger(v)&&v>=1&&v<=10
const sampleVisible=s=>!s.huntId||!deletedHunts.has(s.huntId)
function mergeMeasuredLevels(incoming){
 const levels={...state.measuredLevels}
 for(const [id,value] of Object.entries(incoming||{})){
  if(/^[a-f0-9]{32}$/.test(id)&&measuredLevel(value)&&!Object.hasOwn(levels,id))levels[id]=value
 }
 state.measuredLevels=levels
}
function sampleLevel(s){
 const value=state.measuredLevels?.[s.id]
 return measuredLevel(value)?value:0
}
function levelEntry(s){
 return '<select aria-label="'+tr('实测等级')+'" data-sample="'+s.id+'" onchange="recordSampleLevel(this)">'+
 [0,1,2,3,4,5,6,7,8,9,10].map(n=>'<option value="'+n+'" '+(n===sampleLevel(s)?'selected':'')+'>'+(n?levelName(n):tr('未填写'))+'</option>').join('')+'</select>'
}
function recordSampleLevel(el){
 const s=difficultySamples.find(x=>x.id===el.dataset.sample&&sampleVisible(x))
 const n=Number(el.value)
 if(!s||(!measuredLevel(n)&&el.value!=='0'))return
 const next={...state,measuredLevels:{...state.measuredLevels}}
 if(n)next.measuredLevels[s.id]=n
 else delete next.measuredLevels[s.id]
 try{localStorage.setItem(cache,JSON.stringify(next))}
 catch{el.value=String(sampleLevel(s));alert(tr('无法保存实测等级，请检查本机存储空间。'));return}
 state=next
 if(huntMode==='samples'){
  if(sampleFilter)show(page)
  else{
   const counter=$('sampleProgress')
   if(counter)counter.textContent=uiMessage('当前筛选范围已填 {0} / {1}，等级自动保存在本机。',sampleRows.filter(sampleLevel).length,sampleRows.length)
  }
 }
}
function sampleInputs(h){
 const s=difficultySamples.find(x=>h.id&&x.huntId===h.id&&sampleVisible(x))
 if(!s)return ''
 return '<div class="line"><small>'+tr('原始难度')+'</small>'+s.difficulty.toFixed(6)+'</div><div class="line"><small>'+tr('实测等级')+'</small>'+levelEntry(s)+'</div>'
}
let sampleFilter='',sampleRows=[]
function renderDifficultySamples(c,r,match){
 c.innerHTML+=targetSelect('sampleFilter','全部样本',{missing:'待补等级',done:'已填等级'},sampleFilter,'sampleFilter=this.value;show()')
 const filtered=difficultySamples.filter(s=>sampleVisible(s)&&match(huntPosition(s))&&huntMatches(s,huntQuery)&&
  (!huntPeriod||huntPeriod.start<s.time&&s.time<huntPeriod.end))
 sampleRows=filtered
 const filled=filtered.filter(sampleLevel).length
 const list=filtered.filter(s=>!sampleFilter||!!sampleLevel(s)===(sampleFilter==='done'))
 const pages=Math.max(1,Math.ceil(list.length/25))
 page=Math.min(page,pages-1)
 const rows=list.slice(25*page,25*page+25).map(s=>[
  levelEntry(s),esc(cn(s.name)),sex(s.sex),s.weight.toFixed(3),s.difficulty.toFixed(6),s.score.toFixed(4),
  s.settlement==null?'—':tag(s.settlement),esc(huntColor(s)),esc(huntPlace(s)),esc(s.time),
  esc(tr(s.source))+(s.warning?' · '+tr('待核实'):'')])
 r.innerHTML='<section class="box"><div class="row"><h2>'+tr('难度样本')+' · '+fmt(list.length)+'</h2>'+
  (list.length?'<button id="sampleExport" class="push">'+tr('导出筛选样本')+'</button>':'')+'</div>'+
  '<p>'+tr('刷新时自动留存标本和暂存猎获。原始难度是存档中的小数，请按游戏显示填写实测等级。选“未填写”可清除，不影响种群估算。')+'</p>'+
  '<p id="sampleProgress" role="status">'+uiMessage('当前筛选范围已填 {0} / {1}，等级自动保存在本机。',filled,filtered.length)+'</p>'+
  (rows.length?table('实测等级 物种 性别 体重/kg 原始难度 原始评分 结算牌 日志毛色 地图 时间 物种依据',rows):'<p>'+tr('没有符合条件的样本。普通狩猎日志不包含原始难度。')+'</p>')+
  (pages>1?'<div class="row">'+btn('上一页','show(Math.max(0,page-1))')+(page+1)+' / '+pages+btn('下一页','show(Math.min('+(pages-1)+',page+1))')+'</div>':'')+'</section>'
 if($('sampleExport'))$('sampleExport').onclick=()=>dl('WildAtlas-difficulty',{format:'wildatlas-difficulty-1',
  samples:list.map(s=>({sampleId:s.id,species:s.name.startsWith('#')?null:s.name,sex:s.sex===1?'male':'female',reserve:s.map,
   weightKg:s.weight,score:s.score,difficulty:s.difficulty,observedLevel:sampleLevel(s)||null,
   source:s.source,warning:s.warning,fur:s.actual,settlement:s.settlement,failed:s.failed,firstSeenBuild:s.firstSeenBuild}))})
}
function intervalLogs(i){
 huntPeriod=tracking[M.value].periods[i]
 tab=6;huntMode=huntQuery='';options();show();window.scrollTo(0,0)
}
const huntPosition=h=>[h.map??-1,h.name,h.sex]
const huntColor=h=>h.actual?coatLabel(h.name,h.actual):tr('待核实')
const huntPlace=h=>h.map==null?tr('地图待核'):mapName(h.map)
function huntGoals(h){
 const n=speciesKey(h.name),ids=[]
 if(!D[n]||h.conflict)return ids
 if(h.valid)ids.push(coatId(n,h.actual))
 if(gradeKeys[h.rank])ids.push(n+'/'+gradeKeys[h.rank])
 return ids
}
function huntGoalName(id){
 const k=id.split('/')[1]
 return tr(goals[k])||Z[k==='COAT_BRONZE'?'BRONZE':k]||k
}
function huntEvent(h){
 if(h.seed==null)return null
 return tracking[h.map]?.periods.flatMap(p=>p.events).find(x=>x[10]<0&&x[8]===h.seed&&x[1]===h.name&&x[4]===h.score)
}
// Negative indexes refer to specimens, without duplicating them in the hunting log.
function collectionSource(i){
 if(i>=0)return hunts[i]
 const j=-i-1,b=B[j],linked=hunts.find(h=>h.spec===j)
 const actual=knownFur(b),valid=!!actual&&!!D[speciesKey(b[1])]?.[actual]?.includes(b[2])
 return {...linked,name:b[1],map:b[0],sex:b[2],spec:j,rank:b[3],score:b[4],time:b[8],
  conflict:!trusted(b),actual,valid}
}
function specimenAction(j){
 const i=-j-1,h=collectionSource(i),ids=huntGoals(h),n=ids.filter(missing).length
 if(h.conflict)return '<small class="entryHint">'+tr("物种或结算待核实，暂缓录入")+'</small>'
 const note=h.valid?'':tr('毛色需选定图鉴项并保存后才能录入')
 return '<div class="entryHint">'+(note?'<small>'+note+'</small>':'')+
 (ids.length?btn(n?uiMessage('录入收藏 · 可补 {0} 项',n):tr('查看已完成收藏'),'huntDialog('+i+')',!!n):'')+'</div>'
}
function huntDialog(i){
 const h=collectionSource(i),b=B[h.spec],x=huntEvent(h),d=$('huntDialog'),ids=huntGoals(h)
 const pairs=[[tr('猎获时间'),h.time],['地图',huntPlace(h)],['性别',h.sex?sex(h.sex):tr('待核实')],[tr('难度等级（估算）'),x?levelName(x[9]):tr('待核实')],['体重',x?.[5]||b?.[5]?(x?.[5]||b[5])+' kg':'—'],['评分',h.score],[tr('按评分判牌'),med[h.rank]||tr('待核实')],[tr('游戏结算牌'),b?med[4-b[9]]:tr('无匹配标本')],['种子',h.seed??'—'],['预测毛色',h.pred?coatLabel(h.name,h.pred):'—'],[i<0?'标本毛色':tr('日志毛色'),i<0?(coat(b)||tr('待确认'))+' · '+(coatSource(b)||tr('待确认')):huntColor(h)]]
 d.innerHTML='<div class="huntInside"><div class="line"><h2>'+cn(h.name)+'</h2>'+btn('关闭',"$('huntDialog').close()")+'</div>'+
 pairs.map(([k,v])=>'<div class="line"><small>'+tr(k)+'</small>'+esc(v)+'</div>').join('')+
 sampleInputs(h)+'<hr><h3>'+tr("加入收藏清单")+'</h3>'+(i<0&&!h.valid?'<small>'+tr("仅可录入评分牌。请先校正并保存图鉴中的毛色。")+'</small>':'')+pbChecks(i,h,ids)+
 (h.conflict?'<p class="loss">'+tr("标本与种群冲突，已暂停录入。")+'</p>':'')+'</div>'
 if(!d.open)d.showModal()
}
function viewHuntGoal(i,j){
 $('huntDialog').close()
 const h=collectionSource(i),id=huntGoals(h)[j]
 record(pbLink(h,id)||id,null)
}
const trashKey='atlas-hunt-trash-'+profile
function readTrash(){
 const data=JSON.parse(localStorage.getItem(trashKey)||'[]')
 if(!Array.isArray(data))throw Error()
 return new Set(data)
}
let deletedHunts=new Set(),dateGroups=new Map(),huntNotice=''
try{deletedHunts=readTrash()}catch{huntNotice=tr('无法读取已删除记录，请检查浏览器存储。')}
function chooseHuntDays(restore){
 const d=$('huntDays')
 const groups=dateGroups.get(restore)
 d.innerHTML='<form class="huntInside"><div class="line"><h2>'+tr(restore?'按日期恢复':'按日期删除')+'</h2><button type="button" class="quiet" aria-label="'+tr("关闭")+'">✕</button></div>'+
 '<p>'+(restore?tr('列出所有已删除记录，恢复后仍按当前条件筛选。'):tr('仅删除当前筛选结果中所选日期的记录，包含所有分页。可从「已删除」恢复。'))+'</p>'+
 '<div class="dayList">'+Array.from(groups,([day,ids])=>'<label><input type="checkbox" value="'+day+'">'+day+'<small class="push">'+uiMessage('{0} 条',ids.length)+'</small></label>').join('')+'</div>'+
 '<small>'+tr("仅影响本浏览器中当前账号的猎获中心，保留存档、收藏和种群统计。")+'</small>'+
 '<div class="line"><span role="status"></span><button type="submit" class="'+(restore?'on':'erase')+'">'+tr(restore?'确认恢复':tr('确认删除'))+'</button></div></form>'
 const form=d.querySelector('form')
 form.querySelector('.quiet').onclick=()=>d.close()
 const chosen=()=>Array.from(form.querySelectorAll('input:checked'),el=>el.value)
 const ids=()=>chosen().flatMap(day=>groups.get(day))
 form.onchange=()=>{
  form.querySelector('span').textContent=uiMessage('{0} 天 · {1} 条',chosen().length,ids().length)
  form.querySelector('[type=submit]').disabled=!chosen().length
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const selected=ids()
  if(!selected.length)return
  try{
   const next=readTrash()
   for(const id of selected)restore?next.delete(id):next.add(id)
   localStorage.setItem(trashKey,JSON.stringify([...next]))
   deletedHunts=next
  }catch{alert(tr('保存失败，未更改记录。请检查浏览器存储。'));return}
  huntNotice=uiMessage(restore?'已恢复 {0} 天的 {1} 条猎获记录。':tr('已删除 {0} 天的 {1} 条猎获记录。'),chosen().length,selected.length)
  d.close();show(page)
 }
 form.onchange();d.showModal();d.scrollTop=0
}
function renderHunts(c,r,match){
 const filters={pending:'可补收藏',paired:'种群配对',diamond:'评分钻石',spec:'有结算牌',diff:'毛色有出入',unknown:tr('待核实')}
 const study=huntMode==='samples'
 c.innerHTML=btn(study?'全部猎获':'难度样本',"huntMode=huntMode==='samples'?'':'samples';sampleFilter='';options();show()",study)+
 (study?'':targetSelect('huntMode','全部猎获',filters,huntMode,'huntMode=this.value;show()'))+
 '<input type="search" id="huntQuery" aria-label="搜索猎获" placeholder="毛色、日期或种子" value="'+esc(huntQuery)+'" onchange="huntQuery=this.value.trim();show()">'
 if(huntPeriod)c.innerHTML+=btn(huntPeriod.start+' → '+huntPeriod.end+' ×','huntPeriod=null;show()',true)
 if(study){
  $('huntQuery').placeholder=tr('搜索物种、毛色或日期')
  return renderDifficultySamples(c,r,match)
 }
 const list=hunts.map((h,i)=>({h,i,ids:huntGoals(h).filter(missing)})).filter(({h,ids})=>{
   if(deletedHunts.has(h.id)||huntPeriod&&!(huntPeriod.start<h.time&&h.time<huntPeriod.end))return false
  if(!match(huntPosition(h))||!huntMatches(h,huntQuery))return false
  return !huntMode||({pending:ids.length,paired:h.seed!=null,diamond:h.rank===4,spec:h.spec!=null,diff:h.pred&&h.pred!==h.actual,unknown:!h.valid||!h.sex||h.map==null||h.conflict})[huntMode]
 })
 const removed=hunts.filter(h=>deletedHunts.has(h.id))
 dateGroups=new Map([[false,new Map()],[true,new Map()]])
 for(const [restore,records] of [[false,list.map(o=>o.h)],[true,removed]]){
  const groups=dateGroups.get(restore)
  for(const h of records){
   const day=h.time.slice(0,10)
   if(!groups.has(day))groups.set(day,[])
   groups.get(day).push(h.id)
  }
 }
 c.innerHTML+='<button id="deleteDays" '+(list.length?'':'disabled')+' onclick="chooseHuntDays(false)">'+tr("按日期删除")+'</button>'+
 '<button id="restoreDays" '+(removed.length?'':'disabled')+' onclick="chooseHuntDays(true)">'+tr("已删除")+'（'+removed.length+'）</button>'+
 '<small role="status">'+huntNotice+'</small>'
 huntNotice=''
 const pages=Math.max(1,Math.ceil(list.length/25));page=Math.min(page,pages-1)
 const rows=list.slice(page*25,page*25+25).map(({h,i,ids})=>[
  btn(ids.length?uiMessage('可补 {0} 项',ids.length):tr('查看详情'),'huntDialog('+i+')',!!ids.length),cn(h.name),huntColor(h),h.pred?coatLabel(h.name,h.pred):'—',
  tr(h.pred?(h.pred===h.actual?'吻合':'有出入'):h.conflict?'关联冲突':'未配对'),h.score,tag(h.rank),h.spec!=null?tag(4-B[h.spec][9]):'—',h.sex?sex(h.sex):'—',huntPlace(h),h.time])
 r.innerHTML=cards([['猎获日志',list.length],['可补清单项',new Set(list.flatMap(y=>y.ids)).size],['种群配对',list.filter(y=>y.h.seed!=null).length],['评分钻石',list.filter(y=>y.h.rank===4).length],['有结算牌',list.filter(y=>y.h.spec!=null).length]])+
 '<section class="box"><h2>'+tr("猎获记录")+'</h2><p>'+tr("按猎获时间倒序。只统计本地留存的去重日志，不代表生涯总数。地图或性别未知时，指定该条件会排除这些记录。结算牌仅来自可靠匹配的标本。")+'</p>'+
 (rows.length?table('收藏 物种 日志毛色 预测毛色 核对 评分 评分牌 结算牌 性别 地图 时间',rows):'<p>'+tr("没有匹配的猎获。")+'</p>')+
 (pages>1?'<div class="row">'+btn('上一页','show(Math.max(0,page-1))')+(page+1)+' / '+pages+btn('下一页','show(Math.min('+ (pages-1)+',page+1))')+'</div>':'')+'</section>'
}
const bandOf=(n,l)=>{
 const max=research.caps[n]
 if(l===10)return 'go'
 if(!max||!l||l>max)return 'unknown'
 return l<=Math.floor(max/3)?'low':l>Math.ceil(2*max/3)?'high':'mid'
}
function renderManager(c,r,match){
 const m=+M.value,stats=tracking[m],all=stats?.periods||[]
 const intervals=managerRange?all.slice(-Number(managerRange)):all
 const good=intervals.filter(p=>!p.alert)
 const current=A.filter(match)
 const overview=rows=>{
  const s={total:rows.length,low:0,mid:0,high:0,go:0,unknown:0,max:0,diamond:0,rare:0}
  for(const x of rows){
   s[bandOf(x[1],x[9])]++
   if(x[9]&&x[9]===research.caps[x[1]])s.max++
   if(x[3]===4)s.diamond++
   if(target(x).rare)s.rare++
  }
  return s
 }
 const present=overview(current),male=overview(current.filter(x=>x[2]===1))
 const changes=good.flatMap(p=>p.events.filter(match)),added=overview(changes.filter(x=>x[10]>0))
 const records=hunts.filter(h=>!deletedHunts.has(h.id)&&!h.conflict&&match(huntPosition(h)))
 const inPeriod=(p,h)=>p.start<h.time&&h.time<p.end
 const logged=records.filter(h=>good.some(p=>inPeriod(p,h)))
 const bands=s=>[s.total,...['low','mid','high'].map(k=>s[k]+' · '+rate(s[k],s.total)),s.max,s.diamond,s.rare,s.go,s.unknown]
 const species=[...new Set(current.map(x=>x[1]))].sort((a,b)=>cn(a).localeCompare(cn(b),'zh'))
 const details=species.map(n=>[btn(cn(n),'focusSpecies('+A.indexOf(current.find(x=>x[1]===n))+')'),...bands(overview(current.filter(x=>x[1]===n)))])
 const intervalRows=intervals.slice().reverse().map(p=>{
  if(p.alert)return [p.end,p.alert,...Array(7).fill('—')]
  const events=p.events.filter(match),plus=overview(events.filter(x=>x[10]>0))
  const loggedCount=records.filter(h=>inPeriod(p,h)).length
  return [p.end,plus.total,events.length-plus.total,loggedCount?btn(String(loggedCount)+(isEnglish?' ›':' 条 ›'),'intervalLogs('+all.indexOf(p)+')'):0,plus.diamond,plus.max,plus.rare,plus.go,p.excluded||0]
 })
 const timeline=timelineSections(match,intervals,stats,overview)
 c.innerHTML=timeline.controls
 const count=v=>good.length?v:'—'
 const ranges=S.value==='*'?null:research.caps[S.value]
 const desc=ranges?uiMessage('低等级 1–{0} 级，高等级 {1}–{2} 级。',Math.floor(ranges/3),Math.ceil(2*ranges/3)+1,ranges):tr('各物种按普通等级上限分三段，两端各取向下取整的三分之一，其余归中段。')
 r.innerHTML=cards([['当前种群',present.total],['其中雄性',male.total],['当前钻石',present.diamond],['当前最高普通等级',present.max],['当前稀有候选',present.rare],['当前 Great One',present.go]])+
 timeline.graph+timeline.distribution+
 '<details class="box historyFold"><summary>'+tr("当前等级结构")+' · '+species.length+' '+tr("个物种")+'</summary><small>'+desc+' '+tr("等级按体重估算。占比分母为该行总数，Great One 和未知等级单列。点击物种查看单一物种。")+'</small>'+
 table('范围 总数 低等级 中等级 高等级 最高普通等级 钻石 稀有候选 Great-One 待核实',(details.length===1?details:[[tr('当前筛选'),...bands(present)],...details]))+'</details>'+
 '<section class="box"><h2>'+tr("区间累计")+' · '+good.length+' '+tr("段可用")+'</h2>'+
 cards([['已知猎获',count(logged.length)],['猎获达钻石线',count(logged.filter(h=>h.rank===4).length)],['新增个体',count(added.total)],['消失个体',count(changes.length-added.total)],['新增钻石',count(added.diamond)],['新增最高等级',count(added.max)],['新增稀有候选',count(added.rare)],['新增 Great One',count(added.go)]])+
 '<p>'+tr('按可比区间累计事件。已知猎获只含能确认地图和所选条件的日志，消失不等于猎获。新增钻石不代表实际猎获钻石。')+'</p>'+
 (intervalRows.length?table('区间结束 新增 消失 已知猎获 新增钻石 新增最高等级 新增稀有 新增GO 全图排除',intervalRows):tr('暂无可比区间，请在存档更新后再刷新。'))+'</section>'+
 timeline.historyTable
 const chart=r.querySelector('.timeGraph');if(chart)chart.scrollLeft=chart.scrollWidth
}
function focusSpecies(i){S.value=A[i][1];show();window.scrollTo(0,0)}
