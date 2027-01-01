"""Run on Windows with Edge. Pass the verified reference directory as argv[1]."""
import html
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread, Event
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import zlib

root = Path(__file__).resolve().parents[1]
edge = Path(os.environ["ProgramFiles(x86)"]) / "Microsoft/Edge/Application/msedge.exe"
mock = """<script>
const failures=[], report=[]
window.onerror=(message,url,line)=>failures.push(message+' line '+line)
window.chrome.webview={postMessage(){},addEventListener(){}}
localStorage.setItem('atlas-language','LANGUAGE')
</script>"""
checks = r"""<img hidden src="/pending"><script>
function verify(ok,msg){if(!ok)failures.push(msg)}
async function runChecks(){
 const en=document.documentElement.lang==='en-US'
 verify(en===EXPECTED,'language')
 verify(document.querySelector('#uiSearch span').textContent===(en?'Quick search':'快速查找'),'quick search label')
 verify(ruleLabel('交换第 1、2 项')===(en?'Swap entries 1 and 2':'交换第 1、2 项'),'swap label')
 verify(ruleLabel('第 2 项权重 × 0.5')===(en?'Entry 2 weight × 0.5':'第 2 项权重 × 0.5'),'weight label')
 verify(document.querySelector('header select.language').value===document.documentElement.lang,'choice')
 verify(tabs[7]===(en?'Home':'首页'),'home')
 verify(mapName(1)===(en?'Layton Lake District':'莱顿湖区'),'reserve')
 verify(names.GRAY_WOLF===(en?'Gray Wolf':zhNames.GRAY_WOLF),'wolf')
 verify(seedResult('Raccoon',2,3071381379)?.k==='PIEBALD_BLONDE','reported raccoon seed')
 verify(furLabel([18,'Raccoon',2,1,4.7954,4.821,'Piebald Blonde'],6)===(en?'Piebald Blonde' :'亚麻色，带花斑'),'single fur')
 verify(collectionValue('COMMON_RACCOON','coat','灰色，带花斑')===(en?'Piebald Grey' :'灰色，带花斑'),'legacy raccoon')
 verify(collectionValue('COMMON_RACCOON','coat','灰色花斑',false)==='灰色，带花斑','preserve format 3')
 verify(Z.PIEBALD_GREY===(en?'Piebald Grey':'灰色，带花斑'),'raccoon grey label')
 verify(collectionValue('COMMON_RACCOON','coat','亚麻色花斑')===(en?'Piebald Blonde':'亚麻色，带花斑'),'original 1.0.1 alias')
 verify(Z.ALBINO===(en?'Albino':zhFurs.ALBINO),'albino')
 verify(state.done['GRAY_WOLF/ALBINO']===true,'legacy collection')
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 for(let i=0;i<15;i++){
  visit(i)
  verify(tab===i&&$('report').innerText.length>0,'empty page '+i)
  verify(!$('report').innerText.includes("+tr("),'literal code '+i)
  for(const table of $('report').querySelectorAll('table')){
   if(table.tHead&&table.tBodies[0]?.rows[0])
    verify(table.tHead.rows[0].cells.length===table.tBodies[0].rows[0].cells.length,'column mismatch '+i)
  }
  report.push($('report').innerText.slice(0,4000))
 }
 {
  const previous=research.missions
  const task={id:1,state:2,side:true,code:'SM16115',title:['野生动物问题','THE FERAL PROBLEM'],
   description:['',''],summary:['',''],required:[],optional:[],
   objectives:[{title:['猎取十只野山羊','Harvest 10 feral goats'],state:2,count:7,goal:10,species:[]}]}
  research.missions={maps:{16:[task],1:[{...task,code:'MM2150',state:3,side:false}]},missing:[]}
  visit(13)
  verify($('missionRows').children.length===2,'mission reserve scope')
  missionSelect(16)
  $('missionFind').value='sm16115';$('missionFind').oninput()
  verify($('missionInfo').innerText.includes('7 / 10')&&$('missionInfo').innerText.includes(task.title[+en]),'translated objectives')
  missionSelect(1)
  verify($('missionInfo').innerText.includes(missionState(3)),'branch status')
  missionSelect('*')
  research.missions=previous
 }
 bookAnimal='MOUNTAIN_GOAT';visit(8)
 verify(['52.72','84.12','107.67'].every(t=>$('report').innerText.includes(t)),'goat book')
 for(const [map,old,expected] of [[9,'Desert Bighorn Sheep','RM Bighorn Sheep'],[19,'Caribou','Caribou #2'],[12,'Feral Pig','Wild Hog']]){
  const row=[map,old,1,2,90,100,'Brown',0,4321,2]
  correctRow(row)
  verify(row[1]===expected,'watch migration '+expected)
 }
 visit(1)
 openShelf(2,'GRAY_WOLF')
 report.push($('report').innerText)
 const counts=[...document.querySelectorAll('.tiles')].map(el=>el.children.length)
 verify(counts.length>1,'fur groups')
 visit(10)
 verify($('releaseNotes').textContent.includes(en?'Missions':'任务图鉴'),'release notes')
 showUpdateStatus('update|limited|'+(Math.floor(Date.now()/1000)+120))
 verify($('updateStatus').textContent.includes(en?'remaining':'剩余'),'API countdown')
 showUpdateStatus('update|limited|1')
 verify($('updateStatus').textContent.includes(en?'waiting period':'等待时间'),'API reset')
 showUpdateStatus('update|server|0')
 verify($('updateStatus').textContent.includes(en?'temporarily':'暂时'),'server failure')
 showUpdateStatus('update|current')
 verify($('updateNow').textContent===(en?'Check for updates':'检查更新'),'update button')
 verify(!prefs.updateAuto&&!prefs.updateBeta,'offline by default')
 const previousPost=native.postMessage
 let command=''
 native.postMessage=msg=>command=msg
 $('updateNow').click()
 verify(command==='updateCheck|manual|stable','stable check')
 prefs.updateBeta=true
 $('updateNow').click()
 verify(command==='updateCheck|manual|beta','beta check')
 prefs.updateBeta=false
 verify($('report').innerText.includes('v1.2.0')&&!$('report').innerText.includes('0.92'),'stable label')
 native.postMessage=previousPost
 visit(1)
 openShelf(2,'GRAY_WOLF')
 for(const q of ['灰狼','gray wolf','Home','首页']){
  $('uiInput').value=q
  uiResult()
  verify($('uiResults').querySelector('button'),'search '+q)
 }
 visit(0,6,'Grey Wolf')
 g=1
 show()
 verify(S.value==='Grey Wolf','species filter')
 {
  const start=A.length
  for(let i=0;i<26;i++)A.push([6,'Plains Bison',2,3,172.2145,549.079,'Brown',0,500+i,1,172.2145,549.079])
  A.push([6,'Plains Bison',2,1,110,405,'Brown',0,600,1,110,405])
  visit(0,6,'Plains Bison');g=2;show()
  const first=()=>$('sort').closest('.box').querySelector('tbody tr').cells
  verify(first()[4].innerText.startsWith('1')&&first()[5].innerText===med[3],'level one gold')
  for(const value of [4,5,6,7]){
   $('sort').value=value;$('sort').onchange()
   verify(first()[5].innerText===med[1],'global ascending '+value)
   show(1)
   verify(first()[5].innerText===med[3]&&+$('sort').value===value,'next page '+value)
  }
  const originalZones=research.zones
  const rows=[]
  rows[start]=0
  rows[start+1]=1
  zoneRows.set(A[start],start)
  zoneRows.set(A[start+1],start+1)
  research.zones={rows,groups:[[[[8,12,-123,456]],0,0],[0,[[21,1,100,200]],0]]}
  $('chips').querySelector('button').click()
  const found=$('report').querySelectorAll('.zoneOpen')
  verify(waterOnly&&found.length===1&&found[0].textContent==='-123, 456','drink filter')
  found[0].click()
  const d=$('zoneDetail')
  verify(d.open&&d.querySelectorAll('input').length===1&&d.innerText.includes('08:00')&&d.innerText.includes(tr('未发现')),'drink only')
  d.close()
  openZones(start+1)
  verify(!d.querySelector('section input')?.closest('section').matches(':first-of-type')&&d.innerText.includes('21:00')&&d.querySelector('input').value==='100, 200','feed only')
  d.close()
  research.zones=originalZones
  A.length=start;order=0;visit(0,6,'Grey Wolf');g=1;show()
 }
 const snap=stateBeforeRefresh()
 visit(7)
 restoreView89(snap)
 verify(tab===0&&S.value==='Grey Wolf'&&g===1,'restore view')
 report.push($('report').innerText)
 const snapshot=(el=$('report'))=>{
  verify(!el.innerText.includes("+tr("),'unexpanded translation')
  report.push(el.innerText.slice(0,5000))
 }
 {
  const animal=[6,'Grey Wolf',1,4,39.1,78,1,true,1234,0]
  const first={x:animal,time:'2026-01-15',kinds:['diamond'],read:false}
  const initial=JSON.stringify(notices),previousConfirm=window.confirm
  notices.seen[6]=first.time
  notices.rows=[first,{...first,time:'2026-01-14',read:true}]
  visit(9)
  const remove=()=>$('report').querySelector('tbody tr td:last-child button')
  verify(remove().innerText===(en?'Delete':'删除'),'alert delete label')
  let promptText=''
  window.confirm=msg=>{promptText=msg;return false}
  remove().click()
  verify(notices.rows.length===2&&promptText.includes(en?'Delete this':'删除这条'),'cancel alert deletion')
  window.confirm=()=>true
  remove().click()
  const stored=()=>JSON.parse(localStorage.getItem(noticeKey))
  verify(unreadCount()===0&&stored().rows.length===1&&stored().rows[0].time==='2026-01-14','delete one alert')
  verify(!document.querySelector('button[data-tab="9"]').innerText.includes('·'),'alert badge')
  const clear=()=>$('report').querySelector('button[onclick="clearNotices()"]')
  window.confirm=()=>false
  clear().click()
  verify(notices.rows.length===1,'cancel clear alerts')
  window.confirm=()=>true
  clear().click()
  verify(!clear()&&!stored().rows.length&&stored().seen[6]===first.time,'clear alerts keeps baseline')
  verify(scanNotices(stored(),{6:{now:first.time}})===0,'no duplicate alerts')
  window.confirm=previousConfirm
  Object.assign(notices,JSON.parse(initial))
  localStorage.setItem(noticeKey,initial)
 }
 const h={name:'Grey Wolf',map:6,sex:1,score:39.1,rank:4,valid:true,
  pred:'GREY',actual:'GREY',time:'2026-01-12 12:00:00',id:'1'.repeat(32),seed:1234}
 hunts.push(h)
 const sample={...h,id:'b'.repeat(32),huntId:h.id,difficulty:0.49663037,weight:78,source:'猎获日志',settlement:4}
 difficultySamples.push(sample)
 visit(6)
 const sampleView=()=>{$('chips').querySelector('button').click();verify(huntMode==='samples','open difficulty samples')}
 sampleView()
 const entry=()=>$('report').querySelector('[data-sample]')
 verify(entry()?.value==='0'&&$('report').innerText.includes('0.496630'),'raw difficulty and blank level')
 snapshot()
 const setLevel=n=>{const e=entry();e.value=String(n);e.onchange()}
 setLevel(5)
 verify(entry().value==='5'&&JSON.parse(localStorage.getItem(cache)).measuredLevels[sample.id]===5,'save level')
 sampleFilter='missing';show()
 verify(!entry(),'unfilled filter')
 sampleFilter='done';show()
 verify(!!entry(),'filled filter')
 sampleFilter='';show()
 setLevel(0)
 verify(!sampleLevel(sample),'clear level')
 setLevel(9)
 mergeMeasuredLevels({[sample.id]:1,['c'.repeat(32)]:11,bad:1})
 verify(sampleLevel(sample)===9&&Object.keys(state.measuredLevels).length===1,'backup validation')
 let exported
 const previousDl=dl
 dl=(name,o)=>{exported=o}
 $('sampleExport').click();dl=previousDl
 verify(exported.samples.length===1&&exported.samples[0].observedLevel===9&&!('id' in exported.samples[0]),'filtered sample export')
 visit(6)
 for(const query of ['grey wolf','GRAY WOLF','灰狼','GREY','灰色']){
  huntQuery=query
  show()
  verify(!!$('report').querySelector('tbody tr'),'harvest search '+query)
 }
 huntQuery=''
 show()
 snapshot()
 chooseHuntDays(false)
 snapshot($('huntDays'))
 const submitDay=()=>{
  const dialog=$('huntDays')
  dialog.querySelector('input').click()
  dialog.querySelector('[type=submit]').click()
 }
 submitDay()
 verify(deletedHunts.has(h.id),'delete by day')
 sampleView()
 verify(!entry(),'hidden harvest sample')
 visit(6)
 chooseHuntDays(true)
 snapshot($('huntDays'))
 submitDay()
 verify(!deletedHunts.has(h.id),'restore by day')
 huntDialog(0)
 snapshot($('huntDialog'))
 await saveHunt(0)
 const [fur,rank]=huntGoals(h)
 verify(pbGroup(fur).includes(rank),'shared harvest')
 const fields=state.fields[fur]
 verify(fields.medal==='钻石'&&fields.coat===zhFurs.GREY&&fields.map===zhMaps[6],'format 3 storage')
 verify(collectionValue('GRAY_WOLF','map','Yukon Valley')===mapName(6),'map conversion')
 verify(collectionValue('GRAY_WOLF','coat','My custom fur')==='My custom fur','free text')
 $('huntDialog').close()
 fields.memo='Custom memo / 独立笔记'
 albumDetail(fur,true)
 snapshot($('record'))
 verify($('recordForm').elements.medal.value===med[4],'display medal')
 verify($('recordForm').elements.memo.value===fields.memo,'memo')
 window.confirm=()=>true
 $('recordForm').requestSubmit()
 verify(JSON.stringify(state.fields[fur])===JSON.stringify(fields),'unchanged fields')
 $('record').close()
 const image=document.createElement('canvas').toDataURL('image/jpeg')
 await photo('put',fur,image)
 verify((await pbFrames(rank)).includes(fur),'shared photo')
 const backup=await archive(true)
 await photo('delete',fur)
 delete state.measuredLevels
 delete state.fields[fur]
 delete state.done[fur]
 await recover({text:async()=>backup},true)
 verify(state.done[fur]&&state.fields[fur]?.memo===fields.memo,'collection and memo restore')
 verify(await photo('get',fur)===image,'restored photo')
 verify(sampleLevel(sample)===9,'restored observed level')
 visit(1);openShelf(3);snapshot()
 visit(3)
 for(const mode of [1,2]){labSelect(mode,'local');snapshot()}
 for(const mode of [1,2]){fieldGo(mode,'GRAY_WOLF');snapshot()}
 for(const mode of [1,2]){deskMode=mode;dn='GRAY_WOLF';visit(11);snapshot()}
 const specimen=[6,'Grey Wolf',1,4,39.1,78,1,true,h.time,0,'ab','','','','猎获日志','',false]
 B.push(specimen)
 visit(1);album=false;show()
 snapshot()
 verify(!$('report').textContent.includes('+tr('),'mapping template')
 verify($('report').textContent.includes(en?'Fur mappings':'毛色映射'),'mapping panel')
 verify(speciesEvidence({...specimen,15:'本地图仅一个物种符合。各地图有 12 只同性别、体重相近的样本支持核对'}).includes(en?'12 animals':'12 只'),'population inference')
 verify(speciesSearchText('VICUNA').includes('vicuna'),'accent-insensitive species')
 verify(furSearchText('Grey').includes('灰色')&&furSearchText('Grey').includes('grey'),'bilingual fur search')

 editor(0)
 $('choice0').value='GREY'
 $('choice0').onchange()
 $('coatForm').requestSubmit()
 verify(notes[uid(specimen)]===zhFurs.GREY,'locale-independent correction')
 B.pop()
 const oldLabel=zhFurs.GREY
 notes[uid(specimen)]=oldLabel
 verify(knownFur(specimen)==='GREY'&&coat(specimen)===Z.GREY,'v0.90 specimen')
 notes[uid(specimen)]='Grey'
 verify(knownFur(specimen)==='GREY'&&coat(specimen)===Z.GREY,'English specimen')
 notes[uid(specimen)]='My own label'
 verify(knownFur(specimen)===''&&coat(specimen)==='My own label','custom specimen')
 delete notes[uid(specimen)]
 let verifiedLabels=0
 for(const n of speciesIds){
  const name=dnames(n)[0]
  if(!name)continue
  for(const k of Object.keys(D[n])){
   const row=specimen.slice();row[1]=name
   const label=savedFurLabel(name,k)
   if(!label)continue
   notes[uid(row)]=label
   verifiedLabels++
   verify(knownFur(row)===k,'legacy label '+n+' / '+k)
   delete notes[uid(row)]
  }
 }
 const start='2026-01-12 11:00:00',end='2026-01-12 13:00:00'
 const added=[...A[0].slice(0,10),1,9],gone=[...A[0].slice(0,10),-1,9]
 gone[8]=4321
 const period={start,end,events:[gone,added],excluded:0}
 tracking[6]={now:end,periods:[period]}
 for(const time of [start,end])H.push([6,time,[['Grey Wolf',1,1,1,0,0,0,[0,0,0,0,0,0,0,0,0,1,0]]]])
 const result=ecoRebuild(A,tracking[6],[period],()=>true)
 verify(result.points.length===2&&result.periods.length===1,'reconstruct history')
 visit(2,6,'Grey Wolf')
 for(ecoMode=0;ecoMode<4;ecoMode++){
  show()
  snapshot()
 }
 ecoMode=0
 visit(5,6,'Grey Wolf')
 verify($('report').innerText.includes('4321'),'previous individual')
 snapshot()
 visit(0,6,'Grey Wolf');g=1;show()
 window.testSummary=[verifiedLabels,counts,JSON.stringify(state.done),M.value,S.value,g]
}
runChecks().catch(e=>failures.push(e.stack)).finally(()=>{
const result=document.createElement('pre')
result.textContent='RESULT'+JSON.stringify([failures,window.testSummary,report])+'END'
document.body.append(result)
fetch('/done')
})
</script>"""

