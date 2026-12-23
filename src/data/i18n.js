// UI strings only. Never change save keys, filter values or user-entered text.
const enText = /*EN_TEXT*/
const languageChoices = ['auto','zh-CN','en-US']
let languageChoice = 'auto'
try { languageChoice = localStorage.getItem('atlas-language') || 'auto' } catch {}
if (!languageChoices.includes(languageChoice)) languageChoice = 'auto'
const isEnglish = languageChoice === 'auto'
 ? !/^zh\b/i.test(window.atlasSystemLanguage||navigator.language) : languageChoice === 'en-US'
document.documentElement.lang = isEnglish ? 'en-US' : 'zh-CN'
const tr = text => isEnglish && typeof text==='string' && Object.hasOwn(enText,text) ? enText[text] : text
const uiMessage = (text,...args) => tr(text).replace(/\{(\d+)\}/g,(_,i)=>args[i])
function languageMenu(){
 return '<select aria-label="Language / 语言" class="language" onchange="switchLanguage(this.value)">'+
 languageChoices.map((key,i)=>'<option value="'+key+'" '+(languageChoice===key?'selected':'')+'>'+
 [tr('跟随系统'),'简体中文','English'][i]+'</option>').join('')+'</select>'
}
function switchLanguage(value){
 if(!languageChoices.includes(value)||value===languageChoice)return
 const view={...stateBeforeRefresh(),languageChange:true}
 const welcome=document.querySelector('#welcome80[open]')
 if(welcome){
  view.welcome=Object.fromEntries([...welcome.querySelectorAll('input[type=checkbox]')].map(el=>[el.id,el.checked]))
 }
 try{
  sessionStorage.setItem(refreshKey,JSON.stringify(view))
  localStorage.setItem('atlas-language',value)
 }catch{
  try{sessionStorage.removeItem(refreshKey)}catch{}
  for(const menu of document.querySelectorAll('select.language'))menu.value=languageChoice
  alert(tr('无法保存语言设置。'))
  return
 }
 // Notify the desktop host after navigation. WebView2 may drop messages
 // sent immediately before a reload.
 location.reload()
}
const reserveEnglish={
 0:'Hirschfelden Hunting Reserve',1:'Layton Lake District',2:'Medved-Taiga National Park',
 3:'Vurhonga Savanna',4:'Parque Fernando',6:'Yukon Valley',8:'Cuatro Colinas Game Reserve',
 9:'Silver Ridge Peaks',10:'Te Awaroa National Park',11:'Rancho del Arroyo',
 12:'Mississippi Acres Preserve',13:'Revontuli Coast',14:'New England Mountains',
 16:'Emerald Coast Australia',17:'Sundarpatan Nepal Hunting Reserve',18:'Salzwiesen Park',
 19:'Askiy Ridge Hunting Preserve',20:'Tòrr nan Sìthean',21:'Inti Suyu Hunting Reserve',22:'Goodnight Ranch'
}
// Fallbacks are derived from reference IDs and still need in-game verification.
const termOverrides={
 BIGHORN_SHEEP:'Rocky Mountain Bighorn Sheep',PIEBALD_BLONDE:'Piebald Blonde',PIEBALD_GREY:'Piebald Grey',
 MERRIAM_TURKEY:"Merriam's Turkey",WHITE_TAILED_JACKRABBIT:'White-tailed Jackrabbit',
 RINGNECKED_PHEASANT:'Ring-necked Pheasant',GREENWINGED_TEAL:'Green-winged Teal',
 SIDE_STRIPED_JACKAL:'Side-striped Jackal',PERE_DAVIDS_DEER:"Père David's Deer",
 SCIMITAR_HORNED_ORYX:'Scimitar-horned Oryx',VICUNA:'Vicuña',GRAY_WOLF:'Gray Wolf'
}
function englishTerm(id){
 return termOverrides[id] || id.toLowerCase().replaceAll('_',' ').replace(/\b[a-z]/g,c=>c.toUpperCase())
}

// Format 3 stores localized strings. Only convert a unique match within its
// field and species. Preserve notes, custom values and ambiguous translations.
function collectionValue(n,field,value,toEnglish=isEnglish,forStorage=false){
 if(!value)return value
 let options
 if(field==='map'){
  const index=oldMaps.indexOf(value)
  if(index>=0&&zhMaps[index])value=zhMaps[index]
  options=Object.entries(zhMaps).map(([id,zh])=>[zh,reserveEnglish[id]])
 }else if(field==='medal'){
  options=zhMed.map(zh=>[zh,enText[zh]||zh])
 }else if(field==='coat'){
  options=Object.keys(D[n]||{}).map(id=>[zhFurs[id],englishTerm(id),coatDisplay[id]])
 }else return value
 const matches=options.filter(pair=>pair[0]&&pair[1]&&pair.includes(value))
 if(matches.length!==1)return value
 if(field==='coat'&&!forStorage&&!toEnglish&&matches[0][2])return matches[0][2]
 return matches[0][toEnglish?1:0]
}

function huntMatches(h,query){
 if(!query)return true
 const n=speciesKey(h.name)
 const terms=[h.time,h.seed,h.name,cn(h.name),zhNames[n],oldNames[n],huntColor(h)]
 if(n)terms.push(englishTerm(n))
 if(h.actual)terms.push(coatDisplay[h.actual],zhFurs[h.actual],oldZ[h.actual],englishTerm(h.actual))
 const needle=searchText(query)
 return terms.some(term=>term!=null&&searchText(term).includes(needle))
}

// Chinese classifiers do not change with the count.
function countLabel(n,key,singular){
 return n+' '+(isEnglish&&n===1?singular:tr(key))
}

// Build search indexes once per page. A population can contain tens of
// thousands of animals, often with the same few fur types.
const searchText=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'')
 .toLowerCase().replace(/['’]/g,'').replace(/[_\s-]+/g,' ').trim()
const furTerms=new Map()
function furSearchText(raw){
 if(!furTerms.has(raw)){
  const id=F[raw]||raw
  furTerms.set(raw,[raw,coatDisplay[id],zhFurs[id],oldZ[id],fur[raw],englishTerm(String(id))]
   .filter(Boolean).map(searchText).join(' '))
 }
 return furTerms.get(raw)
}
function speciesSearchText(id){
 return [zhNames[id],oldNames[id],names[id],englishTerm(id),dget(id,'en'),bookData[id]?.[0]]
  .filter(Boolean).map(searchText).join(' ')
}
