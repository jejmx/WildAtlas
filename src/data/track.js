const tracking=research.tracking
let trackMode='',periodKey='',trackRows=[]
const identity=x=>JSON.stringify([x[0],x[1],x[2],x[8],x[4]])
const watchId=x=>research.build+'|'+identity(x)
const liveIndex=new Map()
for(const x of A){
 const id=identity(x)
 liveIndex.set(id,liveIndex.has(id)?null:x)
}
function correctRow(x){
 const variant=populationVariants[x[0]]?.[x[1]]
 if(variant)x[1]=variant
 const live=liveIndex.get(identity(x))
 if(live&&(variant||['Mountain Goat','Snow Goose'].includes(x[1]))){x.splice(0,10,...live.slice(0,10));return}
 if(variant&&x[3]!==5){
  const result=seedResult(variant,x[2],x[8])
  x[6]=result?Object.keys(F).find(label=>F[label]===result.k)||'待核实':'待核实'
  x[7]=+(!!result&&result.w/result.total<.003)
 }
 if(['Mountain Goat','Snow Goose'].includes(x[1])&&x[3]!==5)x[3]=x[4]>0?1+R[x[1]][1].filter(t=>Math.fround(x[4])>=Math.fround(t)).length:0
}
state.watch??={}
for(const [id,v] of Object.entries(state.watch)){
 if(!validWatch(v))continue
 correctRow(v.row)
 const key=v.build+'|'+identity(v.row)
 if(key!==id){state.watch[key]??=v;delete state.watch[id]}
}
function validWatch(v){
 const x=v?.row
 return typeof v?.build==='string'&&/^(unknown|[0-9]+)$/.test(v.build)&&Array.isArray(x)&&x.length===10&&
 Number.isInteger(x[0])&&typeof x[1]==='string'&&own(aliases,x[1])&&[1,2].includes(x[2])&&
 [3,4,5,7,8,9].every(i=>Number.isFinite(x[i]))&&typeof x[6]==='string'&&(own(F,x[6])||['待核实','专属外观待核实'].includes(x[6]))
}
function watchButton(x,key=watchId(x)){
 const on=own(state.watch,key)
 if(!on&&(!liveIndex.get(identity(x))||!x[8]||!own(aliases,x[1])))return '—'
 const index=trackRows.push({x,key})-1
 return btn(on?'★ 已关注':'☆ 关注','toggleWatch('+index+')',on)
}
function toggleWatch(i){
 const {x,key}=trackRows[i]
 if(own(state.watch,key))delete state.watch[key]
 else state.watch[key]={build:research.build,row:x.slice(0,10)}
 keep();show(page)
}
function trackedLog(x,p){
 return x[10]===-1&&research.samples.find(y=>y.map===x[0]&&y.name===x[1]&&y.sex===x[2]&&y.seed===x[8]&&
 Math.abs(y.score-x[4])<.000001&&y.time>p.start&&y.time<p.end)
}
function watchState(v){
 const x=v.row,t=tracking[x[0]]
 if(v.build!==research.build||!t)return '版本或快照待核'
 if(t.rollback||t.ambiguous)return '快照异常'
 if(liveIndex.has(identity(x)))return liveIndex.get(identity(x))?'仍在种群':'身份待核'
 for(const p of t.periods.slice().reverse()){
  if(p.alert)return '需重新核对'
  const gone=p.events.find(y=>y[10]<0&&identity(y)===identity(x))
  if(gone)return trackedLog(gone,p)?'已关联猎获':'已消失'
 }
 return '当前未找到'
}
function renderTrack(c,r,match){
 const watched=Object.entries(state.watch).filter(([,v])=>validWatch(v))
 const watching=trackMode==='watch'
 const periods=Object.entries(tracking).flatMap(([m,t])=>t.periods.map((p,i)=>({...p,m,i})))
  .filter(p=>M.value==='*'||p.m===M.value).sort((a,b)=>b.end.localeCompare(a.end))
 const latest=new Set()
 for(const p of periods)if(!latest.has(p.m)){latest.add(p.m);p.latest=true}
 const key=p=>p.m+'-'+p.i
 if(!periods.some(p=>key(p)===periodKey)&&periodKey!=='all')periodKey=''
 const chosen=periods.filter(p=>periodKey==='all'||(periodKey?key(p)===periodKey:p.latest))
 const kinds={add:'新增',gone:'消失',log:'关联猎获',diamond:'新增钻石',rare:'新增稀有毛色',top:'新增最高等级',go:'新增 Great One',watch:tr('我的关注')+' ('+watched.length+')'}
 c.innerHTML=btn('全部变化',"trackMode='';show()",!trackMode)+Object.entries(kinds).map(([k,label])=>btn(label,"trackMode='"+k+"';show()",trackMode===k)).join('')
 const choose='<select id="period" aria-label="对比区间" onchange="periodKey=this.value;show()">'+opt('','每张地图最新区间')+opt('all','全部可比区间')+periods.map(p=>opt(key(p),mapName(p.m)+' · '+p.start+' → '+p.end)).join('')+'</select>'
 const notes='<small>'+tr("仅对比同构建的相邻个体快照。消失不一定是猎获，日志关联仅使用通过毛色配对核验的记录。最高等级按物种普通等级上限估算，Great One 单列。稀有毛色含极稀有，均为预测。")+'</small>'
 const events=[]
 for(const p of chosen)for(const x of p.events){
  if(!match(x))continue
  const added=x[10]>0,log=trackedLog(x,p)
  const flags={add:added,gone:!added,log:!!log,diamond:added&&x[3]===4,rare:added&&target(x).rare,top:added&&x[11]>0&&x[9]===x[11],go:added&&x[3]===5}
  events.push({x,p,log,flags})
 }
 const valid=chosen.filter(p=>!p.alert)
 const total=k=>valid.length?events.filter(e=>e.flags[k]).length:'—'
 const notice=chosen.filter(p=>p.alert||p.excluded).map(p=>'<p class="loss">'+mapName(p.m)+' · '+p.end+'　'+(p.alert?p.alert+'，已暂停此段统计。':'已排除 '+p.excluded+' 条身份不明确的记录。')+'</p>').join('')
 const head=watching?'':cards(Object.entries(kinds).slice(0,7).map(([k,t])=>[t,total(k)]))
 const list=watching?watched.filter(([,v])=>match(v.row)).map(([id,v])=>({x:v.row,id,status:watchState(v)})):events.filter(e=>!trackMode||e.flags[trackMode])
 const pages=Math.max(1,Math.ceil(list.length/25));page=Math.min(page,pages-1)
 const rows=list.slice(page*25,page*25+25).map(({x,id,status,p,log,flags})=>[
  watchButton(x,id),tr(status||(log?'日志关联':flags.add?'新增':'消失')),cn(x[1]),mapName(x[0]),sex(x[2]),levelName(x[9]),tag(x[3]),x[4],x[5]??'—',
  furLabel(x,6),tr(tierNames[target(x).tier]),x[8],...(watching?[]:[log?coatLabel(x[1],log.actual):'—',log?.time||'—',p.start,p.end])])
 const empty=watching?tr('暂无匹配的关注。可在种群仪表盘或收藏机会里点击「☆ 关注」。'):!periods.length?tr('尚无可比区间。需要同一地图、同一游戏构建的两份不同时间的个体快照。'):!valid.length?tr('此区间已暂停统计。'):tr('没有符合条件的变化。')
 r.innerHTML=head+'<section class="box trackBox"><div class="row"><h2>'+(watching?tr('我的关注'):tr('个体变化'))+' · '+list.length+'</h2>'+(watching?'':choose)+'</div>'+
 (watching?'<small>'+tr("按账号和构建号保存。点击「★ 已关注」取消。未知版本或没有可靠快照时不推断个体消失。")+'</small>':notes+'<p>'+uiMessage('已统计 {0} 段变化，覆盖 {1} 张地图。缺少个体明细的地图不计入。',valid.length,new Set(valid.map(p=>p.m)).size)+'</p>'+notice)+
 (rows.length?table('关注 状态 物种 地图 性别 等级 评分牌 评分 体重/kg 预测毛色 稀有度 种子'+(watching?'':' 日志毛色 猎获时间 前次快照 本次快照'),rows):'<p>'+empty+'</p>')+
 (pages>1?'<div class="row">'+btn('上一页','show(Math.max(0,page-1))')+(page+1)+' / '+pages+btn('下一页','show(Math.min('+ (pages-1)+',page+1))')+'</div>':'')+'</section>'
 if(!watching)$('period').value=periodKey
}

