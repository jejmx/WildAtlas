const refreshKey='atlas-refresh-'+profile
const refreshBtn=$('refreshSave'),refreshMsg=$('refreshMsg')
function stateBeforeRefresh(){
 return {map:M.value,species:S.value,y:scrollY,tab,g,medals:[...ms],rare,q,page,order,kind,waterOnly,missionMap,missionKind,missionStatus,missionId,missionQuery,steamFilter,steamSort,steamQuery,steamChoice,metric,mode,color,album,animal,filter,scope,lookup,sexFilter,bookAnimal,bookTier,albumMap,shelf,wallGroup,wallProgress,pbSpecies,pbFilter,pbOnly,levelFilter,levelMetric,levelTime,proofFilter,labFilter,labColor,labSource,labMode,deskMode,dn,df,dg,dgo,dnatural,fieldMode,fieldFilter,fieldMap,fieldSex,fieldSpecies,fieldShared,fieldNatural,need,tierPick,planKind,tripLimit,tripFocus,tripProof,planMaps,trackMode,periodKey,huntMode,huntQuery,ecoMode,ecoMetric,ecoPair,managerRange,huntPeriod:huntPeriod&&[huntPeriod.start,huntPeriod.end],time:Date.now()}
}
let pendingWelcome=null
function startAtlas(){
 let x
 try{x=JSON.parse(sessionStorage.getItem(refreshKey));sessionStorage.removeItem(refreshKey)}catch{}
 if(!x||Date.now()-x.time>60000){options();show();return}
 if(x.languageChange)pendingWelcome=x.welcome||null
 restoreView89(x,!x.languageChange)
}
function restoreView89(x,refreshed=false){
 try{
  ;({tab,g,rare,q,page,order,kind,waterOnly,missionMap,missionKind,missionStatus,missionId,missionQuery,steamFilter,steamSort,steamQuery,steamChoice,metric,mode,color,album,animal,filter,scope,lookup,sexFilter,bookAnimal,bookTier,albumMap,shelf,wallGroup,wallProgress,pbSpecies,pbFilter,pbOnly,levelFilter,levelMetric,levelTime,proofFilter,labFilter,labColor,labSource,labMode,deskMode,dn,df,dg,dgo,dnatural,fieldMode,fieldFilter,fieldMap,fieldSex,fieldSpecies,fieldShared,fieldNatural,need,tierPick,planKind,tripLimit,tripFocus,tripProof,planMaps,trackMode,periodKey,huntMode,huntQuery,ecoMode,ecoMetric,ecoPair,managerRange}=x)
  ms=new Set(x.medals)
  options()
  if([...M.options].some(o=>o.value===x.map))M.value=x.map
  options()
  if([...S.options].some(o=>o.value===x.species))S.value=x.species
  if(x.huntPeriod)huntPeriod=tracking[x.map]?.periods.find(p=>p.start===x.huntPeriod[0]&&p.end===x.huntPeriod[1])||null
  show(page)
  requestAnimationFrame(()=>scrollTo(0,x.y))
  if(refreshed)refreshMsg.textContent=tr('已读取存档')+' · '+new Date().toLocaleTimeString(document.documentElement.lang,{hour12:false})
 }catch{location.reload()}
}
const glyphs=[
'M3 20V9h4v11zm7 0V4h4v16zm7 0V12h4v8z',
'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
'M3 3v18h18M6 16l5-6 4 3 6-9',
'M9 3h6M10 3v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
'M12 2v5m0 10v5M2 12h5m10 0h5M12 4a8 8 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0',
'M5 4h14v17H5zM9 2v4m6-4v4M9 11h6m-6 5h4',
'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
'M12 21l-6-8 6-6 6 6zM8 15L3 9V3m13 12 5-6V3M6 12l1-7m11 7-1-7M3 9l-2-3m20 3 2-3']
function glyph(i){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i]+'"/></svg>'}
tabs.push('首页','物种百科','种群提醒','设置与数据','资料管理','研究中心','任务图鉴','Steam 成就')
const zhTabs=tabs.slice()
if(isEnglish)tabs.forEach((t,i)=>tabs[i]=tr(t))
tab=7
const sidebar=$('nav')
document.querySelector('header strong').remove()
document.body.insertAdjacentHTML('afterbegin','<aside><div class="logo">'+glyph(8)+'<div>'+tr('荒野图鉴')+'<small>'+(isEnglish?'FIELD GUIDE':'WILD ATLAS')+'</small></div></div><div id="railEnd"><small>●　'+tr('只读存档')+'</small><small>'+tr("桌面版")+'　v1.2.0</small></div></aside>')
$('railEnd').before(sidebar)
document.querySelector('header').insertAdjacentHTML('afterbegin','<div id="heading"></div>')
$('heading').append($('title'),$('date'))
$('filters').parentElement.id='filterBox'
function desktopNav(){
 sidebar.innerHTML=[[7,''],[0,'种群观察'],[2],[5],[1,'狩猎手册'],[4],[6],[13],[14],[8],[12,'研究'],[3],[11],[9,'系统'],[10]].map(([i,title])=>
 (title?'<small>'+tr(title)+'</small>':'')+'<button data-tab="'+i+'" class="'+(i===tab?'on':'')+'" aria-pressed="'+(i===tab)+'" title="'+tabs[i]+'" onclick="uiNav('+i+')">'+glyph(i===14?6:i===13?4:i===12?3:i===11?6:i===8?1:i===9?4:i===10?5:i)+'<span>'+tabs[i]+(i===12&&fieldUnread()?' · '+fieldUnread():'')+(i===9&&unreadCount()?' · '+unreadCount():'')+'</span></button>').join('')
 document.body.dataset.tab=tab
 $('filterBox').hidden=tab>=7
}
function visit(i,m='*',sp='*'){
 tab=i;waterOnly=false;huntPeriod=null;huntMode=huntQuery=periodKey=trackMode=planKind='';planMaps=i===4?"trip":false
 if(i===1){album=true;shelf=0;albumMap=lookup=filter=scope=sexFilter=''}
 options();M.value=i===2&&m==='*'?String(latestMap):String(m)
 options();S.value=sp;g=0;levelFilter=proofFilter=need=tierPick=q='';rare=false;ms.clear()
 show();window.scrollTo(0,0)
}
const bookData=/*REF_bookData*/
const extraLimits=/*REF_extraLimits*/
let deskMode=0,dn='GRAY_WOLF',df='',dg=0,dgo=false,dnatural=false
const dscope='build_'+research.build, dstatus=['尚未核实','社区参考','实测支持','游戏内确认','存在争议']
const dd=(state.desk84??={})[dscope]??={log:[],notes:{},targets:{}}
const [dh,deskLimits,dmin]=research.desk, dbase={},dnow=new Map()
const dnames=n=>Object.keys(aliases).filter(a=>speciesKey(a)===n)
for(const n of Object.keys(D)){
 const ns=dnames(n),b=bookData[n]||[],ids=Object.keys(dh).filter(i=>ns.includes(dh[i])).map(i=>(+i).toString(16).toUpperCase().padStart(8,'0'))
 const bounds=ids.map(i=>deskLimits[i]?.[1]).find(a=>a?.length)||[]
 const fields=dbase[n]={zh:zhNames[n],en:english(n),hash:ids.join(', '),cls:b[2],male:[dmin[n]?.[0],b[3]].join(', '),female:[dmin[n]?.[1],b[4]].join(', '),cap:bounds.length+1>1?bounds.length+1:b[1],bounds:bounds.join(', '),score:(ns.map(a=>R[a]?.[1]).find(Boolean)||extraLimits[n]||[]).join(', '),maps:(distribution[n]||[]).join(', ')}
 for(const k of Object.keys(D[n])){
  fields['label/'+k]=zhFurs[k]||k
  fields['sex/'+k]=D[n][k]
  if(!k.startsWith('FABLED_'))fields['tier/'+k]='默认'
 }
}
const dget=(n,k)=>dnow.get(n+'/'+k)?.v??dbase[n]?.[k]
function deskLabel(a,k){return globalThis.labels84?.get(speciesKey(a)+'/label/'+k)?.v}
function deskTier84(n,k){return tierNames[globalThis.labels84?.get(n+'/tier/'+k)?.v]}
globalThis.labels84=dnow
const nums=v=>String(v).split(/[,， ]+/).map(Number)
function dvalid(x){
 if(!x||typeof x.n!=='string'||!Object.hasOwn(dbase,x.n)||typeof x.k!=='string'||!Object.hasOwn(dbase[x.n],x.k)||!dstatus.includes(x.status)||typeof x.src!=='string'||!x.src.trim()||x.src.length>150||typeof x.date!=='string'||x.date.length>40)return false
 const {k,v}=x
 if(v===null)return true
 if(typeof v!=='string'||!v.trim()||v.length>200)return false
 if(k==='hash')return /^[A-F0-9]{8}(, *[A-F0-9]{8})*$/i.test(v)
 if(k.startsWith('sex/'))return ['1','2','12'].includes(v)
 if(k.startsWith('tier/'))return ['normal','uncommon','rare','very','special','unknown'].includes(v)
 if(['zh','en'].includes(k)||k.startsWith('label/'))return /^[\p{L}\p{N} ()·（）.、_-]+$/u.test(v)
 if(!/^\d+(\.\d+)?([,， ]+\d+(\.\d+)?)*$/.test(v))return false
 const a=nums(v)
 if(k==='maps')return a.every(i=>Object.hasOwn(maps,i))&&new Set(a).size===a.length
 if(k==='cls'||k==='cap')return a.length===1&&Number.isInteger(+v)&&+v>0&&+v<=9
 return a.length>0&&a.length<=8&&(k==='bounds'||a.length===(k==='score'?3:2))&&a.every((t,i)=>t>0&&t<1e7&&(!i||t>a[i-1]))
}
function dindex(log){
 const m=new Map()
 for(const x of log){
  if(!dvalid(x))throw Error('资料格式有误，请检查数值顺序、名称或来源。')
  const key=x.n+'/'+x.k
  if(x.v===null)m.delete(key);else m.set(key,x)
 }
 for(const n of Object.keys(dbase)){
  const cap=m.get(n+'/cap'),b=m.get(n+'/bounds')?.v??dbase[n].bounds
  if(cap&&b&&+cap.v!==nums(b).length+1)throw Error('最高等级需与分界数量一致，请先恢复最高等级。')
 }
 return m
}
for(const [key,x] of dindex(dd.log))dnow.set(key,x)
const dgrade=(s,lines)=>s<=0?0:1+lines.filter(t=>s>=t||s===Math.fround(t)).length
const destimate=(n,w)=>w>0&&dget(n,'bounds')?1+nums(dget(n,'bounds')).filter(t=>w>=t).length:0
for(const {n,k,v} of dnow.values()){
 const ns=dnames(n),b=bookData[n]??=[],c=k.split('/')[1]
 if(k==='zh')zhNames[n]=v
 if(isEnglish&&k==='en')names[n]=esc(v)
 if(k==='cls')b[2]=+v
 if(k==='male'||k==='female')b[k==='male'?3:4]=nums(v)[1]
 if(k==='maps')distribution[n]=nums(v)
 if(k==='score'){extraLimits[n]=nums(v);for(const a of ns)if(R[a])R[a][1]=nums(v)}
 if(k==='bounds'||k==='cap'){b[1]=k==='cap'?+v:nums(v).length+1;for(const a of ns)research.caps[a]=b[1]}
 if(k.startsWith('sex/'))D[n][c]=v
 if(k.startsWith('tier/'))for(const a of ns)for(const g of [1,2])tierIndex.set(coatGroup(a,g,c),v)
}
for(const x of A){
 const n=speciesKey(x[1]),c=F[x[6]]
 if(x[3]===5)continue
 if(dnow.has(n+'/score'))x[3]=dgrade(x[10],R[x[1]]?.[1]||nums(dget(n,'score')))
 if(dnow.has(n+'/bounds')&&x[9])x[9]=destimate(n,x[11])
 if(dnow.has(n+'/tier/'+c))x[7]=+['rare','very'].includes(dget(n,'tier/'+c))
}
for(const x of B)if(x[3]!==5&&dnow.has(speciesKey(x[1])+'/score'))x[3]=dgrade(x[18],nums(dget(speciesKey(x[1]),'score')))
for(const h of hunts){
 const n=speciesKey(h.name)
 if(dnow.has(n+'/score')&&h.rank!==5)h.rank=dgrade(h.rawScore,nums(dget(n,'score')))
 if(dnow.has(n+'/sex/'+h.actual))h.valid=!h.sex||D[n][h.actual].includes(h.sex)
}
function deskMerge(o){
 const v=o.desk84?.[dscope]
 if(!v||!Array.isArray(v.log))return
 try{
  dindex(v.log)
  const missing=v.log.filter(x=>!dd.log.some(y=>y.n===x.n&&y.k===x.k))
  dindex([...dd.log,...missing]);dd.log.push(...missing)
  for(const h of hunts)if(v.notes?.[h.id]&&dok(h,v.notes[h.id]))dd.notes[h.id]??=v.notes[h.id]
  for(const [key,t] of Object.entries(v.targets||{}))if(t===true&&key.startsWith('['))dd.targets[key]=true
  fieldMerge(v.field)
  if(missing.length)alert(tr('资料已合并，刷新后应用。'))
 }catch{alert(tr('备份中的资料格式异常，已跳过。'))}
}
function dsave(log){
 try{dindex(log);const prev=dd.log;dd.log=log
 try{localStorage.setItem(cache,JSON.stringify(state))}catch(e){dd.log=prev;throw e}
 sessionStorage.setItem('deskReturn',dn);location.reload()
 }catch(e){alert(e.message)}
}
function deskResume(){let n=sessionStorage.getItem('deskReturn');if(Object.hasOwn(dbase,n)){sessionStorage.removeItem('deskReturn');dn=n;visit(11)}}
function dxport(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,build:research.build,log:dd.log})],{type:'application/json'}))
 a.download='资料修订-'+research.build+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function dimport(file){
 if(!file)return
 try{const x=JSON.parse(await file.text())
 if(x.version!==1||x.build!==research.build||!Array.isArray(x.log))throw Error('格式或游戏版本不匹配')
 const m=dindex(x.log),newItems=[...m].filter(([k])=>!dnow.has(k)).map(([,v])=>v)
 if(!newItems.length)return alert(tr('没有可合并的新资料。'))
 if(confirm('导入 '+newItems.length+' 项，跳过 '+(m.size-newItems.length)+' 项已有修订。'))dsave([...dd.log,...newItems])
 }catch(e){alert(e.message)}
}
const dfields={zh:'中文名',en:'英文名',hash:'物种编号 · HEX',cls:'猎物类别',male:'雄性体重范围 kg',female:'雌性体重范围 kg',cap:'普通最高等级',bounds:'等级分界 kg',score:'白银 / 黄金 / 钻石',maps:'分布地图编号'}
const dtitle=k=>dfields[k]||k.split('/')[1]+' · '+({label:'译名',sex:'性别',tier:'稀有度'})[k.split('/')[0]]
function dedit(k){
 const v=dget(dn,k),old=dnow.get(dn+'/'+k),d=document.createElement('dialog')
 const choices=k==='maps'?maps:k.startsWith('tier/')?Object.fromEntries(Object.entries(tierNames).filter(([i])=>i!=='go')):k.startsWith('sex/')?{1:'雄性',2:'雌性',12:'两性'}:null
 document.body.append(d);d.className='dedit'
 d.innerHTML='<h2>'+names[dn]+' · '+tr(dtitle(k))+'</h2><p>'+tr('参考值')+'　'+esc(dbase[dn][k]??'—')+'</p>'+(k==='maps'?Object.entries(maps).map(([i,m])=>'<label><input type=checkbox value="'+i+'" '+(String(v).split(/, */).includes(i)?'checked':'')+'>'+m+'</label>').join(''):choices?'<select id=dval>'+Object.entries(choices).map(([i,t])=>opt(i,t)).join('')+'</select>':'<input id=dval value="'+esc(v??'')+'">')+'<p>'+tr('核实状态与来源')+'</p><select id=dstat>'+dstatus.map(t=>opt(t,t)).join('')+'</select><input id=dsrc placeholder="'+tr('来源或核对依据')+'" maxlength=150 value="'+esc(old?.src||'')+'"><p>'+tr('保存后立即应用并重载。多项数值用英文逗号分隔。')+'</p><button id=dsure>'+tr('保存修订')+'</button> '+(old?'<button id=dreset>'+tr('恢复参考值')+'</button> ':'')+'<button onclick="this.closest(\'dialog\').close()">'+tr("取消")+'</button>'
 if(choices&&k!=='maps'&&Object.hasOwn(choices,v))$('dval').value=v
 if(old)$('dstat').value=old.status
 const save=reset=>dsave([...dd.log,{n:dn,k,v:reset?null:k==='maps'?[...d.querySelectorAll(':checked')].map(i=>i.value).join(', '):$('dval').value.trim(),status:$('dstat').value,src:reset?'恢复参考值':$('dsrc').value.trim(),date:new Date().toLocaleString()}])
 $('dsure').onclick=()=>save(false);if(old)$('dreset').onclick=()=>save(true)
 d.onclose=()=>d.remove();d.showModal()
}
const dbtn=k=>btn('修订',"dedit('"+k+"')",dnow.has(dn+'/'+k))
function drefs(){
 const n=dn,log=dd.log.filter(x=>x.n===n).reverse()
 const stat=k=>{let x=dnow.get(n+'/'+k);return x?x.status+' · '+esc(x.src):!dbase[n][k]?'尚未核实':k==='zh'?'本机译名库':k==='hash'||k==='bounds'?'社区参考 · Waypoint':'社区参考'}
 return '<section class="box"><div class="row"><h2>'+tr('物种资料')+'</h2>'+btn('导出全部修订','dxport()')+'<label class="file">'+tr('合并修订')+'<input hidden type=file accept=".json" onchange="dimport(this.files[0])"></label></div><p>'+tr('当前游戏版本')+' '+esc(research.build)+' · '+tr('个人修订优先于参考库。编号只作核对，历史快照保留采集时结果。等级从 1 开始，达到分界计入上一级。')+'</p>'+
 table('字段 当前值 核实状态与来源 操作',Object.keys(dfields).map(k=>[tr(dfields[k]),k==='maps'?'<div class=dwrap>'+distribution[n]?.map(mapName).join('、')+'</div>':k==='cap'?(dget(n,'bounds')?nums(dget(n,'bounds')).length+1:dget(n,'cap')||'—'):dget(n,k)||'—',tr(stat(k)),dbtn(k)]))+'</section>'+
 '<section class="box"><h2>'+tr('毛色与性别')+'</h2>'+table('中文名 英文名 性别 稀有度 修订项',Object.keys(D[n]).map(k=>[dget(n,'label/'+k),english(k),tr({1:'雄',2:'雌',12:'两性'}[D[n][k]]),displayTier(n,k),['label','sex',...isFabled(k)?[]:['tier']].map((a,i)=>dbtn(a+'/'+k).replace('>'+tr('修订')+'<','>'+tr(['译名','性别','稀有度'][i])+'<')).join(' ')]))+'</section>'+
 '<section class="box"><h2>'+tr('修订历史')+' · '+log.length+'</h2>'+table('时间 字段 值 状态 来源',log.map(x=>[esc(x.date),tr(dtitle(x.k)),esc(x.v??tr('恢复参考值')),tr(x.status),esc(x.src)]))+'</section>'
}
const dhunts=()=>hunts.filter(h=>speciesKey(h.name)===dn&&!deletedHunts.has(h.id))
const dkey=x=>JSON.stringify([x.map,x.name,x.sex,x.seed])
const purposeful=h=>dd.notes[h.id]?.purpose??!!(h.seed&&dd.targets[dkey(h)])
function dok(h,v){
 return v&&Number.isInteger(v.level)&&v.level>=0&&v.level<=10&&Number.isFinite(v.w)&&v.w>=0&&v.w<1e5&&[0,1,2].includes(v.g)&&typeof v.go==='boolean'&&typeof v.purpose==='boolean'&&typeof v.c==='string'&&(!v.c||Object.hasOwn(D[speciesKey(h.name)]||{},v.c))
}
function dnote(i){
 const h=hunts[i],v=dd.notes[h.id]||{},d=document.createElement('dialog')
 d.className='dedit';document.body.append(d)
 d.innerHTML='<h2>'+cn(h.name)+' · '+h.time+'</h2><p>'+tr("手动实测独立保存，原始记录保持不变。")+'</p>'+tr("实测等级")+'<input type=number id=dlev min=1 max=10 value="'+(v.level||'')+'">'+tr("体重")+' kg<input type=number id=dw min=0 step=any value="'+(v.w||'')+'"><select id=dg>'+opt(0,'未知性别')+opt(1,'雄性')+opt(2,'雌性')+'</select><select id=dc>'+opt('','未知毛色')+Object.keys(D[dn]).map(k=>opt(k,displayFur(dn,k))).join('')+'</select><label><input type=checkbox id=dgo> Great One</label><label><input type=checkbox id=dintent> '+tr("定向研究")+'</label><p><button id=ds>'+tr("保存实测")+'</button> <button id=dr>'+tr("清除实测")+'</button> <button onclick="this.closest(\'dialog\').close()">'+tr("取消")+'</button></p>'
 $('dg').value=v.g??h.sex;$('dc').value=v.c??(h.valid?h.actual:'');$('dgo').checked=v.go??(h.rank===5);$('dintent').checked=purposeful(h)
 const end=()=>{keep();d.close();show()}
 $('dr').onclick=()=>{delete dd.notes[h.id];end()}
 $('ds').onclick=()=>{
  const x={level:+$('dlev').value,w:+$('dw').value,g:+$('dg').value,c:$('dc').value,go:$('dgo').checked,purpose:$('dintent').checked}
  if(!dok(h,x)||x.c&&(x.g&&!D[dn][x.c].includes(x.g)||isFabled(x.c)!==x.go)||x.level&&(x.level===10)!==x.go)return alert(tr('请核对等级、性别、毛色及 Great One 标记。'))
  dd.notes[h.id]=x;end()
 }
 d.onclose=()=>d.remove();d.showModal()
}
function displayFur(n,k){return isEnglish&&k?englishTerm(k):dget(n,'label/'+k)}
function dcheck(){
 const lines=dget(dn,'score')?nums(dget(dn,'score')):[]
 const list=dhunts().map(h=>{
  const b=h.spec==null?null:B[h.spec],settle=b?4-b[9]:null,v=dd.notes[h.id],s=h.rawScore??h.score
  const go=h.rank===5||v?.go,rank=go?5:lines.length===3?dgrade(s,lines):h.rank
  const diff=settle!=null&&rank>=0&&rank!==settle,down=diff&&rank===settle+1&&!go
  const w=v?.w||b?.[5],level=go?10:destimate(dn,w),mismatch=!!(level&&v?.level&&level!==v.level)
  return {h,b,settle,v,w,level,rank,mismatch,down,diff,near:lines.some(t=>Math.abs(t-s)<=0.10000001),other:diff&&!(down&&b[17])}
 })
 const flags={all:'全部',near:'距评分线 ≤ 0.1',down:'低一级',other:'待解释差异',mismatch:'等级不符'}
 const rows=list.filter(x=>!df||df==='all'||x[df])
 return '<section class="box"><h2>'+tr("评分核对")+' · '+countLabel(list.length,'条猎获','harvest')+'</h2><p>'+tr("白银")+' / '+tr("黄金")+' / '+tr("钻石")+'　'+(lines.join('　 /　 ')||'待核实')+'　　 '+tr('等级分界 kg')+'　'+(dget(dn,'bounds')||'待核实')+'</p><div class="row">'+Object.entries(flags).map(([k,t])=>btn(tr(t)+' '+list.filter(x=>k==='all'||x[k]).length,"df='"+k+"';show()",k===(df||'all'))).join('')+'</div><p>'+tr("按原始浮点评分判定。仅关联标本显示结算牌，体重优先采用实测值。点击「实测」记录等级与定向研究。")+'</p>'+
 (rows.length?table('时间 评分 评分牌 结算 核对结果 kg 估算/实测 操作',rows.map(({h,b,settle,v,w,level,rank,mismatch,down,diff})=>[h.time,'<span title="'+h.rawScore+'">'+h.score+'</span>',tag(rank),b?tag(settle):'—',tr(down&&b[17]?'检定未通过':diff?down?'可能降级':'待解释':b?'一致':'—'),w||'—',(level||'—')+' / '+(v?.level||'—')+(mismatch?' ⚠':''),btn(purposeful(h)?'定向实测':tr('实测'),'dnote('+hunts.indexOf(h)+')',!!v)])):tr('暂无符合条件的猎获'))+'</section>'+rows.filter(x=>x.mismatch).map(x=>'<p>建议核对 '+x.w+' kg 附近的等级分界，估算 '+x.level+'，实测 '+x.v.level+'。</p>').join('')
}
let dtargets=[]
function dmark(i){
 if(fieldDB.tasks.some(t=>identity(t.row)===identity(dtargets[i])&&!t.cancel))return fieldGo(1)
 const x=dtargets[i],k=dkey({map:x[0],name:x[1],sex:x[2],seed:x[8]})
 if(dd.targets[k])delete dd.targets[k];else dd.targets[k]=true
 keep();show()
}
function dcoverage(){
 const buckets=new Map(),key=(g,c)=>g+'/'+c
 for(const [c,gs] of Object.entries(D[dn]))if(isFabled(c)===dgo)for(const g of gs)if(!dg||dg==g)buckets.set(key(g,c),{g:+g,c,p:0,a:0,m:0})
 let total=0,correct=0,planned=0
 for(const h of dhunts()){
  const v=dd.notes[h.id],g=v?.g||h.sex,c=v?.c||h.actual,a=buckets.get(key(g,c))
  if(!a||h.conflict||!dgo&&(v?.go||h.rank===5)||!dgo&&(!h.seed||!h.pred||h.sex!==g)||dgo&&!(v?.go||h.rank===5))continue
  if(purposeful(h)){planned++;if(dnatural)continue}
  a.a++;total++
  if(!dgo){
   const p=buckets.get(key(g,h.pred));if(p)p.p++
   if(c===h.pred){correct++;a.m++}
  }
 }
 const list=[...buckets.values()],missing=list.filter(b=>!b.a)
 const choices=new Map()
 if(!dgo)for(const x of A){
  if(fieldMap!==''&&x[0]!==+fieldMap||speciesKey(x[1])!==dn||!x[8]||x[3]===5||!research.currentMaps.includes(x[0])||!liveIndex.get(identity(x)))continue
  const c=F[x[6]],b=buckets.get(key(x[2],c));if(!b)continue
  const alt=activePack?.name===x[1]&&activePack.sex===x[2]?packGuess(activePack,x[8]):null
  const diff=alt&&alt!==c
  if(!diff&&b.a)continue
  const id=[x[2],c,alt].join('/')
  if(!choices.has(id)||choices.get(id).x[4]<x[4])choices.set(id,{x,c,alt,diff})
 }
 dtargets=[]
 const targets=[...choices.values()].sort((a,b)=>Number(!!b.diff)-Number(!!a.diff)).map(({x,c,alt,diff})=>{
  const i=dtargets.push(x)-1,on=dd.targets[JSON.stringify([x[0],x[1],x[2],x[8]])]
  return [mapName(x[0]),sex(x[2]),x[4],displayFur(dn,c),diff?tr('实验预测')+' '+displayFur(dn,alt):tr('缺实测'),watchButton(x),btn(fieldDB.tasks.some(t=>!t.cancel&&t.result.code!==5&&identity(t.row)===identity(x))?'任务详情':'建任务','fieldStart(dtargets['+i+'])',on)+(on&&!fieldDB.tasks.some(t=>!t.cancel&&identity(t.row)===identity(x))?btn('取消定向','dmark('+i+')'):''),btn('出猎计划','visit(4,'+x[0]+',dtargets['+i+'][1])')]
 })
 return '<div class="row">'+[tr('全部性别'),'雄性','雌性'].map((t,i)=>btn(t,'dg='+i+';show()',i===dg)).join('')+btn('普通','dgo=false;show()',!dgo)+btn('Great One','dgo=true;show()',dgo)+btn(tr('排除定向')+' · '+planned,'dnatural=!dnatural;show()',dnatural)+'</div>'+
 cards([[tr('已覆盖组合'),(list.length-missing.length)+' / '+list.length],[tr('实测记录'),total],[tr('缺少组合'),missing.length],[tr('样本内吻合率'),dgo?'—':rate(correct,total)]])+
 '<section class="box"><h2>'+tr("研究目标")+'</h2><p>'+tr("仅看当前地图快照。")+''+(fieldMap!==''?mapName(+fieldMap)+' '+btn('全部地图',"fieldMap='';show()"):'')+' '+tr("每种性别与预测组合推荐一只，优先显示实验规则分歧。定向标记会随种子与猎获配对。")+'</p>'+(targets.length?table('地图 性别 评分 内置预测 原因 追踪 用途 计划',targets):dgo?tr('Great One 只统计实测，不预测专属毛色。'):tr('暂无可定位的候选'))+'</section>'+
 '<section class="box"><h2>'+tr("毛色覆盖")+'</h2><p>'+tr("吻合率只代表已有配对，不能推断其他毛色。统计本机未删除的猎获，普通毛色要求种群配对。实测以手动核对优先，吻合率按预测次数计算。")+'</p>'+table('毛色 性别 预测 实测 吻合 吻合率',list.map(b=>[displayFur(dn,b.c),sex(b.g),dgo?'—':b.p,b.a||tr('缺样本'),dgo?'—':b.m,dgo?'—':rate(b.m,b.p)]))+'</section>'
}
function deskRender(){
 $('chips').innerHTML=''
 $('report').innerHTML='<div class="row dbar"><select id=dsp onchange="dn=this.value;show()">'+speciesIds.map(n=>opt(n,isEnglish?names[n]:names[n]+' · '+dget(n,'en'))).join('')+'</select>'+['资料修订','评分与等级','毛色覆盖与目标'].map((t,i)=>btn(t,'deskMode='+i+';show()',deskMode===i)).join('')+'</div>'+[drefs,dcheck,dcoverage][deskMode]()
 $('dsp').value=dn
}


