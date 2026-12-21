const tierNames={normal:'普通',uncommon:'不常见',rare:'稀有',very:'极稀有',special:'特殊外观',go:'Great One 专属',unknown:'待核实'}
const gradeKeys=['','BRONZE','SILVER_MEDAL','GOLD_MEDAL','DIAMOND']
const coatId=(n,k)=>n+'/'+(k==='BRONZE'?'COAT_BRONZE':k)
const tierIndex=new Map(),targetCache=new WeakMap()
for(const [name,blocks] of Object.entries(research.tables)){
 const n=speciesKey(name)
 for(const [gender,block] of Object.entries(blocks)){
  const sums=new Map()
  for(const [f,w] of block.entries)sums.set(F[f],(sums.get(F[f])||0)+w)
  for(const [k,w] of sums){
   const code=rarities.bySpecies[n]?.[k]?.[gender]
   const tier=code===2?(w*1000<=block.total?'very':'rare'):['normal','uncommon','rare','special'][code]||'unknown'
   tierIndex.set(coatGroup(name,gender,k),tier)
  }
 }
}
function tileTier(n,k){ if(state.desk84 && typeof deskTier84 === "function" && deskTier84(n,k))return deskTier84(n,k);
 if(k.startsWith('FABLED_'))return tierNames.go
 const rows=Object.entries(rarities.bySpecies[n]?.[k]||{})
 const ns=Object.keys(aliases).filter(name=>speciesKey(name)===n)
 const labels=rows.map(([g,v])=>{
  const tiers=new Set(ns.map(name=>tierIndex.get(coatGroup(name,g,k))).filter(Boolean))
  return tierNames[tiers.size===1?[...tiers][0]:['normal','uncommon','rare','special'][v]]||'待核实'
 })
 return new Set(labels).size<2?labels[0]||'待核实':labels.map((t,i)=>(rows[i][0]==1?'雄':'雌')+' '+t).join(' / ')
}
function target(x){
 if(targetCache.has(x))return targetCache.get(x)
 const n=speciesKey(x[1]),k=F[x[6]],proof=coatProof(x)
 const tier=x[3]===5?'go':tierIndex.get(coatGroup(x[1],x[2],k))||'unknown'
 const usable=D[n]&&tier!=='go'&&tier!=='unknown'&&['none','supported'].includes(proof)
 const item={tier,coat:usable?coatId(n,k):'',grade:D[n]&&gradeKeys[x[3]]?n+'/'+gradeKeys[x[3]]:'',rare:tier==='rare'||tier==='very'}
 targetCache.set(x,item)
 return item
}
let need='',tierPick='',planKind='',planMaps=false
const missing=id=>!!id&&!state.done[id]
function targetMatch(x,choice=need){
 const t=target(x),c=missing(t.coat),m=missing(t.grade)
 switch(choice){
 case 'any':return c||m
 case 'coat':return c
 case 'rank':return m
 case 'diamond':return m&&x[3]===4
 case 'rare':return c&&t.rare
 case 'both':return c&&m
 case 'super':return t.rare&&x[3]===4
 default:return true
 }
}
const needNames={any:'全部未完成目标',coat:'未收藏毛色',rank:'未完成评级',diamond:'未完成钻石',rare:'未收藏稀有毛色',both:'毛色和评级均缺',super:'超级稀有候选'}
function targetSelect(id,first,items,value,action){
 return '<select id="'+id+'" aria-label="'+tr(first)+'" onchange="'+action+'"><option value="">'+tr(first)+'</option>'+Object.entries(items).map(([k,t])=>'<option value="'+k+'" '+(value===k?'selected':'')+'>'+tr(t)+'</option>').join('')+'</select>'
}
function targetControls(){
 return targetSelect('need','全部收藏状态',needNames,need,'need=this.value;show()')+
 targetSelect('tierPick','全部稀有度',{high:'稀有及极稀有',...tierNames},tierPick,'tierPick=this.value;show()')+
 btn('收藏机会','openPlan()')
}
let returnTarget=null
function returnButton(){
 return returnTarget?btn('返回筛选结果','backToTargets()'):''
}
function backToTargets(){
 if(!returnTarget)return
 const prev=returnTarget
 returnTarget=null
 tab=prev.tab;g=prev.g;options();M.value=prev.map;options();S.value=prev.species
 show(prev.page)
 window.scrollTo(0,prev.y)
}
function jumpGoal(id){
 returnTarget={tab,g,page,map:M.value,species:S.value,y:window.scrollY}
 const [n]=id.split('/')
 tab=1;album=true;shelf=2;animal=n;albumMap=lookup=scope=filter=sexFilter=''
 options();show()
 const tile=document.querySelector('[data-photo="'+id+'"]')?.closest('.tile')
 if(tile){tile.classList.add('focusGoal');tile.scrollIntoView({block:'center'});tile.querySelector('input[type=checkbox]').focus({preventScroll:true})}
}
function links(x,kind=''){
 const t=target(x),items=[]
 if(missing(t.coat)&&!['rank','diamond'].includes(kind))items.push(btn(tr('缺 ')+furLabel(x,6),"jumpGoal('"+t.coat+"')"))
 if(missing(t.grade)&&!['coat','rare'].includes(kind))items.push(btn(tr('缺 ')+med[x[3]],"jumpGoal('"+t.grade+"')"))
 return items.join(' ')||'—'
}
function openPlan(){
 tab=4;planMaps="trip";planKind='';g=0;options();M.value='*';options();S.value='*';show();window.scrollTo(0,0)
}
function mapPlan(m){
 M.value=String(m);planMaps=false;options();show();window.scrollTo(0,0)
}
function priority(x,kind){
 const t=target(x),c=missing(t.coat)&&!['rank','diamond'].includes(kind),m=missing(t.grade)&&!['coat','rare'].includes(kind)
 return (m&&x[3]===4?100:0)+(c?({very:80,rare:65,uncommon:20}[t.tier]||5):0)+(m?x[3]:0)+(c&&m?10:0)
}
function originalPlan(c,r,match){
 M.hidden=planMaps
 c.innerHTML=btn('猎物推荐','planMaps=false;show()',!planMaps)+btn('地图对比','planMaps=true;M.value=String.fromCharCode(42);options();show()',planMaps)+
 targetSelect('planKind','全部未完成目标',Object.fromEntries(Object.entries(needNames).filter(([k])=>!['any','super'].includes(k))),planKind,'planKind=this.value;show()')
 const groups=new Map(),allC=new Set(),allG=new Set(),found=[]
 for(const x of A){
  if(!match(x))continue
  const m=x[0],n=speciesKey(x[1])
  if(!groups.has(m))groups.set(m,{m,coats:new Set(),grades:new Set(),species:new Set(),count:0,diamonds:0})
  const row=groups.get(m)
  if(D[n])row.species.add(n)
  if(!targetMatch(x,planKind||'any'))continue
  const t=target(x)
  if(missing(t.coat)&&!['rank','diamond'].includes(planKind)){row.coats.add(t.coat);allC.add(t.coat)}
  if(missing(t.grade)&&!['coat','rare'].includes(planKind)){row.grades.add(t.grade);allG.add(t.grade)}
  row.count++;row.diamonds+=Number(x[3]===4)
  found.push(x)
 }
 const size=v=>v.coats.size+v.grades.size
 const ordered=[...groups.values()].sort((a,b)=>size(b)-size(a)||b.diamonds-a.diamonds||a.m-b.m)
 const heading=cards([['可补清单项',allC.size+allG.size],['未收藏毛色',allC.size],['未完成评级',allG.size],['匹配个体',found.length]])
 const help='<details class="planHelp"><summary>'+tr('推荐和稀有度怎么算？')+'</summary>'+tr('同一物种的同一毛色或评级跨地图计一次，青铜到钻石按评分线分别匹配。只读取手动勾选进度。预测与图鉴不符、样本有出入或未知的毛色不参与推荐。旧快照建议先刷新核实。')+'<br>'+tr('毛色按 ')+'<a href="'+rarities.source+'">COTW Companion</a>'+tr(' 的物种、性别分类，稀有组内同色合计权重 ≤ 0.1% 的标为极稀有。超级稀有候选为钻石评分且毛色稀有或极稀有。以上均为社区参考。仪表盘和时间轴的特殊毛色候选仍沿用单项权重低于 0.3% 的旧口径。')+'</details>'
 if(planMaps){
  const rows=ordered.map(v=>{
   const ids=[...v.species].flatMap(n=>Object.keys(D[n]).filter(k=>!g||D[n][k].includes(g)).map(k=>coatId(n,k)))
   return [btn(mapName(v.m),'mapPlan('+v.m+')'),ids.filter(id=>state.done[id]).length+' / '+ids.length,size(v),v.coats.size,v.grades.size,v.diamonds,v.count,research.currentMaps.includes(v.m)?tr('本次更新后'):tr('版本待核')]
  })
  r.innerHTML=heading+'<section class="box"><h2>'+tr("地图对比")+'</h2><p>'+tr('按可补项数排序。毛色进度按该地图快照中出现的物种计算，点击地图查看匹配个体。')+'</p>'+table('地图 毛色进度 可补项 毛色 评级 钻石个体 匹配个体 快照',rows)+help+'</section>'
  return
 }
 found.sort((a,b)=>priority(b,planKind)-priority(a,planKind)||b[4]-a[4])
 const pages=Math.max(1,Math.ceil(found.length/25))
 page=Math.min(page,pages-1)
 const rows=found.slice(page*25,page*25+25).map(x=>[watchButton(x),cn(x[1]),links(x,planKind),mapName(x[0])+(research.currentMaps.includes(x[0])?'':' · '+tr('版本待核')),sex(x[2]),levelName(x[9]),tag(x[3]),x[4].toFixed(4),furLabel(x,6),tr(tierNames[target(x).tier]),proofDetail(x),x[8]])
 r.innerHTML=heading+'<section class="box"><h2>'+tr('值得关注的猎物')+'</h2><p>'+tr('优先展示缺少的钻石和稀有毛色。点击缺少的项目定位到收藏清单，猎获后手动勾选。')+'</p>'+help+
 (found.length?table('关注 物种 收藏目标 地图 性别 等级 评分牌 评分 预测毛色 稀有度 依据 种子',rows)+'<div class="row">'+btn('上一页','show(Math.max(0,page-1))')+(page+1)+' / '+pages+btn('下一页','show(Math.min('+ (pages-1)+',page+1))')+'</div>':'<p>'+tr('当前条件下没有可补目标。')+'</p>')+'</section>'
}

function displayTier(n,k){
 const value=tileTier(n,k)
 if(!isEnglish)return value
 return value.split(' / ').map(part=>part.replace(/^(雄|雌) (.+)$/,(_,sex,tier)=>tr(sex)+' '+tr(tier))).map(tr).join(' / ')
}