function trackNotice(match){
 const maps=Object.entries(tracking).filter(([m])=>M.value==='*'||M.value===m).map(([,t])=>t)
 const latest=maps.map(t=>t.periods.at(-1)).filter(Boolean)
 const safe=latest.filter(p=>!p.alert)
 const events=safe.flatMap(p=>p.events.filter(match)),added=events.filter(x=>x[10]>0)
 const warn=maps.filter(t=>t.rollback||t.ambiguous||t.periods.at(-1)?.alert).length
 if(!safe.length&&!warn)return ''
 const summary=safe.length?[
  tr('最新区间')+' · '+safe.length+' '+tr('张地图'),
  tr('新增')+' '+added.length,tr('消失')+' '+(events.length-added.length),
  tr('新增钻石')+' '+added.filter(x=>x[3]===4).length,
  tr('稀有毛色')+' '+added.filter(x=>target(x).rare).length,
  tr('最高等级')+' '+added.filter(x=>x[11]&&x[9]===x[11]).length,
  'Great One '+added.filter(x=>x[3]===5).length
 ].join('　'):''
 return '<section class="box row">'+summary+(warn?'<span class="loss">'+warn+' 张地图快照异常</span>':'')+'<small>'+tr("按地图、物种和性别统计")+'</small>'+btn('查看个体变化','tab=5;periodKey=trackMode=String();options();show();window.scrollTo(0,0)')+'</section>'
}