const latestMap=H.at(-1)?.[0]??A[0]?.[0]
const allMaps=[...new Set(A.map(x=>x[0]))]
const reserveRows=allMaps.map(m=>{
 const rows=A.filter(x=>x[0]===m)
 return {m,n:rows.length,diamonds:rows.filter(x=>x[3]===4).length,rare:rows.filter(x=>target(x).rare).length,last:H.filter(x=>x[0]===m).at(-1)?.[1]||''}
}).sort((a,b)=>b.last.localeCompare(a.last))
function overviewHome(){
 const item=reserveRows.find(v=>v.m===latestMap)||reserveRows[0]
 const m=item?.m
 const delta=tracking[m]?.periods.at(-1)
 const stat=(label,value,icon,action)=>'<button class="hl" onclick="'+action+'">'+glyph(icon)+'<div>'+tr(label)+'<b>'+fmt(value)+'</b></div><i>↗</i></button>'
 const ids=Object.keys(D).flatMap(n=>Object.keys(D[n]).map(k=>coatId(n,k)))
 const total=ids.filter(k=>state.done[k]).length
 const counts=reserveRows.slice(0,5).map((v,i)=>'<button class="reserveLine" onclick="visit(0,'+v.m+')"><span>'+mapName(v.m)+'</span><b>'+fmt(v.n)+'</b><span>'+v.diamonds+'</span><span>'+v.rare+'</span></button>').join('')
 const recent=hunts.filter(h=>!deletedHunts.has(h.id))
 const log=recent.slice(0,5).map(h=>'<button class="latestHunt" onclick="huntDialog('+hunts.indexOf(h)+')"><div>'+cn(h.name)+'<small>'+h.time.slice(5,16)+'</small></div><span>'+huntColor(h)+'</span>'+tag(h.rank)+'</button>').join('')
 $('report').innerHTML=`<section class="panorama"><div class="kicker">${tr("最近探索")}　 /　 ${item?.last.slice(0,10)||tr('暂无存档')}</div>
 <h2>${item?mapName(m):tr('欢迎来到荒野图鉴')}</h2>
 <p>${item?fmt(item.n)+tr(' 只动物　 ·　 ')+item.diamonds+tr(' 只钻石评分　 ·　 ')+item.rare+tr(' 只稀有毛色候选'):tr('暂无可读取的种群')}</p>
 <div class="row"><button onclick="visit(0,${m})">${tr("查看种群　→")}</button><button onclick="visit(2,${m})">${tr("查看变化")}</button><button onclick="openPlan()">${tr("出猎计划　›")}</button></div>
 </section><div class="homeStats">${stat(tr('全部地图种群'),A.length,0,'visit(0)')+stat(tr('钻石评分'),A.filter(x=>x[3]===4).length,5,'visit(0);toggle(4)')+stat(tr('稀有毛色候选'),A.filter(x=>target(x).rare).length,4,"visit(0);tierPick='high';show()")+stat(tr('已收藏毛色'),total+' / '+ids.length,1,'visit(1)')}</div>
 <div class="homeColumns"><section class="box"><div class="line"><h2>${tr("近期地图")}</h2><button class="quiet" onclick="visit(4);planMaps=true;show()">${tr("地图对比　›")}</button></div>
 <div class="reserveLine headings"><span>${tr("保护区")}</span><span>${tr("总数")}</span><span>${tr("钻石")}</span><span>${tr("稀有")}</span></div>${counts||tr('暂无数据')}</section>
 <section class="box"><div class="line"><h2>${tr("最近猎获")}</h2><button class="quiet" onclick="visit(6)">${tr("全部记录　›")}</button></div>${log||tr('暂无记录')}</section></div>
 <section class="box line"><div><h2>${tr("上次种群变化")}</h2><small>${item?mapName(m):''}　${delta&&!delta.alert?uiMessage('新增 {0} 只，消失 {1} 只',delta.events.filter(x=>x[10]>0).length,delta.events.filter(x=>x[10]<0).length):delta?.alert||tr('尚无可比区间')}</small></div><button onclick="visit(5,${m})">${tr("追踪个体　›")}</button></section>`
}

