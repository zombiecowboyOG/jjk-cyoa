'use strict';

const advancedHeading = /^(Cursed Technique Reversal|Reversal|Maximum Technique|Maximum|Domain Expansion)(?:\s+[-—–]\s*([^:]+)|-\s+([^:]+)|\s*\(([^)]+)\))\s*(?::\s*(.*))?$/i;
const extensionHeading = /^Extension\s*[-—–]\s*(.+?)(?:\s*:\s*|\s*[—–]\s+|-\s+)(.+)$/i;
const weaknessHeading = /^Primary weakness(?:es)?\s*:\s*(.*)$/i;
const labeledApplication = /^([^:\n.!?]{2,65}):\s+(.+)$/;
const listItem = /^[•●]\s*\u200b?\s*|^[-*]\s+/;
const sectionKinds = ['Cursed Technique Reversal', 'Maximum Technique', 'Domain Expansion'];

const condensedAbilities = {
 "1-254": {"extensions": [{"name": "Bubble Bridge", "text": "Forms a flexible walkway that supports one or two people."}, {"name": "Foam Cushion", "text": "Layers bubbles under a falling target. Successive layers burst to absorb the impact."}, {"name": "Bubble Steps", "text": "Forms temporary platforms in the air. Each briefly supports the user before collapsing under sustained weight."}]},
 "1-172": {"powers": {"Domain Expansion": ["The Domain resembles a pristine white room. It has no sure-hit.", "The user can adjust the outgoing physical influence of each point on their body independently, from normal interaction down to nearly zero."]}},
 "2-64": {"powers": {"Cursed Technique Reversal": ["For up to six seconds, the user takes about twice as much physical damage. Invulnerability and Intangibility recharge together at about four times their usual rate, fully recovering in roughly 1.5 seconds."], "Maximum Technique": ["For 12 seconds, the user is intangible to anything they choose to pass through and invulnerable during physical contact they permit. Both states enter their full six-second recharge when the Maximum ends."]}},
 "3-53": {"powers": {"Cursed Technique Reversal": ["Two Homunculi from the same fission can merge in about five seconds. The merger restores their parent generation’s intelligence and retains both sets of memories, even where their perspectives differ. Descendants can merge in stages to restore the original pair."]}},
 "2-127": {"powers": {"Cursed Technique Reversal": ["Within about 200 meters, the user can launch a marked object toward themselves. It slows just before arrival so they can catch it safely."], "Domain Expansion": ["The Domain resembles a dark firing range filled with suspended, marked objects. It has no true sure-hit.", "Every nonliving object inside counts as marked. The user can launch objects from anywhere in the barrier without touching them, up to about one ton each, and knows their positions, masses, and trajectories."]}},
 "2-109": {"powers": {"Cursed Technique Reversal": ["The user can stop almost instantly without suffering deceleration damage. Higher initial speed produces more stored charge, up to about ten seconds of normal charge. The user can spend it immediately on a new Launch."], "Maximum Technique": ["After charging in place for one uninterrupted minute, the user launches in a straight line at about Mach 10 for up to 20 kilometers. Reinforcement protects them in flight. Impact can tear through major reinforced structures and devastate the immediate area.", "The user must stay still while charging and cannot redirect after launch."], "Domain Expansion": ["The Domain resembles a dark track crossed by glowing lanes.", "Sure-Hit — Clear Line. At launch, the Domain finds the exact straight trajectory to intersect a designated opponent based on their position and motion. The user cannot steer after release.", "Charging is five times faster and reaches the normal 30-second cap after six seconds. The user can stop safely anywhere along a glowing trajectory to launch again."]}},
 "1-199": {"extensions": [{"name": "Undo", "text": "Fires a weaker precision shot that reverses recent damage to a person or object within the rewind window."}, {"name": "Rewind Shot", "text": "Rewinds a struck projectile along its path, potentially to its source. Very small or fast projectiles are harder to hit."}, {"name": "Reset Position", "text": "Returns a struck target to where they were several seconds ago while leaving their physical condition largely as it was."}]},
 "2-171": {"powers": {"Maximum Technique": ["For five minutes, Impact Reserve expands and absorbs up to about 95% of kinetic energy within its output ceiling. Each significant hit automatically spends some of that energy on an adaptation suited to the threat, such as armor, anchors, control surfaces, or extra limbs.", "With enough energy, the user can reach about 15 feet and several tons and use multiple adaptations at once. Hits above the absorption ceiling can still injure or kill them."]}},
 "3-13": {"powers": {"Domain Expansion": ["Sure-Hit — Every Point Connects. The user can instantly form portals up to about 20 meters across on any Domain material, including debris or freestanding rings.", "The user can reconnect portals instantly and senses the whole network and everything passing through it. Anything that crosses a portal must follow its current connection."]}},
 "1-287": {"extensions": [{"name": "Object Lock", "text": "Locks a touched nonliving object of up to about 10 tons in place."}, {"name": "Mutual Contact", "text": "The user can lock and protect themselves by touching a separate solid object. They cannot break contact voluntarily until they deactivate the technique."}]},
 "2-220": {"powers": {"Domain Expansion": ["Sure-Hit — Open Circuit. Power State can access anyone’s innate technique while they remain in the Domain, even when their technique is inactive.", "The user immediately learns each technique’s basic rules, can keep up to twelve synchronized, and can switch freely. Domain Expansions, personal experience, CE reserves, and unique physical traits do not transfer.", "The user remains a glowing, largely motionless figure and can act only through cursed techniques."]}},
 "2-238": {"powers": {"Domain Expansion": ["Sure-Hit — Living Stock. The barrier forms a dense forest and connects all plant life inside to Verdant Form. The forest is part of the Domain.", "The user can absorb vegetation anywhere in the barrier without touching it, replacing damaged tissue with an equivalent mass. They can also move their biomass through connected vegetation and emerge elsewhere.", "Regeneration consumes the forest’s vegetation. Enough damage can exhaust the available biomass."]}},
 "3-8": {"powers": {"Cursed Technique Reversal": ["For about a minute, the user suppresses misleading labels, disguises, biases, and supernatural categorization effects for one visible target. They must still determine the target’s actual nature themselves."], "Maximum Technique": ["For five minutes, the user can maintain up to 100 classifications without overload. The technique arranges them in a hierarchy and highlights the labels relevant to the user’s focus. Recalibration drops from five seconds to about half a second."], "Domain Expansion": ["Sure-Hit — Known Classification. Everything inside counts as visible to Eye of Distinction, even through walls, darkness, or concealed presence.", "The user can maintain virtually unlimited classifications. The Domain surfaces only relevant results and can sort targets into multiple categories, such as injury severity or speed bands.", "The user must supply the categories. The Domain can identify which technique classifications apply, but it cannot answer an open-ended question about what a technique does."]}},
 "2-248": {"powers": {"Domain Expansion": ["Sure-Hit — Unseen Perspective. The user can make virtually unlimited ghost copies anywhere inside the barrier. About 100 can reason independently on complex tasks at once, and all share their observations instantly.", "Ordinary concealment cannot hide anything a ghost could physically or supernaturally observe. The ghosts can interact with the user’s body, with their combined force capped at about ten times the user’s normal strength."]}},
 "2-177": {"powers": {"Cursed Technique Reversal": ["On touch, the user stops a target and stores its kinetic energy at that position. When the target moves far enough from that point, the energy releases in a direction chosen when the effect was applied. Stored energy dissipates after about ten minutes."]}},
 "2-1": {"powers": {"Cursed Technique Reversal": ["On touching a nonliving object, the user can destroy part of its mass to cancel their own momentum. Sacrificing more mass cancels more velocity."], "Maximum Technique": ["The user touches a continuous nonliving mass and consumes up to about 1,000 tons instantly to power one launch. At full strength they travel at hypersonic speed and can cross kilometers in seconds.", "The technique protects against launch forces. Surviving impact requires Mass Arrest, a safe landing, or exceptional reinforcement."], "Domain Expansion": ["The Domain resembles a black road bordered by structures that crumble as the user moves.", "Sure-Hit — Sacrificial Ground. Nonliving terrain and structures count as touched from anywhere inside. The user can consume them to launch and chain sacrifices for continuous changes of direction.", "Opponents and their bodies are exempt. Nonliving equipment can be sacrificed if it fails to resist with CE."]}},
 "3-37": {"powers": {"Maximum Technique": ["For five minutes, the user rapidly regenerates and burns biomass as fuel and can consume accumulated mutations faster. Flight reaches Mach 10, with straight-line bursts near Mach 15 and enough reinforcement and reactions to handle the acceleration.", "Standard shots can destroy buildings, sustained beams can cut through large structures, and concentrated blasts can devastate several city blocks.", "Running out of CE ends the cycle immediately. Normal regeneration resumes afterward, leaving any tissue deficit or excess."]}},
 "3-4": {"powers": {"Cursed Technique Reversal": ["The user or a target they touch can partially enter four-dimensional space for about five seconds. Other targets are limited to about human size.", "The extra direction of movement lets the user bypass sealed three-dimensional barriers. The technique provides enough spatial intuition to navigate without fully perceiving four-dimensional space."]}},
 "2-245": {"powers": {"Domain Expansion": ["Sure-Hit — Already Touching. An ultrathin layer of Quicksilver coats every interior surface and nonliving structure. Anything touching a coated surface is immediately detected through pressure and vibration.", "Quicksilver can emerge from any coated surface. Its total volume stays finite, but the user can redistribute the metal instantly. The sure-hit supplies contact and detection. Injury and restraint require a separate action."]}},
 "2-192": {"powers": {"Maximum Technique": ["For one hour, any deliberate touch by the original user converts a target. Original conversions last 24 hours. Generations one through five last six hours, one hour, ten minutes, one minute, and ten seconds respectively.", "Every new duplicate inherits the original user’s current goals at the moment it is created, regardless of the converter’s priorities."], "Domain Expansion": ["The Domain resembles an ordinary crowd in which everyone has the user’s face.", "Sure-Hit — Identity Crisis. Every other living human becomes an independent first-generation copy that can spread Self Epidemic. The transformation lasts about one hour even if the Domain ends.", "While the Domain is active, everyone except the original perceives all copies as equally authentic. CE signatures, behavior, physical identifiers, and ordinary recognition cannot distinguish the source. The original always recognizes their own body."]}},
 "1-159": {"extensions": [{"name": "Angled Deflector", "text": "Creates angled fields that redirect projectiles, charging targets, falling debris, or the user."}, {"name": "Skybridge", "text": "Moves horizontal fields under the user’s feet, carrying them through the air at about 100 mph."}, {"name": "Launchpad", "text": "Accelerates a field beneath the user, then dismisses it to launch them. Other fields can catch or redirect them midflight."}]},
 "2-212": {"powers": {"Domain Expansion": ["Sure-Hit — Complete Analysis. The user instantly understands the construction, activation, CE pathways, limits, and reproducible parts of every cursed tool inside. They can tell which properties are impossible to reproduce and which require further knowledge or resources.", "The user can make prototypes from the Domain in seconds, within their current knowledge. Prototypes disappear when the barrier ends."]}},
 "2-185": {"powers": {"Domain Expansion": ["A featureless city populated by copies of the user.", "Sure-Hit — I Am Everywhere. The user makes duplicates instantly in any viable, unoccupied spot inside the barrier. CE consumption limits them to about 1,000 bodies. Bodies share what they perceive in real time.", "Once per body, a fatal hit can erase that incarnation and transfer the continuity of its action to another existing body."]}},
 "2-242": {"powers": {"Domain Expansion": ["Sure-Hit — No Stable Ground. The user senses and controls all geological material inside the barrier and can reshape it throughout the Domain simultaneously.", "Stone and earth automatically react to each target’s position. The terrain can intercept movement, open pits, raise walls along escape routes, and close tunnels around underground targets."]}},
 "2-184": {"powers": {"Domain Expansion": ["A dark fortress links its occupants to the Citadel by glowing neural cords.", "Sure-Hit — You Are a Limb. All humans and animals inside are automatically connected to Neural Dominion. The user can intercept and replace signals as they occur, bypassing range, detection, and individual setup. Ordinary beings are fully controllable. Sorcerers can resist imposed commands with CE.", "The user can replace or suppress movement, redirect senses, and interfere with the physical actions required to activate techniques. Cursed spirits connect through their CE pathways, though particularly powerful spirits can resist full control.", "The Domain improves control over nearby electronics without revealing software or stored data. The user remains immobile at the center until the barrier ends."]}},
 "2-193": {"powers": {"Maximum Technique": ["For five minutes, the user can sustain about Mach 10 in flight with better acceleration and maneuverability. Their strengthened atmospheric envelope helps contain the impact on their surroundings.", "Durability increases about tenfold, processing speed reaches roughly 100 times normal, and sensory memories are nearly perfect. The user can distinguish individual emotional presences within about five kilometers. Lifting strength stays close to normal."], "Domain Expansion": ["The Domain resembles an open sky above a reflective surface. Living beings appear as emotional auras.", "Sure-Hit — Open Heart. The user continuously reads the exact emotions of every living target, bypassing ordinary concealment. Defenses specific to Domain sure-hits still apply.", "The user processes information about 100 times faster and can instantly accelerate to Mach 5 or change direction in flight. Impacts still carry real momentum."]}},
 "3-12": {"powers": {"Domain Expansion": ["Sure-Hit — Accepted Reality. Each target experiences a coherent illusion chosen by the user. The user can maintain a different reality for each target and decide whether they perceive the barrier as a separate space.", "The Domain reconciles sight, hearing, touch, balance, body awareness, pain, and spatial perception with the target’s movements. Physical conditions stay real. A target who genuinely realizes the illusion is false breaks it for themselves."]}},
 "2-247": {"powers": {"Domain Expansion": ["A black sky fills with moving lines of light.", "Sure-Hit — No Straight Lines. Once fired, a designated laser can emerge from any point or angle, bending, reversing, or splitting at light speed until it reaches the target. The sure-hit guarantees the trajectory. Domain defenses, strong barriers, and nullification can still intercept the beam.", "The user can fly throughout the barrier and accelerate almost instantly to Mach 5."]}},
 "2-23": {"powers": {"Maximum Technique": ["For about five minutes, a touched awakened sorcerer gains exceptional mastery of their innate technique. They intuit its viable extensions, use CE efficiently, and can perform any Reversal, Maximum, or Domain their technique and personal potential can support. Existing requirements, such as the CE reserves needed for a Domain, still apply.", "The mastery fades when the effect ends. The recipient remembers using it and can build on that experience through training."]}},
 "2-179": {"powers": {"Cursed Technique Reversal": ["Transfer progress between two equipped techniques. The donor immediately returns to its starting state, and the recipient gains less progress than the donor loses. Higher development takes progressively more progress."], "Maximum Technique": ["For five minutes, the loadout cap rises to twelve. The user adds up to nine high-output techniques from the library while keeping the development of their existing techniques.", "CE use rises sharply, and combining techniques takes concentration. When the Maximum ends, the extra slots disappear and their techniques return to the library at starting strength."], "Domain Expansion": ["A circular sanctuary holds a throne for every technique in Pantheon’s library. The equipped techniques occupy illuminated seats near the center.", "Sure-Hit — Every God Has Its Hour. Every technique in the library is fully developed inside the Domain. The user can equip three at once and swap any slot in about one second, as often as needed.", "The sure-hit analyzes any cursed technique used inside, revealing its observable rules, activation conditions, targeting, and interactions. It can find a response in its own library without copying the observed technique.", "When the Domain ends, the original loadout returns at its former strength. Temporary selections lose their Domain-granted development."]}},
};

