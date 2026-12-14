'use strict';

const advancedHeading = /^(Cursed Technique Reversal|Reversal|Maximum Technique|Maximum|Domain Expansion)(?:\s+[-—–]\s*([^:]+)|-\s+([^:]+)|\s*\(([^)]+)\))\s*(?::\s*(.*))?$/i;
const extensionHeading = /^Extension\s*[-—–]\s*(.+?)(?:\s*:\s*|\s*[—–]\s+|-\s+)(.+)$/i;
const weaknessHeading = /^Primary weakness(?:es)?\s*:\s*(.*)$/i;
const labeledApplication = /^([^:\n.!?]{2,65}):\s+(.+)$/;
const listItem = /^[•●]\s*\u200b?\s*|^[-*]\s+/;
const sectionKinds = ['Cursed Technique Reversal', 'Maximum Technique', 'Domain Expansion'];

const condensedAbilities = {
 "1-5": {"base": "Shape, move, and create clouds from moisture in the air. You can change their density, temperature, pressure, and electrical charge. Infused clouds let you sense major disturbances through them. You can ride a dense cloud, bring one down as fog, or form storm cells that bring wind, hail, rain, and lightning. Large effects take substantial cursed energy, especially in dry air.", "extensionRevisions": {"Thunderhead": "Build up charge in a cloud you control, then release it as a targeted lightning strike."}, "powers": {"Cursed Technique Reversal": ["Disperse atmospheric moisture to clear fog and clouds or stop precipitation. You can dry out materials, but you can’t fatally dehydrate a living target."], "Maximum Technique": ["Make one cloud dense while keeping it freely shapeable. You decide what it feels solid to, so an ally could pass through while an enemy or a projectile hits a wall."], "Domain Expansion": ["Your Domain is a black sky over a sea of clouds. All the air inside counts as cloud matter you control, even if it was dry. Divine Thunder strikes at the target’s location without having to travel from a cloud."]}},
 "1-4": {"base": "Increase or decrease gravity acting on your body without changing your mass. Lower gravity lets you jump farther and fall more slowly. Higher gravity makes you harder to knock back, speeds up your descent, and makes it harder to move. You can switch between them in midair, but you can’t fly or change someone else’s gravity.", "powers": {"Cursed Technique Reversal": ["Alter the gravitational force your body exerts on objects touching you."], "Maximum Technique": ["Push your personal gravity above or below its normal safe range for about 30 seconds. Once you choose a setting, it holds until Terminal ends."], "Domain Expansion": ["Your Domain is filled with floating rocks and broken structures. You can choose which way gravity pulls you, including toward walls, ceilings, and floating platforms. Everyone else keeps normal gravity. No sure-hit."]}},
 "1-3": {"base": "Touch inorganic material to shape it into armor or a smaller piece of equipment fitted to your body. You can wear several materials at once, and each keeps its weight and physical properties. If you touch an incoming inorganic object in time, you can incorporate part of it into your armor. You only have the mass and quality of material you can get your hands on.", "extensionRevisions": {"Layering": "Wear separate materials in layers, such as rigid metal over shock-absorbing rubber. Each layer keeps its own properties."}, "powers": {"Cursed Technique Reversal": ["Touch inorganic equipment someone else is holding or wearing to break it down into its raw materials."], "Maximum Technique": ["Temporarily fuse several materials you touch into one cursed material. Choose which existing properties it inherits from its ingredients."], "Domain Expansion": ["Your Domain is a workshop stocked with inorganic materials. Its sure-hit treats the materials forming the Domain as if you were touching them, so you can use them to make armor from anywhere inside."]}},
 "1-2": {"base": "Choose a point on the ground and rotate the terrain around it without breaking it apart. You control the direction and speed. Everyone and everything carried by the ground gets tougher as it spins faster, including your opponents. You can accelerate the spin to throw someone outward or reverse it to disrupt their footing. You need usable terrain.", "extensionRevisions": {"Carousel": "Spin a small platform beneath your feet to reposition at close range."}, "powers": {"Cursed Technique Reversal": ["Create a circular zone that resists rotation. Wheels lock, spinning projectiles lose their spin, and twisting takes more effort. Straight-line movement is unaffected."], "Maximum Technique": ["Store momentum as a circle spins. Stop it to transfer the stored rotation into one object touching the ground, making it spin violently or launching it. The longer the circle spins, the more momentum it stores."], "Domain Expansion": ["Your Domain replaces the battlefield with dozens of concentric stone rings. You control each ring separately, and everything carried by a ring gains the usual reinforcement while it spins. No sure-hit."]}},
 "1-254": {"extensions": [{"name": "Bubble Bridge", "text": "Forms a flexible walkway that supports one or two people."}, {"name": "Foam Cushion", "text": "Layers bubbles under a falling target. Successive layers burst to absorb the impact."}, {"name": "Bubble Steps", "text": "Forms temporary platforms in the air. Each briefly supports the user before collapsing under sustained weight."}]},
 "1-172": {"powers": {"Domain Expansion": ["The Domain resembles a pristine white room. It has no sure-hit.", "The user can adjust the outgoing physical influence of each point on their body independently, from normal interaction down to nearly zero."]}, "base": "Reduce how strongly your body affects matter, from normal contact to almost no force. You remain solid."},
 "2-64": {"powers": {"Cursed Technique Reversal": ["For up to six seconds, the user takes about twice as much physical damage. Invulnerability and Intangibility recharge together at about four times their usual rate, fully recovering in roughly 1.5 seconds."], "Maximum Technique": ["For 12 seconds, the user is intangible to anything they choose to pass through and invulnerable during physical contact they permit. Both states enter their full six-second recharge when the Maximum ends."]}},
 "3-53": {"powers": {"Cursed Technique Reversal": ["Two Homunculi from the same fission can merge in about five seconds. The merger restores their parent generation’s intelligence and retains both sets of memories, even where their perspectives differ. Descendants can merge in stages to restore the original pair."], "Domain Expansion": ["No sure-hit. All Homunculi of the user’s current lineage share a network inside the barrier. They can pool and redistribute their finite intelligence and share memories and senses while remaining separate minds.", "Fission takes about one second. Sibling Reunion works on sufficiently related descendants without requiring an exact sibling pair."]}},
 "2-127": {"powers": {"Cursed Technique Reversal": ["Within about 200 meters, the user can launch a marked object toward themselves. It slows just before arrival so they can catch it safely."], "Domain Expansion": ["The Domain resembles a dark firing range filled with suspended, marked objects. It has no true sure-hit.", "Every nonliving object inside counts as marked. The user can launch objects from anywhere in the barrier without touching them, up to about one ton each, and knows their positions, masses, and trajectories."]}},
 "2-109": {"powers": {"Cursed Technique Reversal": ["The user can stop almost instantly without suffering deceleration damage. Higher initial speed produces more stored charge, up to about ten seconds of normal charge. The user can spend it immediately on a new Launch."], "Maximum Technique": ["After charging in place for one uninterrupted minute, the user launches in a straight line at about Mach 10 for up to 20 kilometers. Reinforcement protects them in flight. Impact can tear through major reinforced structures and devastate the immediate area.", "The user must stay still while charging and cannot redirect after launch."], "Domain Expansion": ["The Domain resembles a dark track crossed by glowing lanes.", "Sure-Hit — Clear Line. At launch, the Domain finds the exact straight trajectory to intersect a designated opponent based on their position and motion. The user cannot steer after release.", "Charging is five times faster and reaches the normal 30-second cap after six seconds. The user can stop safely anywhere along a glowing trajectory to launch again."]}},
 "1-199": {"extensions": [{"name": "Undo", "text": "Fires a weaker precision shot that reverses recent damage to a person or object within the rewind window."}, {"name": "Rewind Shot", "text": "Rewinds a struck projectile along its path, potentially to its source. Very small or fast projectiles are harder to hit."}, {"name": "Reset Position", "text": "Returns a struck target to where they were several seconds ago while leaving their physical condition largely as it was."}]},
 "2-171": {"powers": {"Maximum Technique": ["For five minutes, Impact Reserve expands and absorbs up to about 95% of kinetic energy within its output ceiling. Each significant hit automatically spends some of that energy on an adaptation suited to the threat, such as armor, anchors, control surfaces, or extra limbs.", "With enough energy, the user can reach about 15 feet and several tons and use multiple adaptations at once. Hits above the absorption ceiling can still injure or kill them."]}},
 "3-13": {"powers": {"Domain Expansion": ["Sure-Hit — Every Point Connects. The user can instantly form portals up to about 20 meters across on any Domain material, including debris or freestanding rings.", "The user can reconnect portals instantly and senses the whole network and everything passing through it. Anything that crosses a portal must follow its current connection."]}},
 "1-287": {"extensions": [{"name": "Object Lock", "text": "Locks a touched nonliving object of up to about 10 tons in place."}, {"name": "Mutual Contact", "text": "The user can lock and protect themselves by touching a separate solid object. They cannot break contact voluntarily until they deactivate the technique."}]},
 "2-220": {"powers": {"Domain Expansion": ["Sure-Hit — Open Circuit. Power State can access anyone’s innate technique while they remain in the Domain, even when their technique is inactive.", "The user immediately learns each technique’s basic rules, can keep up to twelve synchronized, and can switch freely. Domain Expansions, personal experience, CE reserves, and unique physical traits do not transfer.", "The user remains a glowing, largely motionless figure and can act only through cursed techniques."]}},
 "2-238": {"powers": {"Domain Expansion": ["Sure-Hit — Living Stock. The barrier forms a dense forest and connects all plant life inside to Verdant Form. The forest is part of the Domain.", "The user can absorb vegetation anywhere in the barrier without touching it, replacing damaged tissue with an equivalent mass. They can also move their biomass through connected vegetation and emerge elsewhere.", "Regeneration consumes the forest’s vegetation. Enough damage can exhaust the available biomass."], "Maximum Technique": ["For five minutes, absorb vegetation within about 300 meters through direct contact or connected plant structures. You can grow to about 50 feet tall and tens of tons, lift roughly 100 tons, extend limbs about 50 meters, and shift quickly between humanoid and quadrupedal forms.", "Absorbed biomass replaces damaged tissue as long as vegetation is available. Damage that outpaces regeneration can still kill you. Shed enough biomass to return below 20 feet when the Maximum ends."]}},
 "3-8": {"powers": {"Cursed Technique Reversal": ["For about a minute, the user suppresses misleading labels, disguises, biases, and supernatural categorization effects for one visible target. They must still determine the target’s actual nature themselves."], "Maximum Technique": ["For five minutes, the user can maintain up to 100 classifications without overload. The technique arranges them in a hierarchy and highlights the labels relevant to the user’s focus. Recalibration drops from five seconds to about half a second."], "Domain Expansion": ["Sure-Hit — Known Classification. Everything inside counts as visible to Eye of Distinction, even through walls, darkness, or concealed presence.", "The user can maintain virtually unlimited classifications. The Domain surfaces only relevant results and can sort targets into multiple categories, such as injury severity or speed bands.", "The user must supply the categories. The Domain can identify which technique classifications apply, but it cannot answer an open-ended question about what a technique does."]}},
 "2-248": {"powers": {"Domain Expansion": ["Sure-Hit — Unseen Perspective. The user can make virtually unlimited ghost copies anywhere inside the barrier. About 100 can reason independently on complex tasks at once, and all share their observations instantly.", "Ordinary concealment cannot hide anything a ghost could physically or supernaturally observe. The ghosts can interact with the user’s body, with their combined force capped at about ten times the user’s normal strength."]}},
 "2-177": {"powers": {"Cursed Technique Reversal": ["On touch, the user stops a target and stores its kinetic energy at that position. When the target moves far enough from that point, the energy releases in a direction chosen when the effect was applied. Stored energy dissipates after about ten minutes."]}, "base": "Control movement, acceleration, and momentum transfer between you and anything you touch."},
 "2-1": {"powers": {"Cursed Technique Reversal": ["On touching a nonliving object, the user can destroy part of its mass to cancel their own momentum. Sacrificing more mass cancels more velocity."], "Maximum Technique": ["The user touches a continuous nonliving mass and consumes up to about 1,000 tons instantly to power one launch. At full strength they travel at hypersonic speed and can cross kilometers in seconds.", "The technique protects against launch forces. Surviving impact requires Mass Arrest, a safe landing, or exceptional reinforcement."], "Domain Expansion": ["The Domain resembles a black road bordered by structures that crumble as the user moves.", "Sure-Hit — Sacrificial Ground. Nonliving terrain and structures count as touched from anywhere inside. The user can consume them to launch and chain sacrifices for continuous changes of direction.", "Opponents and their bodies are exempt. Nonliving equipment can be sacrificed if it fails to resist with CE."]}},
 "3-37": {"powers": {"Maximum Technique": ["For five minutes, the user rapidly regenerates and burns biomass as fuel and can consume accumulated mutations faster. Flight reaches Mach 10, with straight-line bursts near Mach 15 and enough reinforcement and reactions to handle the acceleration.", "Standard shots can destroy buildings, sustained beams can cut through large structures, and concentrated blasts can devastate several city blocks.", "Running out of CE ends the cycle immediately. Normal regeneration resumes afterward, leaving any tissue deficit or excess."]}},
 "3-4": {"powers": {"Cursed Technique Reversal": ["The user or a target they touch can partially enter four-dimensional space for about five seconds. Other targets are limited to about human size.", "The extra direction of movement lets the user bypass sealed three-dimensional barriers. The technique provides enough spatial intuition to navigate without fully perceiving four-dimensional space."]}},
 "2-245": {"powers": {"Domain Expansion": ["Sure-Hit — Already Touching. An ultrathin layer of Quicksilver coats every interior surface and nonliving structure. Anything touching a coated surface is immediately detected through pressure and vibration.", "Quicksilver can emerge from any coated surface. Its total volume stays finite, but the user can redistribute the metal instantly. The sure-hit supplies contact and detection. Injury and restraint require a separate action."]}, "base": "Control a permanent sphere six feet across of cursed liquid metal containing about 3,000 cubic feet of fluid. Your control determines its effective weight and inertia."},
 "2-192": {"powers": {"Maximum Technique": ["For one hour, any deliberate touch by the original user converts a target. Original conversions last 24 hours. Generations one through five last six hours, one hour, ten minutes, one minute, and ten seconds respectively.", "Every new duplicate inherits the original user’s current goals at the moment it is created, regardless of the converter’s priorities."], "Domain Expansion": ["The Domain resembles an ordinary crowd in which everyone has the user’s face.", "Sure-Hit — Identity Crisis. Every other living human becomes an independent first-generation copy that can spread Self Epidemic. The transformation lasts about one hour even if the Domain ends.", "While the Domain is active, everyone except the original perceives all copies as equally authentic. CE signatures, behavior, physical identifiers, and ordinary recognition cannot distinguish the source. The original always recognizes their own body."]}},
 "1-159": {"extensions": [{"name": "Angled Deflector", "text": "Creates angled fields that redirect projectiles, charging targets, falling debris, or the user."}, {"name": "Skybridge", "text": "Moves horizontal fields under the user’s feet, carrying them through the air at about 100 mph."}, {"name": "Launchpad", "text": "Accelerates a field beneath the user, then dismisses it to launch them. Other fields can catch or redirect them midflight."}]},
 "2-212": {"powers": {"Domain Expansion": ["Sure-Hit — Complete Analysis. The user instantly understands the construction, activation, CE pathways, limits, and reproducible parts of every cursed tool inside. They can tell which properties are impossible to reproduce and which require further knowledge or resources.", "The user can make prototypes from the Domain in seconds, within their current knowledge. Prototypes disappear when the barrier ends."]}, "base": "Intuit how cursed tools work and how to design and craft them. Studying existing tools helps you develop new designs."},
 "2-185": {"powers": {"Domain Expansion": ["A featureless city populated by copies of the user.", "Sure-Hit — I Am Everywhere. The user makes duplicates instantly in any viable, unoccupied spot inside the barrier. CE consumption limits them to about 1,000 bodies. Bodies share what they perceive in real time.", "Once per body, a fatal hit can erase that incarnation and transfer the continuity of its action to another existing body."]}},
 "2-242": {"powers": {"Domain Expansion": ["Sure-Hit — No Stable Ground. The user senses and controls all geological material inside the barrier and can reshape it throughout the Domain simultaneously.", "Stone and earth automatically react to each target’s position. The terrain can intercept movement, open pits, raise walls along escape routes, and close tunnels around underground targets."]}, "base": "Precisely control and reshape earth, sand, stone, and natural minerals within about one kilometer. You can control multiple areas at once. The technique has no ranged attack mode."},
 "2-184": {"powers": {"Domain Expansion": ["A dark fortress links its occupants to the Citadel by glowing neural cords.", "Sure-Hit — You Are a Limb. All humans and animals inside are automatically connected to Neural Dominion. The user can intercept and replace signals as they occur, bypassing range, detection, and individual setup. Ordinary beings are fully controllable. Sorcerers can resist imposed commands with CE.", "The user can replace or suppress movement, redirect senses, and interfere with the physical actions required to activate techniques. Cursed spirits connect through their CE pathways, though particularly powerful spirits can resist full control.", "The Domain improves control over nearby electronics without revealing software or stored data. The user remains immobile at the center until the barrier ends."]}},
 "2-193": {"powers": {"Maximum Technique": ["For five minutes, the user can sustain about Mach 10 in flight with better acceleration and maneuverability. Their strengthened atmospheric envelope helps contain the impact on their surroundings.", "Durability increases about tenfold, processing speed reaches roughly 100 times normal, and sensory memories are nearly perfect. The user can distinguish individual emotional presences within about five kilometers. Lifting strength stays close to normal."], "Domain Expansion": ["The Domain resembles an open sky above a reflective surface. Living beings appear as emotional auras.", "Sure-Hit — Open Heart. The user continuously reads the exact emotions of every living target, bypassing ordinary concealment. Defenses specific to Domain sure-hits still apply.", "The user processes information about 100 times faster and can instantly accelerate to Mach 5 or change direction in flight. Impacts still carry real momentum."], "Cursed Technique Reversal": ["For up to about one minute, your durability drops to the level of an ordinarily reinforced sorcerer. You process information about fifty times faster and retain nearly perfect memories of the interval. You can distinguish subtle emotions and track hundreds of emotional signatures within roughly one kilometer.", "You can still fly at normal speeds, with less protection against impacts."]}},
 "3-12": {"powers": {"Domain Expansion": ["Sure-Hit — Accepted Reality. Each target experiences a coherent illusion chosen by the user. The user can maintain a different reality for each target and decide whether they perceive the barrier as a separate space.", "The Domain reconciles sight, hearing, touch, balance, body awareness, pain, and spatial perception with the target’s movements. Physical conditions stay real. A target who genuinely realizes the illusion is false breaks it for themselves."]}},
 "2-247": {"powers": {"Domain Expansion": ["A black sky fills with moving lines of light.", "Sure-Hit — No Straight Lines. Once fired, a designated laser can emerge from any point or angle, bending, reversing, or splitting at light speed until it reaches the target. The sure-hit guarantees the trajectory. Domain defenses, strong barriers, and nullification can still intercept the beam.", "The user can fly throughout the barrier and accelerate almost instantly to Mach 5."]}},
 "2-23": {"powers": {"Maximum Technique": ["For about five minutes, a touched awakened sorcerer gains exceptional mastery of their innate technique. They intuit its viable extensions, use CE efficiently, and can perform any Reversal, Maximum, or Domain their technique and personal potential can support. Existing requirements, such as the CE reserves needed for a Domain, still apply.", "The mastery fades when the effect ends. The recipient remembers using it and can build on that experience through training."], "Cursed Technique Reversal": ["Maintain contact for about ten seconds to put someone’s innate technique into dormancy. They keep their memories and CE but cannot activate the technique.", "Dormancy usually lasts several days and can last weeks or indefinitely against much weaker targets. You can end it immediately. Powerful sorcerers can gradually reawaken their technique through sustained practice."]}},
 "2-179": {"powers": {"Cursed Technique Reversal": ["Transfer progress between two equipped techniques. The donor immediately returns to its starting state, and the recipient gains less progress than the donor loses. Higher development takes progressively more progress."], "Maximum Technique": ["For five minutes, the loadout cap rises to twelve. The user adds up to nine high-output techniques from the library while keeping the development of their existing techniques.", "CE use rises sharply, and combining techniques takes concentration. When the Maximum ends, the extra slots disappear and their techniques return to the library at starting strength."], "Domain Expansion": ["A circular sanctuary holds a throne for every technique in Pantheon’s library. The equipped techniques occupy illuminated seats near the center.", "Sure-Hit — Every God Has Its Hour. Every technique in the library is fully developed inside the Domain. The user can equip three at once and swap any slot in about one second, as often as needed.", "The sure-hit analyzes any cursed technique used inside, revealing its observable rules, activation conditions, targeting, and interactions. It can find a response in its own library without copying the observed technique.", "When the Domain ends, the original loadout returns at its former strength. Temporary selections lose their Domain-granted development."]}, "base": "Choose techniques from a generated library. You can normally equip three at once, and equipping one takes about ten seconds of uninterrupted concentration."},
 "2-20": {"extensionRevisions": {"Focused Sense": "Focus on one plant or a small patch to sense fine contact, subtle vibrations, and approximate weight distribution. You gain no sight or hearing through it."}},
 "2-3": {"base": "Repair injuries by touching and absorbing nonliving material. It becomes a permanent, functional replacement that retains its mundane physical properties."},
 "3-45": {"base": "Touch a living target to raise, lower, or temporarily halt production and release of hormones their body can make."},
 "1-71": {"base": "Mark up to four people by touch, counting yourself if marked. They can hover and steer their own flight at up to about 50 km/h. The technique compensates for acceleration. Reaction speed and durability stay the same."},
 "2-135": {"base": "Your strength and durability rise as your injuries bring you closer to physical destruction. The boost tracks your current condition."},
 "2-170": {"base": "Create a field around yourself with a radius of about 10 meters. Set it to Dampening or Acceleration to change how movement translates into inertia. You can regulate your own body independently."},
 "2-31": {"extensionRevisions": {"Partial Reflection": "Reverse one component of an object’s velocity while leaving the rest of its motion intact."}},
 "2-96": {"base": "Up to five living targets you can see within about 100 meters begin to doubt their judgment. Doubt is noticeable after about one second, causes significant hesitation after five, and becomes severe after fifteen. It fades over about 30 seconds once sight is lost. Reflexes remain largely intact."},
 "1-176": {"base": "You get subtle hunches about where to go or when to leave or stay, guiding you toward personally meaningful events. You don’t see what will happen."},
 "2-176": {"powers": {"Cursed Technique Reversal": ["Temporarily remove one visually identifiable subject from your own sight. This can filter glare, clutter, or a recognizable obstruction, but it cannot reveal information your eyes could not normally see."]}},
 "1-305": {"base": "Apply minor telekinetic torque to joints, hinges, pivots, and other articulated connections."},
 "2-94": {"base": "Permanently change the supernatural properties of your blood. The changes persist after it leaves your body."},
 "3-20": {"base": "Watch someone perform a task to temporarily imitate how their nervous system performs it. This works on observable processes and grants neither their knowledge nor their supernatural abilities."},
 "1-1": {"extensionRevisions": {"Cruise Control": "Plan a movement sequence before you accelerate. Breakneck carries it out at up to about 750 mph, with almost no room to change course once you start."}, "base": "You can run at extreme speeds by forcing cursed energy through your muscles and nerves. You can still make decisions at about 150 mph, but close to 500 mph your body moves faster than you can think. Slowing down gives you time to decide what to do next. Breakneck gives you no extra durability.", "powers": {"Cursed Technique Reversal": ["Your thoughts speed up while your body moves at its normal speed. You can take in more and decide what to do sooner, but your physical reactions stay the same."], "Maximum Technique": ["Plan up to five seconds of movement, then let Breakneck execute it at up to Mach 2.5. Once you start, you cannot cancel the sprint."], "Domain Expansion": ["Your Domain is a branching racetrack of ramps, walls, corners, and elevated lanes. Choose a route and let Breakneck handle basic navigation and footing. You can run at about Mach 1.2 without overwhelming your mind."]}},
 "3-39": {"base": "Extract carbon from your body or nearby material and form attached structures such as graphite, carbon fiber, or diamond. You instinctively know how to shape them for use."},
 "1-245": {"extensionRevisions": {"Piecework": "Control dozens of detached parts at once. Detailed movements take more attention as the number rises. Simple standing orders take little attention."}},
 "2-188": {"base": "See random possible futures from a few seconds to about six hours ahead."},
 "2-194": {"base": "Create a field that makes living targets increasingly unwilling to approach or stay near a chosen area."},
 "2-160": {"powers": {"Cursed Technique Reversal": ["Delay the effects of changes to your body for up to ten seconds. Wounds, poison, and other postponed effects all take hold at once when the timer expires."]}},
 "1-223": {"base": "Fire brief blasts from your hands that reflect projectiles at new angles. The blasts deal little damage on their own."},
 "2-46": {"base": "Become an exact physical duplicate of a person or nonliving object you directly perceive within about 20 meters."},
 "2-85": {"base": "Generate jets of CE for high-speed flight or short bursts of thrust. The jets lightly reinforce you in flight and let you lift about two tons."},
 "2-252": {"powers": {"Domain Expansion": ["Sure-Hit — Answer Me. Every conscious target hears and understands questions the user deliberately asks, even through barriers or without ordinary hearing. Anyone the question applies to must answer.", "Targets cannot recognize the questioning as supernatural while the Domain lasts. The user can tell a sincere answer, a deliberate lie, and genuine uncertainty apart."]}},
 "2-241": {"powers": {"Domain Expansion": ["Sure-Hit — Fair Trade. The Domain reveals the mass, composition, location, and ownership of everything inside. The user can swap places instantly with an equal nonliving mass at any distance within the barrier.", "Known objects touching the user can be included or excluded without preparation. Exchanges can be repeated almost immediately. Living opponents can be transported under the normal resistance rules and cannot serve as automatic counterweights."]}},
 "1-201": {"base": "Make material ignite at the point you touch it."},
 "2-139": {"base": "Fire concussive CE blasts, mainly from your hands. Each blast pushes you back with equal force, which you can use to move or fly."},
 "3-15": {"powers": {"Domain Expansion": ["Sure-Hit — Perfect Maintenance. Every surviving worker inside stays in contact with the user, even outside their body. Deployed workers are limited by their size and repair unfamiliar bodies less efficiently.", "Workers inside the user know exactly where repairs are needed. Deployed workers can find their way back while the barrier lasts. Any workers still outside lose contact when it ends and may be permanently lost."]}},
 "2-207": {"base": "An electromagnetic field hugs your body. It acts as armor and reinforces your movements like extra muscle."},
 "2-59": {"base": "Suppress the innate techniques of chosen sorcerers within about 20 meters. Each second of suppression gives you one second of later use of that technique."},
 "2-50": {"base": "Teleport nonliving objects between points within a sphere around you. You can move about one ton at a time. Larger structures must already be in separate pieces. Worn, implanted, or firmly held objects usually require winning an output contest."},
 "2-5": {"base": "Control existing liquid water. Small volumes can be moved with near-surgical precision, while thousands of gallons can only be moved in broad strokes."},
 "3-25": {"base": "Touch a nonliving object to teleport as dozens of temporary copies of it scatter at high speed."},
 "1-21": {"extensionRevisions": {"Living Seam": "Touch both exposed surfaces to fuse part of a living target to an object. CE reinforcement can resist or slow extensive fusion."}},
 "1-273": {"extensionRevisions": {"Cornering": "While already moving, use telekinesis to redirect your momentum, turn more sharply, cushion landings, or push off nearby surfaces. It provides little acceleration from rest."}},
 "1-64": {"extensionRevisions": {"Pocket Arsenal": "Held equipment shrinks with you. Release it from the technique to restore its size when there is enough room."}},
 "2-229": {"base": "Project invisible telekinetic hooks and cables that pull one or both hooked ends toward each other.", "powers": {"Cursed Technique Reversal": ["A hooked line pushes its two endpoints apart with about as much force as Towline normally pulls them together. The eight-hook limit still applies."]}},
 "2-154": {"base": "Request an item to conjure the mundane object best suited to your goal and current equipment. It appears within reach in about one second. Up to three can exist indefinitely, each weighing up to about 500 kilograms or measuring up to three meters across."},
 "2-251": {"powers": {"Domain Expansion": ["Sure-Hit — Recent Use. Every innate technique used inside leaves a full-strength imprint that lasts until the barrier ends. The user recognizes available imprints immediately and switches between them without the normal one-second wait.", "The Domain also retains techniques used in that area during the previous hour, even if their users left. Older imprints have their usual age-based strength."]}},
 "1-214": {"base": "Transform your body into functional inorganic structures, such as machinery, vehicles, or furniture."},
 "2-166": {"base": "Combine individual traits from real animals on your own body."},
 "2-178": {"powers": {"Maximum Technique": ["For up to five minutes, draw free water from about one kilometer away and exceed the normal 50-ton cap. With enough ambient water, you can form a body weighing hundreds or thousands of tons.", "Your mass can switch between liquid and gel to flow around attacks or solidify for offense and defense. The technique supplies no water of its own."]}},
 "2-165": {"base": "Touch a living target to give them a task and a deadline. Success grants them a random temporary benefit. Failure gives them a random temporary penalty."},
 "2-98": {"base": "Change gravity’s direction and strength within 50 meters of you."},
 "2-77": {"base": "Control one living target’s voluntary movements and search what they know. Your bare skin must stay in contact, even through the target’s clothes. They cannot override your commands, and their CE powers any jujutsu you make them use."},
 "3-32": {"base": "Create an inner world populated by independent copies of other minds. Each copy retains the original’s personality, memories, knowledge, skills, and habits from when you recorded it."},
 "2-130": {"base": "Become living putty with no fixed organs or vital points. Reshape your mass, cling to surfaces, stretch limbs about 30 meters, or launch yourself about 100 meters. Blunt hits and punctures are usually ineffective, but the material can be cut or destroyed."},
 "2-25": {"base": "Enter a solid object at the point you touch and immediately emerge elsewhere on the same continuous object."},
 "2-167": {"base": "Remotely edit one rule of another person’s innate technique while preserving its core effect."},
 "2-17": {"base": "Mentally command rodents across a wide area. Thousands can follow broad commands at once and retain their natural abilities."},
 "1-310": {"base": "Transform into a smooth, limbless sphere about eight feet across and five tons in weight. You move by rolling and have no exposed organs."},
 "2-19": {"base": "Create an implosion at a point you see within about 300 meters. It usually has a five-meter radius. You can adjust the affected area to about 30 centimeters to 15 meters across. Compression is strongest at the center."},
 "3-35": {"powers": {"Domain Expansion": ["Sure-Hit — Sleep. Living conscious targets fall asleep and enter a shared dream unless protected by an anti-Domain technique. Their bodies stay inside the barrier.", "Dream identities affect physical bodies within seconds and can shift innate techniques almost immediately. The user controls the dream environment and can influence how targets see themselves. Identity cannot be rewritten directly.", "Targets awaken when the Domain ends. Changes last minutes to hours, depending on how much the target’s dream identity changed."]}},
 "3-23": {"powers": {"Domain Expansion": ["Sure-Hit — Unwanted Gift. Every human other than the user receives a random high-output technique, bypassing the five-recipient limit. The user immediately knows who received each technique and how it works.", "The usual 24-hour grace period elapses in about five minutes inside. Cannibalization then proceeds at its normal rate. Leaving the Domain restores the normal clock while preserving the fraction of the grace period already spent."]}},
 "2-182": {"base": "Set persistent gravity traps in chosen areas. A trap stays mostly dormant until matter enters, then uses gravity to capture, crush, redirect, or cut it."},
 "2-87": {"base": "Passively keep your body alive despite deterioration. You can extend the effect to someone else while touching them. Injuries remain."},
 "2-121": {"base": "Set one fixed teleportation anchor. You can instantly travel between it and your departure point at any distance. Returning to the anchor from somewhere new replaces the old departure point."},
 "2-202": {"powers": {"Maximum Technique": ["For five minutes, attract loose material within about 200 meters and exceed the normal 20-ton cap. With enough debris, you can assemble a body tens of meters tall and hundreds of tons in weight.", "The putty core grows connective tissue to move the shell. The gathered materials keep their usual durability. When the Maximum ends, you have about 30 seconds to choose what to keep before excess mass falls away."]}},
 "1-34": {"extensionRevisions": {"Muscular Overdrive": "Remove muscular limits and reinforce your tendons, joints, and skeleton to support the added strength. Prolonged use damages tissue faster than you can maintain it."}},
 "1-256": {"extensionRevisions": {"Brand": "Concentrate the burning layer on one body part to make it more destructive.", "Corona": "Extend the burning layer about 10 centimeters beyond your skin at a substantially higher CE cost."}},
 "3-36": {"powers": {"Domain Expansion": ["Sure-Hit — Inspiration. Conscious targets enter the strongest sustainable state of Inspiration. The user controls how much of each target’s attention it occupies.", "Affected sorcerers can immediately perform imagined applications their innate technique can actually support. Their CE reserves stay the same.", "The applications are lost when the Domain ends. Sorcerers remember what they did and can develop the skill normally."]}},
 "2-175": {"powers": {"Domain Expansion": ["Lights hang throughout a dark barrier.", "Sure-Hit — Everywhere Is Illuminated. The user can fire from any point inside and always has an unobstructed firing line to each target. Defenses can still stop the beams.", "The user can maintain hundreds of moving firing points, curve attacks through the barrier, and combine beams into stronger barrages."]}},
 "3-47": {"base": "Sense who holds each innate technique within about 100 meters. You can transfer up to 20 techniques among people in range. Transfers normally take about one second and need neither touch nor consent. Strong resistance can delay or stop a transfer."},
 "2-199": {"powers": {"Maximum Technique": ["Once per fight, spend about 30 seconds and a large amount of CE to form a sphere about 30 meters across. It moves at about 10 mph and pulverizes ordinary structures as it passes.", "You can sustain it for about one kilometer of travel or detonate it yourself. The blast is about 500 meters across, with the greatest damage near the center."]}},
 "1-269": {"base": "Control the voluntary movements of sleeping or naturally unconscious humans you can see directly. You can coordinate any number in broad strokes. Detailed actions require individual attention. Their practiced physical skills remain available, while their memories stay private."},
 "1-226": {"base": "Divide a fixed body mass among up to 64 bears sharing one mind, senses, and CE reserve. One bear stands about 30 feet tall, or two equal bears stand about 20 feet tall each."},
 "2-236": {"powers": {"Domain Expansion": ["Sure-Hit — False Past. For each other conscious target, the user chooses a plausible past event involving themselves to change. The target remembers the smallest alternate history that produces the intended misunderstanding.", "The present and the target’s senses stay the same. The user perceives the true history and every false history they imposed."]}},
 "2-226": {"base": "Your body becomes a landscape of soil, stone, water, and plants. It spreads to about 20 meters in ten seconds, 100 meters in minutes, and a kilometer in hours. You sense movement across it and control it best within about 100 meters of where you’re focusing.", "powers": {"Domain Expansion": ["Sure-Hit — Native Ground. Everything inside stands on or within the user’s transformed body, a changing landscape under their full conscious control.", "The user can act across the entire landscape at once and senses every physical contact with it. Damage to the terrain injures them."]}},
 "1-237": {"extensionRevisions": {"Selective Transmutation": "Choose how far transmutation spreads from your hand so you can affect only part of a target."}},
 "1-229": {"extensionRevisions": {"Switch": "Swap places with a visible nonliving object. This uses slightly less CE than teleporting both separately and works while the object occupies your destination."}},
 "2-191": {"base": "Temporarily give a nonhuman animal human-level intelligence and a random innate technique. It can deliberately use the technique and communicate as its anatomy allows.", "powers": {"Maximum Technique": ["For one hour, uplift up to about 1,000 eligible animals you choose within about one kilometer, without touching them. Their generated techniques start at moderate strength and are weighted toward high output.", "Every uplifted animal can communicate directly with all the others and remains independently conscious. Choose up to 50 to retain their normal Uplift when the Maximum ends."]}},
 "1-295": {"base": "Fire CE beams that directly change matter between solid, liquid, and gas without heating or cooling it first."},
 "1-157": {"base": "Fly freely with superhuman strength and durability suited to high-speed aerial combat."},
 "2-119": {"base": "Sense a sorcerer’s CE within about 100 meters and concentrate for about one second to engrave their innate technique into a nonliving object you touch. The sorcerer keeps their technique and can remain inactive."},
 "2-164": {"powers": {"Domain Expansion": ["The Domain looks like reality repeated in transparent layers, each showing a different version of the same moment.", "Sure-Hit — Perfect Information. Mirror Universe knows the exact current state of everything inside, including hidden objects, people, CE, active techniques, and ongoing processes.", "The user simulates many possible futures from that state. New decisions immediately update the mirror, replacing futures that can no longer occur. The simulations leave events free to unfold."]}},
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
 const edits = condensedAbilities[entry.id];
 const revisedExtensions = edits?.extensions ?? extensions;
 return {description, extensions:revisedExtensions.map(extension => ({
  ...extension, text:edits?.extensionRevisions?.[extension.name] ?? extension.text
 })), powers};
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

function directTechniqueOpening(entry, text) {
 const prefix = entry.name + ' ';
 if (entry.tool || !text.startsWith(prefix)) return text;
 const effect = text.slice(prefix.length);
 const revised = effect.replace(/^(?:lets the user|allows the user to) /, 'The user can ')
  .replace(/^(?:grants|gives) the user /, 'The user gains ');
 return revised === effect ? text : revised;
}

function quickTechniqueRead(entry, sections) {
 const revised = condensedAbilities[entry.id]?.base;
 if (revised) return revised;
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
 return directTechniqueOpening(entry, read);
}

const dominoDescription = "Domino is a brass-and-steel multitool. Touch objects with it to mark them as stages in a chain reaction, then deliberately set off the first stage. Each stage becomes more likely to trigger the next, and a longer chain puts more force into the final event. A chain of two to four stages is quick to set up, while a longer chain takes preparation. You can split a chain into branches, but they share its boost. The chain stops if its next step becomes impossible. Living beings can set it off or be affected by it, but cannot serve as intermediate stages.";

function toolOverview(entry) {
 if (entry.id==='1-6') return dominoDescription;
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
 if (entry.tool && entry.id==='1-6') return catalogSentences.segment(dominoDescription)[Symbol.iterator]().next().value.segment.trim();
 if (entry.tool && toolQuickReads[entry.id]) return toolQuickReads[entry.id];
 const first = condensedAbilities[entry.id]?.base || conciseCatalogDescriptions[entry.id] || sections.description[0];
 if (!first) return '';
 const text = catalogOpening(entry, first.replace(labeledApplication,'$2'));
 const opening = catalogSentences.segment(text)[Symbol.iterator]().next().value?.segment.trim();
 const sentence = opening && directTechniqueOpening(entry, opening);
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