let shelf=0,wallGroup='',wallProgress=''
const wildlifeGroups=/*REF_wildlifeGroups*/
const isFabled=k=>k.startsWith('FABLED_')
const albumEntryKey=k=>validKey(k)||(/#\d{13}$/.test(k)&&validKey(k.slice(0,-14)))
const albumPhotoKey=k=>albumEntryKey(k.replace(/@\d{13}$/,''))
const shelfNav=()=>['收藏总览','物种墙','收藏清单','个人纪录'].map((x,i)=>btn(x,'openShelf('+i+')',album&&shelf===i)).join('')
function openShelf(i,n,missingOnly=false){
 album=true;shelf=i
 if(n){animal=n;lookup=filter=scope=sexFilter='';if(missingOnly)scope='no'
 if(!distribution[n]?.includes(+albumMap))albumMap=''}
 show();scrollTo(0,0)
}
function coatSections(n,visible,tile){
 return [['基础与不常见','base'],['稀有与极稀有','rare'],['特殊外观与待核实','other'],['Great One 专属','fabled']].map(([label,type])=>{
 const group=Object.keys(D[n]).filter(k=>{
  const t=tileTier(n,k)
  return (isFabled(k)?'fabled':t.includes('稀有')?'rare':/特殊|待核/.test(t)?'other':'base')===type
 })
 const list=group.filter(k=>visible.includes(k))
 return list.length?`<h3 class="sectionLabel ${type}">${tr(label)}　<small>${group.filter(k=>state.done[coatId(n,k)]).length} / ${group.length}</small></h3><div class="tiles ${type}">${list.map(k=>tile(k)).join('')}</div>`:''
 }).join('')||'<p>'+tr('没有符合条件的毛色')+'</p>'
}
function medalArt(k){
 let i=gradeKeys.indexOf(k)
 return `<svg width="76" height="84" viewBox="0 0 80 88" aria-hidden="true" style="color:${colors[i]}"><path fill="#265548" d="M15 3h17l10 24L32 36zm50 0H48L38 27l10 9z"/><path d="M40 20 68 36V67L40 84 12 67V36Z" fill="currentColor" stroke="white" stroke-width="3"/><path d="M40 28 61 40V63L40 76 19 63V40Z" stroke="#fff9" fill="none"/><path d="M40 66V51L27 40m13 11 13-11M32 44v-7m16 7v-7M40 57 27 50m13 7 13-7" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>`
}
function decorateTiles(){
 for(const pic of document.querySelectorAll('.tile .pic')){
 const [n,k]=pic.dataset.photo.split('/')
 if(own(goals,k))pic.firstChild.innerHTML=medalArt(k)
 else pic.firstChild.innerHTML=`<span class="furMark">${glyph(1)}</span><small>${tr('添加照片')}</small>`
 }
}
const speciesIds=Object.keys(D).sort((a,b)=>names[a].localeCompare(names[b],'zh'))
function speciesStats(n){
 const all=Object.keys(D[n]),normal=all.filter(k=>!isFabled(k)),go=all.filter(isFabled)
 const num=ks=>ks.filter(k=>state.done[coatId(n,k)]).length
 return {n,total:normal.length,count:num(normal),go:go.length,special:num(go),rank:Object.keys(goals).filter(k=>state.done[n+'/'+k]).length,group:wildlifeGroups[n]||'其他'}
}
function wallCard({n,count,total,rank,group},near=false){
 return `<button class="animalCard" onclick="openShelf(2,'${n}',${near})"><div class="cover" data-cover="${n}/SPECIES">${wildMark(group)}<span>${tr(group)}</span></div><div><strong>${names[n]}</strong><small>${english(n)}</small><progress value="${count}" max="${total}"></progress><div class="line"><small>${tr("毛色")} ${count} / ${total}</small><small>${tr('评级')} ${rank} / 4</small></div></div></button>`
}
async function showCovers(){
 const keys=new Set(await photo('getAllKeys'))
 for(const el of document.querySelectorAll('[data-cover]')){
 let id=el.dataset.cover
 if(!keys.has(id)&&id.endsWith('/SPECIES'))id=[...keys].find(k=>k.startsWith(id.split('/')[0]+'/')&&state.done[k.split('#')[0].split('@')[0]])
 if(id&&!keys.has(id))id=pbGroup(id).find(k=>keys.has(k))
 if(!id||!keys.has(id))continue
 if(!el.isConnected)break
 const im=new Image();im.loading='lazy';im.decoding='async';im.alt='收藏封面';im.src=await photo('get',id)
 if(el.isConnected)el.firstChild.replaceWith(im)
 }
}
function shelfPage(c,r){
 if(shelf===3)return pbPage(c,r)
 const rows=speciesIds.map(speciesStats),sum=k=>rows.reduce((s,x)=>s+x[k],0)
 const toolsHtml=returnButton()+btn('收藏机会','openPlan()')+btn('导出个人备份','archive()')+'<label class="file">'+tr("合并备份")+'<input hidden type=file accept=".json" onchange="recover(this.files[0])"></label>'
 if(shelf===1){
 const choose=(key,value,label,opts)=>`<select aria-label="${label}" onchange="${key}=this.value;show()"><option value="">${tr(label)}</option>${opts.map(([a,b])=>`<option value="${a}" ${a===value?'selected':''}>${tr(b)}</option>`).join('')}</select>`
 const list=rows.filter(x=>(!albumMap||distribution[x.n]?.includes(+albumMap))&&(!wallGroup||wallGroup===x.group)&&(!wallProgress||wallProgress===(x.count===0?'empty':x.count===x.total?'full':'some'))&&speciesSearchText(x.n).includes(searchText(lookup)))
 c.innerHTML=choose('albumMap',albumMap,'全部地图',Object.keys(maps).map(k=>[k,mapName(k)]))+choose('wallGroup',wallGroup,'全部类别',[...new Set(rows.map(x=>x.group))].map(k=>[k,k]))+choose('wallProgress',wallProgress,'常规毛色进度',[['empty','未开始'],['some','收集中'],['full','已集齐']])+`<input type="search" id="wallSearch" placeholder="${tr('搜索物种')}" value="${esc(lookup)}">`+btn('重置',"lookup=wallGroup=wallProgress=albumMap='';show()")
 $('wallSearch').oninput=e=>{if(e.isComposing)return;lookup=e.target.value;const pos=e.target.selectionStart;show();$('wallSearch').focus();$('wallSearch').setSelectionRange(pos,pos)}
 $('wallSearch').oncompositionend=e=>$('wallSearch').oninput(e)
 r.innerHTML=`<h2>${tr('物种墙')}　<small>${list.length} ${tr("个物种")}</small></h2><div class="animalGrid">${list.map(x=>wallCard(x)).join('')||tr('没有匹配的物种')}</div>`
 }else{
 c.innerHTML=toolsHtml
 const near=rows.filter(x=>x.count&&x.count<x.total).sort((a,b)=>a.total-a.count-b.total+b.count).slice(0,4)
 const recent=pbKeys().sort((a,b)=>entryTime(b).localeCompare(entryTime(a))).slice(0,4)
 const metric=(label,a,b)=>`<div><small>${tr(label)}</small><strong>${a} <em>/ ${b}</em></strong><progress value="${a}" max="${b}"></progress></div>`
 r.innerHTML=`<section class="albumBanner"><small>FIELD JOURNAL　 /　 ${tr("个人收藏")}</small><h2>${recent.length?tr('我的荒野收藏'):tr('记录你的第一只猎物')}</h2><p>${tr("常规毛色按种类计数，同色多只只计一次。Great One 专属毛色单独统计。")}</p>${btn('浏览物种墙　→','openShelf(1)',true)} ${btn('从存档标本录入','album=false;show()')}</section>
 <div class="albumTotals">${metric('常规毛色',sum('count'),sum('total'))}${metric('常规毛色集齐物种',rows.filter(x=>x.total&&x.count===x.total).length,rows.length)}${metric('评级清单',sum('rank'),rows.length*4)}${metric('Great One 专属',sum('special'),sum('go'))}</div>
 <h2>${tr("最近收藏")}</h2><div class="animalGrid">${recent.map(k=>`<button class="animalCard" onclick="record('${k}',null)"><div class="cover" data-cover="${k}">${wildMark(wildlifeGroups[k.split("/")[0]])}</div><div><strong>${names[k.split('/')[0]]}</strong><small>${huntGoalName(k.split('#')[0])}　${esc(entryTime(k).slice(0,10))}</small></div></button>`).join('')||'<small>'+tr("勾选毛色或评级后，收藏会显示在这里。")+'</small>'}</div>
 <h2>${tr("即将集齐")}　<small>${tr("点击查看缺少的毛色")}</small></h2><div class="animalGrid">${near.map(x=>wallCard(x,true)).join('')||'<small>'+tr("这里会列出已开始收集、剩余常规毛色最少的物种。")+'</small>'}</div>`
 }
 showCovers().catch(()=>{})
}
const entryIds=root=>[root,...Object.keys(state.fields).filter(k=>k.startsWith(root+'#'))]
const entryTime=k=>state.fields[k]?.added||state.fields[k]?.date||''
async function frames(k){return (await photo('getAllKeys')).filter(v=>v===k||v.startsWith(k+'@'))}
async function dropFrame(k,id){
 const next=(await frames(k)).find(x=>x!==k)
 if(id===k&&next){await photo('put',k,await photo('get',next));id=next}
 await photo('delete',id)
}
function albumDetail(k,editing=false){
 const d=$('record'),root=k.split('#')[0],[n,c]=root.split('/'),f={...state.fields[k]},ids=entryIds(root)
 const rank=tr(goals[c]),cover=c==='SPECIES',color=!rank&&!cover?huntGoalName(root):null
 const pairs=[['猎取地图','map',f.map,Object.values(maps)],['战利品评分','score',f.score],['战利品奖牌','medal',rank||f.medal,med],['毛色','coat',color||f.coat,Object.keys(D[n]).map(x=>Z[x])],['获得时间','date',f.date?.replace('T',' ')],['体重 kg','weight',f.weight],['狩猎备注','memo',f.memo]]
  .map(([label,key,value,list])=>[tr(label),key,collectionValue(n,key,value),list])
 const control=([title,key,value,list])=>{
 if(!editing||key==='medal'&&rank||key==='coat'&&color)return esc(value||'—')
 if(key==='memo')return `<textarea name="memo" maxlength="600" rows="3">${esc(value||'')}</textarea>`
 const type=['weight','score'].includes(key)?'number':key==='date'?'datetime-local':'text'
 return `<input aria-label="${title}" name="${key}" maxlength="50" type="${type}" ${['weight','score'].includes(key)?'min="0" step="any"':'step="1"'} value="${esc(key==='date'?f.date||'':value||'')}" list="opts${key}">`+(list?`<datalist id="opts${key}">${list.map(x=>opt(esc(x),esc(x))).join('')}</datalist>`:'')
 }
 const log=f.source?hunts.findIndex(h=>h.id===f.source&&!deletedHunts.has(h.id)&&speciesKey(h.name)===n):-1
 d.innerHTML=`<div class="line top"><small>${cover?tr('物种封面'):rank?tr('评级清单'):tr('毛色清单')+' · '+esc(english(c==='COAT_BRONZE'?'BRONZE':c))}</small>
 ${!editing&&!cover?'<select id="individual">'+ids.map((id,i)=>`<option value="${id}" ${id===k?'selected':''}>${tr("个体")} ${i+1}　${esc(state.fields[id]?.date?.slice(0,10)||'')}</option>`).join('')+'</select><button id="addIndividual">＋ '+tr("个体")+'</button>':''}
 <button class="quiet" onclick="$('record').close()">✕</button></div>
 <div class="photoStage"><span>${tr("暂无照片")}</span></div><div class="film"></div>
 <form class="inside" id="recordForm"><div class="line"><h2>${names[n]}</h2>${!editing&&!cover?`<label><input type="checkbox" id="markEntry" ${state.done[root]?'checked':''}> ${tr("已完成")}</label>`:''}</div>
 <dl>${pairs.map(p=>`<div><dt>${p[0]}</dt><dd>${control(p)}</dd></div>`).join('')}</dl>
 <div class="actions">${editing?'<button type="button" id="cancelEntry">'+tr("取消")+'</button>':(log>=0?'<button id="toLog" type="button">'+tr("关联猎获")+'</button>':'')+'<button type="button" id="cardPng">'+tr("导出纪念卡 PNG")+'</button>'}
 <button class="on push">${tr(editing?'保存资料':tr('编辑资料'))}</button></div></form>`
 if(!editing&&log>=0){
  const fill=document.createElement('button');fill.type='button';fill.textContent=tr('补全空白资料');fill.onclick=()=>pbFill(k)
  $('recordForm').querySelector('.actions').prepend(fill)
 }
 if(pbGroup(k).length>1)filmNote()
 function filmNote(){d.querySelector('.top small').append(' · '+tr('关联清单共享资料和照片'))}
 if(!d.open)d.showModal()
 d.scrollTop=0
 const stage=d.querySelector('.photoStage'),film=d.querySelector('.film')
 let current=k
 if($('individual')){
 $('individual').onchange=e=>albumDetail(e.target.value)
 $('addIndividual').onclick=()=>albumDetail(root+'#'+Date.now(),true)
 }
 if(!editing&&!cover&&k!==root&&pbGroup(k).length===1){
 const remove=document.createElement('button')
 remove.type='button';remove.textContent=tr('删除此个体');remove.className='quiet'
 $('recordForm').querySelector('.actions').prepend(remove)
 remove.onclick=async()=>{
  const keys=await frames(k)
  if(!confirm(tr('删除')+' '+names[n]+' · '+(color||rank)+uiMessage(' 个体 {0} 的资料、备注和 {1} 张照片？其他个体和清单进度将保留。此操作无法撤销。',ids.indexOf(k)+1,keys.length)))return
  const next={...state,fields:{...state.fields}}
  delete next.fields[k]
  try{
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('photos','readwrite')
    tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
    for(const id of keys)tx.objectStore('photos').delete(id)
   })
   localStorage.setItem(cache,JSON.stringify(next))
   state=next;show(page);albumDetail(root)
  }catch{alert(tr('未能完成删除，请检查本地存储。'))}
 }
 }
 if($('toLog'))$('toLog').onclick=()=>{d.close();huntDialog(log)}
 if($('markEntry'))$('markEntry').onchange=e=>tick(root,e.target.checked)
 if($('cancelEntry'))$('cancelEntry').onclick=()=>albumDetail(ids.includes(k)?k:root)
 if($('cardPng'))$('cardPng').onclick=()=>exportCard(names[n],pairs,current).catch(()=>alert(tr('纪念卡生成失败，请检查图片。')))
 $('recordForm').onsubmit=e=>{
 e.preventDefault()
 if(!editing)return albumDetail(k,true)
 const edits={}
 for(const [key,value] of new FormData(e.target)){
  const shown=collectionValue(n,key,f[key])??''
  // datetime-local can omit zero seconds even on an untouched form.
  if(value===shown||key==='date'&&shown===value+':00')continue
  edits[key]=collectionValue(n,key,value,false)
 }
 const item={...f,...edits}
 if(!ids.includes(k))item.added=new Date().toISOString()
 const next={...state,fields:{...state.fields,[k]:item}}
 const peers=pbGroup(k).filter(a=>a!==k)
 if(peers.length){
  if(!confirm(tr('将此次编辑的字段同步到同一猎获的其他清单，是否保存？')))return
  for(const a of peers){
   next.fields[a]={...state.fields[a],...edits}
  }
 }
 try{localStorage.setItem(cache,JSON.stringify(next))}catch{return alert(tr('保存失败，请检查本地存储空间。'))}
 state=next;show(page);albumDetail(k)
 }
 async function display(id){
 current=id
 const src=await photo('get',id)
 if(current!==id)return
 stage.innerHTML='<span>'+tr("暂无照片")+'</span>'
 if(src){const im=new Image();im.src=src;im.alt=tr('点击放大');im.onclick=()=>{
 const zoom=document.createElement('dialog');zoom.className='zoomPhoto';zoom.append(im.cloneNode());document.body.append(zoom);zoom.onclick=()=>zoom.close();zoom.onclose=()=>zoom.remove();zoom.showModal()
 };stage.replaceChildren(im)}
 for(const el of film.querySelectorAll('[data-frame]'))el.classList.toggle('on',el.dataset.frame===id)
 }
 async function gallery(){
 const keys=await pbFrames(k)
 if(!keys.includes(current))current=keys[0]||k
 film.innerHTML=keys.map((id,i)=>`<button data-frame="${id}">${i+1}</button>`).join('')+(editing?'':`<label class="file">＋ ${tr('添加照片')}<input type="file" multiple hidden accept="image/jpeg,image/png,image/webp"></label>${keys.length?'<button class="quiet">'+tr("移除当前")+'</button>':''}`)
 for(const b of film.querySelectorAll('[data-frame]'))b.onclick=()=>display(b.dataset.frame)
 const input=film.querySelector('input'),remove=film.querySelector('.quiet')
 if(input)input.onchange=async()=>{
 d.inert=true
 for(const file of input.files){
 const existing=await frames(k)
 let id=k,t=Date.now()
 if(existing.length)do{id=k+'@'+t++}while(existing.includes(id))
 await upload(id,file,()=>{current=id})
 }
 d.inert=false;show(page);gallery()
 }
 if(remove)remove.onclick=async()=>{if(confirm(tr('移除当前照片？共享此照片的清单也将同步移除。'))){await dropFrame(current.split('@')[0],current);current=k;show(page);gallery()}}
 await display(current)
 }
 gallery().catch(()=>film.textContent=tr('本地图片库不可用'))
}
async function exportCard(name,pairs,key){
 const can=document.createElement('canvas');can.width=1200;can.height=1440
 const ctx=can.getContext('2d')
 ctx.fillStyle='#112f28';ctx.fillRect(0,0,1200,1440)
 const src=await photo('get',key),im=new Image()
 im.src=src||getComputedStyle(document.documentElement).getPropertyValue('--album-art').trim().slice(5,-2)
 if(im.getAttribute('src')){
 await im.decode()
 const s=Math.min(1200/im.width,690/im.height)
 ctx.drawImage(im,(1200-im.width*s)/2,(690-im.height*s)/2,im.width*s,im.height*s)
 }
 function write(t,x,y,size,color,width=1040){
 ctx.fillStyle=color;ctx.font='600 '+size+'px "Microsoft YaHei"';ctx.fillText(t,x,y,width)
 }
 write(isEnglish?'W I L D   A T L A S      /      FIELD JOURNAL':'W I L D   A T L A S      /      荒 野 图 鉴',70,765,27,'#e0bf82')
 write(name,70,870,74,'#faf6e9')
 pairs.slice(0,5).forEach(([label,,val],i)=>{
 const x=70+i%2*555,y=970+Math.floor(i/2)*135
 write(label,x,y,25,'#a8c5b7');write(val||'—',x,y+56,37,'#fff',500)
 })
 const memo=pairs.find(([,key])=>key==='memo')?.[2]
 if(memo)write(memo.length>32?memo.slice(0,31)+'…':memo,70,1390,28,'#e0bf82')
 const blob=await new Promise(resolve=>can.toBlob(resolve,'image/png'))
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(isEnglish?'WildAtlas-':'荒野图鉴-')+name+'-'+Date.now()+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

function wildMark(group){
 const shapes={
 '鹿类':'M22 32Q9 28 10 19Q21 19 26 26L32 25M26 26L15 14L14 5M15 14L7 11M22 21L24 8M22 32L26 47L32 53M24 34L27 36M30 46H32',
 '食肉类':'M32 18L24 19L12 7L14 27L9 34L18 35L16 41L32 54M19 28L26 31L23 32ZM32 41L28 42L32 46M32 46L27 48',
 '其他哺乳类':'M32 25L29 26C29 12 16 1 14 8Q12 17 23 30L17 39Q18 49 32 53M23 38L25 37M32 44L29 45L32 47M24 45L9 43M24 48L11 51',
 '牛羊与羚类':'M32 20L23 21Q9 20 7 7Q3 23 18 27L7 29Q10 36 20 33L24 48L27 53H32M22 30L25 32M26 44L32 42M28 48H29',
 '鸟类':'M32 52L25 42C10 40 9 23 6 12Q24 17 29 31Q28 21 32 20M14 22L24 31M16 31L24 36M29 49L24 55H32',
 '爬行动物':'M32 12L23 9L17 14L14 26L20 32L23 52L27 56H32M20 18L24 24L19 23ZM27 49L28 48M14 26L9 21L7 30L14 35'
 }
 const line='<path d="'+(shapes[group]||shapes['其他哺乳类'])+'"/>'
 return '<svg class="wildMark" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+line+'<g transform="translate(64 0) scale(-1 1)">'+line+'</g></svg>'
}

let labMode=0,labReport=null
function heldSeed(seed){
 let v=seed>>>0
 v=Math.imul(v^(v>>>16),0x7feb352d)
 v=Math.imul(v^(v>>>15),0x846ca68b)
 return ((v^(v>>>16))>>>0)%5===0
}
function labRules(name,gender){
 const base=research.tables[name][gender].entries
 const rules=[]
 function add(title,entries=base,draw=1){
  const total=entries.reduce((a,e)=>a+e[1],0)
  const slots=entries.map(([label,w])=>[F[label],w])
  if(slots.some(([k])=>!k))return
  function predict(seed){
   let v=seed
   for(let i=0;i<draw;i++)v=Math.imul(v,214013)+2531011
   let p=Math.floor((draw?((v>>>16)&32767)/32768:(seed>>>0)/4294967296)*total)
   for(const [k,w] of slots)if((p-=w)<0)return k
  }
  rules.push({title,predict,draw,entries})
 }
 add('现行规则')
 add('第二次随机抽取',base,2)
 add('第三次随机抽取',base,3)
 add('种子直接归一化',base,0)
 add('反转排列',[...base].reverse())
 const other=research.tables[name][3-gender]?.entries
 if(other&&JSON.stringify(other)!==JSON.stringify(base)&&other.every(([label])=>D[speciesKey(name)]?.[F[label]]?.includes(gender)))add('共用另一性别的权重表',other)
 for(let i=0;i<base.length;i++){
  for(let j=i+1;j<base.length;j++){
   if(F[base[i][0]]===F[base[j][0]])continue
   const copy=base.slice()
   ;[copy[i],copy[j]]=[copy[j],copy[i]]
   add('交换第 '+(i+1)+'、'+(j+1)+' 项',copy)
  }
  for(const factor of [.5,.9,1.1,2]){
   const copy=base.map(e=>e.slice())
   copy[i][1]=Math.max(1,Math.round(copy[i][1]*factor))
   add('第 '+(i+1)+' 项权重 × '+factor,copy)
  }
 }
 return rules
}
function analyzeLab(rows){
 const unique=new Map(),groups=new Map()
 let repeats=0,skipped=0,conflicts=0
 for(const x of rows){
  if(!validSample(x)||x.actual.startsWith('FABLED_')){skipped++;continue}
  const id=seedKey(x)
  if(!unique.has(id))unique.set(id,new Map())
  const values=unique.get(id)
  if(values.has(x.actual))repeats++
  values.set(x.actual,x)
 }
 for(const values of unique.values()){
  if(values.size!==1){conflicts++;continue}
  const x=values.values().next().value,key=x.name+'|'+x.sex
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push({...cleanSample(x),pred:seedResult(x.name,x.sex,x.seed).k})
 }
 const results=[]
 for(const list of groups.values()){
  const {name,sex:gender}=list[0],train=[],test=[],matrix=new Map()
  let correct=0
  for(const x of list){
   ;(heldSeed(x.seed)?test:train).push(x)
   if(x.actual===x.pred)correct++
   const id=x.pred+'|'+x.actual
   matrix.set(id,(matrix.get(id)||0)+1)
  }
  const hit=(set,fn)=>set.reduce((n,x)=>n+Number(fn(x.seed)===x.actual),0)
  const baseTrain=train.filter(x=>x.pred===x.actual).length
  const baseTest=correct-baseTrain
  const group={name,gender,count:list.length,correct,train:train.length,test:test.length,baseTrain,baseTest,matrix:Object.fromEntries(matrix),tried:0,shortlist:[]}
  const rules=labRules(name,gender)
  if(rules[0]?.title!=='现行规则'||list.some(x=>rules[0].predict(x.seed)!==x.pred))group.status='规则表需核对'
  else if(train.length<10)group.status='训练样本不足'
  else{
   group.tried=rules.length-1
   const scored=rules.slice(1).map(rule=>({rule,score:hit(train,rule.predict)})).sort((a,b)=>b.score-a.score)
   group.shortlist=scored.slice(0,3).map(({rule,score})=>({title:rule.title,draw:rule.draw,entries:rule.entries,score,verified:hit(test,rule.predict)}))
   const best=group.shortlist[0]
   group.status=!best||best.score<=baseTrain?'训练集无提升':test.length<5?'验证样本不足':best.verified>baseTest?'留出验证有提升':'留出验证未提升'
  }
  results.push(group)
 }
 results.sort((a,b)=>(b.count-b.correct)-(a.count-a.correct)||b.count-a.count)
 return {repeats,conflicts,skipped,results}
}
function labSelect(mode,source){
 labMode=mode;labSource=source;labColor=labFilter=''
 M.value=S.value='*';g=0;options();show()
}
function ruleLabel(title){
 const swap=/^交换第 (\d+)、(\d+) 项$/.exec(title)
 if(swap)return uiMessage('交换第 {0}、{1} 项',swap[1],swap[2])
 const weight=/^第 (\d+) 项权重 × ([\d.]+)$/.exec(title)
 return weight?uiMessage('第 {0} 项权重 × {1}',weight[1],weight[2]):tr(title)
}
function labPanel(x){
 const {name,gender,train,test,baseTrain,baseTest}=x
 const ratio=(n,d)=>d?n+' / '+d+'　'+rate(n,d):'—'
 const matrix=Object.entries(x.matrix).map(([key,count])=>{
  const [a,b]=key.split('|')
  return [coatLabel(name,a),coatLabel(name,b),count,a===b?tr('吻合'):'<span class="loss">'+tr("有出入")+'</span>']
 })
 const scores=[[tr('现行规则'),ratio(baseTrain,train),ratio(baseTest,test)],...x.shortlist.map(z=>[ruleLabel(z.title),ratio(z.score,train),ratio(z.verified,test)])]
 const distinct=new Set(Object.keys(x.matrix).map(k=>k.split('|')[1])).size
 return `<section class="box"><div class="row"><h2>${cn(name)}　${sex(gender)}</h2><small class="push">${tr(x.status)}</small></div>
 <p>${uiMessage('现行规则吻合 {0}　·　实际覆盖 {1} 种毛色　·　{2} 条有出入',ratio(x.correct,x.count),distinct,x.count-x.correct)}</p>
 ${table('预测毛色 实际毛色 数量 结果',matrix)}
 <details open><summary>${uiMessage('候选规则实验　·　{0} 个方案',x.tried)}</summary>
 <p>${uiMessage('训练 {0} 条，留出验证 {1} 条。',train,test)}${train<10?tr('训练组满 10 条后自动比较。'):test<5?tr('验证组未满 5 条，结果仅供观察。'):tr('仅按训练吻合数选前三，状态比较第一名与现行规则。')}</p>
 ${table('规则 训练吻合 留出验证吻合',scores)}<div class="row">${scores.map((v,j)=>btn(j?uiMessage('导出方案 {0}',j):tr('导出内置规则'),'downloadRule('+labReport.results.indexOf(x)+','+(j-1)+')')).join('')}${btn('导入与验证','visit(10)')}</div></details>
 <details><summary>${tr('查看现行排列和权重')}</summary>${table('序号 毛色 原始名称 权重',research.tables[name][gender].entries.map(([l,w],i)=>[i+1,F[l]?coatLabel(name,F[l]):'待核实',esc(l),w]))}</details></section>`
}
function renderLab(c,r){
 if(labMode===2){reviewDesk(c,r);return}
 if(labMode===1){
  if(labSource==='reviewed')labSource='local'
  if(labSource==='combined')labSource='local'
  renderPairs(c,r)
  c.insertAdjacentHTML('afterbegin',btn('← 自动分析',"labSelect(0,labSource)"))
  return
 }
 M.hidden=labSource!=='local'
 const sources={local:'本地样本',shared:'社区样本',combined:'合并分析',reviewed:'已审核样本'}
 c.innerHTML=Object.entries(sources).map(([v,t])=>btn(t,"labSelect(0,'"+v+"')",v===labSource)).join('')+btn('逐条配对',"labSelect(1,labSource==='combined'?'local':labSource)")
 c.innerHTML+=btn('离线审核库','labSelect(2,labSource)')
 const local=research.samples.filter(x=>M.hidden||M.value==='*'||M.value==x.map)
 const data=labSource==='reviewed'?reviewedSamples():labSource==='local'?local:labSource==='shared'?communitySeeds:local.concat(communitySeeds)
 const rows=data.filter(x=>(S.value==='*'||S.value===x.name)&&(!g||g===x.sex))
 const report=analyzeLab(buildKnown?rows:[])
 labReport={schema:'atlas-lab-1',build:research.build,revision:research.revision,source:labSource,split:'mix32-v1-mod5',...report}
 const count=report.results.reduce((n,x)=>n+x.count,0),ok=report.results.reduce((n,x)=>n+x.correct,0)
 const summary=report.results.map((x,i)=>[cn(x.name),sex(x.gender),x.count,x.count-x.correct,rate(x.correct,x.count),tr(x.status),btn('展开','labFocus('+i+')')])
 r.innerHTML=`<section class="box"><div class="row"><h2>${tr("毛色研究中心")}</h2><small>${tr("构建")} ${esc(research.build)}　·　${tr(sources[labSource])}</small><button class="push" ${count?'':'disabled'} onclick="dl('WildAtlas-研究报告-'+research.build,labReport)">${tr("导出研究报告")}</button></div>
 <p>${!buildKnown?tr('未识别游戏构建，暂停规则实验。'):count?count===ok?tr('当前样本全部吻合，尚未覆盖的毛色仍需验证。'):uiMessage('发现 {0} 条预测偏差，请先核对实际毛色和配对记录。',count-ok):tr('狩猎前和游戏保存后各点一次「刷新存档」，或在下方导入同构建样本。')}</p>
 <small>${tr("跳过")} ${report.repeats} ${tr("条重复")}、${report.skipped} ${tr("条不可用记录")}，${tr("隔离")} ${report.conflicts} ${tr("组冲突")}。${labSource==='reviewed'?tr('仅含本机审核通过的签名记录，冲突组除外。'):labSource!=='local'?tr('社区记录未经核实，合并时会排除与本地冲突的种子。'):''}${tr("实验不会修改正式预测。")}</small>
 <details><summary>${tr("如何理解实验结果")}</summary><p>${tr('每个物种按性别分组，种子固定分配约 20% 到验证集，其余用于筛选抽取方式、排列、单项权重和兼容的跨性别方案。并列时按生成顺序排序。10 条训练和 5 条验证只是展示门槛。验证集会重复使用，少量样本的提升可能来自偶然。请用后续新猎获复核。')}</p></details></section>`+
 cards([['有效样本',count],['预测吻合',ok],['预测有出入',count-ok],['样本吻合率',rate(ok,count)]])+
 (count?'<section class="box"><h2>'+tr('分组诊断')+'</h2>'+table('物种 性别 配对 偏差 吻合率 实验结果 详情',summary)+'</section><div id="labGroup">'+labPanel(report.results[0])+'</div>':'')+labControls()
}
function labFocus(i){
 $('labGroup').innerHTML=labPanel(labReport.results[i])
 $('labGroup').scrollIntoView({block:'start'})
}

let tripLimit=3,tripFocus='',tripProof=''
function wishValid(k){
 return typeof k==='string'&&validKey(k)&&!legacyKeys.includes(k.split('/')[1])&&!isFabled(k.split('/')[1])
}
state.wishes=Array.isArray(state.wishes)?[...new Set(state.wishes.filter(wishValid))]:[]
function toggleWish(k){
 if(!wishValid(k))return
 state.wishes=state.wishes.includes(k)?state.wishes.filter(v=>v!==k):state.wishes.concat(k)
 keep();show(page)
}
function wishTiles(){
 for(const el of document.querySelectorAll('.tile .pic')){
  const k=el.dataset.photo,on=state.wishes.includes(k)
  if(!wishValid(k)||(!on&&!missing(k)))continue
  const b=document.createElement('button')
  b.type='button';b.className='wishBtn'+(on?' on':'')
  b.textContent=on?missing(k)?tr('♥ 已加入心愿'):tr('♥ 心愿已完成'):tr('♡ 想收集')
  b.title=on?tr('点击移出心愿'):tr('优先推荐此项')
  b.onclick=()=>toggleWish(k)
  el.parentElement.querySelector('label').after(b)
 }
}
function tripRows(match){
 const wishes=new Set(state.wishes.filter(missing)),byMap=new Map(),possible=new Set()
 for(const x of A){
  if(!match(x)||!x[8]||!liveIndex.get(identity(x)))continue
  const t=target(x),ids=[]
  if(missing(t.coat)&&(!tripProof||coatProof(x)==='supported')&&(!tripFocus||tripFocus==='want'||tripFocus==='coat'||tripFocus==='rare'&&t.rare))ids.push(t.coat)
  if(missing(t.grade)&&(!tripFocus||tripFocus==='want'||tripFocus==='rank'||tripFocus==='diamond'&&x[3]===4))ids.push(t.grade)
  const active=tripFocus==='want'?ids.filter(id=>wishes.has(id)):ids
  if(!active.length)continue
  if(!byMap.has(x[0]))byMap.set(x[0],new Map())
  const group=byMap.get(x[0]),key=active.join('|')
  active.forEach(id=>possible.add(id))
  const prior=group.get(key)
  if(!prior||x[4]>prior.x[4])group.set(key,{x,ids:active})
 }
 const plans=[]
 for(const [m,group] of byMap){
  const covered=new Set(),picks=[]
  let n=0,total=0
  for(let i=0;i<tripLimit;i++){
   let best=null
   for(const {x,ids} of group.values()){
    const fresh=ids.filter(k=>!covered.has(k))
    if(!fresh.length)continue
    const t=target(x),wish=fresh.filter(k=>wishes.has(k)).length
    const weight=(fresh.includes(t.grade)&&x[3]===4?100:0)+(fresh.includes(t.coat)?({very:80,rare:65,uncommon:20}[t.tier]||5):0)+(fresh.includes(t.grade)?x[3]:0)
    const score=wish*10000+fresh.length*1000+weight
    if(!best||score>best.score||score===best.score&&x[4]>best.x[4])best={x,fresh,wish,score,weight}
   }
   if(!best)break
   best.fresh.forEach(id=>covered.add(id))
   picks.push(best);n+=best.wish;total+=best.weight
  }
  plans.push({m,n,picks,covered,total,current:research.currentMaps.includes(m)})
 }
 plans.sort((a,b)=>b.n-a.n||b.covered.size-a.covered.size||Number(b.current)-Number(a.current)||b.total-a.total||a.m-b.m)
 return {plans,wishes,possible}
}
function tripGoal(k){
 const rank=own(goals,k.split('/')[1])
 return tr(rank?'评级':'毛色')+' · '+tr(huntGoalName(k))
}
function tripSwitch(view){
 planMaps=view
 if(view===true){M.value='*';options()}
 show()
}
function renderPlan(c,r,match){
 if(planMaps!=='trip'){
  originalPlan(c,r,match)
  c.insertAdjacentHTML('afterbegin',btn('出猎计划',"tripSwitch('trip')"))
  return
 }
 c.innerHTML=btn('出猎计划',"tripSwitch('trip')",true)+btn('猎物推荐','tripSwitch(false)')+btn('地图对比','tripSwitch(true)')+
 targetSelect('tripFocus','心愿优先',{want:'只看心愿',coat:'补毛色',rare:'补稀有毛色',rank:'补评级',diamond:'补钻石'},tripFocus,'tripFocus=this.value;show()')+
 '<select aria-label="计划猎取数量" id="tripLimit" onchange="tripLimit=+this.value;show()">'+[1,3,5,10].map(i=>opt(i,'最多 '+i+' 只')).join('')+'</select>'+
 targetSelect('tripProof','毛色含算法预测',{verified:'毛色仅样本支持'},tripProof,'tripProof=this.value;show()')
 $('tripLimit').value=String(tripLimit)
 const {plans,wishes,possible}=tripRows(match),top=plans[0]
 const want=state.wishes.map(k=>'<div class="row">'+btn(names[k.split('/')[0]]+' · '+tripGoal(k),"jumpGoal('"+k+"')")+'<small>'+(!missing(k)?tr('已完成 · 暂停'):possible.has(k)?tr('有匹配个体'):tr('当前条件无匹配'))+'</small>'+btn('移出',"toggleWish('"+k+"')")+'</div>').join('')
 const wishBox=`<details class="box wishBox" ${!top?'open':''}><summary>${tr("我的心愿")}　${wishes.size} ${tr("项待完成")}　·　${[...wishes].filter(k=>possible.has(k)).length} ${tr("项有匹配个体")}</summary><p>${tr('在收藏清单点击「♡ 想收集」添加毛色或评级。完成后暂停，取消完成后恢复。')}</p>${btn('打开收藏清单','visit(1);openShelf(2)')}${want}</details>`
 if(!top){
  r.innerHTML='<section class="box"><h2>'+tr('当前没有匹配的猎物')+'</h2><p>'+(tripFocus==='want'&&!wishes.size?'先在收藏清单添加心愿，或切换到心愿优先查看其他缺口。':tr('可放宽筛选或刷新种群快照。'))+'</p>'+btn('重置筛选','resetAll()')+'</section>'+wishBox
  return
 }
 const when=H.filter(x=>x[0]===top.m).at(-1)?.[1]||tr('时间未知')
 const goalsHtml=top.picks.map(({x,fresh},i)=>{
  const t=target(x),hasCoat=fresh.includes(t.coat)
  const detail=hasCoat?tr(tierNames[t.tier])+' · '+tr(proofNames[coatProof(x)]):tr('按评分判牌')
  return `<div class="tripPick"><b>${String(i+1).padStart(2,'0')}</b><div><strong>${cn(x[1])}　${sex(x[2])}</strong><small>${levelName(x[9])}　·　${tag(x[3])}　${x[4].toFixed(4)}</small></div><div><div class="row">${fresh.map(k=>btn((wishes.has(k)?'♥ ':'')+tripGoal(k),"jumpGoal('"+k+"')")).join('')}</div><small>${detail}　·　${tr("种子")} ${x[8]}</small></div><div>${watchButton(x)}</div></div>`
 }).join('')
 const alternatives=plans.slice(1).map(v=>[btn(mapName(v.m),'mapPlanTrip('+v.m+')'),v.n,v.covered.size,v.picks.length,v.current?tr('本次更新后'):tr('版本待核')])
 r.innerHTML=`<section class="tripHero"><div><small>${M.value==='*'?tr('推荐地图'):tr('本次目的地')}　 /　 ${top.current?tr('快照 ')+esc(when):tr('版本待核')+' · '+esc(when)}</small><h2>${mapName(top.m)}</h2><p>${isEnglish?'Targets:':'计划猎取'} ${top.picks.length} ${tr("只")}　·　${isEnglish?'New goals:':'预计补齐'} ${top.covered.size} ${isEnglish?'· Wishlist:':'项　·　其中'} ${top.n}${isEnglish?'':' 项心愿'}</p></div>${M.value==='*'?btn('查看这张地图的猎物','mapPlan('+top.m+')'):btn('比较全部地图','mapPlanTrip(-1)')}</section>
 <section class="box"><div class="line"><h2>${tr('本次猎物')}</h2><small>${tr('点击目标定位清单，关注后可追踪个体')}</small></div>${goalsHtml}
 <details class="planHelp"><summary>${tr('推荐依据与限制')}</summary>${isEnglish?'Wishlist items come first, followed by missing goals, Diamonds and rare furs. Each goal counts once. Other combinations may perform better. Fur types are estimates. Uncertain furs and Great One exclusives are excluded. Final medals may be lower. Refresh old snapshots.':'每轮优先新增心愿，再看新增清单项数、钻石和稀有度。按心愿数、覆盖项数、快照版本、目标权重比较单张地图。仅选可唯一追踪的个体，每项只计一次。算法逐只选择，可能还有更优组合。<br>毛色为预测，样本支持只代表同组本地样本全部吻合。图鉴不符、样本有出入、未知和 Great One 专属的毛色不计入计划。评级按评分线，结算可能降级。旧快照请先刷新。'}</details></section>${wishBox}
 ${alternatives.length?'<section class="box"><h2>'+tr('其他可选地图')+'</h2>'+table('地图 心愿 可补项 猎物 快照',alternatives)+'</section>':''}`
}
function mapPlanTrip(m){
 M.value=m===-1?'*':String(m);options();show();scrollTo(0,0)
}


let bookAnimal='GRAY_WOLF',bookTier='',rootText='',backupStatus=''
const prefsKey='prefs79-'+profile,noticeKey='notices79-'+profile+'-'+research.build
function fetchStore(key,def){
 try{return JSON.parse(localStorage.getItem(key))||def}catch{return def}
}
const prefs={updateAuto:false,updateBeta:false,seconds:3,daily:true,diamond:true,rare:true,go:true,wish:true,...fetchStore(prefsKey,{})}
const notices=fetchStore(noticeKey,{seen:{},rows:[]})
for(const entry of notices.rows){
 const x=entry.x,old=x[1]
 correctRow(x)
 if(old!==x[1]||['Mountain Goat','Snow Goose'].includes(x[1])){
  const t=target(x)
  if(entry.kinds.some(k=>k==='diamond'?x[3]!==4:k==='rare'&&!(t.rare&&t.coat)))entry.revised=true
 }
}
const noticeNames={diamond:'钻石评分',rare:'稀有毛色候选',go:'Great One',wish:'收藏心愿'}
const unreadCount=()=>notices.rows.filter(x=>!x.read).length
function setPref(key,value){
 prefs[key]=value;localStorage.setItem(prefsKey,JSON.stringify(prefs))
 if(key==='seconds')sendNative('interval|'+value)
 if(key==='daily'&&value)sendNative('daily')
}
function scanNotices(store,tracks,enabled=prefs){
 const added=[]
 for(const [map,v] of Object.entries(tracks)){
  const from=store.seen[map]
  store.seen[map]=v.now
  if(!from||!v.now||v.now<=from||v.rollback||v.ambiguous)continue
  const range=v.periods.filter(p=>p.end>from&&p.end<=v.now)
  if(range[0]?.start!==from||range.some(p=>p.alert))continue
  for(const p of range)for(const event of p.events){
   if(event[10]!==1)continue
   const x=liveIndex.get(identity(event))
   if(!x)continue
   const t=target(x),kinds=[]
   if(enabled.go&&x[3]===5)kinds.push('go')
   if(enabled.diamond&&x[3]===4)kinds.push('diamond')
   if(enabled.rare&&t.rare&&t.coat)kinds.push('rare')
   if(enabled.wish&&[t.coat,t.grade].some(id=>missing(id)&&state.wishes.includes(id)))kinds.push('wish')
   if(kinds.length&&!added.some(a=>identity(a.x)===identity(x)))added.push({x,time:p.end,kinds,read:false})
  }
 }
 store.rows=added.sort((a,b)=>b.time.localeCompare(a.time)).concat(store.rows).slice(0,200)
 return added.length
}
const releaseNotes=/*RELEASE_NOTES*/
let updateStatus='',updateTick=0
const updateStates={
 checking:'正在检查更新…',current:'当前更新通道暂无新版本。',busy:'正在处理其他操作，请稍后重试。',
 server:'GitHub 服务暂时不可用，请稍后重试。',denied:'GitHub 拒绝了更新请求，请检查网络或代理设置。',timeout:'连接 GitHub 超时，请检查网络后重试。',
 invalid:'无法验证更新信息，请稍后再试或前往 GitHub 查看。',offline:'无法连接 GitHub，请检查网络或代理。仍可离线使用。',skipped:'已跳过此版本，手动检查可再次查看。',later:'已推迟更新。',
 folder:'无法更新程序目录，请解压完整包后重试。',download:'正在下载并校验更新包…',backup:'正在创建完整备份…',
 downloadError:'更新包下载或校验失败。',backupError:'完整备份失败，已停止更新。'
}
function showUpdateStatus(message){
 clearInterval(updateTick)
 const [,code,reset]=message.split('|')
 function render(){
  const left=Math.ceil(Number(reset)-Date.now()/1000)
  if(code==='limited'&&left>0){
   const time=new Date(Number(reset)*1000).toLocaleTimeString(document.documentElement.lang)
   const remaining=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
   updateStatus=uiMessage('GitHub API 请求已达上限，预计 {0} 恢复（剩余 {1}）。仍可重试主通道。',time,remaining)
  }else{
   clearInterval(updateTick)
   updateStatus=tr(code==='limited'?'等待时间已结束，可重新检查更新。':updateStates[code]||'')
  }
  if($('updateStatus'))$('updateStatus').textContent=updateStatus
 }
 if(code==='limited')updateTick=setInterval(render,1000)
 render()
}
function checkUpdates(mode){
 sendNative('updateCheck|'+mode+'|'+(prefs.updateBeta?'beta':'stable'))
}
function initRelease(){
 const changes=buildKnown?scanNotices(notices,tracking):0
 if(changes&&prefs.toast)sendNative('notice|'+uiMessage('{0} 条新提醒，点击查看种群变化',changes))
 try{localStorage.setItem(noticeKey,JSON.stringify(notices))}catch{}
 native.addEventListener('message',async e=>{
  const s=e.data
  if(typeof s!=='string')return
  if(s==='updateSnapshot'){
   try{sendNative('updateData|'+await archive(true))}catch{sendNative('updateData|')}
   return
  }
  if(s.startsWith('update|')){
   showUpdateStatus(s)
   return
  }
  if(s.startsWith('root|'))rootText=s.slice(5)
  else if(s.startsWith('snapshot|')){
   try{sendNative('save|'+s.slice(9)+'|'+await archive(true))}
   catch{backupStatus=tr('读取照片失败，请检查可用空间。')}
  }else if(s.startsWith('saved|')){
   backupStatus='备份成功　'+s.slice(6)
   localStorage.setItem('backup79-'+profile,backupStatus)
  }else if(s.startsWith('merge|')){
   await restore80(s.slice(6));return
  }else if(s==='dataError')backupStatus=tr('操作失败，请检查账号、备份完整性及可用空间。')
  else return
  if(tab===10)releasePage()
 })
}
function releasePage(){
 $('chips').innerHTML=''
 if(tab===8)return bookPage()
 if(tab===9){
 const lines=notices.rows.map(({x,time,kinds,read,revised},i)=>{
 const live=liveIndex.get(identity(x))
 return [(read?'':'● ')+esc(time),mapName(x[0]),cn(x[1])+' '+sex(x[2]),(revised?(isEnglish?'Previous rules · ':'旧规则 · '):'')+kinds.map(k=>tr(noticeNames[k])).join(' · '),tag(x[3]),x[4].toFixed(3),furLabel(x,6),live?watchButton(live):tr('已不在种群'),btn('删除','deleteNotice('+i+')')]
 })
 $('report').innerHTML=`<section class="box"><div class="line"><h2>${unreadCount()} ${tr("条未读提醒")}</h2>${unreadCount()?btn('全部标为已读','markNotices()'):''}${lines.length?btn('清空提醒','clearNotices()'):''}${btn('提醒设置','visit(10)')}</div><p>${tr("刷新后对比同构建的连续快照，保留最近 200 条。首次运行建立基线，跳过回档、异常区间和已消失的个体。毛色为预测。")}</p>${lines.length?table('时间 地图 物种 提醒 评分牌 评分 预测毛色 状态 操作',lines):'<p>'+tr("暂无新增目标。下次有符合条件的个体出现时，这里会显示记录。")+'</p>'}</section>`
 return
 }
 const check=(key,title)=>`<label><input type="checkbox" ${prefs[key]?'checked':''} onchange="setPref('${key}',this.checked)"> ${tr(title)}</label>`
 $('report').innerHTML=`<section class="box"><div class="line"><h2>Language / 语言</h2>${languageMenu()}</div></section>
 <section class="box"><div class="line"><h2>${tr("应用更新")} · v1.2.0</h2><button id="updateNow" onclick="checkUpdates('manual')">${tr("检查更新")}</button></div><div class="row">${check('updateAuto',tr('启动时检查更新'))}${check('updateBeta',tr('接收 Beta 版本'))}</div><p>${tr('检查更新会连接 GitHub，不上传存档或收藏。确认后才下载并重启。')}</p><p id="updateStatus" role="status">${updateStatus}</p><a href="https://github.com/jejmx/WildAtlas/releases" target="_blank" rel="noopener">${isEnglish?'View releases on GitHub':'在 GitHub 查看新版本'} ↗</a><details id="releaseNotes"><summary>${isEnglish?'Release notes':'本版更新日志'}</summary><p style="white-space:pre-wrap">${esc((releaseNotes.split(/\n\n(?=Wild Atlas v)/)[isEnglish?1:0]||releaseNotes).trim())}</p></details></section>
 <section class="box"><div class="line"><h2>${tr("游戏存档")}</h2><small>${tr("桌面版")} v1.2.0　·　${tr("构建")} ${esc(research.build)}　·　${tr("只读")}</small></div><p style="overflow-wrap:anywhere">${esc(rootText||tr('正在读取路径…'))}</p><div class="row">${btn('切换账号',"sendNative('account')")}${btn('选择存档目录',"sendNative('pick')")}<label>${tr("自动检查间隔")}　<select onchange="setPref('seconds',+this.value)">${[3,10,30,60].map(t=>`<option value="${t}" ${prefs.seconds===t?'selected':''}>${t} ${tr("秒")}</option>`).join('')}</select></label></div><p>${tr("在窗口顶部开启自动刷新。检测到变化后等待连续两次检查稳定，再读取存档。")}</p></section>
 <section class="box"><div class="line"><h2>${tr("备份与迁移")}</h2>${check('daily',tr('每日自动备份'))}</div><p>${tr("完整备份含照片、收藏、心愿、种群历史、猎获和研究数据库。每天启动或刷新后首次备份，保留最近 7 份自动备份。手动备份独立保留。")}</p>
 <div class="row">${btn('立即完整备份',"sendNative('manualBackup')",true)}${btn('打开备份目录',"sendNative('folder')")}${btn('从目录恢复',"sendNative('restore')")}${btn('导出收藏 JSON','archive()')}<label class="file">${tr("合并收藏")}<input hidden type=file accept=".json" onchange="recover(this.files[0])"></label></div>
 <p role="status">${esc((backupStatus||localStorage.getItem('backup79-'+profile)||tr('暂无备份记录')).replace(/^(备份成功|Backup complete)　/,tr('备份成功')+'　'))}</p><small>${tr("迁移时复制整个时间戳目录，在同账号恢复。历史数据将替换，已有收藏和照片优先保留。仅使用自己的备份。")}</small></section>
 <section class="box"><h2>${tr("应用内提醒")}</h2><div class="row">${Object.entries(noticeNames).map(([k,v])=>check(k,v)).join('')}</div></section>`+independentLibrary()+settings80()+packPanel()
}
function saveNoticeRows(rows){
 // Keep each reserve's scan baseline even when the last reminder is removed.
 try{localStorage.setItem(noticeKey,JSON.stringify({...notices,rows}))}
 catch{return alert(tr('保存失败，未更改记录。请检查浏览器存储。'))}
 notices.rows=rows
 show()
}
function markNotices(){
 saveNoticeRows(notices.rows.map(row=>({...row,read:true})))
}
function deleteNotice(i){
 const row=notices.rows[i]
 if(!row)return
 const {x,time}=row
 if(confirm(uiMessage('删除这条种群提醒？\n{0} · {1} · {2}\n种群历史和关注列表会保留。',time,mapName(x[0]),cn(x[1]))))
  saveNoticeRows(notices.rows.filter((_,index)=>index!==i))
}
function clearNotices(){
 if(notices.rows.length&&confirm(uiMessage('清空全部 {0} 条种群提醒？包括未读提醒。\n种群历史和关注列表会保留。此操作无法撤销。',notices.rows.length)))
  saveNoticeRows([])
}
const packKey='rule79-'+profile+'-'+research.build
let packMessage=''
function checkedPack(o){
 if(!buildKnown||o?.schema!=='atlas-rule-1'||o.build!==research.build||o.revision!==research.revision||!own(research.tables,o.name)||![1,2].includes(o.sex)||!research.tables[o.name][o.sex])throw Error()
 const base=research.tables[o.name][o.sex].entries
 if(!Array.isArray(o.entries)||o.entries.length!==base.length||![0,1,2,3].includes(o.draw))throw Error()
 const labels=base.map(e=>e[0])
 for(const e of o.entries){
  if(!Array.isArray(e)||e.length!==2||!Number.isSafeInteger(e[1])||e[1]<=0||e[1]>10000000||!labels.includes(e[0])||!F[e[0]])throw Error()
  labels.splice(labels.indexOf(e[0]),1)
 }
 return {schema:o.schema,build:o.build,revision:o.revision,name:o.name,sex:o.sex,draw:o.draw,entries:o.entries}
}
function packGuess(o,seed){
 let v=seed
 for(let i=0;i<o.draw;i++)v=Math.imul(v,214013)+2531011
 let slot=Math.floor((o.draw?((v>>>16)&32767)/32768:(seed>>>0)/4294967296)*o.entries.reduce((s,e)=>s+e[1],0))
 for(const [l,w] of o.entries)if((slot-=w)<0)return F[l]
}
let activePack=null,stagedPack=null
try{activePack=checkedPack(fetchStore(packKey,null))}catch{}
function packNote(x){
 if(!activePack||activePack.name!==x[1]||activePack.sex!==x[2]||x[3]===5||!x[8]||!research.currentMaps.includes(x[0]))return ''
 const k=packGuess(activePack,x[8])
 return '<small class="ruleNote">实验对照 · '+coatLabel(x[1],k)+(k===F[x[6]]?'　一致':'　有差异')+'</small>'
}
function stagePack(o){
 try{stagedPack=checkedPack(o);packMessage='已验证格式，等待启用。'}catch{stagedPack=null;packMessage='规则包无效。请核对构建、规则版本、性别、毛色列表与权重。'}
 show()
}
async function readPack(f){
 if(!f)return
 try{if(f.size>100000)throw Error();stagePack(JSON.parse(await f.text()))}catch{stagePack(null)}
}
function usePack(enable){
 if(enable&&stagedPack){activePack=stagedPack;localStorage.setItem(packKey,JSON.stringify(activePack))}
 else{activePack=null;localStorage.removeItem(packKey)}
 stagedPack=null;packMessage=enable?'已在种群仪表盘开启对照。':'已停用对照。';show()
}
function downloadRule(i,j){
 const x=labReport.results[i],rule=x.shortlist[j]
 try{dl('WildAtlas-规则-'+x.name+'-'+x.gender,checkedPack({schema:'atlas-rule-1',build:research.build,revision:research.revision,name:x.name,sex:x.gender,draw:rule?.draw??1,entries:rule?.entries||research.tables[x.name][x.gender].entries}))}
 catch{alert(tr('该方案的毛色列表与当前性别不兼容，无法导出。'))}
}
function packPanel(){
 const o=stagedPack||activePack
 let detail=''
 if(o){
 const samples=research.samples.filter(x=>x.name===o.name&&x.sex===o.sex)
 const score=f=>samples.filter(x=>f(x)===x.actual).length
 detail=`<p>${stagedPack?'待启用':'使用中'}　${cn(o.name)} · ${sex(o.sex)}　｜　本地 ${samples.length} 条　${tr("内置吻合")} ${score(x=>x.pred)} 条　实验吻合 ${score(x=>packGuess(o,x.seed))} 条</p>
 <details><summary>参数与种群差异</summary><p>随机抽取 ${o.draw} 次（0 表示直接归一化）。${tr("当前构建")} ${A.filter(x=>x[1]===o.name&&x[2]===o.sex&&x[3]!==5&&x[8]&&research.currentMaps.includes(x[0])&&packGuess(o,x[8])!==F[x[6]]).length} 只预测不同。</p>${table('排列 毛色 权重',o.entries.map(([l,w],i)=>[i+1,esc(l),w]))}</details>`
 }
 return `<section class="box"><h2>${tr("毛色规则包")}</h2><p>${tr('在「毛色研究」分组详情导出单组 JSON。只接受同构建和同基础版本。在仪表盘的毛色依据旁对照显示，保留正式推荐与历史数据。')}</p><div class="row"><label class="file">${tr("导入规则包")}<input type="file" hidden accept=".json" onchange="readPack(this.files[0])"></label>${stagedPack?btn('启用对照','usePack(true)',true):''}${activePack?btn('停用对照','usePack(false)'):''}${btn('进入毛色研究','visit(3)')}</div><small>${packMessage}</small>${detail}</section>`
}
function bookPage(){
 const n=bookAnimal,[latin,cap,cls,male,female]=bookData[n]||[]
 const namesInRules=Object.keys(R).filter(k=>speciesKey(k)===n)
 const first=namesInRules[0],limits=R[first]?.[1]||extraLimits[n]||[],level=research.caps[first]||cap
 const coats=Object.keys(D[n]).filter(k=>!bookTier||tileTier(n,k).includes(bookTier))
 const info=speciesStats(n)
 $('report').innerHTML=`<section class="box"><div class="row"><input id="bookSearch" type="search" placeholder="${tr("搜索中文、英文或学名")}"><select id="bookPick" onchange="if(!this.value)return;bookAnimal=this.value;bookTier='';show()"></select>${btn('打开收藏清单',"visit(1);openShelf(2,'"+n+"')")}${!first?'仅百科参考 · 存档映射待核':btn('查看种群',"visit(0,'*','"+(first||'')+"')")}</div></section>
 <section class="bookHead"><div class="cover" data-cover="${n}/SPECIES">${wildMark(info.group)}</div><div><small>${english(n)}　 /　 ${esc(latin||'')}</small><h2>${names[n]}</h2><p>${tr("猎物类别")} ${cls||'待核'}　·　${tr("普通难度")} ${level?'1–'+level+(isEnglish?'':' 级'):'待核'}　·　${tr("最大体重（kg）")}　${tr("雄")} ${male?+male.toFixed(2):'—'}　${tr("雌")} ${female?+female.toFixed(2):'—'}</p>
 <div class="row">${['白银','黄金','钻石'].map((v,i)=>tag(i+2)+' '+(limits[i]??'待核')).join('　')}</div></div></section>
 <section class="box"><h2>${tr("分布地图")}</h2><div class="row">${(distribution[n]||[]).map(m=>mapName(m)).join('　·　')||'待核实'}</div></section>
 <section class="box"><div class="line"><h2>${tr("毛色图册")}　${coats.length}</h2>${targetSelect('bookTier','全部稀有度',Object.fromEntries(Object.values(tierNames).map(t=>[t,t])),bookTier,'bookTier=this.value;show()')}</div><p>${tr("沿用个人收藏照片。无照片时显示类别线稿和近似配色，未核实颜色用中性底色。点击查看或添加照片。")}</p>
 <div class="animalGrid">${coats.map(k=>{
 const id=coatId(n,k)
 const tone=/ALBINO|WHITE|LEUCISTIC/.test(k)?'#faf9ee':/BLACK|MELANISTIC/.test(k)?'#343c42':/BROWN|TAN/.test(k)?'#a07a58':/GOLD|BLONDE/.test(k)?'#e3bb78':/GREY|GRAY/.test(k)?'#a9b0b5':'#dae6de'
 return `<button class="animalCard" onclick="record('${id}',null)"><div class="cover" style="background:${tone}" data-cover="${id}">${wildMark(info.group)}</div><div><strong>${Z[k]}</strong>${isEnglish?'':'<small>'+(isEnglish?'':english(k))+'</small>'}<small>${displayTier(n,k)} · ${tr(({1:'雄',2:'雌',12:'雌雄'})[D[n][k]])||'待核'}</small></div></button>`
 }).join('')||'当前分类无毛色'}</div></section>`
 const populate=q=>{
 const list=speciesIds.filter(k=>speciesSearchText(k).includes(searchText(q)))
 $('bookPick').innerHTML=(q?opt('','选择匹配物种'):'')+list.map(k=>opt(k,names[k])).join('')||opt('','暂无匹配')
 if(!q&&list.includes(n))$('bookPick').value=n
 }
 populate('')
 $('bookSearch').oninput=e=>populate(e.target.value)
 $('bookSearch').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){const el=$('bookPick');if(!el.value&&el.options.length>1)el.selectedIndex=1;if(el.value)el.onchange()}}
 showCovers().catch(()=>{})
}


