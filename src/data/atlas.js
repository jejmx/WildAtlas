const {populationVariants,rarities,reserves:zhMaps,distribution,names:zhNames,D,Z:zhFurs,F,aliases,unverified,oldZ,oldNames}=/*CATALOG*/
const englishLabels=labels=>Object.fromEntries(Object.keys(labels).map(k=>[k,englishTerm(k)]))
const names=isEnglish?englishLabels(zhNames):zhNames
// The game uses a comma in these single coat names. Preserve the original
// strings for earlier corrections, exports and bilingual search.
const coatDisplay={PIEBALD_BLONDE:'亚麻色花斑',PIEBALD_GREY:'灰色花斑'}
const Z=isEnglish?englishLabels(zhFurs):{...zhFurs,...coatDisplay}
const maps=isEnglish?{...zhMaps,...reserveEnglish}:zhMaps
const speciesKey=n=>aliases[n]?.[0], english=k=>k.toLowerCase().replaceAll('_',' '), cache='atlas-v3-'+profile
Object.assign(fur,Z)
for(let k in F)fur[k]=Z[F[k]]
const mapName=i=>maps[i]||'地图 '+i
function fullMap(s){let i=oldMaps.indexOf(s);return maps[i]||s}
// The v0.90 mapping editor persisted the Chinese label, including the
// English suffix when two fur IDs share a translation within a species.
function savedFurLabel(n,k){
 const override=typeof deskLabel==='function'&&deskLabel(n,k)
 if(override)return override
 const choices=D[speciesKey(n)]||{}
 const duplicate=Object.keys(choices).some(t=>t!==k&&zhFurs[t]===zhFurs[k])
 return duplicate?zhFurs[k]+' ('+english(k)+')':zhFurs[k]
}
function localized(n,k){
 if(isEnglish)return englishTerm(k)
 const label=savedFurLabel(n,k)
 return label===zhFurs[k]&&coatDisplay[k]?coatDisplay[k]:label
}
function noteFurId(x){
 const note=notes[uid(x)]
 if(!note)return ''
 const ids=Object.keys(D[speciesKey(x[1])]||{}).filter(k=>
  savedFurLabel(x[1],k)===note||coatDisplay[k]===note||englishTerm(k)===note)
 return ids.length===1?ids[0]:''
}
function noteLabel(x){
 const id=noteFurId(x)
 return id?localized(x[1],id):notes[uid(x)]
}
function furLabel(x,i){let k=F[x[i]]||x[i];return Z[k]?localized(x[1],k):x[i]}
const goals={BRONZE:'青铜',SILVER_MEDAL:'白银',GOLD_MEDAL:'黄金',DIAMOND:'钻石'}
const legacyKeys=['SPECIES','SUPER_RARE','GREAT_ONE']
let album=true,animal='GRAY_WOLF',filter='',scope='',lookup='',sexFilter='',db,version='9.4.1'
let state={done:{},community:{},votes:{}}
try{Object.assign(state,JSON.parse(localStorage.getItem(cache)||'{}'))}catch{}
function keep(){try{localStorage.setItem(cache,JSON.stringify(state))}catch{alert(tr('浏览器存储不可用，请导出备份。'))}}
const ready=new Promise((ok,fail)=>{
 let req=indexedDB.open(cache,1)
 req.onupgradeneeded=()=>req.result.createObjectStore('photos')
 req.onsuccess=()=>{db=req.result;ok()}
 req.onerror=()=>fail(req.error)
})
async function photo(op,k,v){
 await ready
 return new Promise((ok,fail)=>{let t=db.transaction('photos',op=='get'||op=='getAllKeys'?'readonly':'readwrite'),s=t.objectStore('photos'),r=op=='put'?s.put(v,k):op=='getAllKeys'?s.getAllKeys():s[op](k);t.oncomplete=()=>ok(r.result);t.onabort=()=>fail(t.error)})
}
async function upload(k,file,after=show){
 if(!file)return
 try{
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>25000000)throw Error()
 let im=await createImageBitmap(file),can=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(im.width,im.height))
 can.width=Math.max(1,Math.round(im.width*scale));can.height=Math.max(1,Math.round(im.height*scale));can.getContext('2d').drawImage(im,0,0,can.width,can.height);im.close()
 await photo('put',k,can.toDataURL('image/jpeg',.86));after()
 }catch{alert(tr('无法保存。请用 25 MB 以内的 JPG、PNG 或 WebP，并检查浏览器空间。'))}
}
function pic(k){return '<div class="pic" data-photo="'+k+'"><div>＋ '+tr('添加照片')+'</div><input aria-label="导入图片" type="file" accept="image/png,image/jpeg,image/webp" onchange="upload(\''+k+'\',this.files[0])"></div>'}
async function paint(){
 for(let el of document.querySelectorAll('[data-photo]')){
  let k=(await pbFrames(el.dataset.photo))[0]||el.dataset.photo,s=await photo('get',k)
  if(!s)continue
  let im=new Image();im.src=s;im.alt='我的收藏';el.firstChild.replaceWith(im)
  let rm=document.createElement('button');rm.textContent=tr('移除');rm.onclick=async()=>{if(confirm(tr('移除这张照片？'))){await dropFrame(k.split("@")[0],k);show()}};el.append(rm)
 }
}
function dl(name,o){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function archive(nativeMode){
 let photos={}
 for(let k of await photo('getAllKeys'))photos[k]=await photo('get',k)
 const bundle={signedArchive:await signedBackup(),format:3,profile,notes,state,photos,deleted:[...deletedHunts],seedBuild:research.build,seeds:communitySeeds}
 if(nativeMode)return JSON.stringify(bundle)
 dl(isEnglish?'WildAtlas-collection':'WildAtlas-个人备份',bundle)
}
const own=(obj,k)=>Object.hasOwn(obj,k), validKey=k=>{let [n,c,...rest]=k.split('/');return !rest.length&&own(D,n)&&(own(D[n],c)||own(goals,c)||legacyKeys.includes(c)||c==="COAT_BRONZE"&&own(D[n],"BRONZE"))}
async function recover(file,strict=false){
 if(!file)return
 try{let o=JSON.parse(await file.text())
 if(o.format!==3||o.profile!==profile)throw Error()
 if(Array.isArray(o.state.observedFacts)){
  const facts=new Map([...(state.observedFacts||[]),...o.state.observedFacts.filter(factOK)].map(v=>[JSON.stringify(v),v]))
  state.observedFacts=[...facts.values()]
 }
 deskMerge(o.state)
 if(Array.isArray(o.state.wishes))state.wishes=[...new Set([...state.wishes,...o.state.wishes.filter(wishValid)])]
 for(let k in o.state.done)if(validKey(k)&&o.state.done[k])state.done[k]=true
 for(let x of B){let k=uid(x);if(!notes[k]&&typeof o.notes[k]=='string')notes[k]=o.notes[k].slice(0,50)}
 for(let k in o.photos)if((albumPhotoKey(k)||B.some(x=>specimenKey(x)==k))&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.photos[k])&&!await photo('get',k))await photo('put',k,o.photos[k])
 for(let [k,obj] of Object.entries(o.state.fields||{}))if(albumEntryKey(k)&&!state.fields[k]&&obj&&typeof obj=='object')state.fields[k]=Object.fromEntries(Object.entries(obj).filter(([name,val])=>['map','coat','medal','score','date','added','source','weight','memo'].includes(name)&&typeof val=='string'&&val.length<=(name==='memo'?600:50)))
 for(const v of Object.values(o.state.watch||{}))if(validWatch(v)){correctRow(v.row);state.watch[v.build+'|'+identity(v.row)]=v}
 merge(Object.values(o.state.community||{}).flat());for(let v of Object.values(o.state.votes||{}))if(validVote(v)&&!state.votes[voteKey(v)])state.votes[voteKey(v)]=v
 if(Array.isArray(o.deleted)&&o.deleted.every(k=>typeof k==='string'&&/^[0-9a-f]{32}$/.test(k))){
  const combined=new Set([...deletedHunts,...o.deleted])
  localStorage.setItem(trashKey,JSON.stringify([...combined]));deletedHunts=combined
 }
 if(buildKnown&&o.seedBuild===research.build&&Array.isArray(o.seeds)&&o.seeds.length<=20000&&o.seeds.every(validSample)){
  const records=new Map([...communitySeeds,...o.seeds].map(x=>[seedKey(x)+'|'+x.actual,cleanSample(x)]))
  if(records.size<=20000)saveShared([...records.values()])
 }
 if(/^\d+(\.\d+){1,3}$/.test(o.state.mapVersion)&&!state.mapVersion)version=state.mapVersion=o.state.mapVersion
 keep();saveNotes();if(o.signedArchive)await mergeBackupRows(o.signedArchive);show();if(!strict)alert(tr('备份已合并，已有照片与标本校正保留。'))
 }catch(e){if(strict)throw e;alert(tr('无法完成导入，请检查账号、备份格式或存储空间。'))}
}

