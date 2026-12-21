const research=/*COAT_DATA*/
const buildKnown=research.build!=='unknown'
const coatGroup=(n,g,k)=>[n,g,k].join('|')
const coatLabel=(n,k)=>Z[k]?localized(n,k):k
const seedKey=x=>coatGroup(x.name,x.sex,x.seed)
const coatKey=x=>coatGroup(x.name,x.sex,x.pred)
const coatStats=new Map()
const rate=(n,total)=>total?(100*n/total).toFixed(1)+'%':'—'
const proofNames={supported:'样本支持',mixed:'样本有出入',none:'仅算法预测',conflict:'图鉴不符',unknown:'待核实'}
let proofFilter='',labFilter='',labColor='',labSource='local',labMessage=''
for(const x of research.samples){
 const key=coatKey(x)
 if(!coatStats.has(key))coatStats.set(key,{ok:0,total:0})
 const s=coatStats.get(key)
 s.total++
 if(x.pred===x.actual)s.ok++
}
function coatProof(x){
 const k=F[x[6]]
 if(!k)return 'unknown'
 if(!D[speciesKey(x[1])]?.[k]?.includes(x[2]))return 'conflict'
 const s=coatStats.get(coatGroup(x[1],x[2],k))
 return !s||!research.currentMaps.includes(x[0])?'none':s.ok===s.total?'supported':'mixed'
}
function proofOptions(){
 return '<select id="proof" aria-label="毛色依据" onchange="proofFilter=this.value;show()">'+opt('','全部毛色依据')+Object.entries(proofNames).map(([k,v])=>opt(k,v)).join('')+'</select>'
}
function seedResult(name,gender,seed){
 const f=research.tables[name]?.[gender]
 if(!f)return null
 const roll=((Math.imul(seed,214013)+2531011)>>>16)&32767
 const slot=Math.floor(roll*f.total/32768)
 let start=0
 for(const [label,w] of f.entries){
  if(slot<start+w){
   const k=F[label],same=f.entries.reduce((sum,[l,v])=>sum+(F[l]===k?v:0),0)
   return {k,roll,slot,start,end:start+w-1,w,same,total:f.total}
  }
  start+=w
 }
 return null
}
function proofDetail(x){
 const state=coatProof(x),k=F[x[6]],s=research.currentMaps.includes(x[0])&&coatStats.get(coatGroup(x[1],x[2],k))
 const r=k&&seedResult(x[1],x[2],x[8])
 const msg=state==='conflict'?tr('图鉴未列出该性别的这种毛色，请在游戏内核对。'):!r?tr('无可验证的普通毛色规则。'):
  !research.currentMaps.includes(x[0])?tr('快照早于本次安装更新，或构建号未知。'):s?uiMessage('本地同物种、同性别、同预测色的 {0} 条配对中 {1} 条吻合。',s.total,s.ok):tr('暂无同组本地验证依据。')
 return packNote(x)+'<details class="proof"><summary class="'+state+'">'+tr(proofNames[state])+(s&&buildKnown?' '+s.ok+'/'+s.total:'')+'</summary><div>'+tr(msg)+
 (r?'<br>'+tr("种子抽值")+' '+r.roll+' / 32768<br>'+tr("命中")+' '+r.slot+' · '+tr('区间')+' '+r.start+'–'+r.end+'<br>'+tr("单项权重")+' '+(100*r.w/r.total).toFixed(3)+'%<br>'+tr("同色合计")+' '+(100*r.same/r.total).toFixed(3)+'%':'')+'</div></details>'
}
function goLab(){
 tab=3;labFilter=labColor='';labSource='local';options();show();window.scrollTo(0,0)
}