# Keep the load event pending until IndexedDB transactions finish. Edge's
# --dump-dom otherwise exits while the first photo is still being written.
def browser_dump(folder,target):
    ready=Event()
    class Fixture(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def do_GET(self):
            if self.path in ("/","/app"):
                self.send_response(200)
                self.send_header("Content-Type","text/html; charset=utf-8")
                self.end_headers()
                self.wfile.write((target if self.path=='/' else folder/'app.html').read_bytes())
                return
            if self.path=="/pending":
                ready.wait(20)
            if self.path=="/done":
                ready.set()
            self.send_response(204)
            self.end_headers()
    with ThreadingHTTPServer(("127.0.0.1",0),Fixture) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            result=subprocess.run([edge,"--headless","--disable-gpu","--disable-background-networking",
                "--no-first-run","--user-data-dir="+str(folder/"browser"),"--dump-dom",
                f"http://127.0.0.1:{server.server_port}/"],capture_output=True,check=True,timeout=45)
            return result.stdout.decode("utf8")
        finally:
            ready.set()
            server.shutdown()

def check_language_reload(folder,page):
    # The outer frame keeps the browser alive while the actual menu reloads
    # the inner document. Each load uses the same origin and profile.
    target=folder/"switch.html"
    target.write_text("""<!doctype html><img hidden src="/pending"><pre id="answer"></pre>
    <script>
    localStorage.clear()
    sessionStorage.clear()
    window.finish=message=>{
      document.getElementById('answer').textContent='SWITCH:'+message
      fetch('/done')
    }
    </script><iframe src="/app"></iframe>""","utf8")
    setup="""<script>
    const messages=[]
    window.atlasSystemLanguage='zh-CN'
    window.chrome.webview={postMessage:m=>messages.push(m),addEventListener(){}}
    window.onerror=message=>parent.finish(message)
    </script>"""
    stages="""<script>
    function check(ok,label){if(!ok)throw Error(label)}
    function selectLanguage(container,value){
     const menu=document.querySelector(container+' select.language')
     menu.value=value
     menu.dispatchEvent(new Event('change',{bubbles:true}))
    }
    const stage=Number(sessionStorage.getItem('step')||0)
    sessionStorage.setItem('step',stage+1)
    check(messages.includes('language|'+languageChoice),'desktop language')
    if(stage===0){
     check(!isEnglish&&languageChoice==='auto','Windows auto detection')
     $('w-daily').checked=false
     $('w-toast').checked=true
     selectLanguage('#welcome80','en-US')
    }else if(stage===1){
     check(isEnglish&&$('welcome80').open,'welcome switch')
     check(!$('w-daily').checked&&$('w-toast').checked,'welcome preferences')
     finishWelcome(7)
     visit(1);album=false;show()
     color='GREY';show()
     check($('color').value==='GREY','selected fur')
     selectLanguage('header','zh-CN')
    }else if(stage===2){
     check(!isEnglish&&tab===1&&!album&&color==='GREY','fur filter persistence')
     check($('color').selectedOptions[0].textContent==='灰色'&&document.querySelector('.spec'),'localized fur')
     visit(0,6,'Grey Wolf');g=1;q='灰色';show()
     selectLanguage('header','en-US')
    }else if(stage===3){
     check(isEnglish&&tab===0&&M.value==='6'&&S.value==='Grey Wolf'&&g===1&&q==='灰色','population filters')
     check($('report').textContent.includes('1234'),'filtered animal after switch')
     visit(10)
     selectLanguage('main','auto')
    }else{
     check(stage===4&&!isEnglish&&tab===10&&languageChoice==='auto','restore system language')
     parent.finish('passed')
    }
    </script>"""
    # Insert the trophy before startAtlas restores the saved filter.
    page=page.replace("initRelease()\nfieldAlert()", """B.push([6,'Grey Wolf',1,4,39.1,78,1,true,'2026-01-12 12:00:00',0,'ab','Grey','日志文本 ID 配对','','猎获日志','',false])
initRelease()
fieldAlert()""",1)
    (folder/"app.html").write_text(page.replace("<script>",setup+"<script>",1)
                                   .replace("</html>",stages+"</html>"),"utf8")
    dom=browser_dump(folder,target)
    assert 'SWITCH:passed' in dom,dom[-650:]
    print("Language menus and four page reloads passed")

def run(folder):
    save = folder / "mock"
    save.mkdir()
    (save / "trophy_lodges_adf").write_bytes(bytes(24) + zlib.compress(
        bytes(5) + b" FDA" + bytes(100) + b"trophyAnimal_9" + bytes(150)))
    (folder / "library-path.txt").write_text(str(Path(sys.argv[1]).resolve()), "utf8")
    subprocess.run([sys.executable, "-B", "-X", "utf8", root / "src/refresh.py", save],
                   env=dict(os.environ, WILD_ATLAS_DESKTOP=str(folder)), check=True)
    # Verify both native restore summaries against the same isolated database.
    import hashlib
    profile=hashlib.sha256(save.name.encode()).hexdigest()[:12]
    (folder/"collection.json").write_text(json.dumps({
        "format":3, "profile":profile, "photos":{}, "state":{"done":{}}, "notes":{}
    }),"utf8")
    for lang,label in [("en-US","Snapshots"), ("zh-CN","快照")]:
        summary=subprocess.check_output([sys.executable,"-B","-X","utf8",root/"src/inspect_backup.py"],
            env=dict(os.environ,ATLAS_PROFILE=profile,ATLAS_UI_LANGUAGE=lang,ATLAS_BACKUP=str(folder)))
        assert label in summary.decode("utf8")
    page = (folder / "site/index.html").read_text("utf8")
    page = page.replace("const [A,B,H,R,profile]=[[],",
        '''const [A,B,H,R,profile]=[[[6,"Grey Wolf",1,4,39.1,78,"Grey",0,1234,9,39.1,78]],''')
    page = page.replace("try{Object.assign(state,", """
localStorage.setItem('atlas-v3-'+profile,JSON.stringify({done:{'GRAY_WOLF/ALBINO':true}}))
try{Object.assign(state,""", 1)
    assert "39.1,78" in page
    check_language_reload(folder,page)
    summaries = []
    for lang in ("zh-CN", "en-US"):
        target = folder / "fixture.html"
        target.write_text(page.replace("<script>", mock.replace("LANGUAGE",lang)+"<script>",1)
                          .replace("</html>",checks.replace("EXPECTED",json.dumps(lang=="en-US"))+"</html>"),"utf8")
        dom=browser_dump(folder,target)
        match = re.search(r"RESULT(\[.*\])END",dom)
        assert match, dom[-450:]
        errors,summary,report = json.loads(html.unescape(match[1]))
        if lang=="en-US" and os.environ.get("ATLAS_TEST_REPORT"):
            (root/"build/report2.txt").write_text("\n---\n".join(report),"utf8")
        assert not errors, errors[:10]
        summaries.append(summary)
        print(lang, summary)
        if lang=="en-US":
            print("Review remaining Chinese text:", " ".join(dict.fromkeys(
                re.findall("[一-龥]+", "\n".join(report))))[:600])
    assert summaries[0] == summaries[1], "Language changed grouping, filters or collection"

if __name__=="__main__":
    (root/"build").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=root/"build", ignore_cleanup_errors=True) as tmp:
        run(Path(tmp))