const abilityPhrasing = [
 [/\bfor a period of (?:approximately |about )?/g, "for about "],
 [/\b(?:in order to|so as to)\b/g, "to"],
 [/\bhas the ability to\b/g, "can"],
 [/\bwith a range of (?:approximately|about)\b/g, "with a range of about"],
 [/\bup to roughly\b/g, "up to about"],
 [/\ba total of (?=\d)/g, ""],
 [/\b(?:ordinary|normal) everyday\b/g, "everyday"],
 [/\bfor approximately\b/g, "for about"],
 [/\bany and all\b/g, "all"],
 [/\bin its entirety\b/g, "entirely"],
 [/\bwithout the need to\b/g, "without having to"],
 [/\bcan still continue to\b/g, "can still"],
 [/\bThe Domain has no sure-hit\./g, "No sure-hit."],
 [/\bThe Domain additionally\b/g, "The Domain also"],
 [/\bThe Domain also grants the user\b/g, "The user also gains"],
 [/\bcan begin to\b/g, "can start to"],
 [/\bvery close proximity\b/g, "close proximity"],
 [/\bthere is a limit of\b/g, "the limit is"],
 [/\bin a short period of time\b/g, "quickly"],
 [/\bis able to\b/g, "can"],
 [/\bno longer needs to\b/g, "need not"],
 [/\bat the same time\b/g, "simultaneously"],
 [/\b(?:in the event that)\b/g, "if"],
 [/\bin close proximity to\b/g, "near"],
 [/\bup to a maximum of\b/g, "up to"],
 [/\bwithin a radius of\b/g, "within"],
 [/\bfor the duration of the Domain\b/g, "until the Domain ends"],
];