function tick(k,on){if(on){state.done[k]=true;(state.fields[k]??={}).added=new Date().toISOString()}else delete state.done[k];keep();show()}
let albumMap=''
function selectHabitat(id){
 albumMap=String(id)===albumMap?'':String(id)
 show()
}
function habitats(n){
 let ids=distribution[n]||[]
 return '<div class="habitats"><small>'+tr("分布地图")+' · '+ids.length+'</small><div class="row">'+ids.map(id=>
  btn(mapName(id),'selectHabitat('+id+')',String(id)===albumMap)
 ).join('')+'</div></div>'
}
function renderAlbum(c,r){
 if(shelf!==2)return shelfPage(c,r)
 let all=Object.keys(D).sort((a,b)=>names[a].localeCompare(names[b],'zh'))
 let inMap=albumMap===''?all:all.filter(n=>distribution[n]?.includes(+albumMap))
 let list=inMap.filter(n=>(speciesSearchText(n).includes(searchText(lookup))||Object.entries(aliases).some(([k,a])=>a[0]===n&&searchText([k,...a].join(' ')).includes(searchText(lookup)))))
 if(list.length&&!list.includes(animal))animal=list[0]
 c.innerHTML='<select aria-label="'+tr('图鉴地图')+'" id="albumMap">'+opt('','全部地图')+Object.keys(maps).map(id=>opt(id,mapName(id))).join('')+'</select>'+
 '<input type="search" id="albumSearch" aria-label="'+tr('搜索图鉴物种')+'" placeholder="'+tr('物种或别名')+'" value="'+esc(lookup)+'">'+
 '<select aria-label="'+tr('图鉴物种')+'" id="which" onchange="animal=this.value;show()">'+(list.length?list.map(n=>opt(n,names[n])).join(''):opt('','无匹配物种'))+'</select>'+
 '<small aria-live="polite">'+list.length+' '+tr("个物种")+'</small>'+btn('重置筛选','albumMap=lookup=filter=scope=sexFilter=String();show()')+
 '<div class="row push">'+returnButton()+btn('收藏机会','openPlan()')+btn('导出个人备份','archive()')+'<label class="file">'+tr("合并备份")+'<input hidden type=file accept=".json" onchange="recover(this.files[0])"></label></div>'
 $('albumMap').value=albumMap
 $('albumMap').onchange=e=>{albumMap=e.target.value;show()}
 $('albumSearch').oninput=e=>{
  if(e.isComposing)return
  let pos=e.target.selectionStart
  lookup=e.target.value
  show()
  $('albumSearch').focus({preventScroll:true})
  $('albumSearch').setSelectionRange(pos,pos)
 }
 $('albumSearch').oncompositionend=e=>$('albumSearch').oninput(e)
 if(!list.length){
  $('which').disabled=true
  r.innerHTML='<section class="box">当前筛选下没有匹配的物种。 '+btn('清空搜索','lookup=String();show()')+(albumMap?btn('在全部地图中查找','albumMap=String();show()'):'')+'</section>'
  return
 }
 $('which').value=animal
 let n=animal,cs=Object.keys(D[n]),done=k=>!!state.done[n+'/'+k],count=cs.filter(k=>done(k=='BRONZE'?'COAT_BRONZE':k)).length,gs=Object.keys(goals)
 function tile(k,goal=false){
 let id=n+'/'+(!goal&&k=='BRONZE'?'COAT_BRONZE':k),gender=goal?'评级':({1:'仅雄性',2:'仅雌性',12:'雌雄共有'}[D[n][k]]||'性别待核')
 return '<section class="tile '+(state.done[id]?'complete':'')+'">'+pic(id)+'<div><small>'+tr(gender)+(!goal?' · '+displayTier(n,k):'')+(!goal&&!isEnglish&&unverified.includes(k)?' · 译名参考':'')+'</small><h2>'+(goal?tr(goals[k]):Z[k])+'</h2><small>'+(isEnglish?'':english(k))+'</small><label><input type=checkbox '+(state.done[id]?'checked':'')+' onchange="tick(\''+id+'\',this.checked)"> '+(state.done[id]?tr('已完成'):tr('标为完成'))+'</label></div></section>'
 }
 cs=cs.filter(k=>!isFabled(k))
 count=cs.filter(k=>state.done[coatId(n,k)]).length
 let visible=Object.keys(D[n]).filter(k=>(!scope||done(k=='BRONZE'?'COAT_BRONZE':k)==(scope=='yes'))&&(!sexFilter||D[n][k].includes(sexFilter))&&[zhFurs[k],Z[k],oldZ[k],english(k),k=='LEUCISTIC'?'白变':'',k=='PIEBALD'?'带花斑':''].join(' ').toLowerCase().includes(filter.toLowerCase()))
 r.innerHTML='<section class="hero">'+pic(n+'/SPECIES')+'<div class="albumInfo"><small>'+english(n)+'　 /　'+tr("物种封面")+'</small><h1>'+names[n]+'</h1><div>'+tr("毛色")+' '+count+' / '+cs.length+'　 ·　 '+tr('评级')+' '+gs.filter(done).length+' / '+gs.length+'</div><progress max="'+cs.length+'" value="'+count+'"></progress>'+habitats(n)+'</div></section>'+
 '<div class="row"><h2>'+tr("毛色清单")+'</h2><input placeholder="'+tr('毛色中英文，回车查找')+'" value="'+esc(filter)+'" onchange="filter=this.value.trim();show()"><select id="ss" onchange="sexFilter=this.value;show()">'+opt('',tr('全部性别'))+opt('1','雄性')+opt('2','雌性')+'</select><select id="sc" onchange="scope=this.value;show()">'+opt('','全部进度')+opt('no','未完成')+opt('yes',tr('已完成'))+'</select></div><p class="muted">'+tr('普通与珍稀毛色分列，雌雄同名合并计一次。英文原名用于核对，中文来自游戏文本。译名参考表示别名匹配或需核对语境。')+'</p>'+coatSections(n,visible,tile)+'<h2 style="margin-top:26px">'+tr("评级清单")+'</h2><div class="tiles">'+gs.map(k=>tile(k,true)).join('')+'</div>'
 decorateTiles();wishTiles();linkCards();$('ss').value=sexFilter;$('sc').value=scope;paint().catch(()=>alert(tr('当前浏览器无法使用本地图片库。')))
}
const voteKey=v=>[v.version,v.species,v.sex,v.index].join('/'),vote=(x,id)=>({version,species:speciesKey(x[1]),sex:x[2],index:x[6],fur:id})
function validVote(v){return v&&typeof v.version=='string'&&/^\d+(\.\d+){1,3}$/.test(v.version)&&typeof v.species=='string'&&own(D,v.species)&&[1,2].includes(v.sex)&&Number.isInteger(v.index)&&v.index>=0&&v.index<=255&&typeof v.fur=='string'&&own(D[v.species],v.fur)&&D[v.species][v.fur].includes(v.sex)}
function merge(rows){
 if(!Array.isArray(rows)||rows.length>5000||!rows.every(validVote))throw Error()
 for(let {version,species,sex,index,fur} of rows){
 let v={version,species,sex,index,fur},k=voteKey(v),list=state.community[k]??=[]
 if(!list.some(x=>x.fur==v.fur))list.push(v)
 }
 keep()
}
let mapNotice='',lastCommunity=null
if(typeof state.mapVersion=='string'&&/^\d+(\.\d+){1,3}$/.test(state.mapVersion))version=state.mapVersion
const trusted=x=>!x[16]&&['猎获日志',tr('同码日志')].includes(x[14])
function knownFur(x){
 if(!trusted(x))return ''
 let note=notes[uid(x)]
 if(note)return noteFurId(x)
 return x[12]=='日志文本 ID 配对'?(F[x[11]]||x[11]):''
}
function mapValues(x){
 let k=voteKey(vote(x)),list=[...(state.community[k]||[])]
 if(state.votes[k])list.push(state.votes[k])
 let values=new Set(list.map(v=>v.fur))
 if(values.size)for(let y of B){
  if(voteKey(vote(y))!==k)continue
  let id=knownFur(y)
  if(id)values.add(id)
 }
 return [...values]
}
function mapped(x){
 if(!trusted(x)||notes[uid(x)]||x[11])return ''
 let matches=mapValues(x)
 return matches.length===1?localized(x[1],matches[0]):''
}
function community(x){
 let values=mapValues(x)
 if(!values.length||mapped(x)||values.length===1&&localized(x[1],values[0])===coat(x))return ''
 return tr(values.length>1?'映射冲突，保留原值':'映射参考')+' · '+values.map(z=>localized(x[1],z)).join(' / ')
}
function applyMappings(rows){
 let valid=rows.filter(v=>validVote(v)&&v.version===version)
 let before=JSON.stringify(state.community),previous=B.filter(mapped)
 try{
  merge(valid)
  if(before!==JSON.stringify(state.community))lastCommunity=JSON.parse(before)
  let conflicts=new Set(B.filter(x=>mapValues(x).length>1).map(x=>voteKey(vote(x))))
  let added=Object.values(state.community).flat().length-Object.values(JSON.parse(before)).flat().length
  mapNotice=uiMessage('新增 {0} 条参考，跳过 {1} 条不匹配记录。新补充 {2} 件标本，当前有 {3} 组冲突。',added,rows.length-valid.length,B.filter(x=>mapped(x)&&!previous.includes(x)).length,conflicts.size)
  mode=color='';show()
 }catch(e){state.community=JSON.parse(before);throw e}
}
function learnMap(){
 let rows=B.map(x=>vote(x,knownFur(x))).filter(validVote)
 if(!rows.length){mapNotice=tr('没有可用的日志配对或手动确认毛色。');show();return}
 applyMappings(rows)
}
function undoMap(){
 if(lastCommunity){state.community=lastCommunity;lastCommunity=null;mapNotice=tr('已撤销上一次导入。');color=mode='';keep();show()}
}
function confirmVote(i){
 let x=B[i],id=$('choice'+i).value,v=vote(x,id)
 if(!trusted(x)||!validVote(v))return alert(tr('请先核实物种和毛色。'))
 if(!confirm(tr('已核实游戏版本、物种、性别、外观编号和毛色？此记录将加入可分享映射，替换同键旧值。')))return
 state.votes[voteKey(v)]=v;notes[uid(x)]=savedFurLabel(x[1],id);keep();saveNotes();return true
}
async function importMap(file){
 if(!file)return
 try{
  let d=JSON.parse(await file.text())
  if(d.schema!=='atlas-map-1'||!Array.isArray(d.rows)||d.rows.length>5000)throw Error()
  applyMappings(d.rows)
 }catch{alert(tr('无法导入，请选择荒野图鉴导出的映射 JSON，最多 5000 条。'))}
}
function mapping(){
 return `<section class="box mapTools"><div class="row">
 <h2>${tr('毛色映射')}</h2><small>${tr('游戏版本')}</small>
 <input aria-label="${tr('映射版本')}" value="${version}" onchange="changeVersion(this.value)">
 <button class="on" onclick="learnMap()">${tr('一键导入映射')}</button>
 <button onclick="$('mapFile').click()">${tr('导入映射文件')}</button><input hidden type=file id="mapFile" accept=".json" onchange="importMap(this.files[0])">
 ${lastCommunity?btn('撤销导入','undoMap()'):''}</div>
 <small>${tr('一键导入全部标本中可核对的日志毛色和手动确认毛色。仅为同版本、物种、性别和外观编号一致的空白项补充参考。物种推定、冲突或已有毛色的记录会跳过。')}</small>
 ${mapNotice?'<p role="status">'+esc(mapNotice)+'</p>':''}
 <details><summary>${tr('管理映射')}　·　${uiMessage('{0} 条',Object.values(state.community).flat().length)}　·　${tr('可分享')} ${Object.keys(state.votes).length}</summary>
 <p>${tr('版本默认 9.4.1，请按实际情况修改。仅导出在校正时主动确认分享的映射，不含照片。所有数据保存在本地。')}</p>
 <div class="row"><button onclick="dl('WildAtlas-Mapping',{schema:'atlas-map-1',rows:Object.values(state.votes)})">${tr('导出已确认映射')}</button>
 <button onclick="if(confirm(tr('清空全部导入参考？'))){state.community={};lastCommunity=null;mapNotice=color=mode='';keep();show()}">${tr('清空导入参考')}</button></div>`+
 Object.entries(state.votes).map(([k,v])=>'<p>'+v.version+' '+names[v.species]+' '+sex(v.sex)+' #'+v.index+' '+Z[v.fur]+' '+btn('撤回','delete state.votes[\''+k+'\'];keep();show()')+'</p>').join('')+'</details></section>'
}
function changeVersion(val){
 if(/^\d+(\.\d+){1,3}$/.test(val)){state.mapVersion=version=val;keep()}
 else alert(tr('请输入数字版本号，例如 9.4.1'))
 mapNotice=mode=color='';show()
}
const specimenKey=x=>'specimen/'+uid(x)
const cam='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>'
function speciesEvidence(x){
 const reason=x[15]||''
 if(!isEnglish)return reason
 return reason.split('。').map(part=>{
  if(part.startsWith('候选为')){
   const candidates=part.slice(3).split('、').map(value=>{
    const id=Object.keys(zhNames).find(key=>zhNames[key]===value)
    return id?names[id]:value
   })
   return tr('候选为')+': '+candidates.join(', ')
  }
  return tr(part)
 }).join('. ').replace(/本地图仅一个物种符合\. 各地图有 (\d+) 只同性别、体重相近的样本支持核对/,
  (_,count)=>uiMessage('本地图仅一个物种符合。各地图有 {0} 只同性别、体重相近的样本支持核对',count))
}
// Store the fur ID rather than its translated label in the filter state.
function specimenFurKey(x){
 if(notes[uid(x)])return noteFurId(x)||'custom:'+notes[uid(x)]
 if(x[11])return F[x[11]]||x[11]
 return mapped(x)?mapValues(x)[0]:''
}
function specimenFurOptions(){
 const labels=new Map()
 for(const x of B){
  const id=specimenFurKey(x)
  if(id)labels.set(id,coat(x))
 }
 if(!labels.has(color))color=''
 return [...labels].map(([id,label])=>'<option value="'+esc(id)+'">'+esc(label)+'</option>').join('')
}
function specimenCard(x){
 const i=B.indexOf(x),info=coatSource(x),hint=community(x)
 return `<article class="spec" id="spec${i}">
 <div class="shot" id="shot${i}">
 <label class="pick">${cam}${tr('添加标本照片')}<input type="file" aria-label="${tr('导入标本照片')}" accept="image/jpeg,image/png,image/webp" onchange="addShot(${i},this)"></label>
 </div>
 <div class="specBody"><div class="line"><small>${x[8]}</small><small>${tr(x[7]?'已收藏':'暂存猎获')}</small></div>
 <h2>${cn(x[1])} <small>${sex(x[2])}</small></h2>
 <div class="line">${mapName(x[0])} · ${x[5]} kg</div>
 <small class="${trusted(x)?'':'review'}">${tr(x[14])}${x[16]?' · '+tr('结算待核实'):x[14]=='待核实'?' · '+esc(speciesEvidence(x)):''}</small>
 <div class="facts"><div><small>${tr("原始评分")}</small><div>${x[4].toFixed(4)}</div></div><div><small>${tr("评分牌")}</small><div>${tag(x[3])}</div></div><div><small>${tr("结算牌")}</small><div>${tag([4,3,2,1,0][x[9]])}</div></div></div>
 <div class="line coatRow"><div><small>${tr(info||'毛色')}</small><div class="coatName">${esc(coat(x)||tr('待确认'))}</div></div>
 <button class="adjust" onclick="editor(${i})">${tr(coat(x)?'校正毛色':'选择毛色')}</button></div>
 ${hint?'<small>'+esc(hint)+'</small>':''}
 ${specimenAction(i)}</div></article>`
}
async function addShot(i,input){
 const file=input.files[0];input.value=''
 if(!file)return
 await upload(specimenKey(B[i]),file,()=>paintShot(i))
}
async function paintShot(i){
 const box=$('shot'+i)
 if(!box)return
 const src=await photo('get',specimenKey(B[i]))
 box.querySelectorAll('img,button').forEach(e=>e.remove())
 box.classList.toggle('filled',!!src)
 let label=box.querySelector('label')
 label.childNodes[1].textContent=tr(src?'更换':'添加标本照片')
 if(!src)return
 if(!box.isConnected)return;let img=new Image();img.loading='lazy';img.decoding='async';img.src=src;img.alt=cn(B[i][1])+' · '+tr('标本照片');box.prepend(img)

 let del=document.createElement('button');del.className='drop';del.textContent=tr('移除')
 del.onclick=async()=>{if(confirm(tr('移除这件标本的照片？'))){await photo('delete',specimenKey(B[i]));await paintShot(i)}}
 box.append(del)
}
function editor(i){
 const x=B[i],cs=Object.entries(D[speciesKey(x[1])]||{}).filter(([k,s])=>s.includes(x[2])).map(([k])=>k)
 const selected=cs.find(k=>localized(x[1],k)==coat(x))||(!notes[uid(x)]&&cs.includes(F[x[11]])?F[x[11]]:'')
 const d=$('editor')
 d.innerHTML=`<form id="coatForm"><div class="line"><h2>${tr("校正毛色")}</h2><button type="button" class="quiet" aria-label="${tr("关闭")}" onclick="$('editor').close()">✕</button></div>
 <p class="subtitle">${cn(x[1])}　${sex(x[2])}　·　${x[8].slice(0,10)}　·　${tr("外观")} #${x[6]}</p>
 <label for="choice${i}">${tr("标本毛色")}</label>
 <select id="choice${i}" required>${opt('','请选择毛色')+cs.map(k=>opt(k,isEnglish?englishTerm(k):Z[k]+' · '+english(k))).join('')+opt('custom','自定义毛色…')}</select>
 <input id="coat${i}" placeholder="${tr('填写毛色名称')}" aria-label="${tr('自定义毛色名称')}" maxlength="50" value="${esc(coat(x))}">
 <label class="share"><input type="checkbox" id="alsoMap">${tr("同时加入可分享映射")}${trusted(x)?'':tr('（物种待核对）')}</label>
 <small id="shareHint" hidden>${tr("游戏版本")} ${version} · ${tr("只记录映射，不会上传照片。")}</small>
 <small class="evidence">${tr("类型")} ${x[10].toUpperCase()}${x[13]?'　·　'+tr('毛色码')+' '+x[13]:''}</small>
 <div class="actions">${notes[uid(x)]?'<button type="button" class="quiet" id="undo">'+tr("恢复推算")+'</button>':''}<button type="button" class="push" onclick="$('editor').close()">${tr("取消")}</button><button class="on" type="submit">${tr("保存毛色")}</button></div></form>`
 const select=$('choice'+i),field=$('coat'+i),share=$('alsoMap')
 select.value=selected||(coat(x)||!cs.length?'custom':'')
 function update(){
  field.hidden=select.value!='custom';field.required=!field.hidden
  share.disabled=!trusted(x)||!cs.includes(select.value)
  if(share.disabled)share.checked=false
  $('shareHint').hidden=!share.checked
  if(field.hidden)field.value=select.value?savedFurLabel(x[1],select.value):''
 }
 select.onchange=()=>{update();if(!field.hidden){field.focus();field.select()}}
 share.onchange=update;update()
 if($('undo'))$('undo').onclick=()=>{d.close();edit(i,true)}
 $('coatForm').onsubmit=e=>{
  e.preventDefault()
  if(!field.value.trim()){field.focus();return}
  if(share.checked){if(!confirmVote(i))return;d.close()}
  else{d.close();edit(i)}
  $('spec'+i)?.querySelector('.adjust').focus({preventScroll:true})
 }
 d.showModal()
}

