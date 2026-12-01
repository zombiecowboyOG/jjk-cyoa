'use strict';
const {catalog,profiles:sourceProfiles,ladder,groups}=window.SOURCE;
const benchmarkUpdates={
 'Yuji Itadori — “Awakened”':{output:8,note:'This profile represents Yuji during the final Shinjuku fight. The output rating is for his own cursed energy and does not include the temporary boost from individual Black Flashes.'},
 'Kinji Hakari — “The Fever”':{note:'The reserves rating is for Hakari outside a jackpot. During a jackpot, his cursed energy is unlimited for 4 minutes and 11 seconds.'},
 'Kokichi Muta — “Ultimate Mechamaru”':{note:'The rating describes Kokichi’s own cursed energy. The energy he banked for Mode: Absolute is a separate stockpile.'},
 'Miguel Oduol — “The Man Who Stalled Gojo”':{output:8,note:'His physique, reinforcement control, and technique all contribute to his close-combat performance.'},
 'Yuki Tsukumo — “The Star of Mass”':{output:9,note:'Star Rage adds virtual mass to Yuki’s strikes. The output rating measures how much cursed energy she can release.'},
 'Kenjaku — “The Thousand-Year Schemer”':{reserves:9,note:'Kenjaku’s barrier skill and control are exceptional. The reserves rating estimates the size of their pool in Geto’s body.'},
 'Ryomen Sukuna — “The King of Curses”':{reserves:12,note:'This rating represents Sukuna’s full reserves in his true form, before expenditure during the fight.'},
 'Ryomen Sukuna — “The Fallen One”':{reserves:12,note:'This rating represents fully restored Sukuna in Megumi’s body. Output can fall when Megumi resists or as Sukuna takes damage.'}
};
const profiles=sourceProfiles.map(profile=>{
 const update=benchmarkUpdates[profile.name];
 if(!update)return profile;
 const [reserves,output,...otherStats]=profile.stats;
 return {...profile,stats:[update.reserves??reserves,update.output??output,...otherStats],benchmarkNote:update.note};
});
const $=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes={
 Rookie:{jp:15,sp:13},
 Standard:{jp:24,sp:22},
 Elite:{jp:30,sp:28},
 Prodigy:{jp:36,sp:34},
 Monster:{jp:45,sp:42},
 Unrestricted:{jp:60,sp:86}
};
const attributes=['CE Reserves','CE Output','CE Control','Physicality','Hand-to-Hand','Jujutsu Skill'];
const statGuides=[
 ['Your total cursed energy. Larger reserves let you fight longer and use costly abilities more often.', '5 Noritoshi Kamo · 8 Choso · 10 Yuta · 12 Sukuna'],
 ['How much cursed energy you can release at once. It sets the ceiling for reinforcement and raw technique power.', '5 Panda · 8 Nanami · 10 Ryu Ishigori'],
 ['How precisely and efficiently you use cursed energy. Better control reduces waste and helps with delicate applications.', '5 Nobara · 8 Kusakabe · 10 Gojo'],
 ['Your natural strength, speed, durability, and stamina before cursed energy reinforcement.', '5 Yuta · 8 Yuji · 10 Toji'],
 ['Your close-combat skill, including striking, grappling, footwork, and weapon fundamentals.', '5 Megumi · 8 Todo · 10 Gojo'],
 ['Measures how well you understand and apply jujutsu fundamentals, such as reading an opponent’s technique. You’ll buy advanced abilities separately in the Jujutsu tab.', '5 Nobara · 8 Nanami · 10 Kenjaku']
];
const origins={'Sorcerer':0,'Cursed Body':0,'Zero Cursed Energy':5,'Incomplete Zero':2,'Cursed Spirit':3,'Mutated Cursed Corpse':3,'Incarnated Sorcerer':2,'Vessel':3};
const originDescriptions={
 Sorcerer:'A human with standard access to cursed energy. Choose stats, an innate technique, and jujutsu abilities normally.',
 'Cursed Body':'A Heavenly Restriction locks Physicality at 1 and grants +3 CE Reserves, +2 CE Output, and +2 CE Control. CE Reserves can reach 12. CE Output and CE Control cap at 10. Unbound Cursed Energy lets compatible effects work across kilometers and potentially reach nationwide with development. You can control linked proxies remotely and perceive through them. Touch effects still require contact through a suitable proxy. With preparation or equipment, you can bank cursed energy for later. Reverse Cursed Technique can heal injuries but cannot undo the restriction.',
 'Zero Cursed Energy':'A Heavenly Restriction sets all three CE stats to 0 and grants Physicality 10 and Heavenly Senses. You cannot use innate techniques, CE reinforcement, or other abilities that require cursed energy. Your lack of CE also changes how barriers and Domains recognize you.',
 'Incomplete Zero':'A partial Heavenly Restriction locks CE Reserves at 1, caps CE Output and Control at 2, and grants +3 Physicality up to 8 and enhanced mundane senses. You cannot take an innate technique. Barriers and Domains still recognize you normally.',
 'Cursed Spirit':'Your body is made of cursed energy. You regenerate by spending CE and are especially vulnerable to positive energy. You can learn ordinary jujutsu and choose an innate technique, but cannot buy RCT: Self. This origin is required to recruit cursed spirit companions.',
 'Mutated Cursed Corpse':'You generate your own cursed energy through three independent cores. Each alternate core can have its own mode, redistributing up to 3 points among Physicality, Hand-to-Hand, CE Output, and CE Control at the same total cost. Losing cores reduces your capabilities. Losing all three destroys you.',
 'Incarnated Sorcerer':'You are a sorcerer from a past era who has taken control of a modern vessel. You retain your memories, experience, and original technique, which you purchase normally. You can restore your original appearance and are vulnerable to abilities that separate you from your vessel.',
 Vessel:'You remain in control of your body while sharing it with an incarnated sorcerer. They can advise you, communicate internally, and partially manifest. Purchase their technique normally and use your own Jujutsu Skill to execute it. You share one body, and the other sorcerer has their own goals.'
};
const advanced=[
 ['Curtain',1],['Black Flash Experience',1],['Basic Shikigami',1],['Binding Vow Expertise',1],['Simple Domain',2],['Falling Blossom Emotion',2],['Hollow Wicker Basket',2],['RCT: Self',3],['RCT: Advanced Self',2,'RCT: Self'],['RCT: Others',2,'RCT: Self'],['Cursed Technique Reversal',3,'RCT: Self','reversal'],['Maximum Technique',3,'','maximum'],['Domain Amplification',3],['Advanced Barrier Techniques',3,'Curtain'],['Domain Expansion',5,'Advanced Barrier Techniques','domain'],['Open Domain',5,'Domain Expansion'],['Puppet Creation',2],['Autonomous Cursed Corpse Creation',4,'Puppet Creation']
];
const jujutsuDescriptions={
 'Curtain':'Create Curtains that conceal an area and impose basic barrier conditions.',
 'Black Flash Experience':'Start with prior experience landing Black Flash and a better understanding of cursed energy. Black Flash still cannot be activated on command.',
 'Basic Shikigami':'Learn to summon and control a basic shikigami. This opens the Shikigami builder, where you can buy and customize your summons.',
 'Binding Vow Expertise':'Gain expertise in designing binding vows and judging whether the sacrifice justifies the benefit.',
 'Simple Domain':'Deploy a small barrier that counters a Domain’s sure-hit effect while the Simple Domain holds.',
 'Falling Blossom Emotion':'Automatically strike back with cursed energy when a Domain’s offensive sure-hit makes contact.',
 'Hollow Wicker Basket':'Use an anti-Domain barrier to neutralize a Domain’s sure-hit effect while the basket holds.',
 'RCT: Self':'Generate positive energy to heal your own injuries.',
 'RCT: Advanced Self':'Heal yourself much faster and recover from severe injuries, including organ damage and lost limbs where biologically possible.',
 'RCT: Others':'Output positive energy to heal other people.',
 'Cursed Technique Reversal':'Use positive energy to activate the Reversal listed for your selected innate technique.',
 'Maximum Technique':'Unlock the Maximum application listed for your selected innate technique.',
 'Domain Amplification':'Coat yourself in a thin Domain that neutralizes cursed techniques on contact. Your innate technique is unavailable while the coating is active.',
 'Advanced Barrier Techniques':'Create complex Curtains and manipulate barriers and their conditions. This is a prerequisite for Domain Expansion.',
 'Domain Expansion':'Unlock the Domain listed for your selected technique. Deploying it still takes sufficient cursed energy and skill.',
 'Open Domain':'Manifest your Domain without closing it inside a conventional barrier.',
 'Puppet Creation':'Create cursed puppets to operate as extensions of your jujutsu.',
 'Autonomous Cursed Corpse Creation':'Create self-sustaining cursed corpses that can act independently.'
};
const optionGroups=Object.fromEntries(groups);
optionGroups.Advanced=advanced;
const shikigamiTypes={
 Utility:1,Scout:1,Transport:2,'Grade 3 Combat':2,'Grade 2 Combat':3,
 Specialized:4,'Grade 1 Combat':5,'Special Grade':8
};
const tabs=['Profile','Techniques','Stats','Jujutsu','Shikigami','Perks & Drawbacks','Cursed tools','Scenario','Companions','Canon benchmarks','Character sheet'];
const fresh=()=>({name:'',shortlist:[],benchmark:null,mode:'Standard',origin:'Sorcerer',stats:[1,1,1,1,1,1],picks:[],trumpPrices:{},randomPicks:{technique:null,tool:null},shikigami:[],companionPicks:[],choices:{},notes:{},era:'Student Days',objective:'Survive'});
let state=fresh();
try{state={...state,...JSON.parse(localStorage.getItem('jjk-cyoa-v1')||'{}')};}catch{}
let tab='Profile', query='',sort='name-asc',companionSort='name-asc',page=0,costSection='',classFilter='';
const byId=new Map(catalog.map(x=>[x.id,x]));
const companionBudget=30;
const companions=window.COMPANIONS;
const companionsById=new Map(companions.map(x=>[x.id,x]));
const costOf=(group,name)=>optionGroups[group]?.find(x=>x[0]===name)?.[1]||0;
const selected=(group,name)=>state.choices[group]?.includes(name);
const zero=()=>state.origin==='Zero Cursed Energy';
const noTechnique=()=>zero()||state.origin==='Incomplete Zero';
const cursedBodyBonuses=[3,2,2];
function statBounds(i){
 if(i===3){
  if(zero())return [10,10];
  if(state.origin==='Cursed Body')return [1,1];
  if(state.origin==='Incomplete Zero')return [1,5];
  return [1,selected('Perks','Exceptional Physiology')?9:7];
 }
 if(i<3){
  if(zero())return [0,0];
  if(state.origin==='Incomplete Zero')return [1,i===0?1:2];
  if(state.origin==='Cursed Body')return [1,(i===0?12:10)-cursedBodyBonuses[i]];
 }
 return [1,10];
}
const effective=i=>state.origin==='Cursed Body'?state.stats[i]+(cursedBodyBonuses[i]||0):state.origin==='Incomplete Zero'&&i===3?state.stats[i]+3:state.stats[i];
const signGroup=g=>['Drawbacks','Complications'].includes(g)?-1:1;
const refundCap={Drawbacks:8,Complications:6};
const groupTotal=g=>(state.choices[g]||[]).reduce((sum,name)=>sum+costOf(g,name),0);
function shikigamiIssue(entry){
 if(zero())return 'Requires cursed energy.';
 if(!selected('Advanced','Basic Shikigami'))return 'Requires Basic Shikigami in Jujutsu.';
 if(!entry.technique)return '';
 if(!state.picks.includes(entry.technique))return 'Select its linked technique to activate it.';
 if(byId.get(entry.technique)?.tool)return 'Link an innate technique instead of a cursed tool.';
 return '';
}
const techniqueSlots=()=>selected('Perks','Extra Innate Technique')?2:1;
const pickCategory=entry=>entry.tool?'tool':'technique';
const isRandomPick=entry=>state.randomPicks[pickCategory(entry)]===entry.id;
const isTrump=entry=>entry?.primaryClass==='Trump'&&!entry.tool;
const trumpMultiplier=entry=>isTrump(entry)?state.trumpPrices[entry.id]:undefined;

