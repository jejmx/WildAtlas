const levelNames=['待核实','微不足道','小菜一碟','非常简单','简单','中等','困难','非常困难','神秘','传奇','珍稀'].map(tr)
const levels=[1,2,3,4,5,6,7,8,9,10,0]
let levelFilter='',levelMetric=9,levelTime=''
const levelName=i=>i?i+(isEnglish?' · ':'级 · ')+levelNames[i]:levelNames[0]
const deltaText=n=>n>0?'+'+n:String(n)
function levelOptions(id,value,action){
 const first=id==='levelFilter'?opt('','全部等级'):'<option value="" disabled '+(value===''?'selected':'')+'>'+tr("选择趋势等级")+'</option>'
 return '<select aria-label="'+tr(id==='levelFilter'?'筛选动物等级':'趋势等级')+'" id="'+id+'" onchange="'+action+'">'+first+
 levels.map(i=>'<option value="'+i+'" '+(String(i)===String(value)?'selected':'')+'>'+levelName(i)+'</option>').join('')+'</select>'
}
const levelHelp='<small class="lvHelp">'+tr("普通等级按社区体重分界估算，10 级按 Great One 标记识别。待核实计入总数，不分配等级。评分牌单独计算。")+'</small>'
function histogram(counts,action,active,previous=null){
 const total=counts.reduce((s,n)=>s+n,0),max=Math.max(1,...counts)
 return '<div class="lvChart">'+levels.map(i=>{
  const n=counts[i],change=previous?n-previous[i]:null
  const label=i?i+(isEnglish?'':'级'):tr('待核实'),percent=total?100*n/total:0
  return `<button type="button" class="lvCol" aria-pressed="${String(active)===String(i)}"
    aria-label="${levelName(i)}，${n} ${tr("只")}" title="${levelName(i)} · ${n} ${tr("只")} · ${percent.toFixed(1)}%" onclick="${action}(${i})">
    <strong>${fmt(n)}</strong><div class="lvTrack"><i style="height:${100*n/max}%"></i></div>
    <div>${label}</div><small>${percent.toFixed(1)}%</small>
    ${change===null?'':'<em class="'+(change>0?'gain':change<0?'loss':'')+'">'+deltaText(change)+'</em>'}
   </button>`
 }).join('')+'</div>'
}
function chooseLevel(i){
 levelFilter=levelFilter===String(i)?'':String(i)
 show()
}
function trendLevel(i){levelMetric=i;metric=7;show()}
function distributionCard(base){
 const counts=Array(11).fill(0)
 for(const x of base)counts[x[9]]++
 return '<section class="box"><div class="row"><h2>'+tr("等级分布")+'</h2><small class="push">'+(levelFilter===''?'':tr('等级筛选前'))+''+tr('共')+' '+fmt(base.length)+' '+tr("只")+' · '+tr("点击柱形筛选，再次点击取消")+'</small></div>'+
 histogram(counts,'chooseLevel',levelFilter)+levelHelp+'</section>'
}
function timelinePoints(match){
 return H.filter(x=>x[0]==M.value).map(([m,time,stats])=>{
  const items=stats.filter(y=>match([m,...y]))
  const sums=[2,3,4,5,6].map(i=>items.reduce((a,y)=>a+y[i],0))
  const available=stats.length&&stats.every(y=>Array.isArray(y[7])&&y[7].length===11)
  const counts=available?Array.from({length:11},(_,i)=>items.reduce((s,y)=>s+y[7][i],0)):null
  return {time,sums,counts}
 })
}
function timeLineGraph(points,compact=false){
 const good=points.filter(p=>p.value!=null)
 if(!good.length)return '<p class="muted">'+tr("没有可用于绘图的快照")+'。</p>'
 const vals=good.map(p=>p.value),lo=Math.min(...vals),hi=Math.max(...vals)
 const width=Math.max(255,compact?360:Math.min(760,document.querySelector('main').clientWidth-40),Math.min(points.length*86,10000)),step=(width-120)/Math.max(1,points.length-1)
 let marks='',prev=null
 points.forEach(({time,value},i)=>{
  const x=points.length===1?width/2:60+i*step
  const label=step>=80||(points.length-1-i)%Math.ceil(80/step)===0
  if(label)marks+='<text x="'+x+'" y="173">'+time.slice(5,10)+'</text><text x="'+x+'" y="190">'+time.slice(11)+'</text>'
  if(value==null){
   if(label)marks+='<text x="'+x+'" y="92" fill="#89978b">—</text>'
   prev=null;return
  }
  const y=hi===lo?86:141-108*(value-lo)/(hi-lo)
  if(prev)marks+='<line x1="'+prev.x+'" y1="'+prev.y+'" x2="'+x+'" y2="'+y+'" stroke="#37816c" stroke-width="2.5"/>'
  marks+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#156554"><title>'+time+' · '+value+' '+tr("只")+'</title></circle>'
  if(label)marks+='<text x="'+x+'" y="'+(y-13)+'" fill="#174e43" font-weight="bold">'+value+'</text>'
  prev={x,y}
 })
 return '<div class="scroll timeGraph"><svg width="'+width+'" viewBox="0 0 '+width+' 204" text-anchor="middle" font-size="12" fill="#64786e">'+marks+'</svg></div>'
}
function timelineSections(match,intervals,stats,overview){
 const titles=['总数','钻石','黄金','Great One','特殊毛色候选','等级变化','高等级','低等级','最高普通等级','稀有毛色候选']
 const controls=targetSelect('managerRange','全部历史',{1:'最近 1 段',3:'最近 3 段',10:'最近 10 段'},managerRange,'managerRange=this.value;levelTime=String();show()')+
 titles.map((x,i)=>btn(x,'metric='+(i+2)+';show()',metric===i+2)).join('')+
 levelOptions('levelMetric',metric===7?levelMetric:'','trendLevel(+this.value)')
 const allPoints=timelinePoints(match)
 const points=managerRange?(intervals.length?allPoints.filter(p=>p.time>=intervals[0].start&&p.time<=intervals.at(-1).end):allPoints.slice(-Number(managerRange)-1)):allPoints
 const title=metric===7?levelName(levelMetric):tr(titles[metric-2])
 const field=['high','low','max','rare'][metric-8]
 let values=points.map(p=>({...p,value:metric===7?p.counts?.[levelMetric]:p.sums[metric-2]}))
 if(field){
  values=[]
  if(stats&&!stats.rollback&&!stats.ambiguous){
   let value=overview(A.filter(match))[field]
   values.push({time:stats.now,value})
   for(const p of intervals.slice().reverse()){
    if(p.alert||p.excluded)break
    for(const x of p.events.filter(match))value-=x[10]*overview([x])[field]
    values.push({time:p.start,value})
   }
   values.reverse()
  }
 }
 const valid=values.filter(p=>p.value!=null),recent=valid.at(-1)
 const history=points.filter(p=>p.counts),missing=points.length-history.length
 const selected=history.findIndex(p=>p.time===levelTime)
 const index=selected<0?history.length-1:selected,focus=history[index],previous=history[index-1]
 const delta=valid.length>1?deltaText(recent.value-valid[0].value):'—'
 const selector='<select aria-label="'+tr('等级分布快照')+'"  id="levelTime" onchange="levelTime=this.value;show()">'+history.slice().reverse().map(p=>'<option '+(focus===p?'selected':'')+'>'+p.time+'</option>').join('')+'</select>'
 const label=(S.value==='*'?tr('全部物种'):cn(S.value))+' · '+(g?sex(g):tr('全部性别'))
 let prior=null
 const matrix=points.map(p=>{
  const row=[p.time,...p.sums,...levels.map(l=>{
   if(!p.counts)return '—'
   let d=prior?p.counts[l]-prior.counts[l]:0
   return p.counts[l]+(d?' <small class="'+(d>0?'gain':'loss')+'">'+deltaText(d)+'</small>':'')
  })]
  if(p.counts)prior=p
  return row
 }).reverse()
 const graph='<section class="box"><div class="row"><h2>'+tr("种群时间轴")+' · '+title+'</h2><small class="push">'+label+'</small></div>'+
 '<small>'+tr("最近可用值")+' '+(recent?.value??'—')+'　'+tr('较起点')+' '+delta+'　'+tr('可用快照')+' '+valid.length+(isEnglish?'':' 份')+'</small>'+timeLineGraph(values)+
 '<small>'+(field?tr('只显示从当前种群向前可连续还原的区间，异常处停止。'):tr('横向按快照顺序排列，缺少等级数据时曲线断开。'))+' '+tr('特殊毛色按旧版单项权重统计，稀有毛色按新版分类统计。')+'</small></section>'
 const distribution='<section class="box"><div class="row"><h2>'+tr("等级分布")+' · '+label+'</h2>'+(focus?selector:'')+'</div>'+
 (focus?histogram(focus.counts,'trendLevel',metric===7?levelMetric:'',previous?.counts)+
 '<small>'+tr("点击等级查看趋势。")+''+(previous?uiMessage('柱下增减与 {0} 比较。',previous.time):tr('这是最早有等级明细的快照。'))+'</small>':'<p>'+tr("尚无等级明细")+'。</p>')+levelHelp+'</section>'
 const historyTable='<details class="box historyFold"><summary>'+tr("历史明细")+' · '+tr("奖牌与各等级数量")+'（'+points.length+(isEnglish?'':' 份')+'）</summary><small>'+tr("等级增减与上一份有明细的快照比较。")+''+(missing?'其中 '+missing+' 份仅保留汇总，缺失值用 — 标记。':'')+'</small>'+
 table('快照时间 总数 钻石 黄金 Great-One 特殊毛色候选 '+levels.map(i=>i?i+(isEnglish?'':'级'):tr('待核实')).join(' '),matrix)+'</details>'
 return {controls,graph,distribution,historyTable}
}