state.fields??={}
function linkCards(){
 for(let el of document.querySelectorAll('.tile,.hero,.spec')){
  let i=el.classList.contains('spec')?+el.id.slice(4):null
  let k=i===null?el.querySelector('[data-photo]').dataset.photo:specimenKey(B[i])
  let title=el.querySelector('h2,h1')
  let open=document.createElement('button')
  open.className='readMore';open.textContent=tr('查看详情 ›')
  open.onclick=()=>record(k,i)
  title.after(open)
  el.onclick=e=>{if(!e.target.closest('button,input,label,select,details'))record(k,i)}
 }
}
function record(k,i,editing=false){
 if(i===null)return albumDetail(k,editing)
 let x=i===null?null:B[i],d=$('record'),[n,c]=k.split('/'),fields={...state.fields[k]};fields.map=fullMap(fields.map)
 if(c=='COAT_BRONZE')c='BRONZE'
 let isRank=own(goals,c)&&!k.endsWith('COAT_BRONZE'),isColor=!isRank&&c!='SPECIES'
 let name=x?cn(x[1]):names[n],what=x?x[7]?'已收藏标本':'暂存猎获':isRank?'评级清单':isColor?'毛色清单':'物种封面'
 let medal=x?med[[4,3,2,1,0][x[9]]]||'未记录':isRank?goals[c]:fields.medal
 let coatText=x?coat(x):isColor?Z[c]:fields.coat
 let field=(name,val,control)=>'<div><dt>'+tr(name)+'</dt><dd>'+(editing&&control?control:esc(val||'—'))+'</dd></div>'
 let input=(key,type,more='')=>'<input aria-label="'+key+'" name="'+key+'" type="'+type+'" value="'+esc(fields[key]||'')+'" '+more+'>'
 let choices=(key,list)=>'<select name="'+key+'">'+opt('','未填写')+list.map(s=>'<option '+(s===fields[key]?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>'
 let textList=(key,list)=>input(key,'text','list="names'+key+'" maxlength="50"')+'<datalist id="names'+key+'">'+list.map(s=>opt(esc(s),esc(s))).join('')+'</datalist>'
 d.innerHTML=`<form id="recordForm"><div class="line top"><small>${tr(what)}</small><button class="quiet" type="button" onclick="$('record').close()" aria-label="${tr("关闭详情")}">✕</button></div>
 <div class="photoStage"><div class="placeholder">${cam} ${tr("暂无照片")}</div><label class="addPhoto">${tr("导入照片")}<input hidden type=file accept="image/png,image/jpeg,image/webp"></label></div>
 <div class="inside"><h2>${esc(name)}</h2><dl>`+
 field('猎取地图',x?mapName(x[0]):fields.map,textList('map',Object.values(maps)))+
 field('战利品评分',x?x[4].toFixed(4):fields.score,input('score','number','min="0" step="any"'))+
 field(x?'结算奖牌':'战利品奖牌',medal,!isRank&&choices('medal',med))+
 field('毛色',coatText,!x&&!isColor&&textList('coat',Object.keys(D[n]).map(t=>Z[t])))+
 field('获得时间',x?x[8]:fields.date?.replace('T',' '),input('date','datetime-local','step="1"'))+
 (x?field('性别',sex(x[2]))+field('体重',x[5]+' kg')+field(tr('按评分判牌'),med[x[3]]||'待核实')+field(tr('毛色依据'),tr(coatSource(x)||'待确认'))+field('物种依据',tr(x[14])+' · '+speciesEvidence(x))+field(tr('标本类型码'),x[10].toUpperCase()):isColor?field(tr('毛色英文'),english(c)):'')+
 '</dl><div class="actions"><button type="button" id="leave" class="quiet">'+(editing?tr('取消'):tr('返回列表'))+'</button><button class="on push">'+(tr(x?'校正毛色':editing?'保存资料':'补录资料'))+'</button></div></div></form>'
 if(!d.open)d.showModal()
 d.scrollTop=0
 $('leave').onclick=()=>editing?record(k,i):d.close()
 let stage=d.querySelector('.photoStage')
 async function fill(){
  let src=await photo('get',k)
  if(!src)return
  let im=new Image();im.alt=name;im.src=src
  stage.firstChild.replaceWith(im);stage.querySelector('label').firstChild.textContent='更换照片'
 }
 fill()
 stage.querySelector('input').onchange=e=>upload(k,e.target.files[0],()=>{fill();if(x)paintShot(i);else show()})
 $('recordForm').onsubmit=e=>{
  e.preventDefault()
  if(x){d.close();editor(i);return}
  if(editing){state.fields[k]=Object.fromEntries(new FormData(e.target));keep()}
  record(k,i,!editing)
 }
}