function pickCost(entry){
 const rolledPrice=entry.cost*(trumpMultiplier(entry)??1);
 return isRandomPick(entry)?Math.floor(rolledPrice/2):rolledPrice;
}

function pickPrice(entry){
 const multiplier=trumpMultiplier(entry);
 if(multiplier)return `${pickCost(entry)} JP (Trump roll: ${multiplier===2?'double price':'listed price'}${isRandomPick(entry)?', then half off':''})`;
 if(isTrump(entry)&&!state.picks.includes(entry.id))return `${entry.cost} or ${entry.cost*2} JP (50/50)`;
 return isRandomPick(entry)?`${pickCost(entry)} JP (random, normally ${entry.cost})`:`${entry.cost} JP`;
}

function addPick(entry){
 if(isTrump(entry)&&!trumpMultiplier(entry))state.trumpPrices[entry.id]=Math.random()<0.5?1:2;
 state.picks.push(entry.id);
}

function validTrumpPrices(value){
 return Object.fromEntries(Object.entries(value??{}).filter(([id,multiplier])=>
  isTrump(byId.get(id))&&(multiplier===1||multiplier===2)
 ));
}

function randomDrawStatus(category){
 if(state.randomPicks[category])return 'Undo your current draw before drawing again.';
 if(category==='technique'){
  if(noTechnique())return 'Your origin cannot take an innate cursed technique.';
  if(state.picks.filter(id=>!byId.get(id).tool).length>=techniqueSlots())return 'Free an innate technique slot to draw.';
 }
 if(!catalog.some(entry=>pickCategory(entry)===category&&!state.picks.includes(entry.id)))return 'You have selected every entry in this category.';
 return '';
}

function drawRandom(category){
 if(randomDrawStatus(category))return;
 const pool=catalog.filter(entry=>pickCategory(entry)===category&&!state.picks.includes(entry.id));
 const entry=pool[Math.floor(Math.random()*pool.length)];
 addPick(entry);
 state.randomPicks[category]=entry.id;
}

function undoRandom(category){
 const id=state.randomPicks[category];
 if(id)state.picks=state.picks.filter(pick=>pick!==id);
 state.randomPicks[category]=null;
}