const autoKey='autoProof-'+profile,trustKey='trustedProof-'+profile
let trustedProof=fetchStore(trustKey,[]),autoProof=localStorage.getItem(autoKey)!=='off'
function localProblem(x){
 const track=tracking[x.map]
 if(!track||track.rollback||track.ambiguous||!research.currentMaps.includes(x.map))return '地图版本、回档或时间待核'
 const periods=track.periods.filter(p=>p.start===x.before&&p.end===x.after)
 if(periods.length!==1||periods[0].alert)return '快照区间异常或缺失'
 const lost=periods[0].events.filter(e=>e[10]===-1&&e[1]===x.name&&e[2]===x.sex&&e[8]===x.seed&&Math.abs(e[4]-x.score)<1e-6)
 if(lost.length!==1||lost[0][3]===5)return '缺少唯一消失记录'
 return ''
}
async function autoLocal(add){
 const local=new Map(),rows=ledger.slice(),seen=new Set(rows.map(v=>v.id))
 for(const x of research.samples.filter(localEvidence)){
  const id=await evidenceId(proofBody(x))
  local.set(id,x)
  if(add&&!seen.has(id)){
   rows.push({...await authorRow(x),source:identityText,publisher:identityText,kind:'collection',decision:''})
   seen.add(id)
  }
 }
 let changed=rows.length!==ledger.length
 for(const {v,index,status,warnings} of auditGroups(rows)){
  if(v.hold||['pass','reject'].includes(v.decision)||v.kind!=='collection'||v.source!==identityText)continue
  if(!add&&v.decision!=='auto')continue
  const x=local.get(v.id)
  let issue=!x?'未找到当前本地配对':localProblem(x)
  try{
   if(v.key!==await publicKeyText())throw Error()
   await inspectRow(v)
  }catch{issue='签名或记录校验失败'}
  const decision=!issue&&!warnings.length&&status!=='conflict'?'auto':''
  if(v.decision!==decision||v.issue!==issue){
   rows[index]={...v,decision,issue};changed=true
  }
 }
 if(changed)await saveLedger(rows)
 const total=auditGroups().filter(x=>x.status==='auto').length
 return uiMessage('本地重新配对 {0} 条，当前自动通过 {1} 条。人工决定已保留。',local.size,total)
}
function setAutomatic(on){
 autoProof=on;localStorage.setItem(autoKey,on?'on':'off')
 if(on)auditRun(()=>autoLocal(true))
}
function batchAudit(value){
 const ids=[...document.querySelectorAll('.auditChoice:checked')].map(el=>Number(el.value))
 if(!ids.length)return alert(tr('请先勾选本页记录。'))
 const groups=auditGroups(),selected=ids.filter(i=>value!=='pass'||groups[i].status!=='conflict')
 if(!selected.length)return alert(tr('冲突组不能直接通过。'))
 const warnings=selected.filter(i=>groups[i].warnings.length).length
 if(!confirm(tr('确认')+({pass:'人工通过',reject:'排除','':'撤销决定并暂停自动审核'})[value]+' '+selected.length+' 条？其中 '+warnings+' 条有异常提示，跳过冲突 '+(ids.length-selected.length)+' 条。'))return
 return auditRun(async()=>{
  const next=ledger.slice()
  for(const i of selected)next[i]={...next[i],decision:value,hold:!value}
  await saveLedger(next)
  return '已处理 '+selected.length+' 条。'
 })
}
function togglePublisher(fp){
 const remove=trustedProof.includes(fp)
 if(!/^[0-9a-f]{64}$/.test(fp)||!confirm((remove?'移除信任并暂停该来源的自动通过？':'请独立核对完整指纹。信任后，该发布者已验签且无异常的审核包可自动通过。')+'\n'+fp))return
 trustedProof=remove?trustedProof.filter(k=>k!==fp):trustedProof.concat(fp)
 localStorage.setItem(trustKey,JSON.stringify(trustedProof))
 show()
}
function publisherTools(){
 const keys=new Set([...trustedProof,...ledger.filter(v=>v.kind==='review').map(v=>v.publisher)])
 return '<details><summary>'+tr("可信发布者")+' · '+trustedProof.length+'</summary><p>'+tr("默认不信任外部来源。导入审核发布包后可核对指纹并授权，移除后自动通过的记录恢复待审。")+'</p>'+[...keys].map(k=>'<p style="overflow-wrap:anywhere">'+esc(k)+' '+btn(trustedProof.includes(k)?'移除信任':tr('信任发布者'),"togglePublisher('"+k+"')")+'</p>').join('')+'</details>'
}