// A shared file contains only raw seed observations. Recompute every prediction locally.
const seedStore='wild-atlas-seeds-1-'+profile+'-'+research.build
function validSample(x){
 return x&&typeof x.name==='string'&&own(research.tables,x.name)&&[1,2].includes(x.sex)&&
 Number.isInteger(x.seed)&&x.seed>0&&x.seed<=4294967295&&typeof x.actual==='string'&&
 own(D[speciesKey(x.name)]||{},x.actual)&&D[speciesKey(x.name)][x.actual].includes(x.sex)&&
 !!seedResult(x.name,x.sex,x.seed)?.k
}
const cleanSample=({name,sex,seed,actual})=>({name,sex,seed,actual})
let communitySeeds=[]
try{
 const data=JSON.parse(localStorage.getItem(seedStore)||'[]')
 if(Array.isArray(data)&&data.length<=20000&&data.every(validSample))communitySeeds=data.map(cleanSample)
}catch{}
function exportSeeds(){
 if(!buildKnown||!research.samples.length)return
 const rows=research.samples.map(cleanSample)
 dl('WildAtlas-种子样本-'+research.build,{schema:'atlas-seed-1',build:research.build,rows})
}
function saveShared(rows){
 localStorage.setItem(seedStore,JSON.stringify(rows))
 communitySeeds=rows
}
async function importSeeds(file){
 if(!file||!buildKnown)return
 try{
  if(file.size>3000000)throw Error()
  const data=JSON.parse(await file.text())
  if(data.schema!=='atlas-seed-1'||!Array.isArray(data.rows)||!data.rows.length||data.rows.length>20000||!data.rows.every(validSample))throw Error()
  if(data.build!==research.build){labMessage='Steam 构建号不同，未导入。';show();return}
  const key=x=>seedKey(x)+'|'+x.actual
  const known=new Map(communitySeeds.map(x=>[key(x),x]))
  const local=new Set(research.samples.map(key))
  for(const row of data.rows)if(!local.has(key(row)))known.set(key(row),cleanSample(row))
  if(known.size>20000)throw Error()
  const added=known.size-communitySeeds.length
  saveShared([...known.values()])
  labMessage='新增 '+added+' 条社区记录，跳过 '+(data.rows.length-added)+' 条重复记录。'
  if(added){labSource='shared';labFilter=labColor='';M.value=S.value='*';g=0;options()}
 }catch{labMessage='导入失败。请检查种子样本格式、浏览器存储及文件大小（最多 3 MB、2 万条）。'}
 show()
}
function clearSeeds(){
 if(!confirm(tr('清空本账号当前构建的社区种子记录？本地样本和标本映射会保留。')))return
 try{saveShared([]);labMessage='已清空社区种子记录。'}catch{labMessage='浏览器无法保存更改。'}
 show()
}
function sharedRows(){
 const groups=new Map(),local=new Map(research.samples.map(x=>[seedKey(x),x.actual]))
 for(const x of communitySeeds){
  const key=seedKey(x)
  if(!groups.has(key))groups.set(key,new Set())
  groups.get(key).add(x.actual)
 }
 return communitySeeds.filter(x=>local.get(seedKey(x))!==x.actual).map(x=>({...x,
  conflict:groups.get(seedKey(x)).size>1||local.has(seedKey(x)),
  pred:seedResult(x.name,x.sex,x.seed).k}))
}
function labControls(){
 const skip=research.skipped
 return `<section class="box labTools"><div class="row"><h2>${tr("样本来源")}</h2>
 <small class="push">Steam ${tr("构建")} ${buildKnown?research.build:'未知'}　·　${tr("规则")} ${research.revision}</small></div>
 <p>${tr("该构建共读取")} ${research.frames} ${tr("份地图快照和")} ${research.logs} ${tr("条去重日志")}。${tr("成功配对")} ${research.samples.length}${isEnglish?', ':' 条，'}${tr("缺少前后记录")} ${skip.missing||0}${isEnglish?', ':' 条，'}${tr("无法唯一确认")} ${skip.ambiguous||0}${isEnglish?', ':' 条，'}${tr("物种")}、${tr("评分或毛色不可用")} ${(skip.invalid||0)+(skip.unknown||0)}${isEnglish?'.':' 条。'}</p>
 <details><summary>${tr("如何积累样本")}</summary>
 <p>狩猎前点击「${tr("刷新存档")}」，猎获并保存后再次运行。程序也读取可用的历史存档槽。仅在猎获前找到唯一的同物种、相同原始评分个体，且后续快照中该种子消失时，才用猎获日志的毛色核对预测。评分为零、存在歧义及 Great One 的记录不参与验证。</p>
 <p>每次刷新会用当前规则重算样本。游戏更新后按构建号分开统计，只纳入本次安装更新时间以来的记录。历史个体只保存在本地数据库中。</p></details>
 <div class="row"><button id="seedExport" onclick="exportSeeds()" ${!buildKnown||!research.samples.length?'disabled':''}>${tr("导出本地种子样本")}（${research.samples.length}）</button>
 <button onclick="$('seedFile').click()" ${!buildKnown?'disabled':''}>${tr("导入社区种子样本")}</button><input hidden type="file" id="seedFile" accept=".json" onchange="importSeeds(this.files[0])">
 ${communitySeeds.length?btn('清空社区记录','clearSeeds()'):''}</div>
 <small>${tr('导出包含当前构建下全部本地配对的物种、性别、种子、日志毛色和构建号，不含账号、时间、地图、分数或照片。')} ${tr("只接受同构建样本。社区数据单独展示，不能用于标本映射或提高本地支持度。")}</small>
 ${labMessage?'<p role="status">'+esc(labMessage)+'</p>':''}</section>`
}
function renderPairs(c,r){
 const shared=labSource==='shared'
 M.hidden=shared
 const source=(shared?sharedRows():research.samples).filter(x=>(shared||M.value==='*'||M.value==x.map)&&(S.value==='*'||S.value===x.name)&&(!g||g===x.sex))
 const colors=[...new Set(source.map(x=>x.pred))]
 if(!colors.includes(labColor))labColor=''
 const items=source.filter(x=>!labColor||labColor===x.pred)
 const valid=items.filter(x=>!x.conflict),ok=valid.filter(x=>x.pred===x.actual).length
 const type=x=>x.conflict?'conflict':x.pred===x.actual?'ok':'diff'
 const marks={ok:'吻合',diff:'有出入',conflict:'种子冲突'}
 const lines=items.filter(x=>!labFilter||type(x)===labFilter)
 c.innerHTML=['local','shared'].map((v,i)=>btn(i?'社区参考':'本地配对',"labSource='"+v+"';labFilter=labColor='';M.value='*';options();show()",shared===!!i)).join('')+
 '<select id="labColor" aria-label="预测毛色" onchange="labColor=this.value;show()">'+opt('','全部预测毛色')+colors.map(k=>opt(k,coatLabel(source.find(x=>x.pred===k).name,k))).join('')+'</select>'
 $('labColor').value=labColor
 const groups=new Map()
 for(const x of valid){
  const k=coatKey(x)
  if(!groups.has(k))groups.set(k,{x,count:0,ok:0})
  const group=groups.get(k)
  group.count++;group.ok+=Number(x.pred===x.actual)
 }
 const summary=[...groups.values()].sort((a,b)=>b.count-a.count).map(({x,count,ok})=>
  [cn(x.name),sex(x.sex),coatLabel(x.name,x.pred),count,ok,count-ok,'<progress max="'+count+'" value="'+ok+'"></progress> '+rate(ok,count)])
 const all=lines.slice(page*30,page*30+30).map(x=>[
  '<span class="'+(type(x)==='ok'?'gain':'loss')+'">'+tr(marks[type(x)])+'</span>',cn(x.name),sex(x.sex),coatLabel(x.name,x.pred),coatLabel(x.name,x.actual),x.seed,
  ...shared?[]:[mapName(x.map),x.score.toFixed(6),x.before,x.time,x.after]])
 const pages=Math.max(1,Math.ceil(lines.length/30))
 r.innerHTML=(!buildKnown?'<p class="loss">未识别 Steam '+tr("构建")+'，以下配对仅供排查，暂不参与仪表盘验证或分享。</p>':'')+
 cards([[tr('有效配对'),valid.length],['预测吻合',ok],['预测有出入',valid.length-ok],['样本吻合率',rate(ok,valid.length)],...(shared?[[tr('冲突记录'),items.length-valid.length]]:[])])+
 '<section class="box"><h2>'+tr("按预测毛色核对")+'</h2><small>'+(shared?tr('社区样本来自其他玩家，真实性未经验证。同一种子出现不同毛色时，不计入统计。'):tr('仪表盘按同物种、同性别、同预测毛色汇总当前构建的所有地图样本。'))+' '+tr("样本吻合率只描述已有配对，无法代表下一只猎物的准确率。")+'</small>'+
 (summary.length?table('物种 性别 预测毛色 配对数 吻合 有出入 样本吻合率',summary):'<p class="muted">'+tr("暂无可统计的样本。")+''+(shared?'可在下方导入社区种子样本。':tr('猎获前后各点击一次「刷新存档」 可增加配对机会。'))+'</p>')+'</section>'+
 '<section class="box"><div class="row"><h2>'+tr("逐条核对")+' · '+lines.length+'</h2><select class="push" id="labFilter" aria-label="'+tr("配对结果")+'" onchange="labFilter=this.value;show()">'+opt('','全部结果')+Object.entries(marks).filter(([k])=>shared||k!=='conflict').map(([k,v])=>opt(k,v)).join('')+'</select></div>'+
 (all.length?table('核对结果 物种 性别 预测毛色 '+(shared?'分享毛色 种子':'日志毛色 种子 地图 战利品评分 猎获前快照 猎获时间 猎获后快照'),all):'<p>'+tr("暂无匹配记录。")+'</p>')+
 (pages>1?'<div class="row">'+btn('上一页','show(Math.max(0,page-1))')+(page+1)+' / '+pages+btn('下一页','show(Math.min('+(pages-1)+',page+1))')+'</div>':'')+'</section>'+labControls()
 $('labFilter').value=labFilter
}
