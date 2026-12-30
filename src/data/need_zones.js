// Bind before filtering/sorting. Never look up by species, seed or display order.
let waterOnly=false
const zoneRows=new WeakMap(A.map((row,i)=>[row,i]))
const groupZones=row=>research.zones?.groups?.[research.zones.rows[zoneRows.get(row)]]||[-2,-2,-2]
const hasWater=row=>Array.isArray(groupZones(row)[0])
const zoneStatus=v=>tr(v===-1?'无饮水需求':v===0?'未发现':'待核实')
const zoneCoord=n=>Number(n.toFixed(2)).toString()
const zonePair=p=>zoneCoord(p[2])+', '+zoneCoord(p[3])
function zoneClock(hour){
 const minutes=Math.round(hour*60)
 return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
}
function zoneButton(row){
 const v=groupZones(row)[0],i=zoneRows.get(row)
 if(i===undefined)return zoneStatus(-2)
 const label=Array.isArray(v)?(v.length===1?zonePair(v[0]):uiMessage('已发现 {0} 处',v.length)):zoneStatus(v)
 return '<button type="button" class="zoneOpen'+(Array.isArray(v)?' found':'')+'" title="'+tr('查看该动物的需求区')+'" onclick="openZones('+i+')">'+label+'</button>'
}
async function copyZone(button){
 const input=button.previousElementSibling
 try{
  await navigator.clipboard.writeText(input.value)
 }catch{
  input.focus();input.select()
  try{if(!document.execCommand('copy'))throw Error()}catch{button.textContent=tr('请按 Ctrl+C');return}
 }
 button.textContent=tr('已复制')
}
function openZones(i){
 const row=A[i],d=$('zoneDetail')
 if(!row)return
 const groups=groupZones(row)
 const parts=['饮水点','进食区','休息区'].map((label,j)=>{
  const v=groups[j]
  const content=Array.isArray(v)?v.map(p=>'<div class="zonePoint"><small>'+zoneClock(p[0])+' – '+zoneClock(p[1])+'</small>'+
   '<div class="zoneCopy"><input readonly aria-label="'+tr('地图坐标 X, Z')+'" value="'+zonePair(p)+'" onclick="this.select()">'+
   '<button type="button" onclick="copyZone(this)">'+tr('复制坐标')+'</button></div></div>').join(''):'<span>'+zoneStatus(v)+'</span>'
  return '<section><strong>'+tr(label)+'</strong>'+content+'</section>'
 })
 d.innerHTML='<div class="zonePanel"><div class="line"><h2 id="zoneTitle">'+esc(cn(row[1]))+'</h2>'+
  '<button type="button" onclick="this.closest(\'dialog\').close()">'+tr('关闭')+'</button></div>'+
  '<p>'+esc(mapName(row[0]))+' · '+sex(row[2])+' · '+row[5]+' kg<br>'+tr('种子')+' '+row[8]+'</p>'+
  '<small>'+tr('地图坐标 X, Z')+' · '+tr('游戏时间')+'</small>'+parts.join('')+
  '<small>'+tr('仅列出这只动物所在群体路径上已发现的需求区。坐标为区域标记，不代表动物实时位置。各类点位独立判断。')+'</small></div>'
 d.showModal()
 d.scrollTop=0
}