const logFurCodes=/*REF_logFurCodes*/
const vaultName='atlas-proof-'+profile,ledgerKey='ledger-'+research.build
const proofAlgo={name:'ECDSA',namedCurve:'P-256'},proofHash={name:'ECDSA',hash:'SHA-256'}
const proofBytes=x=>new TextEncoder().encode(JSON.stringify(x))
const proofHex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('')
function proofArray(s,length){
 if(typeof s!=='string'||s.length!==length*2||!/^[a-f0-9]+$/.test(s))throw Error(tr('签名字段异常'))
 return Uint8Array.from(s.match(/../g),v=>parseInt(v,16))
}
const digestProof=async x=>proofHex(await crypto.subtle.digest('SHA-256',proofBytes(x)))
const proofDb=new Promise((ok,fail)=>{
 const req=indexedDB.open(vaultName,1)
 req.onupgradeneeded=()=>req.result.createObjectStore('vault')
 req.onsuccess=()=>ok(req.result)
 req.onerror=()=>fail(req.error)
})
async function vault(key,val){
 const db=await proofDb
 return new Promise((ok,fail)=>{
  const tx=db.transaction('vault',val===undefined?'readonly':'readwrite'),obj=tx.objectStore('vault')
  const r=val===undefined?obj.get(key):obj.put(val,key)
  tx.oncomplete=()=>ok(r.result);tx.onabort=()=>fail(tx.error)
 })
}
let ledger=[],auditReady=false,auditBusy=false,auditMsg='',auditFilter='',auditPage=0,signer=null,identityText=''
const initAudit=(async()=>{
 ledger=await vault(ledgerKey)||[]
 signer=await vault('identity')
 if(!signer){signer=await crypto.subtle.generateKey(proofAlgo,false,['sign','verify']);await vault('identity',signer)}
 identityText=await digestProof(await publicKeyText())
 if(buildKnown)auditMsg=await autoLocal(autoProof)
 auditReady=true
})().catch(()=>auditMsg=tr('审核库暂不可用，请检查本地存储。')).finally(()=>{
 if(tab===3&&(labMode===2||labSource==='reviewed'))show()
})
async function publicKeyText(){return proofHex(await crypto.subtle.exportKey('raw',signer.publicKey))}
async function signProof(value){return proofHex(await crypto.subtle.sign(proofHash,signer.privateKey,proofBytes(value)))}
async function verifyProof(key,value,sig){
 const pub=await crypto.subtle.importKey('raw',proofArray(key,65),proofAlgo,false,['verify'])
 if(!await crypto.subtle.verify(proofHash,pub,proofArray(sig,64),proofBytes(value)))throw Error(tr('签名验证失败'))
}
function proofBody(x){
 const e=x.evidence
 if(!validSample(x)||x.actual.startsWith('FABLED_')||!e||!own(logFurCodes,e.coat)||logFurCodes[e.coat]!==x.actual||
 ![e.lead,e.lag].every(t=>Number.isSafeInteger(t)&&t>0)||e.prior===e.post)throw Error('配对依据不符合要求')
 proofArray(e.prior,32);proofArray(e.post,32)
 const score=new DataView(proofArray(e.raw,4).buffer).getFloat32(0,true)
 if(!Number.isFinite(score)||score<=0)throw Error('原始评分无效')
 return {...cleanSample(x),evidence:{raw:e.raw,prior:e.prior,post:e.post,lead:e.lead,lag:e.lag,coat:e.coat}}
}
function localEvidence(x){
 try{return !!proofBody(x)}catch{return false}
}
const evidenceId=x=>digestProof(['observation-1',research.build,x])
async function authorRow(x){
 const body=proofBody(x),id=await evidenceId(body),key=await publicKeyText()
 return {id,body,key,sig:await signProof(['row-1',research.build,id,key])}
}
async function inspectRow(row){
 const {id,key,sig}=row,body=proofBody(row.body)
 if(await evidenceId(body)!==id)throw Error('样本标识与证据不一致')
 await verifyProof(key,['row-1',research.build,id,key],sig)
 return {id,key,sig,body}
}
async function signedPacket(rows,kind){
 if(!buildKnown||!rows.length||rows.length>10000)throw Error('每包需 1 至 10000 条记录')
 const key=await publicKeyText()
 const pack={schema:'atlas-proof-1',build:research.build,kind,key,rows}
 return {...pack,signature:await signProof(pack)}
}
async function checkPacket(pack){
 if(!buildKnown||pack.build!==research.build||pack.schema!=='atlas-proof-1'||!['collection','review'].includes(pack.kind)||!Array.isArray(pack.rows)||!pack.rows.length||pack.rows.length>10000)throw Error('构建号或签名包格式不匹配')
 const {signature,...body}=pack
 await verifyProof(pack.key,body,signature)
 const rows=[]
 for(const raw of pack.rows){
  if(pack.kind==='collection'&&raw.key!==pack.key)throw Error('采集者不匹配')
  const row=await inspectRow(raw)
  rows.push({...row,source:await digestProof(row.key),publisher:await digestProof(pack.key),kind:pack.kind,decision:''})
 }
 return rows
}
async function saveLedger(rows){
 if(rows.length>20000)throw Error('审核库上限为 20000 条')
 await vault(ledgerKey,rows);ledger=rows
}
async function ingest(packet){
 const incoming=await checkPacket(packet)
 const index=new Map(ledger.map(x=>[x.id,x]))
 for(const row of incoming)if(!index.has(row.id))index.set(row.id,row)
 const added=index.size-ledger.length
 await saveLedger([...index.values()])
 return '签名通过。新增 '+added+' 条，重复 '+(incoming.length-added)+' 条。发布方 '+incoming[0].publisher.slice(0,16)
}
async function signedBackup(){
 await initAudit
 if(!auditReady)throw Error()
 return {build:research.build,rows:ledger}
}
async function mergeBackupRows(o){
 if(o.build!==research.build||!Array.isArray(o.rows)||!o.rows.length)return
 await initAudit
 if(!auditReady||o.rows.length>20000)throw Error()
 const rows=new Map(ledger.map(v=>[v.id,v]))
 for(const v of o.rows){
  const row=await inspectRow(v)
  if(!rows.has(row.id))rows.set(row.id,{...row,source:await digestProof(row.key),publisher:'',kind:'backup',decision:''})
 }
 await saveLedger([...rows.values()])
}
function auditGroups(rows=ledger){
 const colors=new Map(),stats=new Map(),reused=new Map(),results=[]
 const note=x=>{
  const id=seedKey(x)
  if(!colors.has(id))colors.set(id,new Set())
  colors.get(id).add(x.actual)
 }
 for(const x of research.samples)note(x)
 for(const v of rows){
  if(v.decision==='reject')continue
  const x=v.body,id=v.source+'|'+x.name+'|'+x.sex
  note(x)
  const group=stats.get(id)||{count:0,rare:0}
  group.count++
  if(tileTier(speciesKey(x.name),x.actual).includes('稀有'))group.rare++
  stats.set(id,group)
  const seed=v.source+'|'+x.seed
  reused.set(seed,(reused.get(seed)||0)+1)
 }
 const unique=new Set()
 for(const [index,v] of rows.entries()){
  const x=v.body,id=seedKey(x),group=stats.get(v.source+'|'+x.name+'|'+x.sex)
  const warnings=[]
  if(group?.count>=10&&group.rare/group.count>=.3)warnings.push('同来源稀有占比偏高')
  if(reused.get(v.source+'|'+x.seed)>1)warnings.push('来源内种子重复')
  if(x.evidence.lead+x.evidence.lag>86400*7)warnings.push('配对跨度超过七天')
  const score=new DataView(proofArray(x.evidence.raw,4).buffer).getFloat32(0,true)
  if(score>R[x.name]?.[1]?.[2]*2)warnings.push('超过钻石线两倍')
  if(v.issue)warnings.push(v.issue)
  const status=v.decision==='reject'?'reject':colors.get(id)?.size>1?'conflict':v.decision==='pass'?'pass':warnings.length?'flag':v.decision==='auto'?'auto':!v.hold&&v.kind==='review'&&trustedProof.includes(v.publisher)?'trusted':'pending'
  const usable=['auto','pass','trusted'].includes(status)&&!unique.has(id)
  if(usable)unique.add(id)
  results.push({index,v,x,warnings,status,score,usable})
 }
 return results
}
const approvedRows=()=>auditGroups().filter(r=>r.usable)
const reviewedSamples=()=>approvedRows().map(r=>r.x)
const auditLabels={pending:'待审',flag:'异常待核',conflict:'冲突隔离',auto:'本机自动通过',trusted:'可信发布者通过',pass:'人工通过',reject:'已排除'}
async function auditRun(task){
 if(auditBusy||!auditReady)return
 auditBusy=true;auditMsg=tr('正在检查签名与配对证据…');show()
 try{auditMsg=await task()}catch(e){auditMsg='未完成操作。'+e.message}
 finally{auditBusy=false;show()}
}
async function signLocal(download){
 const rows=[]
 for(const x of research.samples.filter(localEvidence))rows.push(await authorRow(x))
 const packet=await signedPacket(rows,'collection')
 if(!download)return ingest(packet)
 dl('WildAtlas-签名采集-'+research.build,packet)
 return '已生成 '+rows.length+' 条签名记录。'
}
async function publishReviewed(){
 const items=approvedRows().map(({v:{id,key,sig,body}})=>({id,key,sig,body}))
 if(!items.length)throw Error('没有可发布的已审核样本。')
 for(let i=0;i<items.length;i+=10000){
  const packet=await signedPacket(items.slice(i,i+10000),'review')
  dl('WildAtlas-审核发布-'+research.build+'-'+(1+i/10000),packet)
 }
 return '已生成 '+items.length+' 条审核记录，保留原作者签名。'
}
function importAudit(file){
 if(!file)return
 auditRun(async()=>{
  if(file.size>16000000)throw Error('文件超过 16 MB。')
  return ingest(JSON.parse(await file.text()))
 })
}
function decideAudit(i,value){
 const row=auditGroups()[i]
 if(!row||value==='pass'&&row.status==='conflict')return
 if(value==='pass'&&row.warnings.length&&!confirm(tr('该记录存在异常，已复核证据并确认保留？')))return
 auditRun(async()=>{
  const next=ledger.slice()
  next[i]={...row.v,decision:value,hold:!value}
  await saveLedger(next)
  return '已更新审核结果。'
 })
}
function reviewDesk(c,r){
 M.hidden=true
 $('filters').style.display='none'
 c.innerHTML=btn('← 毛色研究',"labSelect(0,'local')")+btn('离线审核库','show()',true)+btn('分析已审核样本',"labSelect(0,'reviewed')")
 if(!auditReady||!buildKnown){
  r.innerHTML='<section class="box">'+esc(!buildKnown?tr('未知游戏构建，暂不开放签名与审核。'):auditMsg||tr('正在打开本地审核库…'))+'</section>';return
 }
 const groups=auditGroups(),list=groups.filter(v=>!auditFilter||v.status===auditFilter).sort((a,b)=>['conflict','flag','pending','auto','trusted','pass','reject'].indexOf(a.status)-['conflict','flag','pending','auto','trusted','pass','reject'].indexOf(b.status))
 const pages=Math.max(1,Math.ceil(list.length/20))
 auditPage=Math.min(auditPage,pages-1)
 const count=research.samples.filter(localEvidence).length
 const lines=list.slice(auditPage*20,auditPage*20+20).map(({v,x,index,status,score,warnings,usable})=>{
  const e=x.evidence
  const detail=`<details><summary>${v.source.slice(0,12)}…</summary><div style="max-width:310px;white-space:normal;overflow-wrap:anywhere">${status==='auto'?'本机签名与当前配对一致，快照区间正常，个体唯一消失。<br>':v.hold?'已暂停自动审核。<br>':''}${tr("记录 ID")}　${v.id}<br>${tr("采集者")}　${v.source}<br>${tr("发布者")}　${v.publisher||'备份重新核验'}<br>${tr("原始评分")}　${score}（${e.raw}）<br>${tr("毛色代码")}　${esc(e.coat)}<br>${tr("猎获前")} ${e.lead} ${tr("秒")}　${e.prior}<br>${tr("猎获后")} ${e.lag} ${tr("秒")}　${e.post}</div></details>`
  return ['<input class="auditChoice" type="checkbox" aria-label="选择样本" value="'+index+'">',cn(x.name)+' · '+sex(x.sex),x.seed,coatLabel(x.name,x.actual),detail,tr(auditLabels[status])+(status==='pass'&&!usable?' · 已去重':'')+warnings.map(w=>'<br><small>'+w+'</small>').join(''),
  (status!=='pass'&&status!=='conflict'?btn('通过',"decideAudit("+index+",'pass')"):'')+(status!=='reject'?btn('排除',"decideAudit("+index+",'reject')"):'')+((v.decision||status==="trusted")?btn('撤销',"decideAudit("+index+",'')"):'')]
 })
 r.innerHTML=`<section class="box"><div class="line"><h2>${tr("本地审核与签名发布")}</h2><small>Steam ${tr("构建")} ${esc(research.build)}</small></div>
 <p>${uiMessage('本地可签名 {0} / {1} 条。导出含种子、物种、性别、日志毛色、原始评分、相对时间、快照摘要和公开密钥。相同密钥的记录可关联。',count,research.samples.length)}</p>
 <div class="row">${btn('审核本地样本','auditRun(()=>autoLocal(true))',true)}${btn('导出签名采集包','auditRun(()=>signLocal(true))')}<label class="file">${tr("导入签名包")}<input hidden type=file accept=".json" onchange="importAudit(this.files[0])"></label>${btn('导出审核发布包','auditRun(publishReviewed)')}</div>
 <p><label><input type="checkbox" onchange="setAutomatic(this.checked)" ${autoProof?'checked':''}> ${tr("启动和刷新后自动审核本地样本")}</label></p>${publisherTools()}<p role="status">${esc(tr(auditMsg))}</p>
 <details><summary>${tr("如何核对来源和等级")}</summary><p style="overflow-wrap:anywhere">${tr("本机公钥指纹")}　${identityText}</p><p>${tr("请与贡献者另行核对完整指纹。每把密钥可关联多条记录，一人也可拥有多把密钥。签名验证内容和来源密钥，不能确认存档真实、未使用 MOD 或采集者身份。快照摘要用于比对原件，无法单独复现配对。")}</p><p>${tr("旧版无签名样本只在社区参考中使用。未信任的签名包先待审，异常需复核，冲突组暂时隔离。已通过的样本按物种、性别、种子去重。已信任发布者可自动通过。")}</p></details></section>`+
 cards([[tr('本机自动通过'),groups.filter(v=>v.status==='auto').length],[tr('人工通过'),groups.filter(v=>v.status==='pass').length],[tr('可信发布'),groups.filter(v=>v.status==='trusted').length],[tr('待审核'),groups.filter(v=>v.status==='pending').length],[tr('异常与冲突'),groups.filter(v=>['flag','conflict'].includes(v.status)).length],[tr('可用于研究'),groups.filter(v=>v.usable).length]])+
 `<section class="box"><div class="line"><h2>${tr("逐条复核")}　${list.length}</h2>${targetSelect('auditFilter','全部状态',auditLabels,auditFilter,'auditFilter=this.value;auditPage=0;show()')}</div><div class="row"><label><input type="checkbox" onchange="document.querySelectorAll('.auditChoice').forEach(el=>el.checked=this.checked)"> ${tr("全选本页")}</label>${btn('批量通过',"batchAudit('pass')")}${btn('批量排除',"batchAudit('reject')")}${btn('批量撤销',"batchAudit('')")}</div>${lines.length?table('选择 物种 种子 日志毛色 来源与证据 状态 操作',lines):'<p>'+tr("暂无记录")+'。'+tr("可先把本地样本送审，或导入其他玩家的签名包。")+'</p>'}
 <div class="row">${btn('上一页','auditPage=Math.max(0,auditPage-1);show()')} ${auditPage+1} / ${pages} ${btn('下一页','auditPage++;show()')}</div></section>`
 for(const el of r.querySelectorAll('button,input'))el.disabled=auditBusy
}



