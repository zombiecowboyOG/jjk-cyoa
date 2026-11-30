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
 for (const paragraph of copy.trim().split(/\n\s*\n/)) {
  // Skip the entire weakness paragraph, including wrapped lines.
  const wholeWeakness = paragraph.replace(/\s*\n\s*/g,' ').trim().match(weaknessHeading);
  if (wholeWeakness && !entry.tool) continue;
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
 return {description, extensions, powers};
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
const wordCount = text => text.trim().split(/\s+/).length;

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
 const content = playerCatalogCopy(entry).trim().split(/\n\s*\n/).filter(paragraph=>!weaknessHeading.test(paragraph.replace(/\s+/g,' ').trim())).map(paragraph => {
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
 const rule = baseApplicationRules[entry.id];
 if (rule && !read.includes(rule) && wordCount(read+' '+rule) <= 55) read += ' '+rule;
 return read;
}

function catalogProse(entry) {
 if (entry.tool) {
  const read = toolQuickReads[entry.id] || catalogSummary(entry, 380);
  const note = toolPlayNotes[entry.id];
  if (!read) return toolDescription(entry);
  return '<p>'+esc(read)+(note?' '+esc(note):'')+
   '</p><details><summary>Full tool details</summary>'+toolDescription(entry)+'</details>';
 }
 const sections = catalogSections(entry);
 const quickRead = quickTechniqueRead(entry, sections);
 const base = quickRead ? '<p>'+esc(quickRead)+'</p>' : '';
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