function statSpend(){
 return state.stats.reduce((sum,rank,i)=>{
  const [min,max]=statBounds(i);
  if(min===max)return sum;
  const premiumRanks=Math.max(0,rank-7);
  return sum+rank-1+premiumRanks*(premiumRanks+1)/2;
 },0);
}
function totals(){
 const refund=Object.keys(refundCap).reduce((s,g)=>s+Math.min(refundCap[g],groupTotal(g)),0);
 const spent=state.shikigami.filter(x=>!shikigamiIssue(x)).reduce((s,x)=>s+(shikigamiTypes[x.role]||0),0)+(origins[state.origin]||0)+state.picks.reduce((s,id)=>s+pickCost(byId.get(id)),0)+Object.keys(state.choices).filter(g=>signGroup(g)>0).reduce((s,g)=>s+groupTotal(g),0);
 const {jp:starting,sp:spStarting}=modes[state.mode];
 const jpFromUnusedKp=companionTotals().jpFromUnusedKp;
 const spSpent=statSpend();
 return {spent,refund,starting,jpFromUnusedKp,left:starting+refund+jpFromUnusedKp-spent,
  spStarting,spSpent,spLeft:spStarting-spSpent};
}
function advancedReason(name){
 const [, ,prereq,feature]=advanced.find(x=>x[0]===name)||[];
 if(zero())return 'Requires cursed energy.';
 if(name==='RCT: Self'&&state.origin==='Cursed Spirit')return 'Cursed spirits regenerate with cursed energy.';
 if(prereq&&!selected('Advanced',prereq))return 'Requires '+prereq+'.';
 if(name==='Open Domain'&&effective(5)<9)return 'Requires Jujutsu Skill 9.';
 if(name==='Autonomous Cursed Corpse Creation'&&effective(5)<9)return 'Requires Jujutsu Skill 9.';
 const conflict={'RCT: Self':'No RCT','Domain Expansion':'No Domain','Maximum Technique':'No Maximum'}[name];
 if(conflict&&selected('Drawbacks',conflict))return 'Conflicts with '+conflict+'.';
 if(feature){
  const patterns={reversal:/^\s*(?:cursed technique )?reversal\s*[-—–:(]/im,maximum:/^\s*maximum(?: technique)?\s*[-—–:(]/im,domain:/^\s*domain expansion\s*[-—–:(]/im};
  if(!state.picks.map(id=>byId.get(id)).some(x=>x&&!x.tool&&patterns[feature].test(x.body)))return 'Requires a selected technique with this application.';
 }
 return '';
}
const currentBackgroundName=name=>name==='Ordinary Civilian'?'Drop In':name;

const startingEras=['Student Days','Hidden Inventory Era','Night Parade','Shibuya Incident','Culling Game'];
const cullingGameOnly=origin=>origin==='Incarnated Sorcerer'||origin==='Vessel';

function companionIssue(companion,build=state){
 if(companion.origin==='Cursed Spirit'&&build.origin!=='Cursed Spirit')return 'Requires the Cursed Spirit origin.';
 if(companion.eras&&!companion.eras.includes(build.era))return 'Available in '+companion.eras.join(', ')+'.';
 return '';
}
function validCompanionPicks(value,build){
 if(!Array.isArray(value))return [];
 let remaining=companionBudget;
 return [...new Set(value)].filter(id=>{
  const companion=companionsById.get(id);
  if(!companion||companionIssue(companion,build)||companion.cost>remaining)return false;
  remaining-=companion.cost;
  return true;
 });
}
function companionTotals(){
 const spent=state.companionPicks.reduce((sum,id)=>sum+companionsById.get(id).cost,0);
 const left=companionBudget-spent;
 return {spent,left,jpFromUnusedKp:Math.min(2,Math.floor(left/2))};
}

function reconcile(){
 if(cullingGameOnly(state.origin))state.era='Culling Game';
 state.companionPicks=validCompanionPicks(state.companionPicks,state);
 if(Array.isArray(state.choices.Background)){
  state.choices.Background=state.choices.Background.map(currentBackgroundName);
 }
 delete state.choices.Equipment;
 if(selected('Affiliation','Independent'))delete state.choices.Affiliation;
 state.trumpPrices=validTrumpPrices(state.trumpPrices);
 state.stats=attributes.map((_,i)=>{const [min,max]=statBounds(i);return Math.max(min,Math.min(max,state.stats[i]??1));});
 const picks=state.picks.filter(id=>byId.has(id));
 const max=techniqueSlots();
 state.picks=picks.filter(id=>byId.get(id).tool).concat(noTechnique()?[]:picks.filter(id=>!byId.get(id).tool).slice(0,max));
 state.randomPicks=validRandomPicks(state.randomPicks,state.picks);
 state.shortlist=state.shortlist.filter(id=>byId.has(id)&&!byId.get(id).tool);
 for(const [name] of advanced)if(selected('Advanced',name)&&advancedReason(name))state.choices.Advanced=state.choices.Advanced.filter(x=>x!==name);
}
function validRandomPicks(value,picks){
 const result={technique:null,tool:null};
 for(const category of Object.keys(result)){
  const id=value?.[category];
  const entry=byId.get(id);
  if(entry&&picks.includes(id)&&pickCategory(entry)===category)result[category]=id;
 }
 const previousTechnique=value?.technique;
 if(!result.tool&&picks.includes(previousTechnique)&&byId.get(previousTechnique)?.tool){
  result.tool=previousTechnique;
 }
 return result;
}

function selectField(label,id,items,value){
 return `<label>${esc(label)}<select id="${id}">${items.map(([key,text])=>`<option value="${esc(key)}" ${key===value?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
}
function choices(group,single=false){
 const rows=optionGroups[group]||[];
 const cap=refundCap[group];
 return `<section class="section"><h3>${group}</h3>${cap?`<small>${Math.min(cap,groupTotal(group))} / ${cap} refund JP</small>`:''}<div class="grid">${rows.map(([name,cost,description])=>{
  const effect=group==='Advanced'?jujutsuDescriptions[name]:description;
  const perkNote=group==='Perks'&&name==='Exceptional Physiology'
   ? ' Raises your ordinary Physicality cap to 9. Ranks 8 and 9 cost 2 and 3 SP respectively. Heavenly Restriction limits take precedence.'
   : '';
  const isSelected=selected(group,name), reason=group==='Advanced'?advancedReason(name):group==='Background'&&name==='Clan Heir'&&!['Minor Clan','Major Clan'].some(x=>selected('Affiliation',x))?'Requires a clan affiliation.':'';
  const unavailable=reason||(cap&&groupTotal(group)+cost>cap?'Refund cap reached.':'');
  return `<article class="card"><strong>${esc(name)}</strong><small>${cost===0?'Free':(cap?'+':'')+cost+' JP'}</small>${effect?`<small>${esc(effect+perkNote)}</small>`:''}${unavailable&&!isSelected?`<small>${esc(unavailable)}</small>`:''}<button data-group="${group}" data-option="${esc(name)}" data-single="${single}" aria-pressed="${!!isSelected}" ${unavailable&&!isSelected?'disabled':''}>${isSelected?'Selected':'Select'}</button></article>`;
 }).join('')}</div></section>`;
}
const primaryClasses=[...new Set(catalog.filter(entry=>!entry.tool).map(entry=>entry.primaryClass))].sort();
function techniqueParts(x){
 const sections=catalogSections(x);
 return {
  core:catalogSummary(x,280,sections),
  extensions:sections.extensions.map(extension=>extension.name),
  powers:sectionKinds.flatMap(kind=>{
   const power=sections.powers.get(kind);
   return power?[[kind,kind+' · '+power.name]]:[];
  })
 };
}
function purchasePath(name){
 const [,cost,required]=advanced.find(row=>row[0]===name);
 return [...(required?purchasePath(required):[]),[name,cost]];
}
function unlockText(name,x){
 const path=purchasePath(name);
 const remaining=path.filter(([key])=>!selected('Advanced',key));
 if(!remaining.length&&state.picks.includes(x.id))return 'Unlocked';
 const cost=remaining.reduce((sum,[,price])=>sum+price,0);
 return path.map(([key])=>key).join(' → ')+' · '+cost+' JP still needed'+(state.picks.includes(x.id)?'':' · Select this technique');
}
function shortlistView(){
 const list=state.shortlist.map(id=>byId.get(id)).filter(Boolean);
 if(!list.length)return '';
 return `<details id="shortlist" class="section" ${list.length>1?'open':''}><summary>Technique shortlist · ${list.length} / 4</summary><div class="grid">${list.map(x=>{
  const core=catalogSummary(x);
  return `<article class="card"><strong>${esc(x.name)}</strong><small>${pickPrice(x)}</small>${core?`<p>${esc(core)}</p>`:''}<div class="actions"><button data-entry="${x.id}">Details</button><button data-short="${x.id}">Remove</button></div></article>`;
 }).join('')}</div></details>`;
}
const byName=(a,b)=>a.name.localeCompare(b.name);
const listComparators={
 'name-asc':byName,
 'name-desc':(a,b)=>byName(b,a),
 'price-asc':(a,b)=>a.cost-b.cost||byName(a,b),
 'price-desc':(a,b)=>b.cost-a.cost||byName(a,b)
};
function sortOptions(priceLabel){
 return [['name-asc','Name: A–Z'],['name-desc','Name: Z–A'],['price-asc',priceLabel+': low to high'],['price-desc',priceLabel+': high to low']];
}
function catalogView(){
 const isTool=tab==='Cursed tools', term=normalizeCatalogSearch(query);
 const list=catalog.filter(x=>x.tool===isTool&&(isTool||!classFilter||x.primaryClass===classFilter)&&(isTool||!costSection||x.cost===+costSection)&&(!term||matchesCatalogSearch(x,term)));
 list.sort(listComparators[sort]);
 const pages=Math.max(1,Math.ceil(list.length/18));page=Math.min(page,pages-1);
 $('results').innerHTML=`<p class="muted">${list.length} ${isTool?'cursed tools':'techniques'}</p><div class="grid">${list.slice(page*18,page*18+18).map(x=>{
  const picked=state.picks.includes(x.id), short=state.shortlist.includes(x.id);
  const summary=catalogSummary(x,240);
  return `<article class="card"><div class="tag">Vol. ${x.volume} · ${esc(x.primaryClass)} · ${pickPrice(x)}</div><strong>${esc(x.name)}</strong>${summary?`<small>${esc(summary)}</small>`:''}<div class="actions"><button data-entry="${x.id}">Details</button><button data-pick="${x.id}" aria-pressed="${picked}" ${!isTool&&noTechnique()?'disabled':''}>${picked?'Remove':'Choose'}</button>${isTool?'':`<button data-short="${x.id}" aria-pressed="${short}" ${!short&&state.shortlist.length>=4?'disabled':''}>${short?'Shortlisted':'Shortlist'}</button>`}</div></article>`;
 }).join('')}</div><div class="pager"><button data-page="-1" ${page===0?'disabled':''}>Previous</button>${page+1} / ${pages}<button data-page="1" ${page+1===pages?'disabled':''}>Next</button></div>`;
}
function fieldNotes(label,key){return `<label>${label}<textarea data-note="${key}">${esc(state.notes[key]||'')}</textarea></label>`;}
const sectionGuides={
 Profile:'Choose your origin, affiliation, and background. Your origin can change your stats and which options you can buy.',
 Techniques:'Browse innate techniques by cost or primary classification. Open Details to read the base technique, with extensions, reversal, maximum, and domain expandable below it. If you purchase Domain Expansion, the listed description shows the version you start with. You can refine and reshape your Domain over time as your character develops it in play. Trump techniques are rare. Each one has a 50/50 chance to cost its listed price or double on your first pick, including random draws. Random draws halve the rolled price, rounded down. The roll stays fixed for that build. You can keep the technique at the rolled price or remove it.',
 Stats:'Raise six attributes and compare them with a canon character. Origin adjustments apply automatically.',
 Jujutsu:'Buy learned abilities, including barriers, healing, and unlocks for your technique’s Reversal, Maximum, or Domain.',
 Shikigami:'Design a standalone summon or link it to any innate technique in your build. Choose its role, form, and summoning medium.',
 'Perks & Drawbacks':'Buy extra advantages or take drawbacks to refund JP. Check each card for its effect and cost or refund.',
 'Cursed tools':'Browse supernatural equipment by name or listed price. Open Details to see what each tool does.',
 Scenario:'Set your starting era, location, and objective. Resources support your character, while complications add obstacles and refund JP.',
 Companions:'Recruit allies with a separate budget of 30 Kaisen Points (KP). Every 2 unspent KP grant 1 Jujutsu Point (JP), up to 2 bonus JP. The bonus updates as you recruit or remove companions. If you change your origin or starting era, any companions you can no longer recruit are removed and refunded.',
 'Canon benchmarks':'Look up established characters and their different forms. Pin a profile to compare its attributes in Stats.',
 'Character sheet':'Review your build and starting scenario. Copy or print the sheet, or import a build from JSON.'
};
function sectionGuide(){
 return `<p class="muted">${esc(sectionGuides[tab])}</p>`;
}
function randomDrawControls(tools){
 const category=tools?'tool':'technique';
 const label=tools?'cursed tool':'technique';
 const entry=byId.get(state.randomPicks[category]);
 const status=randomDrawStatus(category);
 return `<section class="card" aria-label="Random ${label}">
  <strong>Random ${label}</strong>
  <small>Draw from the full catalog of unselected ${tools?'cursed tools':'techniques'}. A random pick costs half its listed price, rounded down.${tools?'':' A technique listed at 1 JP costs 0 JP when drawn. For a Trump technique, roll the price first, then halve it.'} You can keep one random ${label} in your build at a time.${tools?' Other cursed tools cost their listed price.':' The draw uses an open innate technique slot.'}</small>
  <small>Undo removes the random pick and returns the JP you paid. Choosing it manually afterward costs the listed price${tools?'':' for ordinary techniques, or the saved roll price for a Trump'}.</small>
  ${entry?`<p><strong>${esc(entry.name)}</strong> · ${pickPrice(entry)}</p><div class="actions"><button data-entry="${entry.id}">Details</button><button data-undo-random="${category}">Undo random draw</button></div>`:
  `<div class="actions"><button data-random="${category}" ${status?'disabled':''}>Draw random ${label}</button></div>${status?`<small>${esc(status)}</small>`:''}`}
 </section>`;
}
function renderPanel(){
 const panel=$('panel');
 if(['Techniques','Cursed tools'].includes(tab)){
  const tools=tab==='Cursed tools';
  const levels=[...new Set(catalog.filter(x=>!x.tool).map(x=>x.cost))].sort((a,b)=>a-b);
  panel.innerHTML=`<h2>${tools?'Cursed tools':'Innate cursed techniques'}</h2>${sectionGuide()}
   ${!tools&&noTechnique()?'<p class="bad">Your origin cannot take an innate cursed technique.</p>':''}
   ${randomDrawControls(tools)}
   ${tools?'':`<nav class="cost-nav" aria-label="Technique cost in JP">${['',...levels.map(String)].map(value=>`<button data-cost="${value}" aria-pressed="${costSection===value}">${value?value+' JP':'All costs'}</button>`).join('')}</nav>`}
   <div class="filters"><input id="search" type="search" aria-label="Search catalog by name or description" placeholder="Search names or descriptions" value="${esc(query)}">${tools?'':selectField('Primary classification','classFilter',[['','All classifications'],...primaryClasses.map(x=>[x,x])],classFilter)}${selectField('Sort','sort',sortOptions('Listed price'),sort)}</div><div id="shortlistHost">${tools?'':shortlistView()}</div><div id="results"></div>`;
  catalogView();return;
 }
 let content='';
 if(tab==='Profile')content=`<h2>Character profile</h2>${selectField('Origin / Heavenly Restriction','origin',Object.entries(origins).map(([k,v])=>[k,k+' · '+v+' JP']),state.origin)}<p class="muted" id="origin-effect">${esc(originDescriptions[state.origin])}</p>${choices('Affiliation',true)}${choices('Background',true)}`;
 if(tab==='Stats'){
  content=`<h2>Stats</h2><p class="muted">${state.mode} mode starts with ${modes[state.mode].sp} Stat Points (SP). Ranks 2–7 cost 1 SP each. Ranks 8, 9, and 10 cost 2, 3, and 4 SP respectively. Pay for ranks before applying origin bonuses. JP and SP cannot be exchanged. Stat ranks mark benchmarks. The gap between ranks can vary by attribute.</p>
  <section class="section">
   <h3>Physicality caps</h3>
   <p class="muted">Physicality measures your body before cursed energy reinforcement.</p>
   <table><thead><tr><th scope="col">Build</th><th scope="col">Physicality</th></tr></thead><tbody>
    <tr><th scope="row">Standard build</th><td>Caps at 7</td></tr>
    <tr><th scope="row">Exceptional Physiology</th><td>Caps at 9. Ranks 8 and 9 cost 2 and 3 SP respectively.</td></tr>
    <tr><th scope="row">Incomplete Zero</th><td>+3, up to 8</td></tr>
    <tr><th scope="row">Zero Cursed Energy</th><td>Fixed at 10</td></tr>
    <tr><th scope="row">Cursed Body</th><td>Fixed at 1</td></tr>
   </tbody></table>
   <p class="muted">Cursed Body grants +3 CE Reserves, capped at 12, and +2 CE Output and Control, each capped at 10.</p>
  </section>
  ${attributes.map((name,i)=>{
   const [min,max]=statBounds(i);
   const [description,examples]=statGuides[i];
   return `<div class="row">
    <span><strong>${name}</strong><br><small>${description}</small><br><small>${examples}</small></span>
    <button data-stat="${i}" data-delta="-1" aria-label="Decrease ${name}" ${state.stats[i]<=min?'disabled':''}>−</button>
    <strong>${effective(i)}</strong>
    <button data-stat="${i}" data-delta="1" aria-label="Increase ${name}" ${state.stats[i]>=max?'disabled':''}>+</button>
   </div>`;
  }).join('')}${statsBenchmark()}`;
 }
 if(tab==='Character sheet')content=sheetView();
 if(tab==='Jujutsu')content=`<h2>Advanced jujutsu</h2>${choices('Advanced')}`;
 if(tab==='Shikigami')content=shikigamiView();
 if(tab==='Perks & Drawbacks')content=`<h2>Perks & drawbacks</h2>${choices('Perks')}${choices('Drawbacks')}`;
 if(tab==='Scenario')content=`<h2>Starting scenario</h2>${selectField('Era','era',(cullingGameOnly(state.origin)?['Culling Game']:startingEras).map(x=>[x,x]),state.era)}${cullingGameOnly(state.origin)?'<p class="muted">Incarnated Sorcerer and Vessel builds start in the Culling Game.</p>':''}${fieldNotes('Starting location','location')}${selectField('Objective','objective',['Survive','Become Grade 1','Become Special Grade','Master Your Technique','Strongest','Protect Someone','Destroy the Curses','Reform Jujutsu Society','Destroy Jujutsu Society','Clan Ambition','Knowledge','Immortality','Legacy','Personal Goal'].map(x=>[x,x]),state.objective)}${fieldNotes('Objective details','objectiveDetails')}${choices('Resources')}${choices('Complications')}`;
 if(tab==='Companions')content=companionView();
 if(tab==='Canon benchmarks')content=`<h2>Canon power benchmarks</h2><p class="muted">Ratings are CYOA estimates based on each character’s listed form. Temporary boosts, stored energy, techniques, and tools can change how a character performs in a fight.</p><input id="benchmarkSearch" type="search" aria-label="Search canon benchmarks" placeholder="Search character"><div id="benchmarkResults" class="grid section"></div><details class="section"><summary>Canon companion cost reference</summary><table><thead><tr><th scope="col">Kaisen Points</th><th scope="col">Canon companions</th></tr></thead><tbody>${ladder.map(({cost,names})=>`<tr><th scope="row">${cost}</th><td>${esc(names)}</td></tr>`).join('')}</tbody></table></details>`;
 panel.innerHTML=content.replace('</h2>','</h2>'+sectionGuide());
 if(tab==='Canon benchmarks')benchmarks('');
}
function companionAvailability(companion){
 const {eras}=companion;
 return !eras||startingEras.every(era=>eras.includes(era))?'All starting eras':eras.join(' · ');
}
function companionView(){
 const {spent,left,jpFromUnusedKp}=companionTotals();
 return `<h2>Custom companions</h2><p id="companion-budget" aria-live="polite"><strong>${left} KP unspent</strong> · ${spent} KP spent · ${jpFromUnusedKp} bonus JP</p>
 ${fieldNotes('Companion plans','companions')}<div class="filters">${selectField('Sort','companionSort',sortOptions('KP cost'),companionSort)}</div>
 <div id="companionResults" class="grid section">${companionCards(left)}</div>`;
}
function companionCards(left){
 return [...companions].sort(listComparators[companionSort]).map(companion=>{
  const recruited=state.companionPicks.includes(companion.id);
  const issue=companionIssue(companion)||(companion.cost>left?'You need more Kaisen Points.':'');
  return `<article class="card"><strong>${esc(companion.name)}</strong>
  <small>${esc(companion.origin)} · ${companion.cost} KP</small><small>${esc(companionAvailability(companion))}</small>
  ${issue&&!recruited?`<small>${esc(issue)}</small>`:''}<div class="actions">
  <button data-companion-profile="${companion.id}" aria-label="Profile for ${esc(companion.name)}">Profile</button>
  <button data-companion="${companion.id}" aria-label="${recruited?'Remove':'Recruit'} ${esc(companion.name)}" ${issue&&!recruited?'disabled':''}>${recruited?'Remove':'Recruit'}</button>
  </div></article>`;
 }).join('');
}
function showCompanionProfile(companion){
 const sections=['Cursed technique','Cursed tools','Abilities','Advanced Jujutsu','Perks','Drawbacks','Resources'];
 const overview=[['Origin',companion.originBuild||companion.origin],['Background',companion.background],['Affiliation',companion.affiliation],['Starting eras',companionAvailability(companion)],['Recruitment requirement',companion.origin==='Cursed Spirit'?'Player must have the Cursed Spirit origin.':'']];
 $('detailBody').innerHTML=`<h2>${esc(companion.name)}</h2><p class="tag">${companion.cost} Kaisen Points</p>
 ${companion.bio.map(paragraph=>`<p>${esc(paragraph)}</p>`).join('')}
 <dl class="companion-overview">${overview.filter(([,value])=>value).map(([label,value])=>`<dt>${label}</dt><dd>${esc(value)}</dd>`).join('')}</dl>
 <section class="section" data-companion-stats="${esc(companion.id)}"><h3>Stats</h3>
 ${selectField('Compare with a canon character','companionBenchmark',benchmarkOptions(),String(state.benchmark??''))}
 <div id="companionStatsTable">${benchmarkTable(companion.stats,'Companion',profiles[state.benchmark])}</div></section>
 <div class="catalog-prose">${sections.filter(label=>companion.sections[label]).map(label=>`<h3>${label}</h3>${companion.sections[label].map(paragraph=>{
  if(/^(?:Lv\. \d+|Cursed Technique —|.+ — Level \d+ Cursed)/.test(paragraph))return `<h4>${esc(paragraph.replace(/^Lv\. \d+ /,'').replace(/ — Level \d+ Cursed Technique/,' — Cursed Technique'))}</h4>`;
  return `<p>${esc(paragraph)}</p>`;
 }).join('')}`).join('')}</div>`;
 $('detail').showModal();
}
function shikigamiView(){
 const reason=shikigamiIssue({});
 const links=state.picks.map(id=>byId.get(id)).filter(x=>x&&!x.tool);
 const roles=Object.entries(shikigamiTypes).map(([role,cost])=>`<option value="${esc(role)}">${esc(role)} · ${cost} JP</option>`).join('');
 return `<h2>Shikigami</h2><p class="muted">For a linked summon, explain what it does and which existing limit applies. If the technique already summons shikigami, you can use this form to customize one.</p>
 ${reason?`<p class="bad">${esc(reason)}</p>`:''}
 <div class="grid">${state.shikigami.map((x,i)=>{
  const issue=shikigamiIssue(x);
  return `<article class="card"><strong>${esc(x.name)}</strong><small>${esc(x.role)} · ${issue?'Inactive, 0 JP':shikigamiTypes[x.role]+' JP'} · ${esc(byId.get(x.technique)?.name||'Standalone')}</small><div>${esc(x.form)} · ${esc(x.medium)}</div>${x.function?`<small>${esc(x.function)}</small>`:''}${x.application?`<small>Application · ${esc(x.application)}</small>`:''}${x.limitation?`<small>Limitation · ${esc(x.limitation)}</small>`:''}${issue?`<small>${esc(issue)}</small>`:''}<div class="actions"><button data-edit-shiki="${i}">Edit</button><button data-remove-shiki="${i}">Remove</button></div></article>`;
 }).join('')}</div>
 <form id="shiki-form" class="section" data-index=""><h3 id="shiki-heading">Design a summon</h3><div class="grid">
 <label>Name<input name="name" maxlength="80" required></label>
 <label>Role<select name="role">${roles}</select></label>
 <label>Form<select name="form"><option>Animal</option><option>Humanoid</option><option>Construct</option><option>Spirit</option><option>Other</option></select></label>
 <label>Summoning medium<select name="medium"><option>Talisman</option><option>Hand sign</option><option>Shadow</option><option>Personal object</option><option>Other</option></select></label>
 <label>Technique link<select name="technique"><option value="">Standalone</option>${links.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
 <label>Existing technique application<input name="application" maxlength="160" placeholder="Name the existing application"></label><label>Limitation<input name="limitation" maxlength="200" placeholder="Range, contact, duration, or another existing limit"></label><label>Appearance or function<input name="function" maxlength="240" placeholder="Describe its look, job, or technique application"></label>
 </div><button class="primary section" id="shiki-submit" ${reason?'disabled':''}>Add shikigami</button></form>
 ${state.notes.shikigami?`<details class="section"><summary>Previous shikigami notes</summary><p>${esc(state.notes.shikigami)}</p></details>`:''}`;
}
document.addEventListener('submit',e=>{
 const form=e.target;if(form.id!=='shiki-form')return;
 e.preventDefault();
 const entry=Object.fromEntries(new FormData(form));
 entry.name=entry.name.trim();
 if(entry.technique&&(!entry.application.trim()||!entry.limitation.trim())){
  const field=form.elements.namedItem(entry.application.trim()?'limitation':'application');
  field.setCustomValidity('Linked shikigami need an existing application and a limitation.');
  field.reportValidity();return;
 }
 if(!entry.name||!Object.hasOwn(shikigamiTypes,entry.role)||shikigamiIssue(entry))return;
 if(form.dataset.index==='')state.shikigami.push(entry);
 else state.shikigami[+form.dataset.index]=entry;
 render();
});
function benchmarks(term){$('benchmarkResults').innerHTML=profiles.map((x,i)=>({x,i})).filter(({x})=>x.name.toLowerCase().includes(term.toLowerCase())).map(({x,i})=>`<article class="card"><strong>${esc(x.name)}</strong><div class="actions"><button data-bench="${i}">View build</button><button data-pin="${i}" aria-pressed="${state.benchmark===i}">${state.benchmark===i?'Pinned':'Pin to Stats'}</button></div></article>`).join('')||'<p>No matching benchmarks.</p>';}
function benchmarkOptions(){
 return [['','Choose a canon profile'],...profiles.map((profile,i)=>[String(i),profile.name])];
}
function benchmarkTable(stats,label,profile){
 return `<table><thead><tr><th scope="col">Attribute</th><th scope="col">${esc(label)}</th>${profile?`<th scope="col">${esc(profile.name)}</th>`:''}</tr></thead><tbody>${attributes.map((name,i)=>
  `<tr><th scope="row">${name}</th><td>${stats[i]}</td>${profile?`<td>${profile.stats[i]}</td>`:''}</tr>`
 ).join('')}</tbody></table>`;
}
function statsBenchmark(){
 const profile=profiles[state.benchmark];
 return `<section class="section"><h3>Canon comparison</h3>${selectField('Pinned profile','pinProfile',benchmarkOptions(),String(state.benchmark??''))}
 ${profile?benchmarkTable(attributes.map((_,i)=>effective(i)),'Your build',profile):''}</section>`;
}
function sheetText(){
 const {spent,refund,starting,jpFromUnusedKp,left,spStarting,spSpent,spLeft}=totals();
 const lines=[state.name||'Unnamed sorcerer',state.origin+' · '+state.mode,`${spent} JP spent · ${starting} JP starting · ${refund} JP refunded · ${jpFromUnusedKp} bonus JP from unused KP · ${left} JP remaining`,'','Stats',...attributes.map((a,i)=>a+' · '+effective(i))];
 lines.splice(3,0,`${spSpent} SP spent · ${spStarting} SP starting · ${spLeft} SP remaining`);
 for(const x of state.picks.map(id=>byId.get(id))){
  lines.push('',x.name+' · '+pickPrice(x));
  if(x.tool)continue;
  const parts=techniqueParts(x);
  if(parts.core)lines.push(parts.core);
  if(parts.extensions.length)lines.push('Extensions · '+parts.extensions.join(', ')+' ('+(selected('Perks','Technique Savant')?'Technique Savant':'Develop in play')+')');
  for(const [kind,heading] of parts.powers)lines.push(heading+' · '+unlockText(kind,x));
 }
 for(const [label,items] of Object.entries(state.choices))if(items.length)lines.push('',label,items.join(', '));
 for(const x of state.shikigami)lines.push('',x.name+' · '+x.role+' · '+(byId.get(x.technique)?.name||'Standalone')+' · '+(shikigamiIssue(x)?'Inactive':shikigamiTypes[x.role]+' JP'),[x.form,x.medium,x.function,x.application,x.limitation].filter(Boolean).join(' · '));
 lines.push('','Scenario',[state.era,state.notes.location,state.objective,state.notes.objectiveDetails].filter(Boolean).join(' · '));
 const recruitment=companionTotals();
 lines.push('','Companions',`${recruitment.spent} KP spent · ${recruitment.left} KP unspent`);
 for(const id of state.companionPicks){const companion=companionsById.get(id);lines.push(`${companion.name} · ${companion.cost} KP`);}
 if(state.notes.companions)lines.push('','Companion plans',state.notes.companions);
 return lines.join('\n');
}
function sheetView(){
 return `<h2>Character sheet</h2><div class="actions"><button id="copy-sheet">Copy sheet</button><button id="print-sheet">Print sheet</button><label class="import-label">Import build<input type="file" id="import-build" accept=".json,application/json"></label></div><p id="sheet-status" role="status"></p><pre id="sheet-text">${esc(sheetText())}</pre>`;
}
function importBuild(raw){
 const src=JSON.parse(raw);
 if(!src||!Object.hasOwn(modes,src.mode)||!Object.hasOwn(origins,src.origin)||!Array.isArray(src.stats)||src.stats.length!==6||!src.stats.every(Number.isInteger)||!Array.isArray(src.picks)||!src.picks.every(id=>byId.has(id)))throw new Error('Invalid character build.');
 const next=fresh();
 for(const key of ['name','mode','origin','era','objective'])if(typeof src[key]==='string')next[key]=src[key].slice(0,200);
 if(cullingGameOnly(next.origin))next.era='Culling Game';
 if(!startingEras.includes(next.era))next.era=fresh().era;
 next.companionPicks=validCompanionPicks(src.companionPicks,next);
 next.stats=src.stats;next.picks=[...new Set(src.picks)];
 next.trumpPrices=validTrumpPrices(src.trumpPrices);
 next.randomPicks=validRandomPicks(src.randomPicks,next.picks);
 for(const [group,options] of Object.entries(optionGroups)){
  if(Array.isArray(src.choices?.[group])){
   const valid=options.map(x=>x[0]);
   const choices=group==='Background'?src.choices[group].map(currentBackgroundName):src.choices[group];
   const picked=[...new Set(choices.filter(x=>valid.includes(x)))];
   next.choices[group]=['Background','Affiliation'].includes(group)?picked.slice(0,1):picked;
  }
 }
 for(const k of ['location','objectiveDetails','companions','shikigami'])if(typeof src.notes?.[k]==='string')next.notes[k]=src.notes[k].slice(0,5000);
 if(Array.isArray(src.shortlist))next.shortlist=[...new Set(src.shortlist.filter(id=>byId.has(id)&&!byId.get(id).tool))].slice(0,4);
 if(Number.isInteger(src.benchmark)&&profiles[src.benchmark])next.benchmark=src.benchmark;
 if(Array.isArray(src.shikigami))next.shikigami=src.shikigami.filter(x=>x&&typeof x.name==='string'&&Object.hasOwn(shikigamiTypes,x.role)).map(x=>Object.fromEntries(['name','role','form','medium','technique','function','application','limitation'].map(k=>[k,typeof x[k]==='string'?x[k].slice(0,240):''])));
 return next;
}
function summary(){
 const {left,spent,refund,starting,jpFromUnusedKp,spStarting,spSpent,spLeft}=totals();
 const overBudget=left<0||spLeft<0;
 $('budget').textContent=left+' JP remaining · '+spLeft+' SP remaining';$('budget').classList.toggle('bad',overBudget);
 $('summary').innerHTML=`<h2>Your build</h2><div class="score ${left<0?'bad':''}">${left} JP left</div><p class="muted">${spent} JP spent · ${starting} JP starting · ${refund} JP refunded · ${jpFromUnusedKp} bonus JP from unused KP</p><p class="${spLeft<0?'bad':'muted'}">${spSpent} / ${spStarting} SP spent · ${spLeft} SP left</p>${spLeft<0?'<p class="bad">Over your SP budget. Lower one or more stats to finish.</p>':''}${left<0?'<p class="bad">Over your JP budget. Remove purchases or adjust your companion lineup to finish.</p>':''}<p><strong>${esc(state.name||'Unnamed sorcerer')}</strong><br><small>${esc(state.origin)}</small></p>${state.picks.map(id=>{const x=byId.get(id);return `<div class="row"><span>${esc(x.name)}</span><small>${pickPrice(x)}</small><button ${isRandomPick(x)?`data-undo-random="${pickCategory(x)}"`:`data-pick="${id}"`} aria-label="${isRandomPick(x)?'Undo random draw for':'Remove'} ${esc(x.name)}">×</button></div>`;}).join('')}<div class="actions section"><button id="export" class="primary" ${overBudget?'disabled':''}>Export build</button><button id="reset">Reset</button></div>`;
 const {left:companionLeft}=companionTotals();
 $('summary').insertAdjacentHTML('beforeend',`<p class="muted">${companionLeft} / ${companionBudget} KP unspent</p>${state.companionPicks.map(id=>{const companion=companionsById.get(id);return `<div class="row"><span>${esc(companion.name)}</span><small>${companion.cost} KP</small></div>`;}).join('')}`);
}
function save(){try{localStorage.setItem('jjk-cyoa-v1',JSON.stringify(state));}catch{}summary();}
function render(){reconcile();$('name').value=state.name;$('mode').value=state.mode;$('tabs').innerHTML=tabs.map(t=>`<button data-tab="${t}" aria-pressed="${t===tab}">${t}</button>`).join('');renderPanel();save();}
function showCatalogDetail(entry){
 $('detailBody').innerHTML=`<h2>${esc(entry.name)}</h2><p class="tag">Volume ${entry.volume} · ${esc(entry.primaryClass)} · ${pickPrice(entry)}</p>
 <div class="catalog-prose">${catalogProse(entry)}</div>`;
 $('detail').showModal();
}
function benchmarkBuild(body){
 const headings=/^(?:Advanced Jujutsu|Binding Vows?|Cores|Cursed Corpses|Cursed Energy Trait|Cursed Technique|Drawbacks?|Perks|Resources|Special(?: Ability)?|Vessel Advantage|Mimiko|Nanako|World-Cutting Dismantle|Divine Flame|Mahoraga|Agito|True-Form Physiology|Zero Cursed Energy|Death Painting Physiology|Soul Perception|Nationwide Barrier Network|Parthenogenetic Succession|(?:Cursed (?:Technique|Tool)|Domain Expansion|Maximum Technique|Cursed Technique Reversal|Hollow Technique|Ultimate Mechamaru|Origin —|Special[: —]).*)$/;
 const priced=/ — (?:[+-]?\d+|Free|Intrinsic|Special|Companion|Composite Level \d+|Cursed Tool Storage \d+)$/;
 const html=[];
 let list=[];
 let prose=[];
 function flush(){
  if(list.length)html.push('<ul>'+list.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul>');
  if(prose.length)html.push('<p>'+esc(prose.join(' '))+'</p>');
  list=[];
  prose=[];
 }
 for(const line of body.split('\n').map(line=>line.trim())){
  if(!line){flush();continue;}
  if(priced.test(line)&&!/^Cursed (?:Technique|Tool)\b/.test(line)){
   if(prose.length)flush();
   list.push(line);
  }else if(headings.test(line)){
   flush();
   html.push('<h3>'+esc(line.replace(/^(Cursed (?:Technique|Tool)|Domain Expansion|Maximum Technique|Cursed Technique Reversal|Hollow Technique): /,'$1 — ').replace(/:$/,''))+'</h3>');
  }else{
   if(list.length)flush();
   if(/^(?:Origin|Background|Affiliation):/.test(line)){
    flush();
    html.push('<p>'+esc(line)+'</p>');
   }else prose.push(line);
  }
 }
 flush();
 return html.join('');
}
function showBenchmarkProfile(profile){
 $('detailBody').innerHTML=`<h2>${esc(profile.name)}</h2><p>${esc(profile.description)}</p>
 <h3>CYOA stats</h3>${benchmarkTable(profile.stats,'Rating')}${profile.benchmarkNote?`<p class="muted">${esc(profile.benchmarkNote)}</p>`:''}
 <div class="catalog-prose">${benchmarkBuild(profile.body)}</div>`;
 $('detail').showModal();
}
$('mode').innerHTML=Object.entries(modes).map(([name,{jp,sp}])=>`<option value="${name}">${name} · ${jp} JP + ${sp} SP</option>`).join('');
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='name'){state.name=el.value;save();}
 if(el.form?.id==='shiki-form')for(const key of ['application','limitation'])el.form.elements.namedItem(key).setCustomValidity('');
 if(el.dataset.note){state.notes[el.dataset.note]=el.value;save();}
 if(el.id==='search'){query=el.value;page=0;catalogView();}
 if(el.id==='benchmarkSearch')benchmarks(el.value);
});
document.addEventListener('change',async e=>{
 const {id,value}=e.target;
 if(['mode','origin','era','objective'].includes(id)){state[id]=value;render();}
 if(id==='classFilter'){classFilter=value;page=0;catalogView();}
 if(id==='pinProfile'){state.benchmark=value===''?null:Number(value);render();}
 if(id==='companionBenchmark'){
  const companion=companionsById.get(e.target.closest('[data-companion-stats]').dataset.companionStats);
  $('companionStatsTable').innerHTML=benchmarkTable(companion.stats,'Companion',profiles[value]);
 }
 if(id==='import-build'&&e.target.files[0]){
  try{state=importBuild(await e.target.files[0].text());render();$('sheet-status').textContent='Build imported.';}
  catch{$('sheet-status').textContent='Could not import this file. Choose a JJK CYOA build JSON.';}
 }
 if(id==='sort'){sort=value;page=0;catalogView();}
 if(id==='companionSort'){
  companionSort=value;
  $('companionResults').innerHTML=companionCards(companionTotals().left);
 }
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.tab){tab=d.tab;query='';page=0;render();}
 if(d.short){state.shortlist=state.shortlist.includes(d.short)?state.shortlist.filter(id=>id!==d.short):state.shortlist.length<4?state.shortlist.concat(d.short):state.shortlist;save();$('shortlistHost').innerHTML=shortlistView();catalogView();}
 if(d.pin!==undefined){const i=+d.pin;state.benchmark=state.benchmark===i?null:i;save();benchmarks($('benchmarkSearch').value);}
 if(b.id==='print-sheet'){document.body.classList.add('print-sheet');window.print();document.body.classList.remove('print-sheet');}
 if(b.id==='copy-sheet'){
  try{await navigator.clipboard.writeText(sheetText());$('sheet-status').textContent='Character sheet copied.';}
  catch{const range=document.createRange();range.selectNodeContents($('sheet-text'));window.getSelection().removeAllRanges();window.getSelection().addRange(range);$('sheet-status').textContent='Character sheet selected. Use your device’s Copy command.';}
 }
 if(d.cost!==undefined){costSection=d.cost;page=0;renderPanel();}
 if(d.removeShiki!==undefined){state.shikigami.splice(+d.removeShiki,1);render();}
 if(d.editShiki!==undefined){
  const form=$('shiki-form'), entry=state.shikigami[+d.editShiki];
  form.dataset.index=d.editShiki;
  for(const key of ['name','role','form','medium','technique','function','application','limitation']){
   const input=form.elements.namedItem(key);
   if(input&&entry[key]!==undefined)input.value=entry[key];
  }
  if(form.elements.namedItem('technique').selectedIndex<0)form.elements.namedItem('technique').value='';
  $('shiki-heading').textContent='Edit summon';
  $('shiki-submit').textContent='Save shikigami';
  form.elements.namedItem('name').focus();
 }
 if(d.page){page+=+d.page;catalogView();}
 if(d.random||d.undoRandom){
  if(d.random)drawRandom(d.random);
  else undoRandom(d.undoRandom);
  renderPanel();save();
  $('panel').querySelector(d.random?'[data-undo-random]':'[data-random]:not(:disabled)')?.focus();
 }
 if(d.entry)showCatalogDetail(byId.get(d.entry));
 if(d.companionProfile)showCompanionProfile(companionsById.get(d.companionProfile));
 if(d.companion){
  const companion=companionsById.get(d.companion);
  if(!companion)return;
  if(state.companionPicks.includes(companion.id))state.companionPicks=state.companionPicks.filter(id=>id!==companion.id);
  else if(!companionIssue(companion)&&companion.cost<=companionTotals().left)state.companionPicks.push(companion.id);
  renderPanel();save();
  $('panel').querySelector(`[data-companion="${companion.id}"]`)?.focus();
 }
 if(d.bench!==undefined)showBenchmarkProfile(profiles[+d.bench]);
 if(d.stat!==undefined){state.stats[+d.stat]+=+d.delta;render();}
 if(d.group){
  const current=state.choices[d.group]||[];
  state.choices[d.group]=current.includes(d.option)?current.filter(x=>x!==d.option):d.single==='true'?[d.option]:current.concat(d.option);
  if(d.group==='Affiliation'&&!['Minor Clan','Major Clan'].some(x=>selected('Affiliation',x)))state.choices.Background=(state.choices.Background||[]).filter(x=>x!=='Clan Heir');
  render();
 }
 if(d.pick){
  const x=byId.get(d.pick);
  if(state.picks.includes(x.id))state.picks=state.picks.filter(id=>id!==x.id);
  else{
   if(!x.tool){
    const prior=state.picks.filter(id=>!byId.get(id).tool);
    if(prior.length>=techniqueSlots())state.picks=state.picks.filter(id=>id!==prior.at(-1));
   }
   addPick(x);
  }
  reconcile();save();if($('results'))renderPanel();
 }
 if(b.id==='reset'&&confirm('Reset this character build?')){state=fresh();render();}
 if(b.id==='export'){
  const {left,spLeft}=totals();
  if(left<0||spLeft<0)return;
  const out={...state,shikigami:state.shikigami.map(x=>({...x,active:!shikigamiIssue(x),points:shikigamiIssue(x)?0:shikigamiTypes[x.role]})),totals:{currency:'JP',...totals()},attributes:Object.fromEntries(attributes.map((a,i)=>[a,effective(i)])),catalogSelections:state.picks.map(id=>{const entry=byId.get(id);return {id,name:entry.name,cost:pickCost(entry),listedCost:entry.cost,random:isRandomPick(entry)};})};
  out.companionTotals={currency:'KP',budget:companionBudget,...companionTotals()};
  out.companionSelections=state.companionPicks.map(id=>{const {name,cost}=companionsById.get(id);return {id,name,cost};});
  const url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='jjk-character-build.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
});
render();