function diag80(){
 return {lastRefreshIssue:sessionStorage.getItem('lastIssue90')||'none',backgroundMemory:document.hidden?'lowRequested':'normal',version:'1.2.0',build:research.build,revision:research.revision,species:speciesIds.length,
  maps:new Set(A.map(x=>x[0])).size,population:A.length,trophies:B.length,logs:hunts.length,
  unmappedSpecies:A.filter(x=>!own(R,x[1])).length,unknownCoats:A.filter(x=>!F[x[6]]&&x[3]!==5).length,
  unknownLevels:A.filter(x=>!x[9]).length,paired:research.samples.length,reviewReady:auditReady,
  invalidPeriods:Object.values(tracking).flatMap(t=>t.periods).filter(p=>p.alert).length}
}
function settings80(){
 const d=diag80()
 return `<section class="box"><h2>${tr("后台与通知")}</h2><div class="row">
 <label><input type="checkbox" ${prefs.tray?'checked':''} onchange="setPref('tray',this.checked);syncTray()">${tr("最小化到托盘并继续检查")}</label>
 <label><input type="checkbox" ${prefs.toast?'checked':''} onchange="setPref('toast',this.checked)">${tr("Windows 新目标提醒")}</label></div>
 <p>${tr("双击托盘图标恢复窗口，右键可退出。关闭主窗口会退出应用。")}</p></section>
 <section class="box"><div class="line"><h2>${tr("数据诊断")}</h2>${btn('导出脱敏报告',"dl('WildAtlas-diagnostics',diag80())")}</div>
 <p>${tr("已读")} ${d.maps} ${tr("张地图")}，${d.population} ${tr("只动物")}。${tr("物种待核")} ${d.unmappedSpecies}，${tr("毛色待核")} ${d.unknownCoats}，${tr("等级待核")} ${d.unknownLevels}，${tr("异常区间")} ${d.invalidPeriods}。</p>
 <small>${tr("报告含版本、计数、状态及本次运行最近的刷新错误类别，不含存档路径或照片。请勿将完整备份当作诊断文件。")}</small></section>
 <section class="box"><div class="line"><h2>${tr("荒野图鉴")} · v1.2.0</h2>${btn('重新查看引导','welcome80Show()')}</div><p>${tr("非官方社区工具。来源和隐私边界见随包说明。仅在你主动导出后生成分享文件。")}</p></section>`
}
function syncTray(){sendNative(prefs.tray?'trayOn':'trayOff')}
function welcome80Show(){
 const d=$('welcome80')||document.createElement('dialog')
 d.id='welcome80';d.style.cssText='padding:0;width:min(590px,94vw);border:0;border-radius:18px'
 d.innerHTML=`<div class="albumBanner"><small>WILD ATLAS　 /　 v1.2.0</small>${languageMenu()}<h2>${tr("欢迎来到荒野图鉴")}</h2><p>${tr("本地读取存档，个人收藏保存在这台电脑。")}</p></div>
 <div style="padding:18px 26px"><h2>${diag80().maps} ${tr("张地图")}　·　${fmt(A.length)} ${tr("只动物")}</h2><p>${tr("种群来自游戏快照。奖牌按评分线计算，实际结算可能降级。等级和毛色是估算或预测，请以游戏为准。")}</p>
 <p>${tr("按 Ctrl + K 查找物种或页面。先在设置中核对账号，再从收藏清单标记心愿，在出猎计划中寻找目标。换电脑前请在设置中创建完整备份。")}</p>
 <div class="row">${[['refresh','自动刷新'],['daily','每日备份'],['tray','最小化到托盘'],['toast','桌面提醒']].map(([k,t])=>`<label><input type="checkbox" id="w-${k}" ${(k==='refresh'?$('autoRead').checked:prefs[k])?'checked':''}> ${tr(t)}</label>`).join('')}</div>
 <div class="row" style="margin-top:20px">${btn('检查账号与数据','finishWelcome(10)')}${btn('开始使用　→','finishWelcome(7)',true)}</div></div>`
 if(!d.isConnected)document.body.append(d)
 d.showModal()
}
function finishWelcome(i){
 $('autoRead').checked=$('w-refresh').checked;$('autoRead').onchange()
 for(const k of ['daily','tray','toast'])setPref(k,$('w-'+k).checked)
 syncTray();localStorage.setItem('welcome80-'+profile,'1');$('welcome80').close();visit(i)
}
async function restore80(raw){
 let snapshot,keys,oldLedger
 try{
  await initAudit
  const incoming=JSON.parse(raw)
  if(incoming.profile!==profile||incoming.format!==3||!auditReady)throw Error()
  snapshot=[cache,key,seedStore,trashKey].map(k=>[k,localStorage.getItem(k)])
  keys=new Set(await photo('getAllKeys'));oldLedger=ledger
  await recover(new Blob([raw]),true)
  const written=JSON.parse(localStorage.getItem(cache))
  if(!written||JSON.stringify(written)!==JSON.stringify(state)||JSON.stringify(JSON.parse(localStorage.getItem(key)||'{}'))!==JSON.stringify(notes))throw Error()
  const stored=new Set(await photo('getAllKeys'))
  for(const k of Object.keys(incoming.photos))if(!stored.has(k))throw Error()
  sendNative('merged')
 }catch(e){
  try{
   if(keys)for(const k of await photo('getAllKeys'))if(!keys.has(k))await photo('delete',k)
   if(oldLedger)await saveLedger(oldLedger)
   if(snapshot)for(const [k,v] of snapshot)if(localStorage.getItem(k)!==v)v===null?localStorage.removeItem(k):localStorage.setItem(k,v)
  }finally{sendNative('rollback')}
 }
}


let fieldMode=0,fieldFilter='',fieldMap='',fieldSex=0,fieldSpecies='GRAY_WOLF',fieldShared=false,fieldNatural=false
const fieldStates=['等待猎获','等待配对','验证成功','验证失败','无法确认','已失效','已取消']
const fieldDB=dd.field??={tasks:[],trials:[]}
const fieldClock=()=>{const now=new Date();return new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,19).replace('T',' ')}
const fieldKey=x=>JSON.stringify([x[0],x[1],x[2],x[8]])
const fieldUnknown=(reason)=>({code:4,reason})
function fieldResolve(t,source=tracking,live=liveIndex,logs=hunts,samples=research.samples){
 const x=t.row,m=x[0],a=source[m],id=identity(x)
 if(t.cancel)return {code:6,reason:'手动停止'}
 if(t.revision!==research.revision)return {code:5,reason:'规则版本改变'}
 if(!a||!research.currentMaps.includes(m))return fieldUnknown('缺少当前地图快照')
 if(a.rollback||a.ambiguous||a.now<t.start)return fieldUnknown('快照回退或时间冲突')
 const periods=a.periods.filter(p=>p.end>t.start)
 let date=t.start,gone=[]
 for(const p of periods){
  if(p.start!==date)return fieldUnknown('快照区间不连续')
  date=p.end
  if(p.alert)return {code:5,reason:p.alert}
  for(const y of p.events)if(identity(y)===id){
   if(y[10]!==-1)return fieldUnknown('个体重新出现')
   gone.push(p)
  }
  if(gone.length)break
 }
 if(!gone.length){
  if(date!==a.now||!live.get(id))return fieldUnknown('未找到唯一的消失事件')
  return {code:0,reason:'仍在种群'}
 }
 if(gone.length!==1||live.has(id))return fieldUnknown('个体身份重复')
 const p=gone[0],fits=h=>h.name===x[1]&&h.sex===x[2]&&h.map===m&&h.seed===x[8]&&p.start<h.time&&h.time<p.end&&Math.abs((h.rawScore??h.score)-x[4])<.000001
 const hs=logs.filter(fits),ss=samples.filter(fits)
 if(!hs.length&&!ss.length)return {code:1,reason:'消失于 '+p.end}
 if(hs.length!==1||ss.length!==1)return fieldUnknown('日志或配对证据不唯一')
 const h=hs[0],s=ss[0]
 if(deletedHunts.has(h.id)||h.conflict||!h.valid||s.before!==p.start||s.after!==p.end||s.time!==h.time||s.actual!==h.actual||!localEvidence(s))return fieldUnknown('记录已删除、配对冲突或缺少原始证据')
 return {code:t.pred===s.actual?2:3,actual:s.actual,reason:s.time,id:h.id}
}
function fieldSync(){
 let changed=false
 for(const t of fieldDB.tasks){
  const result=fieldResolve(t)
  if(JSON.stringify(t.result)!==JSON.stringify(result)){
   t.result=result;t.unread=true;changed=true
  }
 }
 if(changed)keep()
}
const fieldUnread=()=>fieldDB.tasks.filter(t=>t.unread).length
function fieldAlert(){
 const list=fieldDB.tasks.filter(t=>t.unread)
 if(!list.length||$('fieldAlert'))return
 const summary=fieldStates.map((label,i)=>{const count=list.filter(t=>t.result.code===i).length;return count?label+' '+count:''}).filter(Boolean).join('　')
 const box=document.createElement('div')
 box.className='fieldAlert';box.id='fieldAlert'
 box.innerHTML='<strong>研究任务更新</strong>　'+summary+' '+btn('查看结果','fieldGo(1)')+btn('已读','fieldRead()')
 document.querySelector('main').prepend(box)
}
function fieldRead(){for(const t of fieldDB.tasks)t.unread=false;keep();$('fieldAlert')?.remove();show()}
function fieldStart(x){
 const a=tracking[x[0]],pred=F[x[6]],k=fieldKey(x)
 if(!buildKnown||!a||a.rollback||a.ambiguous||!research.currentMaps.includes(x[0])||!liveIndex.get(identity(x))||!x[8]||!pred||isFabled(pred)||x[3]===5)return alert(tr('快照或毛色证据不足，无法建任务。'))
 if(fieldDB.tasks.some(t=>identity(t.row)===identity(x)&&!t.cancel&&t.result.code!==5))return fieldGo(1)
 const t={row:x.slice(0,10),pred,start:a.now,revision:research.revision,created:fieldClock(),unread:false}
 t.result=fieldResolve(t)
 fieldDB.tasks.unshift(t);dd.targets[k]=true
 keep();fieldGo(1)
}
function fieldStop(i){
 const t=fieldDB.tasks[i]
 if(!confirm(tr('停止追踪，并取消该个体的定向标记？')))return
 t.cancel=true;delete dd.targets[fieldKey(t.row)];t.result=fieldResolve(t);t.unread=false;keep();show()
}
function fieldGo(mode,n=fieldSpecies){
 fieldMode=mode;fieldSpecies=n;visit(12)
}
function fieldCandidates(n){dn=n;deskMode=2;dg=fieldSex;dgo=false;visit(11)}
function fieldTasks(){
 fieldSync()
 const list=fieldDB.tasks.map((t,i)=>{
  const x=t.row,r=t.result,h=hunts.findIndex(h=>h.id===r.id)
  return [(t.unread?'● ':'')+tr(fieldStates[r.code]),cn(x[1])+' · '+sex(x[2]),mapName(x[0]),coatLabel(x[1],t.pred),r.actual?coatLabel(x[1],r.actual):'—','<details><summary>'+esc(r.reason)+'</summary>'+tr("快照")+' '+esc(t.start)+'<br>'+tr("评分")+' '+x[4]+' · 种子 '+x[8]+'<br>'+tr("规则")+' '+esc(t.revision)+'</details>',h>=0?btn('猎获详情','huntDialog('+h+')'):[0,1,4].includes(r.code)?btn('停止','fieldStop('+i+')'):'—']
 })
 const archive=Object.entries(state.desk84).filter(([k,v])=>k!==dscope&&v.field?.tasks?.length).map(([k,v])=>'<p>'+esc(k)+'　历史任务 '+v.field.tasks.length+' 项，未完成的任务已因构建变化失效。</p>').join('')
 return '<section class="box"><div class="row"><h2>'+tr("当前构建")+' · '+countLabel(list.length,'项任务','task')+'</h2>'+btn('全部已读','fieldRead()')+btn('选择目标',"fieldCandidates(fieldSpecies)")+'</div><p>'+tr("保存个体与猎获前快照时间。刷新后核对消失区间、种子、性别、原始评分与日志证据。仅消失不能证明已猎获。")+'</p>'+(list.length?table('进度 目标 地图 预测 实测 依据 操作',list):'<p>'+tr("从「毛色覆盖与目标」点击「建任务」，猎获后刷新存档即可。")+'</p>')+archive+'</section>'
}
function fieldRows(){
 const rows=new Map(),blocked=new Set(),seen=new Set()
 function add(x,source){
  if(!validSample(x)||isFabled(x.actual))return
  const key=seedKey(x),last=rows.get(key)
  if(last&&last.actual!==x.actual)blocked.add(key)
  if(!last)rows.set(key,{...x,source,pred:seedResult(x.name,x.sex,x.seed).k})
 }
 if(buildKnown){
  const paired=new Map()
  for(const h of hunts)if(h.seed){
   const k=dkey(h)+h.time
   paired.set(k,paired.has(k)?null:h)
  }
  for(const x of research.samples){
   const h=paired.get(dkey(x)+x.time)
   seen.add(seedKey(x))
   if(!h||deletedHunts.has(h.id)||h.conflict||!h.valid||h.actual!==x.actual||fieldNatural&&purposeful(h)||!localEvidence(x))continue
   add(x,'local')
  }
  if(fieldShared&&auditReady)for(const r of auditGroups()){
   if(r.status==='conflict')blocked.add(seedKey(r.x))
   if(r.usable&&!seen.has(seedKey(r.x))&&r.v.source!==identityText)add(r.x,r.v.source)
  }
 }
 for(const key of blocked)rows.delete(key)
 return {rows:[...rows.values()],blocked:blocked.size}
}
function fieldTrust(list){
 if(!list.length)return tr('未验证')
 const misses=list.filter(x=>x.actual!==x.pred).length
 if(misses)return misses>=3?tr('多次偏差'):tr('存在争议')
 if(list.length<10||list.filter(x=>heldSeed(x.seed)).length<3)return tr('初步支持')
 return new Set(list.map(x=>x.source)).size>1?tr('多来源支持'):tr('多次吻合')
}
function fieldOverview(){
 const {rows,blocked}=fieldRows(),by=new Map(),live=new Map()
 for(const x of rows){
  const n=speciesKey(x.name)
  if(!by.has(n))by.set(n,[])
  by.get(n).push(x)
 }
 for(const x of A){
  if(!research.currentMaps.includes(x[0])||fieldMap!==''&&x[0]!==+fieldMap||fieldSex&&x[2]!==fieldSex||x[3]===5||!x[8]||!liveIndex.get(identity(x)))continue
  const n=speciesKey(x[1]),c=F[x[6]]
  if(!D[n]?.[c]?.includes(x[2])||isFabled(c))continue
  if(!live.has(n))live.set(n,[])
  live.get(n).push(x)
 }
 const items=speciesIds.map(n=>{
  const list=(by.get(n)||[]).filter(x=>!fieldSex||x.sex===fieldSex),covered=new Set(list.map(x=>x.sex+'/'+x.actual))
  const total=Object.entries(D[n]).reduce((s,[k,v])=>s+(isFabled(k)?0:fieldSex?+v.includes(fieldSex):v.length),0)
  const misses=list.filter(x=>x.pred!==x.actual).length
  const available=live.get(n)||[],missing=available.filter(x=>!covered.has(x[2]+'/'+F[x[6]]))
  const rare=missing.some(x=>target(x).rare),diff=available.some(x=>activePack?.name===x[1]&&activePack.sex===x[2]&&packGuess(activePack,x[8])!==F[x[6]])
  return {n,list,misses,covered:covered.size,total,rare,diff,eligible:missing.length||diff}
 }).filter(x=>(!fieldMap||live.has(x.n))&&(!fieldFilter||({empty:!x.list.length,error:x.misses,rare:x.rare,low:x.list.length<10,diff:x.diff,eligible:x.eligible})[fieldFilter])).sort((a,b)=>b.misses-a.misses||b.list.length-a.list.length||+!!b.eligible-+!!a.eligible)
 const count=items.reduce((s,x)=>s+x.list.length,0),errors=items.reduce((s,x)=>s+x.misses,0)
 const filters={empty:'尚未研究',error:'存在偏差',low:'不足 10 条',rare:'稀有待验证',diff:'启用规则有分歧',eligible:'可研究'}
 return '<div class="row fieldTools"><select onchange="fieldFilter=this.value;show()">'+[['','全部进度'],...Object.entries(filters)].map(([k,t])=>opt(k,t).replace('<option ',k===fieldFilter?'<option selected ':'<option ')).join('')+'</select><select onchange="fieldMap=this.value;show()">'+[['','全部地图'],...research.currentMaps.map(i=>[String(i),mapName(i)])].map(([k,t])=>opt(k,t).replace('<option ',k===fieldMap?'<option selected ':'<option ')).join('')+'</select>'+[0,1,2].map(i=>btn(i?sex(i):tr('全部性别'),'fieldSex='+i+';show()',fieldSex===i)).join('')+'</div>'+
 cards([['显示物种',items.length],['有样本',items.filter(x=>x.list.length).length],['有效种子',count],['预测偏差',errors]])+
 '<section class="box"><h2>'+tr("普通毛色")+' · '+tr("组合覆盖")+'</h2><p>'+tr('地图限定可选目标，统计使用该物种在所有地图的有效样本。')+' '+tr("排除冲突种子")+' '+blocked+(isEnglish?'. ':' 个。')+tr("支持程度仅描述已观测样本。")+'</p>'+
 table('物种 种子 覆盖 吻合率 样本表现 研究',items.map(x=>[names[x.n],x.list.length,x.covered+' / '+x.total,rate(x.list.length-x.misses,x.list.length),fieldTrust(x.list),btn('验证',"fieldGo(2,'"+x.n+"')")+btn(x.rare?'稀有目标':x.diff?'规则分歧':'找目标',"fieldCandidates('"+x.n+"')")]))+'</section>'
}
let fieldChoices=[]
function fieldFreeze(i){
 const {name,gender,rule}=fieldChoices[i]
 const prior=new Set([...research.samples,...(auditReady?reviewedSamples():[])].filter(x=>x.name===name&&x.sex===gender).map(x=>x.seed))
 const t={name,gender,rule,revision:research.revision,prior:[...prior],date:fieldClock()}
 if(fieldDB.trials.some(y=>y.name===name&&y.gender===gender&&JSON.stringify(y.rule)===JSON.stringify(rule)&&y.revision===research.revision))return alert(tr('该方案已经冻结。'))
 fieldDB.trials.unshift(t);keep();show()
}
function fieldForward(t,list){
 const prior=new Set(t.prior)
 return list.filter(x=>x.source==='local'&&x.name===t.name&&x.sex===t.gender&&x.time>t.date&&!prior.has(x.seed))
}
function fieldTest(){
 fieldChoices=[]
 const {rows}=fieldRows(),list=rows.filter(x=>speciesKey(x.name)===fieldSpecies)
 const info=analyzeLab(list)
 let html='<section class="box"><div class="row"><select onchange="fieldSpecies=this.value;show()">'+speciesIds.map(n=>opt(n,names[n]).replace('<option ',n===fieldSpecies?'<option selected ':'<option ')).join('')+'</select>'+btn('寻找目标','fieldCandidates(fieldSpecies)')+btn('原始实验室','labSelect(0,labSource);visit(3)')+'</div><p>'+tr("按种子固定分组，约 20% 留出。训练满 10 条后自动筛选前三个方案。冻结后只统计此后新增的本地独立种子，不自动替换内置规则。")+'</p></section>'
 const score=(xs,fn)=>xs.length?xs.filter(x=>fn(x)===x.actual).length+' / '+xs.length:'—'
 for(const group of info.results){
  const {name,gender,shortlist}=group,all=list.filter(x=>x.name===name&&x.sex===gender),train=all.filter(x=>!heldSeed(x.seed)),test=all.filter(x=>heldSeed(x.seed))
  const models=[{title:'内置规则',base:true},...shortlist]
  if(activePack?.name===name&&activePack.sex===gender)models.push({...activePack,title:'启用的实验规则'})
  const scores=models.map(r=>{
   const predict=x=>r.base?x.pred:packGuess(r,x.seed)
   const i=fieldChoices.push({name,gender,rule:{title:r.title,entries:r.entries,draw:r.draw}})-1
   return [ruleLabel(r.title),score(train,predict),score(test,predict),r.base?tr('基准'):btn('冻结方案','fieldFreeze('+i+')')]
  })
  const coats=new Set(all.flatMap(x=>[x.actual,x.pred]))
  const matrix=[...coats].map(c=>{
   const pred=all.filter(x=>x.pred===c),actual=all.filter(x=>x.actual===c)
   return [coatLabel(name,c),tr(tierNames[tierIndex.get(coatGroup(name,gender,c))]||'待核实'),pred.length,actual.length,fieldTrust(pred),actual.filter(x=>x.pred!==c).length]
  })
  const errors=Object.entries(group.matrix).filter(([k])=>{const [a,b]=k.split('|');return a!==b}).map(([k,v])=>[...k.split('|').map(c=>coatLabel(name,c)),v])
  html+='<section class="box"><h2>'+sex(gender)+' · '+uiMessage('{0} 条',group.count)+'　'+tr(group.status)+'</h2>'+table('规则 训练吻合 留出吻合 新样本验证',scores)+'<h3>'+tr("按预测毛色核对")+'</h3>'+table('毛色 稀有度 预测 实测 预测表现 漏判',matrix)+(errors.length?'<h3>'+tr('偏差分组')+'</h3>'+table('内置预测 实际毛色 次数',errors):'')+'</section>'
 }
 if(!info.results.length)html+='<section class="box">'+tr("暂无符合条件的有效种子。可先寻找目标，完成猎获后刷新。")+'</section>'
 const trials=[]
 fieldDB.trials.forEach((t,i)=>{
  if(speciesKey(t.name)!==fieldSpecies)return
  const fresh=fieldForward(t,list)
  trials.push([sex(t.gender),esc(ruleLabel(t.rule.title)),esc(t.date),score(fresh,x=>x.pred),t.revision===research.revision?score(fresh,x=>packGuess(t.rule,x.seed)):tr('版本已变'),btn('移除','fieldRemove('+i+')')])
 })
 return html+'<section class="box"><h2>'+tr("冻结方案 · 后续独立验证")+'</h2>'+(trials.length?table('性别 方案 冻结时间 内置吻合 方案吻合 操作',trials):'<p>'+tr("暂无冻结方案。已查看的留出结果只供比较，不能替代新样本验证。")+'</p>')+'</section>'
}
function fieldRemove(i){if(confirm(tr('移除该冻结方案？猎获记录将保留。'))){fieldDB.trials.splice(i,1);keep();show()}}
function fieldRender(){
 $('chips').innerHTML=''
 const controls=['物种总览','研究任务','规则验证'].map((s,i)=>btn(s+(i===1&&fieldUnread()?' · '+fieldUnread():''),'fieldMode='+i+';show()',fieldMode===i)).join('')
 $('report').innerHTML='<div class="row dbar">'+controls+(fieldMode===1?'':btn('含审核样本','fieldShared=!fieldShared;show()',fieldShared)+btn('排除定向','fieldNatural=!fieldNatural;show()',fieldNatural))+'</div>'+[fieldOverview,fieldTasks,fieldTest][fieldMode]()+ '<details class="box"><summary>'+tr("统计依据与限制")+'</summary><p>'+tr("普通毛色按物种、性别和种子去重。排除定向仅作用于本地记录，外部样本的猎获目的未知。审核来源按签名密钥区分，不能证明是不同玩家。至少 10 条且留出 3 条全部吻合才显示多次吻合或多来源支持。出现 1 至 2 次偏差标为争议，至少 3 次显示多次偏差。这些是展示门槛，无法保证新个体一定吻合。")+'</p></details>'
}
fieldSync()
initAudit.then(()=>{if(tab===12&&fieldShared)show()})