function conciseAbility(text) {
 text = text.replace(/(?:(?<=^)|(?<=[.!?] ))(?:More importantly|Most importantly|In addition|As a result|Consequently), (\w)/g, (_, first) => first.toUpperCase());
 for (const [pattern, replacement] of abilityPhrasing) text = text.replace(pattern, replacement);
 return text;
}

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
     extensions.push({name:extension[1],text:conciseAbility(tightenCatalogParagraph(extension[2]))});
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
 return {description, extensions:condensedAbilities[entry.id]?.extensions ?? extensions, powers};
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

function abilityParagraphs(entry, kind, paragraphs) {
 const rewrite = condensedAbilities[entry.id]?.powers?.[kind];
 if (rewrite) return rewrite.map(text => ({text}));
 return paragraphs.map(paragraph => {
  const application = paragraph.match(labeledApplication);
  if (application) {
   const [,label,prose] = application;
   return {label, text:conciseAbility(tightenCatalogParagraph(prose).trim())};
  }
  return {text:conciseAbility(tightenCatalogParagraph(paragraph))};
 });
}

function renderAbilityParagraph({label,text}) {
 return '<p>'+(label?'<strong>'+esc(label)+'.</strong> ':'')+esc(text)+'</p>';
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

function toolOverview(entry) {
 const read = toolQuickReads[entry.id] || catalogSummary(entry, 380);
 return [read,toolPlayNotes[entry.id]].filter(Boolean).join(' ');
}

function catalogProse(entry) {
 if (entry.tool) {
  const overview = toolOverview(entry);
  return overview ? '<p>'+esc(overview)+'</p>' : '';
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
   esc(unlockText(kind,entry))+'</p>'+abilityParagraphs(entry,kind,power.paragraphs).map(renderAbilityParagraph).join('')+'</details>'];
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

const catalogSearchIndex = new Map();
const normalizeCatalogSearch = text => text.toLowerCase().replace(/\s+/g,' ').trim();

function matchesCatalogSearch(entry, term) {
 if (!catalogSearchIndex.has(entry.id)) {
  const fields = [entry.name,entry.old,entry.id];
  if (entry.tool) {
   fields.push(toolOverview(entry));
  } else {
   const sections = catalogSections(entry);
   fields.push(quickTechniqueRead(entry, sections),catalogSummary(entry,240,sections));
   for (const extension of sections.extensions) fields.push(extension.name,extension.text);
   for (const [kind,power] of sections.powers) {
    fields.push(power.name,...abilityParagraphs(entry,kind,power.paragraphs).map(({label,text})=>label?label+'. '+text:text));
   }
  }
  catalogSearchIndex.set(entry.id, fields.filter(Boolean).map(normalizeCatalogSearch));
 }
 return catalogSearchIndex.get(entry.id).some(field=>field.includes(term));
}
