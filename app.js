const $=id=>document.getElementById(id),root=$('root'),m=$('modal'),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;'),uid=()=>crypto.randomUUID(),date=()=>new Date().toLocaleDateString('sv-SE'),year=date().slice(0,4)
const paths={bow:'M12 12 C-3 -7 -2 24 12 12 C27 -7 26 24 12 12 Q10 18 4 20 M12 12 Q14 18 20 20',gift:'M3 9h18v4H3z M5 13v9h14v-9 M12 9v13 M12 9C-2 8 8 -5 12 9C26 8 16 -5 12 9',camera:'M2 7h5l2-3h6l2 3h5v14H2z M16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0',swap:'M3 7h17l-5-5M21 17H4l5 5',people:'M12 21H2v-3q5-7 10 0z M10 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M16 4q6 3 0 6M16 15q6 0 6 6h-6',gear:'M10 2h4l1 3 3-1 3 4-2 3v2l2 3-3 4-3-1-1 3h-4l-1-3-3 1-3-4 2-3v-2L3 8l3-4 3 1z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',plus:'M4 12h16M12 4v16',check:'M4 12l5 5L20 6'}
const icon=k=>'<svg aria-hidden="true" class="'+(k=='bow'?'logo':'')+'" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>',btn=(label,action,c='')=>'<button type="button" class="'+c+'" onclick="'+action+'">'+label+'</button>',main=(l,a)=>btn(l,a,'main'),opts=(arr,v)=>arr.map(x=>'<option '+(x==v?'selected':'')+'>'+esc(x)+'</option>').join(''),field=(l,id,v='',type='text',extra='')=>'<label>'+l+'<input id="'+id+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>',val=id=>$(id).value.trim(),unique=a=>[...new Set(a.filter(Boolean))],split=s=>unique(s.split(',').map(x=>x.trim())),pic=s=>/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(s||'')?'<img class="photo" alt="Foto" src="'+s+'">':'',brand='<div class="brand">'+icon('bow')+' FromWhom</div>'
let db,d,tab=0,filter='',peopleTab=0,timer,mode=0,search='',step=0,people=['Mig'],eventName='Jul '+year,kind='Jul'
const start=indexedDB.open('gaveglæde',1)
start.onupgradeneeded=()=>start.result.createObjectStore('local')
start.onerror=()=>root.textContent='Giv browseren adgang til lokal lagring og åbn igen.'
start.onsuccess=()=>{db=start.result;let r=db.transaction('local').objectStore('local').get('data');r.onsuccess=()=>{d=r.result||{events:[],people:[],groups:[],givers:[],feedback:[],theme:'Automatisk'};render();if(!d.introSeen)startTour(false)}}
let last
function save(note='Gemt'){let t=db.transaction('local','readwrite');t.objectStore('local').put(d,'data');t.oncomplete=()=>{if(note)toast(note)};t.onabort=()=>alert('Kunne ikke gemme. Tjek ledig plads og eksportér en kopi inden du lukker appen.')}
function toast(s){clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',2400)}
function show(title,html){m.innerHTML='<div class="top"><h2>'+esc(title)+'</h2>'+btn(icon('close')+'<span style="position:absolute;clip-path:inset(100%)">Luk</span>','m.close()','plain')+'</div>'+html;if(!m.open)m.showModal();m.scrollTop=0}
function finish(note){m.close();save(note);render()}
const dark=matchMedia('(prefers-color-scheme:dark)')
function theme(){document.body.classList.toggle('dark',d.theme=='Mørk'||d.theme=='Automatisk'&&dark.matches)}
dark.onchange=theme
function onboard(){
root.innerHTML='<div class="top">'+brand+btn('Spring over','addOccasion()','plain')+'</div><section class="welcome"><div class="dots">'+['●○○','○●○','○○●'][step]+'</div>'+[
'<div class="art"><img src="gift.png" alt="Lavendelfarvet gave med rød sløjfe"></div><h1>Hvem gav hvad?</h1><p>Tag et billede eller skriv et par ord, mens gaven bliver pakket op.</p>'+main('Kom i gang','step=1;onboard()')+'<small>Ingen konto nødvendig · Gemmes på denne enhed</small>'+btn('Gendan sikkerhedskopi','restore()','plain'),
'<h1>Hvem får gaver?</h1><p>Tilføj dig selv og andre, du vil holde styr på gaver for.</p>'+people.map((p,i)=>btn('<div class="avatar">'+esc(p[0])+'</div><span>'+esc(p)+'</span>×','people.splice('+i+',1);onboard()','tile')).join('')+'<form class="row" onsubmit="event.preventDefault();people=unique(people.concat(split(val(\'newname\'))));onboard()"><input id="newname" placeholder="Navn" style="flex:3"><button>Tilføj</button></form>'+main('Fortsæt','people=unique(people.concat(split(val(\'newname\'))));step=2;onboard()')+btn('Tilbage','step--;onboard()','plain'),
'<h1>Hvad fejrer I?</h1>'+eventForm()+main('Start gaveoversigt','addOccasion()')+btn('Tilbage','step--;onboard()','plain')][step]+'</section>'}
const types=['Jul','Fødselsdag','Konfirmation','Bryllup','Barnedåb','Studentergilde','Indflytterfest','Andet']
function artwork(i){
 if(i<0)i=7
 return '<i class="paper" aria-hidden="true" style="background-position:'+((i%4)*100/3)+'% '+(i<4?0:100)+'%"></i>'
}
function eventForm(){return '<div class="grid">'+types.map((x,i)=>btn(artwork(i)+x,'choose('+i+',this)',kind==x?'on':'')).join('')+'</div>'+field('Navn på begivenheden','ename',eventName)}
function choose(i,b){kind=types[i];$('ename').value=kind=='Andet'?'':kind+' '+year;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));if(i==7)$('ename').focus()}
function addOccasion(){let name=$('ename')?val('ename'):eventName;if(!name)return $('ename').focus();if(!d.events.length)d.people=people.length?people:['Mig'];d.events.unshift({name,kind,gifts:[]});switchEvent(0);navigator.storage?.persist?.().catch(()=>{})}
function switchEvent(i){d.current=i;filter=search='';mode=tab=0;last='';finish('')}
const ev=()=>d.events[d.current],gifts=()=>ev().gifts,from=g=>g.from.join(' og ')||'Ukendt giver',qty=a=>a.reduce((s,g)=>s+g.n,0),money=n=>n.toLocaleString('da-DK')+' kr.',status=g=>g.exchange?g.exchange+' skal byttes':g.done?g.done+' byttet'+(g.n>g.done?' · '+(g.n-g.done)+' beholdt':''):g.state
function events(){show('Begivenheder',d.events.map((e,i)=>btn('<span>'+esc(e.name)+'<small>'+qty(e.gifts)+' gaver</small></span>'+(i==d.current?'✓':'›'),'switchEvent('+i+')','tile')).join('')+main('+ Ny begivenhed','newEvent()')+btn('Omdøb den aktive begivenhed','rename()','wide')+(d.events.length>1?btn('Slet aktiv begivenhed','removeEvent()','wide danger'):''))}
function rename(){let n=prompt('Navn',ev().name);if(n?.trim()){ev().name=n.trim();finish()}}
function removeEvent(){if(confirm('Slet '+ev().name+' med alle gaver?')){d.events.splice(d.current,1);switchEvent(0)}}
function newEvent(){kind='Jul';eventName=kind+' '+year;show('Ny begivenhed',eventForm()+main('Opret','addOccasion()'))}
function navigate(i){tab=i;mode=0;search='';render();scrollTo(0,0)}
function render(){theme();if(!d.events.length)return onboard()
root.innerHTML='<header class="top">'+icon('bow')+btn(esc(ev().name)+' ⌄','events()','plain title')+'<button aria-label="Indstillinger" class="plain" onclick="settings()">'+icon('gear')+'</button></header>'+(tab==2?profiles():'<div class="chips">'+['',...d.people].map((p,i)=>btn(esc(p||'Alle'),'filter=d.people['+(i-1)+']||\'\';render()',p==filter?'on':'')).join('')+'</div><section id="content"></section>')+'<nav>'+['Gaver','Bytteliste','Personer'].map((l,i)=>btn(icon(['gift','swap','people'][i])+l,'navigate('+i+')',tab==i?'on':'')).join('')+'</nav>'
if(tab!=2)overview()}
function overview(){let a=gifts().filter(g=>!filter||g.to==filter),b=a.filter(g=>g.exchange),n=qty(a),count=b.reduce((s,g)=>s+g.exchange,0),sum=a.reduce((s,g)=>s+g.amount*g.n,0)
$('content').innerHTML=tab?'<h1>Bytteliste</h1><p>'+count+' skal byttes</p><div class="chips">'+['Frist','Butik','Byttet'].map((x,i)=>btn(x,'mode='+i+';overview()',i==mode?'on':'')).join('')+'</div>'+((mode==2?a.filter(g=>g.done):b).sort((x,y)=>mode==1?x.shop.localeCompare(y.shop):(x.deadline||'9999').localeCompare(y.deadline||'9999')).map(g=>'<div class="box"><h3>'+esc(g.shop||'Butik ikke angivet')+'</h3>'+card(g)+(!g.exchange?'':due(g)+btn('Markér som byttet','complete('+gifts().indexOf(g)+')','wide on'))+'</div>').join('')||'<p class="center">Ingen gaver her endnu.</p>'):
btn('<span><h1>'+n+(n==1?' gave':' gaver')+'</h1>'+count+' skal byttes ›</span>'+artwork(types.indexOf(ev().kind))+'','navigate(1)','hero')+main(icon('camera')+' Tilføj gave','edit()')+(n?'<div class="chips">'+['Alle gaver','Beslut senere','Takkeliste','Beløb'].map((x,i)=>btn(x,'mode='+i+';overview()',mode==i?'on':'')).join('')+'</div>'+(mode==3?'<h2>'+money(sum)+'</h2><small>Samlet registreret værdi</small>':'')+'<input type="search" placeholder="Søg efter gave, giver eller modtager" id="search" value="'+esc(search)+'" oninput="search=this.value;listGifts()"><div id="results"></div>':'<div class="center"><h2>Klar til den første gave?</h2><p>Tag et billede, vælg fra fotos eller skriv selv.<br>Du kan altid tilføje flere detaljer senere.</p>'+btn('Tilføj personer','navigate(2)')+'</div>')
if($('results'))listGifts()}
function listGifts(){let a=gifts().filter(g=>(!filter||g.to==filter)&&[g.name,g.to,from(g),g.note,g.shop].join(' ').toLowerCase().includes(search.toLowerCase())&&(!mode||mode==1&&g.state=='Beslut senere'||mode==2||mode==3&&g.amount))
$('results').innerHTML='<h2>'+['Seneste gaver','Beslut senere','Takkeliste','Gaver med beløb'][mode]+'</h2><div class="list">'+(a.map(g=>'<div>'+card(g)+(mode==2?btn(g.thanks?'✓ Takket':'Markér som takket','thanks('+gifts().indexOf(g)+')','wide '+(g.thanks?'ok':'')):g.type=='Gavekort'&&g.deadline?due(g):'')+'</div>').join('')||'<p>Ingen gaver her.</p>')+'</div>'}
function thanks(i){let g=gifts()[i];g.thanks=!g.thanks;save();listGifts()}
function card(g){return btn((pic(g.photo)||'<div class="avatar">'+icon('gift')+'</div>')+'<span><b>'+esc(g.name)+(g.n>1?' × '+g.n:'')+'</b><small>'+esc(g.to)+' · Fra '+esc(from(g))+'</small>'+(g.amount?money(g.amount*g.n)+' ':'')+(g.state=='Beslut senere'?'':'<em class="tag">'+esc(status(g))+'</em>')+'</span>'+icon('next'),'edit('+gifts().indexOf(g)+')','tile')}
function complete(i){let g=gifts()[i];g.done=g.exchange;g.exchange=0;g.state='Byttet';finish('Markeret som byttet')}
const giftTypes=['Gave','Kontanter','MobilePay','Gavekort','Oplevelse'],states=['Beslut senere','Beholdes','Skal byttes','Byttet']
let draft,idx,busy=0
function photoField(k,label){return '<div id="'+k+'view">'+pic(draft[k])+'</div><div class="row">'+btn(icon('camera')+label,"$('"+k+"cam').click()")+btn('Fra fotos',"$('"+k+"file').click()")+'</div>'+['cam','file'].map(x=>'<input hidden type="file" id="'+k+x+'" accept="image/*" '+(x=='cam'?'capture="environment"':'')+' onchange="loadImage(this,\''+k+'\')">').join('')+'<button type="button" class="plain" id="'+k+'del" '+(!draft[k]?'hidden':'')+' onclick="setPic(\''+k+'\',\'\')">Fjern billede</button>'}
function setPic(k,v){draft[k]=v;$(k+'view').innerHTML=pic(v);$(k+'del').hidden=!v}
async function loadImage(input,k){let file=input.files[0],target=draft;if(!file)return;busy++;try{let img=new Image(),url=URL.createObjectURL(file);img.src=url;await img.decode();URL.revokeObjectURL(url);let c=document.createElement('canvas'),s=Math.min(1,1600/Math.max(img.height,img.width));c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);if(target==draft)setPic(k,c.toDataURL('image/jpeg',.84))}catch{alert('Billedet kunne ikke læses. Prøv JPG eller PNG.')}finally{busy--}}
function edit(i=-1,copy=false){idx=copy?-1:i;draft={photo:'',receipt:'',labelpic:'',name:'',to:filter||last||d.people[0]||'',from:[],type:'Gave',state:states[0],n:1,...gifts()[i]};if(copy)Object.assign(draft,{n:1,from:[],shop:'',deadline:'',thanks:false,exchange:0,done:0,receipt:'',labelpic:'',note:'',state:states[0]})
let g=draft
show(idx<0?'Ny gave':'Gavedetaljer',photoField('photo','Tag billede')+'<input id="name" placeholder="Skriv gave eller brug et billede" value="'+esc(g.name)+'"><label>Til</label><div class="chips" id="tos"></div><input id="to" placeholder="Navn på modtager" oninput="refresh()" value="'+esc(g.to)+'"><label>Fra</label><div class="chips" id="senders"></div><input id="from" placeholder="Skriv navn, fx Moster og Onkel" oninput="refresh()" value="'+esc(g.from.join(', '))+'"><small>Adskil flere givere med komma.</small><div id="combine" hidden>'+field('Gem også som gruppe','group','','text','placeholder="Fx Moster og Onkel"')+'</div><div class="row"><select aria-label="Status" id="state" onchange="exchangeUI()">'+opts(states,g.state)+'</select><select id="type" aria-label="Gavetype" onchange="exchangeUI()">'+opts(giftTypes,g.type)+'</select></div><div id="more"><div class="row">'+field('Antal','n',g.n,'number','min="1" max="999" oninput="exchangeUI()"')+field('Samlet beløb (kr.)','amount',g.amount?Number((g.amount*g.n).toFixed(2)):'','number','min="0" step="0.01"')+'</div><div id="howmany">'+field('Antal der skal byttes','exchange',g.exchange||1,'number','min="1" oninput="exchangeUI()"')+'<small id="remain"></small></div></div><details id="extras"><summary>Butik, frist, bilag og note</summary>'+field('Butik','shop',g.shop)+field('Byttefrist eller udløbsdato','deadline',g.deadline,'date')+photoField('labelpic','Byttemærke')+photoField('receipt','Kvittering')+'<label>Note</label><textarea id="note">'+esc(g.note)+'</textarea><label><input id="thx" type="checkbox" '+(g.thanks?'checked':'')+'> Jeg har sagt tak</label></details><div id="warn"></div>'+(idx<0?main('Gem og tag næste','storeGift(true)')+btn('Gem og luk','storeGift()','wide'):main('Gem ændringer','storeGift()')+btn('Fået en mere fra en anden giver?','edit(idx,true)','wide')+btn('Slet gave','removeGift()','wide danger'))+btn('Ønskeskyen · På tegnebrættet','interest(this)','wide plain')+'<div class="poll"></div>')
refresh();exchangeUI()}
function refresh(){let names=split(val('from'));$('combine').hidden=names.length<2;$('tos').innerHTML=d.people.map((p,i)=>btn(esc(p),"$('to').value=d.people["+i+"];refresh()",val('to')==p?'on':'')).join('');$('senders').innerHTML=[...d.groups.map((g,i)=>btn(esc(g.name),'useGroup('+i+')',g.members.every(p=>names.includes(p))?'on':'')),...d.givers.map((p,i)=>btn(esc(p),'toggleGiver('+i+')',names.includes(p)?'on':''))].join('')}
function toggleGiver(i){let p=d.givers[i],a=split(val('from'));$('from').value=(a.includes(p)?a.filter(x=>x!=p):a.concat(p)).join(', ');refresh()}
function useGroup(i){let a=split(val('from')),b=d.groups[i].members;$('from').value=(b.every(p=>a.includes(p))?a.filter(x=>!b.includes(x)):unique(a.concat(b))).join(', ');refresh()}
function exchangeUI(){$('amount').parentElement.hidden=!giftTypes.slice(1,4).includes(val('type'));let swap=val('state')==states[2];$('howmany').hidden=!swap;$('remain').textContent=Math.max(0,+val('n')-Number(val('exchange')))+' beholdes';if(swap||val('type')=='Gavekort')$('extras').open=true}
function warn(s){$('warn').textContent=s;$('warn').className='msg';$('warn').scrollIntoView()}
function storeGift(next){if(busy)return warn('Vent på billedet og prøv igen.');let n=+val('n'),state=val('state'),exchange=state==states[2]?+val('exchange'):0,amount=$('amount').parentElement.hidden?(draft.amount||0):+val('amount')/(n||1),to=val('to'),senders=split(val('from')),name=val('name'),type=val('type')
if(!name&&!draft.photo&&!amount)return warn('Skriv en gave eller tag et billede.')
if(!to)return warn('Vælg eller skriv en modtager.')
if(!Number.isInteger(n)||n<1||n>999||amount<0||!Number.isInteger(exchange)||exchange>n||state==states[2]&&exchange<1)return warn('Tjek antal, beløb og hvor mange der skal byttes.')
if(senders.length>1&&val('group')){if(d.groups.some(g=>g.name==val('group')))return warn('Gruppen findes allerede. Vælg et andet navn.');d.groups.unshift({name:val('group'),members:senders})}
let g={...draft,name:name||type,to,from:senders,n,amount,type,exchange,state,done:state=='Byttet'?Math.min(draft.done||n,n):0,shop:val('shop'),deadline:val('deadline'),note:val('note'),thanks:$('thx').checked}
d.people=unique(d.people.concat(to));d.givers=unique(senders.concat(d.givers));last=to;if(filter&&filter!=to)filter=to
if(idx<0)gifts().unshift(g);else gifts()[idx]=g
if(next){save('');render();edit();$('warn').textContent='✓ Gaven er gemt. Klar til næste.'}else finish('Gaven er gemt')}
function removeGift(){if(confirm('Slet denne gave?')){gifts().splice(idx,1);finish('Gave slettet')}}
function due(g){return g.deadline?'<p>'+ (g.deadline<date()?'Frist overskredet · ':'Senest ')+g.deadline.split('-').reverse().join('.')+'</p>'+btn('Påmindelse i kalender','calendar('+gifts().indexOf(g)+')','plain'):''}
function download(name,data,type='application/json'){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function calendar(i){let g=gifts()[i];download('frist.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FromWhom//DA','BEGIN:VEVENT','UID:'+uid(),'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+g.deadline.replaceAll('-',''),'SUMMARY:Husk fristen for '+g.name.replace(/[\r\n;,]/g,' '),'BEGIN:VALARM','TRIGGER:-P2D','ACTION:DISPLAY','DESCRIPTION:Husk din gave','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar')}
function selectPeopleTab(index){peopleTab=index;render()}
function profiles(){let a=[d.people,d.givers,d.groups][peopleTab];return '<h1>Personer</h1><div class="chips">'+['Modtagere','Givere','Grupper'].map((l,i)=>btn(l,'selectPeopleTab('+i+')',peopleTab==i?'on':'')).join('')+'</div>'+main('+ Tilføj '+['modtager','giver','gruppe'][peopleTab],'person()')+a.map((p,i)=>btn('<div class="avatar">'+esc((p.name||p)[0])+'</div><span>'+esc(p.name||p)+(peopleTab==2?'<small>'+esc(p.members.join(', '))+'</small>':'')+'</span>'+icon('next'),'person('+i+')','tile')).join('')}
function person(i=-1){let p=[d.people,d.givers,d.groups][peopleTab][i];show(i<0?'Tilføj':'Rediger',field('Navn','pn',p?.name||p)+(peopleTab==2?field('Givere adskilt med komma','members',p?.members.join(', '))+'<div class="chips">'+d.givers.map((x,j)=>btn(esc(x),"$('members').value=unique(split(val('members')).concat(d.givers["+j+"])).join(', ')")).join('')+'</div>':'')+main('Gem','updatePerson('+i+')')+(i>=0?btn('Fjern fra liste','updatePerson('+i+',true)','wide danger'):''))}
function updatePerson(i,remove=false){let a=[d.people,d.givers,d.groups][peopleTab],old=a[i],p=val('pn')
if(remove){if(!confirm('Fjern fra listen? Historiske gaver bevares.'))return;a.splice(i,1)}
else{if(!p||a.some((x,j)=>i!=j&&(x.name||x)==p))return alert('Vælg et nyt navn.');if(peopleTab==2){let members=split(val('members'));if(!members.length)return alert('Tilføj givere');d.givers=unique(d.givers.concat(members));p={name:p,members}}
if(i<0)a.push(p);else{a[i]=p;let replace=x=>x==old?p:x;if(peopleTab==1)d.groups.forEach(g=>g.members=g.members.map(replace));for(let e of d.events)for(let g of e.gifts){if(peopleTab==0)g.to=replace(g.to);if(peopleTab==1)g.from=g.from.map(replace)}}}
filter=last='';finish()}
function settings(){show('Indstillinger',btn('Gense intro','startTour(true)','wide on')+btn('Personer og grupper','m.close();navigate(2)','wide')+btn('Begivenheder','events()','wide')+'<label>Udseende<select onchange="d.theme=this.value;theme();save()">'+opts(['Automatisk','Lys','Mørk'],d.theme)+'</select></label><small>Automatisk følger enhedens tema. Sprog · Dansk</small><h3>Data og sikkerhed</h3><small>Gaver, billeder og feedback ligger kun i denne browser. Gem en kopi før du skifter enhed eller rydder browserdata. Kopien indeholder også dine billeder og er ikke krypteret.</small>'+btn('Hent sikkerhedskopi','backup()','wide')+btn('Gendan sikkerhedskopi','restore()','wide')+btn('Eksportér gaveliste (CSV)','csv()','wide')+'<h3>Hjælp os med at blive bedre</h3>'+btn('Skriv feedback','feedback()','wide')+btn('Mine svar ('+d.feedback.length+')','answers()','wide')+'<div class="badge"><small>På tegnebrættet</small><h2>Ønskeskyen</h2>Vil du kunne hente dine ønsker her og markere dem som modtaget?'+btn('Giv din mening','interest(this)','wide')+'<div class="poll"></div></div><details><summary>Om FromWhom · 0.4</summary>Dansk testversion. Du kan tilføje en kalenderpåmindelse ved en frist i byttelisten eller på et gavekort. Vælg Gem og tag næste under gaveåbningen for at beholde modtageren.'+btn('Slet lokale data','erase()','wide danger')+'</details>')}
function interest(b){b.nextElementSibling.innerHTML='<p>Vi overvejer en integration med Ønskeskyen. Vil du kunne markere ønsker som modtaget?</p><select id="vote">'+opts(['Ja, helt sikkert','Måske','Nej tak'],d.vote)+'</select><textarea id="idea" placeholder="Hvad ville gøre det nyttigt for dig?"></textarea><small>Dit svar gemmes lokalt i Mine svar.</small>'+btn('Gem svar','voteNow(this)','wide on');b.nextElementSibling.scrollIntoView()}
function voteNow(b){d.vote=val('vote');d.feedback=d.feedback.filter(f=>f.type!='Ønskeskyen');d.feedback.unshift({type:'Ønskeskyen',text:d.vote+' · '+val('idea'),date:date()});save('');b.parentElement.textContent='Tak for dit svar! Du kan dele det fra Mine svar.'}
function feedback(){draft={};show('Skriv feedback','<select id="category">'+opts(['Idé','Fejl','Ros','Andet'])+'</select><label>Din besked</label><textarea rows="5" id="message"></textarea>'+field('E-mail (valgfri)','email','','email')+photoField('shot','Skærmbillede')+'<small>Gem her på enheden. Vælg derefter Del for at sende dit svar til en modtager.</small>'+main('Gem feedback','recordFeedback()'))}
function recordFeedback(){if(!val('message')||busy)return alert('Skriv en besked og vent på eventuelle billeder.');d.feedback.unshift({type:val('category'),text:val('message'),email:val('email'),shot:draft.shot,date:date()});save('');answers()}
function answers(){show('Mine svar',d.feedback.map((f,i)=>'<div class="box"><b>'+esc(f.type)+'</b><small>'+esc(f.date)+'</small><p>'+esc(f.text)+'</p>'+pic(f.shot)+btn('Del eller hent','shareAnswer('+i+')','wide')+'</div>').join('')||'Ingen svar endnu')}
async function shareAnswer(i){let f=d.feedback[i],data={title:'FromWhom',text:[f.type,f.text,f.email].join('\n')};if(f.shot&&pic(f.shot))data.files=[new File([await (await fetch(f.shot)).blob()],'foto.jpg',{type:'image/jpeg'})];try{if(navigator.canShare?.(data))return await navigator.share(data)}catch(e){if(e.name=='AbortError')return}download('feedback.json',JSON.stringify(f))}
function backup(){download('FromWhom-'+date()+'.json',JSON.stringify({version:1,d}))}
function csv(){let rows=[['Begivenhed','Gave','Til','Fra','Antal','Status','Butik','Frist','Samlet beløb (kr.)','Note','Takket']];for(let e of d.events)for(let g of e.gifts)rows.push([e.name,g.name,g.to,from(g),g.n,status(g),g.shop,g.deadline,Number((g.amount*g.n).toFixed(2)),g.note,g.thanks?'Ja':'Nej']);download('gaver.csv','\ufeff'+rows.map(a=>a.map(x=>'"'+String(x??'').replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv')}
function erase(){if(prompt('Skriv SLET for at fjerne alt på denne enhed')=='SLET'){let t=db.transaction('local','readwrite');t.objectStore('local').clear();t.oncomplete=()=>location.reload()}}
function restore(){let input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=async()=>{if(!input.files.length)return;try{let {version,d:x}=JSON.parse(await input.files[0].text());let names=a=>Array.isArray(a)&&a.every(p=>typeof p=='string');if(version!==1||!names(x.people)||!names(x.givers)||!x.events[x.current]||!x.events.every(e=>typeof e.name=='string'&&e.gifts.every(g=>names(g.from)&&typeof g.name=='string'&&typeof g.shop=='string'&&Number.isInteger(g.n)&&typeof g.amount=='number'))||!x.groups.every(g=>names(g.members)&&typeof g.name=='string')||!Array.isArray(x.feedback))throw Error();if(confirm('Erstat alle lokale data med '+x.events.length+' begivenheder fra kopien?')){d=x;filter=last=search='';tab=mode=0;finish('Gendannet')}}catch{alert('Filen er ikke en gyldig sikkerhedskopi.')}};input.click()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})


const tour=document.createElement('dialog')
tour.id='tour'
tour.setAttribute('aria-label','Introduktion til FromWhom')
document.body.append(tour)
let slide=0,replay=false,touchStart
function startTour(again){
 replay=again
 m.close()
 drawTour(0)
 tour.showModal()
}
function endTour(){
 tour.close()
 if(!d.introSeen){d.introSeen=true;save('')}
 if(replay)settings()
}
tour.oncancel=e=>{e.preventDefault();endTour()}
tour.onkeydown=e=>{
 if(e.key==='ArrowRight'&&slide<3)drawTour(slide+1)
 if(e.key==='ArrowLeft'&&slide>0)drawTour(slide-1)
}
tour.ontouchstart=e=>{touchStart=e.touches[0]}
tour.ontouchend=e=>{
 if(!touchStart)return
 const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy))drawTour(Math.min(3,Math.max(0,slide-Math.sign(dx))))
 touchStart=null
}
function drawTour(i){
 slide=i
 const mug='<img src="kop.png" alt="">'
 const gift='<div class="sampleRow">'+mug+'<div><b>Blå kop</b><small>Til Sofie · Fra Mormor</small></div></div>'
 const slides=[
 ['Gem gaven, mens du pakker op','Tag et billede eller skriv et par ord. Med “Gem og tag næste” er du klar til næste pakke med det samme.',
 '<div class="snap">'+mug+'<div>'+icon('camera')+' Blå kop</div></div>'],
 ['Hvem gav hvad?','Vælg modtageren, og skriv eller vælg en giver. Gem fx Moster og Onkel som en gruppe til næste gang.',
 '<div class="sample">'+gift+'<div class="pick">Til <span>✓ Sofie</span> Jacob</div><div class="pick">Fra <span>✓ Mormor</span></div></div>'],
 ['Behold én, byt den anden','Har du fået to ens? Vælg, hvor mange du vil bytte. Gem byttemærke, butik og frist sammen med gaven.',
 '<div class="sample"><b>'+icon('swap')+' Bytteliste</b>'+gift+'<div class="pick"><span>1 af 2 byttes</span> 8. jan.</div></div>'],
 ['Husk at sige tak','Find gaverne fra hver fest, og sæt flueben, når du har sagt tak. Gaver og billeder gemmes på denne enhed.',
 '<div class="sample"><b>Jul · Takkeliste</b>'+gift+'<div class="thanked">'+icon('check')+' Takket</div></div>']
 ]
 let [heading,body,visual]=slides[i]
 tour.innerHTML='<div class="top">'+brand+btn(replay?'Luk':'Spring over','endTour()','plain')+'</div><section aria-live="polite"><div class="stage" aria-hidden="true">'+visual+'</div><div class="steps" aria-label="Trin '+(i+1)+' af 4">'+slides.map((_,j)=>'<button aria-label="Vis trin '+(j+1)+'" aria-current="'+(i===j?'step':'false')+'" onclick="drawTour('+j+')"></button>').join('')+'</div><h1 tabindex="-1">'+heading+'</h1><p>'+body+'</p></section><footer>'+(i?btn('Tilbage','drawTour(slide-1)','plain'):'')+main(i===3?(replay?'Til indstillinger':d.events.length?'Se mine gaver':'Kom i gang'):'Næste',i===3?'endTour()':'drawTour(slide+1)')+'</footer>'
 if(tour.open)tour.querySelector('h1').focus({preventScroll:true})
 tour.scrollTop=0
}