function fieldMerge(data){
 if(!data||!Array.isArray(data.tasks)||!Array.isArray(data.trials))return
 const time=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(s)
 for(const t of data.tasks){
  if(!t||!validWatch({build:research.build,row:t.row})||!time(t.start)||!time(t.created)||t.revision!==research.revision||!t.pred||F[t.row[6]]!==t.pred||fieldDB.tasks.some(y=>identity(y.row)===identity(t.row)&&y.created===t.created))continue
  const item={start:t.start,created:t.created,row:t.row,pred:t.pred,revision:t.revision,cancel:!!t.cancel,unread:true}
  item.result=fieldResolve(item);fieldDB.tasks.push(item)
 }
 for(const t of data.trials){
  if(!t||!time(t.date)||t.revision!==research.revision||typeof t.rule?.title!=='string'||!Array.isArray(t.prior)||!t.prior.every(Number.isSafeInteger)||fieldDB.trials.some(y=>y.name===t.name&&y.gender===t.gender&&y.date===t.date&&JSON.stringify(y.rule)===JSON.stringify(t.rule)))continue
  try{
   const r=checkedPack({schema:'atlas-rule-1',build:research.build,revision:research.revision,name:t.name,sex:t.gender,draw:t.rule.draw,entries:t.rule.entries})
   fieldDB.trials.push({name:r.name,gender:r.sex,date:t.date,prior:t.prior,revision:t.revision,rule:{title:t.rule.title,entries:r.entries,draw:r.draw}})
  }catch{}
 }
}

let pbSpecies='',pbFilter='',pbOnly=false,pbList=[]
const pbSource=h=>h.id||(h.spec!=null?'s:'+uid(B[h.spec]):'')
const pbRoot=k=>k.split('#')[0]
function pbGroup(k){
 const src=state.fields[k]?.source,n=k.split('/')[0]
 return src?Object.keys(state.fields).filter(a=>albumEntryKey(a)&&a.startsWith(n+'/')&&state.fields[a]?.source===src).sort():[k]
}
function pbUnique(keys){
 const seen=new Set()
 return keys.filter(k=>{let id=pbGroup(k)[0];if(seen.has(id))return false;seen.add(id);return true})
}
function pbKeys(){
 return pbUnique(Object.keys(state.done).filter(k=>validKey(k)&&state.done[k]&&!legacyKeys.includes(k.split('/')[1])).flatMap(entryIds))
}
function pbLink(h,id){return entryIds(id).find(k=>state.fields[k]?.source===pbSource(h))}
function pbChecks(i,h,ids){
 let pending=false
 const body=ids.map((id,j)=>{
  const k=pbLink(h,id)
  if(k&&state.done[id])return btn(tr('查看')+' '+huntGoalName(id),'viewHuntGoal('+i+','+j+')')
  pending=true
  return '<label class="huntCheck"><input type="checkbox" checked value="'+j+'"> '+huntGoalName(id)+(state.done[id]?' · '+tr('追加个体'):'')+'</label>'
 }).join('')
 return body+(pending?'<p>'+tr("同一次猎获共享照片和资料，已有其他个体会保留。")+'</p>'+btn('确认录入','saveHunt('+i+')',true):ids.length?'':'<p>'+tr("暂无可安全录入的项目。")+'</p>')
}
function pbFresh(h){
 const v=dd.notes[h.id],x=huntEvent(h),b=B[h.spec]
 return {map:h.map==null?'':zhMaps[h.map]||mapName(h.map),date:h.time.replace(' ','T'),score:String(h.score),medal:zhMed[h.rank]||'',coat:h.valid?(zhFurs[h.actual]||huntColor(h)):'',weight:String(v?.w||b?.[5]||x?.[5]||''),source:pbSource(h)}
}
async function saveHunt(i){
 const h=collectionSource(i),ids=huntGoals(h),d=$('huntDialog')
 const selected=[...d.querySelectorAll('input:checked')].map(el=>ids[+el.value]).filter(Boolean)
 if(!selected.length||!pbSource(h)||d.inert)return
 d.inert=true
 try{
  const photos=await photo('getAllKeys'),next={...state,done:{...state.done},fields:{...state.fields}}
  const existing=Object.keys(state.fields).find(k=>k.startsWith(speciesKey(h.name)+'/')&&state.fields[k].source===pbSource(h))
  for(const id of selected){
   let k=pbLink(h,id)
   if(!k){
    k=id
    if(state.done[id]||state.fields[id]||photos.some(p=>p===id||p.startsWith(id+'@'))){
     let t=Date.now()
     do{k=id+'#'+t++}while(next.fields[k])
    }
   }
   const f={...pbFresh(h),...state.fields[existing],...state.fields[k]}
   f.added??=new Date().toISOString()
   next.fields[k]=f;next.done[id]=true
  }
  localStorage.setItem(cache,JSON.stringify(next));state=next;show(page);huntDialog(i)
 }catch{alert(tr('录入失败，请检查本地存储。'))}finally{d.inert=false}
}
function pbFill(k){
 const h=hunts.find(h=>h.id===state.fields[k]?.source&&!deletedHunts.has(h.id))
 if(!h)return
 const fresh={...pbFresh(h)}
 for(const peer of pbGroup(k))for(const [key,value] of Object.entries(state.fields[peer]))if(value&&!fresh[key])fresh[key]=value
 for(const a of pbGroup(k))for(const [key,v] of Object.entries(fresh))if(v&&!state.fields[a][key])state.fields[a][key]=v
 keep();show();albumDetail(k)
}
function pbRows(){
 const rows=[],idx=new Map()
 const add=(h,i)=>{
  const n=speciesKey(h.name)
  if(!D[n]||h.conflict||deletedHunts.has(h.id))return
  const v=dd.notes[h.id],c=v?.c||(h.valid?h.actual:null),g=v?.g||h.sex
  const row={n,i,id:pbSource(h),s:h.rawScore??h.score,w:v?.w||B[h.spec]?.[5]||huntEvent(h)?.[5]||0,date:h.time,c,g,rank:h.rank,go:h.rank===5||v?.go}
  idx.set(row.id,row);rows.push(row)
 }
 hunts.forEach(add)
 const linked=new Set(hunts.map(h=>h.spec))
 B.forEach((b,j)=>{if(!linked.has(j)&&trusted(b))add(collectionSource(-j-1),-j-1)})
 for(const k of pbKeys()){
  const [n,key]=pbRoot(k).split('/'),f=state.fields[k]||{},r=idx.get(f.source)
  const c=goals[key]?Object.keys(D[n]).find(a=>zhFurs[a]===f.coat||englishTerm(a)===f.coat||dget(n,'label/'+a)===f.coat):key==='COAT_BRONZE'?'BRONZE':key
  if(r&&r.n===n){r.k=k;r.c||=c;r.w||=+f.weight||0;continue}
  if(!f.date&&!f.score&&!f.weight&&!f.coat&&!f.source)continue
  const s=f.score&&Number.isFinite(+f.score)?+f.score:null
  rows.push({n,k,id:f.source||k,s,w:+f.weight||0,date:f.date?.replace('T',' ')||'',c,rank:s!=null&&dget(n,'score')?dgrade(s,nums(dget(n,'score'))):-1,go:c&&isFabled(c)})
 }
 for(const r of rows){
  const tiers=[1,2].filter(g=>r.g?g===r.g:D[r.n]?.[r.c]?.includes(g)).map(g=>tierIndex.get(coatGroup(dnames(r.n)[0],g,r.c)))
  r.tier=tiers.length&&tiers.every(t=>t===tiers[0])?tiers[0]:null
  r.rare=['very','rare'].includes(r.tier)
  r.super=r.rank===4&&r.rare
 }
 return rows.sort((a,b)=>b.date.localeCompare(a.date))
}
function pbStats(rows){
 const stats=new Map()
 for(const r of rows){
  if(!stats.has(r.n))stats.set(r.n,{n:r.n,count:0,diamonds:0,rare:0})
  const x=stats.get(r.n)
  x.count++;if(r.rank===4)x.diamonds++;if(r.rare)x.rare++
  if(r.date&&(!x.first||r.date<x.first.date))x.first=r
  for(const key of ['s','w'])if(r[key]>0&&(!x[key]||x[key][key]<r[key]))x[key]=r
 }
 return stats
}
const pbStore='records88-'+profile
function pbChanges(prev,rows){
 const stats=pbStats(rows),next={last:prev?.last||'',best:{...prev?.best},news:[...(prev?.news||[])]}
 for(const x of stats.values())for(const key of ['s','w']){
  const r=x[key],id=x.n+'/'+key,old=next.best[id]
  if(!r)continue
  if(old&&r[key]>old&&r.date>prev.last)next.news.unshift({id:r.id,n:r.n,key,old,value:r[key]})
  next.best[id]=Math.max(old||0,r[key])
 }
 for(const x of rows)if(x.date>next.last)next.last=x.date
 next.news=next.news.slice(0,30)
 return next
}
let pbData
function pbInit(){
 try{
  const rows=pbRows().filter(x=>x.i!=null)
  pbData=pbChanges(JSON.parse(localStorage.getItem(pbStore)||'null'),rows)
  localStorage.setItem(pbStore,JSON.stringify(pbData))
  const news=pbData.news.filter(x=>rows.some(r=>r.id===x.id))
  if(!news.length)return
  const box=document.createElement('div');box.className='fieldAlert';box.id='pbAlert'
  box.innerHTML='<b>新个人纪录 · '+news.length+' 项</b>　'+names[news[0].n]+'　'+(news[0].key==='s'?'评分':'体重')+' '+news[0].old+' → '+news[0].value+' '+btn('查看纪录','visit(1);openShelf(3)')+btn('已读','pbRead()')
  document.querySelector('main').prepend(box)
 }catch(e){console.warn(e)}
}
function pbRead(){pbData.news=[];localStorage.setItem(pbStore,JSON.stringify(pbData));$('pbAlert')?.remove();show()}
function pbOpen(i,albumFirst=false){
 const x=pbList[i]
 if(x.k&&(albumFirst||x.i==null))albumDetail(x.k)
 else huntDialog(x.i)
}
function pbPage(c,r){
 pbList=pbRows()
 const all=pbList.filter(x=>(!pbOnly||x.k)&&(!pbSpecies||pbSpecies===x.n)),stats=pbStats(all)
 const actions={diamond:'钻石评分',rare:'稀有及极稀有',very:'极稀有',super:'超级稀有',go:'Great One',best:'个人最佳'}
 const list=all.filter(x=>!pbFilter||({diamond:x.rank===4,rare:x.rare,very:x.tier==='very',super:x.super,go:x.go,best:[stats.get(x.n).s,stats.get(x.n).w].includes(x)})[pbFilter])
 c.innerHTML='<select id=pbPick onchange="pbSpecies=this.value;show()">'+opt('',tr('全部物种'))+speciesIds.map(n=>opt(n,names[n])).join('')+'</select>'+btn('仅已收藏','pbOnly=!pbOnly;show()',pbOnly)+btn('全部猎物',"pbFilter='';show()",!pbFilter)+Object.entries(actions).map(([k,v])=>btn(v,"pbFilter='"+k+"';show()",pbFilter===k)).join('')
 $('pbPick').value=pbSpecies
 const link=(x,t)=>x?btn(esc(t),'pbOpen('+pbList.indexOf(x)+')'):'—'
 const summary=[...stats.values()].sort((a,b)=>b.count-a.count).map(x=>[btn(names[x.n],"pbSpecies='"+x.n+"';show()"),x.count,link(x.s,x.s?.s.toFixed(4)),link(x.w,x.w?.w),x.diamonds,x.rare,link(x.first,x.first?.date.slice(0,10))])
 const news=(pbData?.news||[]).flatMap(a=>{const x=pbList.find(t=>t.id===a.id&&t.i!=null);return x?[[names[x.n],tr(a.key==='s'?'评分':'体重 kg'),a.old,a.value,link(x,tr('查看猎获'))]]:[]})
 const rows=list.slice(page*25,page*25+25).map(x=>[names[x.n],esc(x.date||'—'),x.s??'—',x.w||'—',esc(x.c?(isEnglish?englishTerm(x.c):dget(x.n,'label/'+x.c))||'—':'—'),x.go?'Great One':tag(x.rank),x.super?tr('超级稀有'):tr(tierNames[x.tier])||'—',link(x,x.i==null?'收藏':'猎获')+(x.k&&x.i!=null?btn('收藏','pbOpen('+pbList.indexOf(x)+',true)'):'')])
 r.innerHTML=(news.length?'<section class="box"><h2>'+tr("新纪录")+' '+btn('全部已读','pbRead()')+'</h2>'+table('物种 项目 此前 当前 详情',news)+'</section>':'')+
 cards([[tr('已知个体'),all.length],[tr('已收藏'),all.filter(x=>x.k).length],['钻石评分',all.filter(x=>x.rank===4).length],['超级稀有',all.filter(x=>x.super).length],['Great One',all.filter(x=>x.go).length]])+
 '<section class="box"><h2>'+tr("物种个人纪录")+'</h2><p>'+uiMessage('当前范围含猎获日志 {0} 条、补充标本 {1} 件、独立收藏 {2} 件。同一来源仅计一次，手工档案独立计算。点击纪录查看详情。特殊筛选只影响下方明细。',all.filter(x=>x.i>=0).length,all.filter(x=>x.i<0).length,all.filter(x=>x.i==null).length)+'</p>'+(summary.length?table('物种 个体 最高评分 最大体重(kg) 钻石 稀有 首次获得',summary):tr('暂无已知记录'))+'</section>'+
 '<section class="box"><div class="row"><h2>'+(tr(actions[pbFilter]||tr('猎物明细')))+' · '+list.length+'</h2>'+(page?btn('上一页','show('+(page-1)+')'):'')+(list.length>(page+1)*25?btn('下一页','show('+(page+1)+')'):'')+'</div><p>'+tr("超级稀有按钻石评分与稀有或极稀有毛色共同判定。未知性别且稀有度不一致时不推断。")+'</p>'+(rows.length?table('物种 时间 评分 kg 毛色 评分牌 分类 详情',rows):tr('暂无符合条件的个体'))+'</section>'
}


async function pbFrames(k){
 const group=new Set(pbGroup(k))
 return (await photo('getAllKeys')).filter(id=>group.has(id.split('@')[0]))
}

let ecoMode=0,ecoMetric='avg',ecoPair=0
const ecoTitles=['种群时间轴','种群质量','钻石与 Great One','替代候选']
const ecoNum=v=>v==null?'—':String(+v.toFixed(3))
function ecoGrade(x){
 if(x[3]===5)return 5
 const rule=R[x[1]]?.[1]
 if(x.length===12)return x[3]
 return rule?.length===3?dgrade(x[12]??x[4],rule):x[3]
}
function ecoLevel(x){
 if(x[9]===10||!x[9])return x[9]
 const n=speciesKey(x[1])
 return dnow.has(n+'/bounds')?destimate(n,x[5]):x[9]
}
function ecoSummary(time,rows){
 const s={time,count:0,male:0,scored:0,avg:null,top:null,gold:0,diamond:0,go:0,high:0,rare:0,bins:Array(6).fill(0),levels:Array(11).fill(0)}
 let total=0
 for(const x of rows){
  const grade=ecoGrade(x),level=ecoLevel(x)
  s.count++;s.male+=+(x[2]===1);s.levels[level||0]++
  if(grade===5){s.go++;continue}
  s.high+=+(bandOf(x[1],level)==='high')
  s.rare+=+target(x).rare
  if(x[4]>0){total+=x[4];s.scored++;s.top=Math.max(s.top||0,x[4])}
  s.bins[grade>=0?grade:5]++
  if(grade===4)s.diamond++
  if(grade===3)s.gold++
 }
 if(s.scored)s.avg=total/s.scored
 return s
}
function ecoRebuild(current,stats,intervals,match){
 const rows=new Map(),points=[],periods=[]
 let serial=0
 for(const x of current){
  const id=identity(x)
  rows.set(rows.has(id)?++serial:id,x)
 }
 points.push(ecoSummary(stats?.now||tr('当前'),rows.values()))
 let reason=''
 if(!stats||stats.rollback||stats.ambiguous||serial)reason=tr('当前快照缺失、回退或身份重复')
 else for(const p of [...intervals].reverse()){
  if(p.alert||p.excluded||p.end!==points[0].time){reason=p.alert||tr('存在无法区分的个体或快照中断');break}
  const entries=p.events.filter(match)
  if(entries.some(x=>rows.has(identity(x))!==(x[10]===1))||new Set(entries.map(identity)).size!==entries.length){
   reason=tr('个体与相邻快照不一致');break
  }
  for(const x of entries)if(x[10]===1)rows.delete(identity(x));else rows.set(identity(x),x)
  points.unshift(ecoSummary(p.start,rows.values()))
  periods.unshift(p)
 }
 return {points,periods,reason}
}
function ecoDelta(a,b){
 if(a==null||b==null)return '—'
 const diff=+(b-a).toFixed(3)
 return diff?'<strong class="'+(diff>0?'gain':'loss')+'">'+(diff>0?'+':'')+diff+'</strong>':tr('持平')
}
function ecoQuality(points){
 const first=points[0],now=points.at(-1),single=S.value!=='*'
 const fields={count:'种群总数',male:'雄性',...single?{avg:'平均评分',top:'最高评分'}:{},gold:'黄金',diamond:'钻石',high:'高等级',rare:'稀有候选',go:'Great One'}
 const key=Object.hasOwn(fields,ecoMetric)?ecoMetric:'count'
 const rows=Object.entries(fields).map(([k,label])=>[btn(label,"ecoMetric='"+k+"';show()",k===key),points.length>1?ecoNum(first[k]):'—',ecoNum(now[k]),points.length>1?ecoDelta(first[k],now[k]):'—'])
 const values=points.map(p=>({time:p.time,value:p[key]==null?null:+p[key].toFixed(3)}))
 const graph=points.length>1?timeLineGraph(values,true).replaceAll(' '+tr("只")+'</title>','</title>'):'<p>'+tr("当前仅有一份可用快照，下一次种群变化后可比较。")+'</p>'
 const bins=['无评分','青铜','白银','黄金','钻石','待核实']
 return '<div class="ecoCols"><section class="box"><h2>'+tr("区间变化")+'</h2>'+table('指标 起点 当前 变化',rows)+'</section><section class="box"><h2>'+tr(fields[key])+' · '+countLabel(points.length,'份快照','snapshot')+'</h2>'+graph+'<p>'+tr("点击指标切换曲线，横轴按快照排列。")+''+(single?uiMessage('平均与最高评分只统计有正评分的普通个体，当前 {0} 只。',now.scored):tr('选择一个物种可比较平均与最高评分。'))+'</p></section></div>'+
 '<section class="box"><h2>'+tr("普通个体评分分布")+'</h2><p>'+tr("按当前评分线重算各快照，Great One 单列。历史等级取自留存记录，缺失时归入待核实。")+'</p>'+table('快照 '+bins.join(' ')+' Great-One',points.slice().reverse().map(p=>[p.time,...p.bins,p.go]))+'</section>'+
 '<details class="box"><summary>'+tr("各等级数量与变化")+'</summary>'+table(isEnglish?'Snapshot Unverified 1 2 3 4 5 6 7 8 9 GO':'快照 待核实 1级 2级 3级 4级 5级 6级 7级 8级 9级 GO',points.map((p,i)=>[p.time,...p.levels.map((v,l)=>v+(i&&v!==points[i-1].levels[l]?' ('+ecoDelta(points[i-1].levels[l],v)+')':''))]).reverse())+'</details>'
}
function ecoDuration(a,b){
 const time=s=>Date.parse(s.replace(' ','T')+'Z')
 const seconds=(time(b)-time(a))/1000
 if(isEnglish&&Number.isFinite(seconds)&&seconds>=0){
  if(seconds<60)return seconds+' s'
  const days=Math.floor(seconds/86400)
  return (days?days+' d ':'')+Math.floor(seconds%86400/3600)+' h '+Math.floor(seconds%3600/60)+' min'
 }
 return !Number.isFinite(seconds)||seconds<0?'—':seconds<60?seconds+' 秒':(seconds>=86400?Math.floor(seconds/86400)+' 天 ':'')+Math.floor(seconds%86400/3600)+' 小时 '+Math.floor(seconds%3600/60)+' 分'
}
function ecoHunts(periods,match,source=hunts){
 const hits=[],events=[],logs=source.filter(h=>!deletedHunts.has(h.id)&&!h.conflict&&match(huntPosition(h))).sort((a,b)=>a.time.localeCompare(b.time))
 for(const p of periods){
  const newRows=p.events.filter(x=>x[10]===1&&match(x))
  const diamonds=newRows.filter(x=>ecoGrade(x)===4),go=newRows.filter(x=>x[3]===5)
  if(diamonds.length||go.length)events.push({p,diamonds,go})
  for(const h of logs)if(p.start<h.time&&h.time<p.end)hits.push(h)
 }
 let last=-1
 const diamond=hits.flatMap((h,i)=>{
  if(h.rank!==4||dd.notes[h.id]?.go)return []
  const prev=last;last=i
  return [[h.time,cn(h.name),h.score,prev<0?'—':ecoDuration(hits[prev].time,h.time),prev<0?'—':i-prev-1,btn('详情','huntDialog('+hunts.indexOf(h)+')')]]
 })
 let end=null
 const adds=events.map(({p,diamonds,go})=>{
  const gap=end&&diamonds.length?ecoDuration(end,p.end):'—'
  if(diamonds.length)end=p.end
  return [p.start,p.end,diamonds.length,go.length,gap]
 })
 const great=hits.filter(h=>h.rank===5||dd.notes[h.id]?.go)
 return cards([[tr('可比区间猎获'),hits.length],[tr('钻石评分猎获'),diamond.length],[tr('上次钻石后猎获'),last<0?'—':hits.length-last-1],[tr('Great One 猎获'),great.length]])+
 '<section class="box"><h2>'+tr("新增钻石与 Great One")+'</h2><p>'+tr("间隔按两次发现新增钻石的快照结束时间计算。同一段内有多只时合计一次，无法确定实际生成时刻。")+'</p>'+(adds.length?table('开始 结束 新增钻石 新增GO 钻石发现间隔',adds.reverse()):tr('暂无新增钻石或 Great One'))+'</section>'+
 '<section class="box"><h2>'+tr("钻石猎获间隔")+'</h2><p>'+tr("采用评分牌。时间是日志时间差，包含离线时间。仅计严格位于连续区间内、符合筛选且未删除的已知猎获。")+''+(S.value==='*'?tr('当前合并各物种，选择单一物种可查看该物种间隔。'):'')+'</p>'+(diamond.length?table('时间 物种 评分 间隔 期间其他猎获 记录',diamond.reverse()):tr('暂无匹配的钻石猎获'))+'</section>'+
 '<section class="box"><h2>'+tr("Great One 猎获明细")+'</h2>'+(great.length?table('时间 物种 性别 毛色 依据 详情',great.map(h=>[h.time,cn(h.name),h.sex?sex(h.sex):'—',huntColor(h),h.rank===5?'日志专属毛色':tr('手动实测'),btn('详情','huntDialog('+hunts.indexOf(h)+')')])):tr('暂无符合条件的 Great One 猎获。'))+'</section>'
}
function ecoGroups(p,match){
 const groups=new Map()
 for(const x of p.events.filter(match)){
  const id=JSON.stringify([x[1],x[2]])
  if(!groups.has(id))groups.set(id,{name:x[1],gender:x[2],lost:[],added:[]})
  groups.get(id)[x[10]===1?'added':'lost'].push(x)
 }
 return [...groups.values()].filter(v=>v.lost.length).sort((a,b)=>b.lost.length-a.lost.length)
}
function ecoPairs(periods,match){
 if(!periods.length)return '<section class="box">'+tr("需要至少两份连续快照才能查看替代候选。")+'</section>'
 const opts=periods.slice().reverse()
 if(!opts[ecoPair])ecoPair=0
 const p=opts[ecoPair],groups=ecoGroups(p,match)
 const rows=(list,lost)=>list.map(x=>{
  const h=lost&&trackedLog(x,p),i=h?hunts.findIndex(y=>!deletedHunts.has(y.id)&&!y.conflict&&y.time===h.time&&dkey(y)===dkey(h)&&y.actual===h.actual):-1
  return [x[8],ecoNum(x[4]),tag(ecoGrade(x)),levelName(ecoLevel(x)),x[5]||'—',lost?(i<0?tr('未关联'):btn('猎获详情','huntDialog('+i+')')):liveIndex.get(identity(x))?watchButton(liveIndex.get(identity(x))):tr('已不在当前种群')]
 })
 return '<section class="box"><div class="row"><h2>'+tr("同区间替代候选")+'</h2><select id=ecoInterval onchange="ecoPair=+this.value;show()">'+opts.map((v,i)=>opt(i,v.start+' → '+v.end).replace('<option ',i===ecoPair?'<option selected ':'<option ')).join('')+'</select></div><p>'+tr("按同一地图、物种、性别分组。消失个体与新增个体只在时间上相关，即使各一只也无法确认重生关系。点击分组查看全部候选。")+'</p>'+
 (groups.map(({name,gender,lost,added},i)=>'<details class="ecoGroup" '+(i?'':'open')+'><summary>'+cn(name)+' · '+sex(gender)+'　'+tr('消失')+' '+lost.length+'　'+tr('新增')+' '+added.length+'</summary><h3>'+tr("消失个体")+'</h3>'+table('种子 评分 评分牌 等级 kg 猎获',rows(lost,true))+'<h3>'+tr("新增候选")+'</h3>'+(added.length?table('种子 评分 评分牌 等级 kg 追踪',rows(added,false)):tr('本区间未发现同组新增个体'))+'</details>').join('')||tr('此区间没有符合筛选条件的消失个体'))+'</section>'
}
function ecoRender(c,r,match){
 const nav=ecoTitles.map((t,i)=>btn(t,'ecoMode='+i+';ecoPair=0;show()',ecoMode===i)).join('')
 if(!ecoMode){renderManager(c,r,match);c.insertAdjacentHTML('afterbegin','<div class="row ecoNav">'+nav+'</div>');return}
 c.innerHTML='<div class="row ecoNav">'+nav+targetSelect('managerRange',tr('全部连续区间'),{1:'最近 1 段',3:'最近 3 段',10:'最近 10 段'},managerRange,'managerRange=this.value;ecoPair=0;show()')+'</div>'
 const stats=tracking[M.value],intervals=(stats?.periods||[]).slice(-Number(managerRange))
 const {points,periods,reason}=ecoRebuild(A.filter(match),stats,intervals,match)
 r.innerHTML='<div class="ecoHead"><b>'+mapName(+M.value)+' · '+(S.value==='*'?tr('全部物种'):cn(S.value))+' · '+(g?sex(g):tr('全部性别'))+'</b><small>'+points[0].time+(periods.length?' → '+points.at(-1).time:'')+'　'+countLabel(periods.length,'段可比','comparable interval')+'</small></div>'+(reason?'<p class="loss">'+tr("已停止向前还原")+'，'+esc(tr(reason))+'</p>':'')+(ecoMode===1?ecoQuality(points):ecoMode===2?ecoHunts(periods,match):ecoPairs(periods,match))
 const graph=r.querySelector('.timeGraph');if(graph)graph.scrollLeft=graph.scrollWidth
}

