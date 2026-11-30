'use strict';

const advancedHeading = /^(Cursed Technique Reversal|Reversal|Maximum Technique|Maximum|Domain Expansion)(?:\s+[-—–]\s*([^:]+)|-\s+([^:]+)|\s*\(([^)]+)\))\s*(?::\s*(.*))?$/i;
const extensionHeading = /^Extension\s*[-—–]\s*(.+?)(?:\s*:\s*|\s*[—–]\s+|-\s+)(.+)$/i;
const weaknessHeading = /^Primary weakness(?:es)?\s*:\s*(.*)$/i;
const labeledApplication = /^([^:\n.!?]{2,65}):\s+(.+)$/;
const listItem = /^[•●]\s*\u200b?\s*|^[-*]\s+/;
const sectionKinds = ['Cursed Technique Reversal', 'Maximum Technique', 'Domain Expansion'];

function catalogSections(entry, copy = playerCatalogCopy(entry)) {
 const description = [], extensions = [], powers = new Map();
 let section = description;
 let weakness = '';
 for (const paragraph of copy.trim().split(/\n\s*\n/)) {
  // A wrapped weakness stays together even when the source puts it after a power.
  const wholeWeakness = paragraph.replace(/\s*\n\s*/g,' ').trim().match(weaknessHeading);
  if (wholeWeakness && !entry.tool) {
   weakness = wholeWeakness[1];
   continue;
  }
  let prose = [];
  function flush() {
   if (prose.length) section.push(prose.join(' '));
   prose = [];
  }
  for (const raw of paragraph.split('\n')) {
   const line = raw.trim();
   if (!line || /^Extensions:\s*$/i.test(line)) continue;
   const advanced = line.match(advancedHeading);
   const extension = line.match(extensionHeading);
   const limit = line.match(weaknessHeading);
   if (advanced && !entry.tool) {
    flush();
    const label = advanced[1].toLowerCase();
    const kind = label.includes('reversal') ? sectionKinds[0] : label.includes('maximum') ? sectionKinds[1] : sectionKinds[2];
    section = [];
    powers.set(kind, {name:(advanced[2] || advanced[3] || advanced[4]).trim(), paragraphs:section});
    if (advanced[5]) prose.push(advanced[5]);
   } else if (extension && section === description) {
    flush();
    if (entry.tool) description.push(extension[1]+': '+extension[2]);
    else if (!baseApplicationNames[entry.id]?.includes(extension[1])) {
     extensions.push({name:extension[1],text:tightenCatalogParagraph(extension[2])});
    }
   } else if (limit) {
    flush();
    weakness = limit[1];
   } else if (listItem.test(line)) {
    flush();
    section.push(line);
   } else {
    if (labeledApplication.test(line) && (!prose.length || /[.!?][”’"')]*$/.test(prose.at(-1)))) flush();
    prose.push(line);
   }
  }
  flush();
 }
 return {description, extensions, weakness, powers};
}

function catalogOpening(entry, text) {
 if (entry.tool) {
  return text.replace(/ is (?:a|an) Level \d+ cursed (?:tool|weapon) resembling /, ' resembles ')
   .replace(/^(A|An) (?=.{0,100}\.$)/, article => entry.name + ' is ' + article.toLowerCase());
 }
 return text.replace(/^The user (?:can|is able to)\s+/, () => entry.name + ' lets the user ')
  .replace(/^This (?:cursed )?technique allows the user to\s+/, () => entry.name + ' lets the user ');
}

const exampleSentence = /^(?:For (?:example|instance)\b|As an example\b|In practice\b|Common (?:uses|applications) include\b|Typical (?:uses|applications) include\b|Examples include\b|(?:This|That) (?:makes|allows) (?:it|the technique) (?:especially|particularly|extremely) (?:useful|effective)\b)/i;
const mechanicNumbers = /\b\d+(?:\.\d+)?\s*(?:%|\/10|mph|seconds?\b|minutes?\b|hours?\b|days?\b|feet\b|meters?\b|kilometers?\b|pounds?\b|kilograms?\b|tons?\b|degrees?\b|(?:[a-z]+\s+)?units?\b|targets?\b|charges?\b|×)/i;
const coreMechanics = /\b(?:only|cannot|can’t|must|requires?|up to|at most|at least|permanen\w+|cooldown|reserve|line of sight|resist\w*|maintain\w*|consum\w*|activat\w*|lasts?|ends? when|expires?|drain\w*)\b/i;
const keyLabel = /^(?:range|duration|activation|limits?|capacity|cost|resistance|ce reserve|cursed energy reserve|drawback|limitation|weakness)\b/i;
const looseReference = /^(?:It|They|These|This|That|Those|Such|The former|The latter|Both|Otherwise|However|Instead|Alternatively)\b/i;
const wordCount = text => text.trim().split(/\s+/).length;

function descriptionCandidates(paragraphs) {
 const result = [];
 for (const paragraph of paragraphs) {
  if (listItem.test(paragraph)) {
   const item = paragraph.replace(listItem,'');
   if (result.length && /\d/.test(item)) result.at(-1).list.push(item);
   continue;
  }
  const match = paragraph.match(labeledApplication);
  const label = match?.[1];
  const prose = match ? match[2] : paragraph;
  let previous;
  for (const {segment} of catalogSentences.segment(tightenCatalogParagraph(prose))) {
   const sentence = segment.trim();
   if (!/[.!?][”’"')\]]*$/.test(sentence) && !(label && /\d/.test(sentence))) continue;
   if (result.length && exampleSentence.test(sentence) && !mechanicNumbers.test(sentence)) continue;
   // Keep dependent sentences with their antecedents.
   if (previous && (label || looseReference.test(sentence))) {
    const antecedent = previous;
    antecedent.text += ' ' + sentence;
    previous = antecedent;
   } else {
    previous = {text:sentence, label, list:[]};
    result.push(previous);
   }
  }
 }
 return result;
}

function conciseDescription(source) {
 const candidates = descriptionCandidates(source);
 if (!candidates.length) return source.map(text => ({text:tightenCatalogParagraph(text),list:[]}));
 const full = candidates.reduce((total,item) => total + wordCount(item.text),0);
 const target = 108;
 if (full <= target) return candidates;
 const choose = new Set([0]);
 let used = wordCount(candidates[0].text);
 const tokens = text => new Set((text.toLowerCase().match(/[a-z]{4,}|\d+/g) || []).filter(x=>!['that','with','their','them','from','they','user','wielder','which','when','while','effect','technique'].includes(x)));
 const words = candidates.map(item=>tokens(item.text));
 const ranked = candidates.map((item,index)=>{
  const numeric = mechanicNumbers.test(item.text);
  const score = (numeric ? 6 : 0) + (coreMechanics.test(item.text) ? 4 : 0)
    + (keyLabel.test(item.label || '') ? 3 : 0) + (item.list.length ? 9 : 0)
    + (index < 4 ? 5-index : 0) + (item.label ? 2 : 0)
    - (exampleSentence.test(item.text) ? 12 : 0);
  return {index,score};
 }).slice(1).sort((a,b)=>b.score-a.score||a.index-b.index);
 for (const {index,score} of ranked) {
  const item = candidates[index];
  const length = wordCount(item.text);
  const shared = [...choose].some(other => words[index].size > 4 &&
   [...words[index]].filter(word=>words[other].has(word)).length / words[index].size > 0.82);
  if (shared && !mechanicNumbers.test(item.text) && !coreMechanics.test(item.text)) continue;
  if (used+length > target && (score < 7 || used+length > target+35)) continue;
  choose.add(index);
  used += length;
 }
 return candidates.filter((_,index)=>choose.has(index));
}

function baseDescription(entry, sections) {
 const edited = conciseCatalogDescriptions[entry.id];
 const rule = baseApplicationRules[entry.id];
 if (edited) {
  const paragraphs = edited.split('\n\n');
  if (rule) paragraphs.push(rule);
  return paragraphs.map(text => '<p>'+esc(text)+'</p>').join('');
 }
 const candidates = conciseDescription(sections.description);
 const paragraphs = [];
 let prose = '';
 function flush() {
  if (prose) paragraphs.push('<p>'+prose+'</p>');
  prose = '';
 }
 for (const [index,item] of candidates.entries()) {
  const text = index === 0 ? catalogOpening(entry,item.text) : item.text;
  if (item.label || prose.length + text.length > 560) flush();
  const prefix = item.label && item.label !== candidates[index-1]?.label ? '<strong>'+esc(item.label)+'.</strong> ' : '';
  prose += (prose?' ':'')+prefix+esc(/[.!?][”’\"')\]]*$/.test(text) ? text : text+'.');
  if (item.list.length) {
   flush();
   paragraphs.push('<ul>'+item.list.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul>');
  }
 }
 flush();
 if (rule) paragraphs.push('<p>'+esc(rule)+'</p>');
 return paragraphs.join('');
}

function renderApplicationParagraph(text) {
 const application = text.match(labeledApplication);
 if (application) {
  const [,label,prose] = application;
  return '<p><strong>'+esc(label)+'.</strong> '+esc(tightenCatalogParagraph(prose))+'</p>';
 }
 return '<p>'+esc(tightenCatalogParagraph(text))+'</p>';
}

const toolPropertyHeading = /^(?:(?:(?:Primary |Secondary |Tertiary )?Cursed (?:Property|Properties)|(?:Secondary |Tertiary |Trump |Master |Thinker )Property|Thinker Function|Overdrive)\s+[—–-]\s+[^.!?:]+|[A-Z][\p{L}’-]*(?: (?:[A-Z][\p{L}’-]*|of|and|the|to|for|in)){0,5}:?)$/u;

function toolDescription(entry) {
 const content = playerCatalogCopy(entry).trim().split(/\n\s*\n/).map(paragraph => {
  const lines = paragraph.split('\n').map(line=>line.trim()).filter(Boolean);
  if (lines.every(line=>listItem.test(line))) {
   return '<ul>'+lines.map(line=>'<li>'+esc(line.replace(listItem,''))+'</li>').join('')+'</ul>';
  }
  const text = lines.join(' ');
  if (toolPropertyHeading.test(text)) return '<h4>'+esc(text.replace(/:$/,''))+'</h4>';
  return renderApplicationParagraph(text);
 }).join('');
 return '<section><h3>Description</h3>'+content+'</section>';
}

function quickTechniqueRead(entry, sections) {
 const edited = conciseCatalogDescriptions[entry.id];
 const first = edited ? edited.split(/\n\s*\n/, 1)[0] : sections.description[0];
 if (!first) return '';
 const opening = catalogOpening(entry, first.replace(labeledApplication,'$2'));
 const sentences = Array.from(catalogSentences.segment(opening), part => part.segment.trim());
 let read = sentences[0];
 for (const sentence of sentences.slice(1,3)) {
  if (wordCount(read + ' ' + sentence) > 55 || exampleSentence.test(sentence)) break;
  read += ' ' + sentence;
 }
 return read;
}

function catalogProse(entry) {
 if (entry.tool) {
  const read = toolQuickReads[entry.id] || catalogSummary(entry, 380);
  return read ? '<p>'+esc(read)+'</p><details><summary>Full tool details</summary>'+toolDescription(entry)+'</details>'
   : toolDescription(entry);
 }
 const sections = catalogSections(entry);
 const weakness = sections.weakness || catalogSections(entry,entry.body).weakness;
 const quickRead = quickTechniqueRead(entry, sections);
 const firstWeakness = weakness && catalogSentences.segment(weakness)[Symbol.iterator]().next().value?.segment.trim();
 const briefWeakness = firstWeakness && wordCount(firstWeakness) <= 24 ? firstWeakness : '';
 const weaknessBlock = weakness && weakness !== briefWeakness ? '<p><strong>Primary weakness.</strong> '+esc(weakness)+'</p>' : '';
 const base = (quickRead ? '<p>'+esc(quickRead)+'</p>' : '')+
  (briefWeakness ? '<p><strong>Weakness.</strong> '+esc(briefWeakness)+'</p>' : '')+
  '<details'+(quickRead?'':' open')+'><summary>Full technique details</summary>'+baseDescription(entry,sections)+weaknessBlock+'</details>';
 const extensions = !sections.extensions.length ? '' : '<details><summary>Extensions</summary><p class="muted">'+
  (selected('Perks','Technique Savant') && state.picks.includes(entry.id)
   ? 'Available at character creation through Technique Savant.'
   : 'Learn in play or start with Technique Savant.')+
  '</p>'+sections.extensions.map(({name,text})=>'<p><strong>'+esc(name)+'.</strong> '+esc(text)+'</p>').join('')+'</details>';
 const powers = sectionKinds.flatMap(kind => {
  const power = sections.powers.get(kind);
  if (!power) return [];
  return ['<details><summary>'+esc(kind+' · '+power.name)+'</summary><p class="muted">'+
   esc(unlockText(kind,entry))+'</p>'+power.paragraphs.map(renderApplicationParagraph).join('')+'</details>'];
 });
 return base+extensions+powers.join('');
}

function catalogSummary(entry, maxLength=280, sections=catalogSections(entry)) {
 if (entry.tool && toolQuickReads[entry.id]) return toolQuickReads[entry.id];
 const first = conciseCatalogDescriptions[entry.id] || sections.description[0];
 if (!first) return '';
 const text = catalogOpening(entry, first.replace(labeledApplication,'$2'));
 const sentence = catalogSentences.segment(text)[Symbol.iterator]().next().value?.segment.trim();
 return sentence && sentence.length <= maxLength && /[.!?][)”"’']?$/.test(sentence) ? sentence : '';
}
