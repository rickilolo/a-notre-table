const originals=new Map(data.map(x=>[x.id,x]))
const choices=data.filter(x=>x.art&&x.c!=='r').sort((x,y)=>x.t.localeCompare(y.t,'fr'))
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
let draft,older=[],busy=false
function mergeRecipe(z){
 const base=originals.get(z.id),art=originals.get(z.pic)||choices[0]
 if(base?.c==='r')return
 let x={...base,...z,art:art.art,clip:art.clip,g:base?.g||[],f:true,h:z.p?'Fiche':'Ingrédients seuls'}
 let idx=data.findIndex(r=>r.id===x.id)
 if(idx<0)data.push(x)
 else if((data[idx].rev||0)<z.rev)data[idx]=x
}
async function refresh(){
 if(busy||document.hidden)return
 busy=true
 try{
 const res=await fetch('/api/recettes',{cache:'no-store'})
 if(!res.ok)throw Error()
 let rows=await res.json(),old=currentRecipe()
 rows.forEach(mergeRecipe)
 if(!currentRecipe()&&$('grid'))cards()
 else if(!old&&currentRecipe()&&!$('editor').open)route()
 else if(old&&old!==currentRecipe()&&!$('editor').open)notice('Recette modifiée. Rouvrez-la pour voir la nouvelle version.')
 $('offline').hidden=true
 }catch{$('offline').hidden=false}
 finally{busy=false}
}
const put=(id,v)=>$(id).value=v
function fillForm(x){
 put('titleField',x?.t||'');put('originField',x?.s||'')
 put('catField',x?.c||(!cat||cat==='r'?'p':cat))
 put('foodField',x?x.i.replaceAll(';','\n'):'')
 put('prepField',x?x.p.replaceAll(';','\n'):'')
 put('picField',x?.pic||x?.id||choices.find(y=>y.c===$('catField').value).id)
 showArt()
}
function showArt(){$('thumb').innerHTML=dish(originals.get($('picField').value)||choices[0])}
async function writeRecipe(x){
 draft=x||{id:'new-'+crypto.randomUUID(),rev:0}
 $('editTitle').textContent=x?'Modifier la recette':'Nouvelle recette'
 $('err').textContent='';$('historyBlock').hidden=true;fillForm(x)
 $('editor').showModal();$('editBody').scrollTop=0;document.documentElement.style.overflow='hidden'
 if(x?.rev){
 const ref=draft
 try{
 const res=await fetch('/api/recettes?history='+encodeURIComponent(x.id))
 let records=await res.json();if(ref!==draft)return
 older=records
 if(originals.has(x.id))older.push(originals.get(x.id))
 $('previous').replaceChildren(new Option('Version actuelle',''))
 older.forEach((v,j)=>$('previous').add(new Option((v.rev?'Version '+v.rev:'Fiche d’origine')+' · '+v.t,j)))
 $('historyBlock').hidden=!older.length
 }catch{$('err').textContent='Historique temporairement indisponible.'}
 }
}
$('editor').onclose=()=>document.documentElement.style.overflow=''
$('previous').onchange=e=>fillForm(e.target.value===''?draft:older[+e.target.value])
for(let [k,label] of Object.entries(cats))if(k&&k!=='r')$('catField').add(new Option(label,k))
for(let x of choices)$('picField').add(new Option(x.t,x.id))
$('catField').onchange=()=>{if(!draft.t){put('picField',choices.find(x=>x.c===$('catField').value).id);showArt()}}
$('picField').onchange=showArt
$('editForm').onsubmit=async e=>{
 e.preventDefault()
 const line=k=>$(k).value.trim(),multi=k=>line(k).split(/[;\n]+/).map(x=>x.trim()).filter(Boolean).join(';')
 const entry={id:draft.id,rev:draft.rev||0,t:line('titleField'),s:line('originField')||'Carnet de famille',c:line('catField'),pic:line('picField'),i:multi('foodField'),p:multi('prepField')}
 if(!entry.t||!entry.i||/[<>]/.test(JSON.stringify(entry))){$('err').textContent='Renseignez le titre et les ingrédients, sans chevrons.';return}
 $('submitEdit').disabled=true;$('err').textContent='Enregistrement…'
 try{
 let res=await fetch('/api/recettes',{method:'POST',headers:{'Content-Type':'application/json','X-Carnet':'famille'},body:JSON.stringify(entry)})
 if(res.status===409){$('err').textContent='Une autre personne vient de modifier la fiche. Copiez votre texte puis rouvrez la recette.';await refresh();return}
 if(!res.ok)throw Error()
 let saved=await res.json();mergeRecipe(saved)
 $('editor').close();$('err').textContent=''
 if(!draft.t){mode=cat=q=kind='';n=24;y=0}
 if(location.hash==='#'+saved.id)route();else location.hash=saved.id
 notice('Recette enregistrée dans le carnet public.')
 }catch{$('err').textContent='Enregistrement impossible. Vérifiez la connexion et réessayez.'}
 finally{$('submitEdit').disabled=false}
}
$('wipe').onclick=()=>$('sure').showModal()
$('confirmClear').onclick=()=>{basket=[];saveBasket();drawShop();$('sure').close();notice('Liste vidée')}
$('downloadBook').onclick=async()=>{
 await refresh()
 const url=URL.createObjectURL(new Blob([JSON.stringify(data.map(({t,c,i,p,s,id,rev})=>({id,titre:t,categorie:cats[c],ingredients:i.split(';'),preparation:p?p.split(';'):[],source:s,version:rev||0})),null,2)],{type:'application/json'}))
 let a=document.createElement('a');a.href=url;a.download='Recettes_famille.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
}
window.addEventListener('focus',refresh)
document.addEventListener('visibilitychange',refresh)
setInterval(refresh,30000)
refresh()