const uiKey='ui89-'+profile
let uiPrefs={}
try{uiPrefs=JSON.parse(localStorage.getItem(uiKey))||{}}catch{}
const uiPast=[],uiFuture=[],uiRemember=new Map()
let uiLast=null,uiMoving=false,uiExpanded=null
function uiSave(){try{localStorage.setItem(uiKey,JSON.stringify(uiPrefs))}catch{}}
function uiAppearance(){
 document.body.classList.toggle('smallRail',!!uiPrefs.small)
 document.body.classList.toggle('dense',!!uiPrefs.dense)
 $('uiDensity').textContent=uiPrefs.dense?tr('舒展'):tr('紧凑')
 $('uiDensity').title=isEnglish?'Toggle layout density':'切换为'+$('uiDensity').textContent+'布局'
 $('uiRail').setAttribute('aria-expanded',!uiPrefs.small)
}
function uiSwitch(k){uiPrefs[k]=!uiPrefs[k];uiSave();uiAppearance()}
function uiBack(forward=false){
 const from=forward?uiFuture:uiPast,to=forward?uiPast:uiFuture
 if(!from.length)return
 to.push({...uiLast,y:scrollY})
 uiRestore(from.pop())
}
function uiRestore(x){
 uiMoving=true
 try{restoreView89(x)}finally{uiMoving=false}
}
function uiNav(i){
 if(tab===i){window.scrollTo(0,0);return}
 if(uiRemember.has(i))return uiRestore(uiRemember.get(i))
 const v=uiPrefs['view'+i]
 if([0,2,5,6].includes(i)&&v){
  visit(i)
  M.value=[...M.options].some(o=>o.value===v.map)?v.map:M.value
  options();S.value=[...S.options].some(o=>o.value===v.species)?v.species:'*'
  g=[1,2].includes(v.g)?v.g:0;show()
 }else visit(i)
}
function uiTrack(){
 const x=stateBeforeRefresh()
 if(uiLast&&uiLast.tab!==x.tab&&!uiMoving){
  uiPast.push(uiLast);if(uiPast.length>30)uiPast.shift()
  uiFuture.length=0
 }
 uiLast=x;uiRemember.set(tab,x)
 if([0,2,5,6].includes(tab)){
  uiPrefs['view'+tab]={map:x.map,species:x.species,g:x.g};uiSave()
 }
 $('uiBack').disabled=!uiPast.length;$('uiNext').disabled=!uiFuture.length
 $('uiHint').textContent=[
 '筛选动物，展开评分和预测依据','管理毛色、评级和个人纪录','对比连续快照，追踪种群变化','比较毛色规则与配对证据','从未完成的收藏中选择本次目标','关注个体，查看出现和消失记录','从猎获日志录入个人收藏','保护区动态与近期猎获','查看物种、评分线与分布','查看种群变化提醒','管理本地数据与偏好','核对资料、等级和预测覆盖','选择研究目标，验证毛色规则'
 ].map(tr)[tab]
}
window.addEventListener('scroll',()=>{if(uiLast)uiLast.y=scrollY},{passive:true})
function uiTables(){
 for(const t of $('report').querySelectorAll('.scroll > table')){
  if(t.dataset.enhanced||!t.tHead||!t.tBodies[0])continue
  t.dataset.enhanced='1'
  const block=t.parentElement,body=t.tBodies[0],initial=[...body.rows],heads=[...t.tHead.rows[0].cells]
  if(initial.length<2&&heads.length<7)continue
  const bar=document.createElement('div')
  bar.className='uiTable'
  bar.innerHTML='<small>'+initial.length+' '+tr('行')+(initial.length>1?'　'+tr('点击列名排序')+' · '+tr('仅当前表页'):'')+'</small><button type="button">'+tr("展开表格")+' ↗</button>'
  block.before(bar)
  bar.lastChild.onclick=()=>uiFull(block,bar)
  if(initial.length<2||initial.some(r=>r.cells.length!==heads.length))continue
  const cmp=new Intl.Collator('zh-CN',{numeric:true})
  heads.forEach((th,i)=>{
   if(/操作|详情|追踪|关注|录入|照片|计划|证据|依据/.test(th.textContent)||th.children.length)return
   th.tabIndex=0;th.classList.add('order89');th.title=tr('升序、降序、恢复原顺序')
   th.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();th.click()}}
   th.onclick=()=>{
    const dir=th.getAttribute('aria-sort')==='ascending'?-1:th.getAttribute('aria-sort')==='descending'?0:1
    heads.forEach(h=>h.removeAttribute('aria-sort'))
    const list=initial.slice()
    if(dir){
     th.setAttribute('aria-sort',dir===1?'ascending':'descending')
     const val=r=>{
      const td=r.cells[i],level=td.querySelector('select[data-sample]')
      if(level)return Number(level.value)||null
      const s=(td.querySelector('summary')||td).textContent.trim()
      if(['—','','待核实'].includes(s))return null
      if(med.includes(s))return med.indexOf(s)
      const text=s.replaceAll(',','')
      return /^[-+]?\d+(\.\d+)?(%| kg|级)?$/.test(text)?parseFloat(text):s
     }
     const keys=new Map(list.map(r=>[r,val(r)]))
     list.sort((a,b)=>{const u=keys.get(a),v=keys.get(b)
      if(u==null||v==null)return (u==null)-(v==null)
      return dir*(typeof u==='number'&&typeof v==='number'?u-v:cmp.compare(u,v))})
    }
    body.append(...list);block.scrollTop=0
   }
  })
 }
}
function uiFull(block,bar){
 if(uiExpanded){uiClose();return}
 uiExpanded={block,bar,y:scrollY}
 block.classList.add('full89');bar.classList.add('full89bar')
 bar.lastChild.textContent=tr('收起表格 · Esc')
 document.body.classList.add('viewTable')
}
function uiClose(){
 if(!uiExpanded)return
 const {block,bar}=uiExpanded;uiExpanded=null
 block.classList.remove('full89');bar.classList.remove('full89bar')
 bar.lastChild.textContent=tr('展开表格')+' ↗';document.body.classList.remove('viewTable')
}
function uiFold(){
 const chips=$('chips'),items=[...chips.children],more=document.createElement('div')
 more.className='row uiMore'
 const label=document.createElement('small')
 label.textContent=tr('评分牌');items[1]?.after(label)
 for(const el of items.slice(9))more.append(el)
 const active=[rare,proofFilter,need,tierPick,q].filter(Boolean).length
 const toggle=document.createElement('button')
 function set(open){
  toggle.textContent=tr('更多条件')+(active?' · '+active:'')+(open?' ︿':' ﹀')
  more.hidden=!open;toggle.setAttribute('aria-expanded',open)
 }
 toggle.onclick=()=>{uiPrefs.more=more.hidden;set(uiPrefs.more);uiSave()}
 set(!!active||uiPrefs.more===true);chips.append(toggle,more)
}
function uiResult(){
 const needle=searchText($('uiInput').value)
 const rows=[]
 const add=(label,meta,fn)=>rows.push({label,meta,fn})
 tabs.forEach((t,i)=>{if([t,zhTabs[i],enText[zhTabs[i]]].some(v=>v?.toLowerCase().includes(needle)))add(t,tr('页面'),()=>uiNav(i))})
 for(const n of speciesIds){
  if(!speciesSearchText(n).includes(needle))continue
  const a=dnames(n).find(k=>uiLive.has(k))
  if(a)add(names[n],tr('种群')+' · '+(isEnglish?zhNames[n]:dget(n,'en')),()=>visit(0,'*',a))
  add(names[n],tr('收藏清单'),()=>{visit(1);openShelf(2,n)})
  add(names[n],tr('物种百科'),()=>{bookAnimal=n;visit(8)})
  add(names[n],tr('毛色验证'),()=>fieldGo(2,n))
 }
 const out=$('uiResults')
 out.replaceChildren()
 rows.slice(0,80).forEach(({label,meta,fn})=>{
  const b=document.createElement('button');b.innerHTML='<b>'+esc(tr(label))+'</b><small>'+esc(tr(meta))+' ↗</small>'
  b.onclick=()=>{$('uiQuick').close();fn()};out.append(b)
 })
 if(!rows.length)out.textContent=tr('没有匹配项，试试物种英文名或页面名称。')
 out.scrollTop=0
}
const uiLive=new Set(A.map(x=>x[1]))
function uiSearch(){
 if(document.querySelector('dialog[open]'))return
 $('uiInput').value='';uiResult();$('uiQuick').showModal();$('uiInput').focus()
}
function uiInstall(){
 $('heading').insertAdjacentHTML('beforebegin','<div id="uiArrows"><button id="uiBack" title="'+tr("返回 · Alt + ←")+'" onclick="uiBack()">‹</button><button id="uiNext" title="'+tr("前进 · Alt + →")+'" onclick="uiBack(true)">›</button></div>')
 $('heading').insertAdjacentHTML('beforeend','<small id="uiHint"></small>')
 $('heading').insertAdjacentHTML('afterend','<button id="uiDensity" onclick="uiSwitch(\'dense\')"></button>')
 document.querySelector('.logo').insertAdjacentHTML('afterend','<button id="uiSearch" onclick="uiSearch()" title="'+tr('搜索物种与页面 · Ctrl + K')+'"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M15 15L21 21"/></svg><span>'+tr('快速查找')+'</span><kbd>Ctrl K</kbd></button>')
 $('railEnd').insertAdjacentHTML('beforebegin','<button id="uiRail" onclick="uiSwitch(\'small\')" title="'+tr('展开或收起导航')+'">⇆ <span>'+tr("收起导航")+'</span></button>')
 document.body.insertAdjacentHTML('beforeend','<dialog id="uiQuick" aria-label="'+tr('快速查找')+'"><div class="row"><input type="search" id="uiInput" placeholder="'+tr("输入物种中文名、英文名或页面名称")+'"><button onclick="$(\'uiQuick\').close()">Esc</button></div><div id="uiResults"></div></dialog>')
 $('uiInput').oninput=uiResult
 document.addEventListener('keydown',e=>{
  if(e.isComposing)return
  if($('uiQuick').open){
   const buttons=[...$('uiResults').children],at=buttons.indexOf(document.activeElement)
   if(e.key==='Enter'&&document.activeElement===$('uiInput')){e.preventDefault();buttons[0]?.click()}
   if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const next=at+(e.key==='ArrowDown'?1:-1);(buttons[next]||$('uiInput')).focus()}
   return
  }
  if(document.querySelector('dialog[open]'))return
  if(e.key==='Escape'&&uiExpanded){uiClose();return}
  if(e.ctrlKey&&e.key.toLowerCase()==='k'){e.preventDefault();uiSearch()}
  if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();uiBack(e.key==='ArrowRight')}
 })
 uiAppearance()
}
uiInstall()
function show(p=0){
 uiClose()
 render89(p)
 if(tab===0)uiFold()
 uiTables();uiTrack()
}


$('uiDensity').insertAdjacentHTML('beforebegin',languageMenu())
$('refreshSave').textContent='↻ '+tr('刷新存档')
const rawObservations=/*OBSERVATIONS*/
function independentLibrary(){
 const total=rawObservations.reduce((a,r)=>a+r[2],0)
 const first=rawObservations.slice(0,12).map(([sp,coat,n,lo,hi])=>[sp,coat,n,lo.toFixed(3),hi.toFixed(3)])
 return '<section class="box"><h2>'+tr("本地实测库")+'</h2><p>'+tr("本构建猎获日志共")+' '+total+(isEnglish?', covering ':' 条，涉及 ')+new Set(rawObservations.map(r=>r[0])).size+(isEnglish?' species codes and ':' 个物种代码、')+rawObservations.length+' '+tr("组物种与毛色组合")+'。</p><p>'+tr("仅统计游戏日志原始代码。评分范围代表已观察到的样本，不能用来确定奖牌线或自然生成率。")+'</p>'+
 (first.length?'<details><summary>'+tr('查看记录最多的 12 组')+'</summary>'+table('物种代码 毛色代码 记录数 最低评分 最高评分',first)+'</details>':'')+
 '<div class="row">'+btn('导出实测汇总','exportObserved()')+btn('录入实测资料','manualFact()')+btn('查看核对记录','manualFact(true)')+'</div><p>'+tr("个人核对记录")+' '+(state.observedFacts||[]).length+(isEnglish?'. ':' 条。')+tr("独立库不改写现有预测和评分。")+'</p></section>'
}
function exportObserved(){
 dl('WildAtlas-observations-'+research.build,{format:'observations-1',build:research.build,source:'local-harvest-log',columns:['speciesId','coatId','count','minObservedScore','maxObservedScore'],rows:rawObservations})
}
function factOK(v){
 return v&&['物种','毛色','白银线','黄金线','钻石线','地图分布','等级'].includes(v.type)&&[v.build,v.species,v.value,v.source,v.date].every(s=>typeof s==='string'&&s.trim()&&s.length<=100)&&(!v.type.endsWith('线')||Number.isFinite(+v.value)&&+v.value>0)
}
function manualFact(list=false){
 const facts=state.observedFacts||[]
 const d=document.createElement('dialog')
 d.style.cssText='padding:24px;width:min(780px,95vw);border-radius:14px'
 d.innerHTML='<div class="line"><h2>'+tr('实测资料 · 手工核对')+'</h2><button id="closeFact">'+tr("关闭")+'</button></div>'+
 (list?(facts.length?table('物种 项目 实测值 依据 构建 操作',facts.map((f,i)=>[esc(f.species),esc(tr(f.type)),esc(f.value),esc(f.source),esc(f.build),'<button data-remove="'+i+'">'+tr("移除")+'</button>'])):tr('暂无核对记录。')):
 '<form><p>'+tr('只填自己核对过的数据。奖牌线请以游戏内评分表为准。')+'</p><div class="row"><input name="species" required maxlength="100" placeholder="'+tr('物种名称或代码')+'"><select name="type">'+['物种','毛色','白银线','黄金线','钻石线','地图分布','等级'].map(t=>opt(t,t)).join('')+'</select><input required maxlength="100" name="value" placeholder="'+tr('实测值')+'"><input required maxlength="100" name="source" placeholder="'+tr('核对依据，如游戏评分表')+'"><button class="on">'+tr("保存")+'</button></div></form>')
 document.body.append(d);d.onclose=()=>d.remove();d.querySelector('#closeFact').onclick=()=>d.close()
 function save(items){
  const next={...state,observedFacts:items}
  try{localStorage.setItem(cache,JSON.stringify(next))}catch{return alert(tr('空间不足，未保存。'))}
  state=next;d.close();show()
 }
 for(const b of d.querySelectorAll('[data-remove]'))b.onclick=()=>{if(confirm(tr('移除这条手工记录？')))save(facts.filter((_,i)=>i!==+b.dataset.remove))}
 const form=d.querySelector('form')
 if(form)form.onsubmit=e=>{
  e.preventDefault()
  const f={...Object.fromEntries(new FormData(form)),date:new Date().toISOString(),build:String(research.build)}
  if(!factOK(f))return alert(tr('请填完整信息，评分线应为正数。'))
  save(facts.concat(f))
 }
 d.showModal()
}

const native=window.chrome.webview
const sendNative=s=>native.postMessage(s)
const idleAtlas=()=>!document.querySelector('dialog[open]')&&!document.querySelector('input:focus,textarea:focus,select:focus')&&(!document.hidden||prefs.tray)
function busyAtlas(b){
 refreshBtn.disabled=b
 for(const menu of document.querySelectorAll('select.language'))menu.disabled=b
 refreshBtn.innerText=b?tr('正在读取…'):'↻ '+tr('刷新存档')
 $('nav').inert=document.querySelector('main').inert=b
}
refreshBtn.onclick=()=>sendNative('refresh')
native.addEventListener('message',e=>{
 if(typeof e.data==='string'&&e.data.startsWith('issue90|')){sessionStorage.setItem('lastIssue90',e.data.split('|')[1]);return}
 switch(e.data){
 case 'notices':visit(9);break
 case 'restoreDone':alert(tr('已核对并恢复历史数据，收藏和照片已合并。'));break
 case 'restoreFailed':alert(tr('合并失败，已回退历史。请核对自动保存的恢复前备份。'));break
 case 'check':if(idleAtlas())sendNative('refresh');break
 case 'busy':busyAtlas(true);break
 case 'failed':busyAtlas(false);refreshMsg.textContent=tr('存档读取失败，已保留上次快照。请等游戏保存完成后重试。');break
 case 'reload':
  try{sessionStorage.setItem(refreshKey,JSON.stringify(stateBeforeRefresh()))}catch{}
  location.reload();break
 }
})
$('refreshSave').insertAdjacentHTML('beforebegin','<label class="desktopAuto"><input type="checkbox" id="autoRead"> '+tr("自动刷新")+'</label>')
$('autoRead').checked=localStorage.getItem('auto-'+profile)!=='off'
function syncAuto(){sendNative($('autoRead').checked?'auto':'manual')}
$('autoRead').onchange=()=>{localStorage.setItem('auto-'+profile,$('autoRead').checked?'on':'off');syncAuto()}
document.querySelector('footer').innerHTML=document.querySelector('footer').innerHTML.replace('助手未连接时，请用 Refresh.cmd 启动图鉴。','桌面版仅在运行期间检查存档变化。')
initRelease()
fieldAlert()
pbInit()
startAtlas()
deskResume()
syncAuto()
sendNative('info')
sendNative('interval|'+prefs.seconds)

if(!localStorage.getItem('intro-'+profile)){
 $('refreshMsg').innerHTML=''+tr("已有网页版收藏？在旧版「收藏清单」导出个人备份后，")+'<label class="file">'+tr("在此合并备份")+'<input hidden type=file accept=".json" onchange="recover(this.files[0])"></label> <button class="quiet" id="dismissIntro">'+tr("知道了")+'</button>'
 $('dismissIntro').onclick=()=>{localStorage.setItem('intro-'+profile,'1');$('refreshMsg').textContent=''}
}
sendNative('language|'+languageChoice)
sendNative('ready');syncTray()
if(prefs.updateAuto)setTimeout(()=>{if(prefs.updateAuto)checkUpdates('startup')},3000)
if(pendingWelcome||!localStorage.getItem('welcome80-'+profile)){
 welcome80Show()
 if(pendingWelcome){
  for(const input of $('welcome80').querySelectorAll('input[type=checkbox]')){
   if(typeof pendingWelcome[input.id]==='boolean')input.checked=pendingWelcome[input.id]
  }
  pendingWelcome=null
 }
}
else if(prefs.daily)sendNative('daily')

