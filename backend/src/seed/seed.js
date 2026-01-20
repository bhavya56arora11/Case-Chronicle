require("dotenv").config();
const connectDB = require("../config/db");
const Case = require("../models/case.model");
const Evidence = require("../models/evidence.model");
const Witness = require("../models/witness.model");
const Breakthrough = require("../models/breakthrough.model");
const Solution = require("../models/solution.model");

const MONGO_URI = process.env.MONGO_URI;

const seed = async () => {
  await connectDB(MONGO_URI);

  const caseId = "martha_thomas_1879";

  await Case.findByIdAndUpdate(
    caseId,
    {
      _id: caseId,
      title: "The Thames Horror",
      description:
        "March 1879, Richmond-upon-Thames. A bargeman discovers dismembered human remains floating in the Thames. The body has been deliberately mutilated to prevent identification. Your mission: identify the victim and find the killer.",
      location: "Richmond-upon-Thames, London",
      date: "March 1879",
      difficulty: "intermediate",
      estimatedTimeMinutes: 90,
      totalLevels: 5,
      sensitivity: "high",
      tags: ["historical", "murder", "victorian", "forensic"],
      theme: {
        primaryColor: "#f59e0b",
        accentColor: "#ea580c",
        era: "Victorian (1879)",
        bgStyle: "from-slate-950 via-slate-900 to-slate-950",
      },
      timesPlayed: 0,
      averageSolveTime: null,
      solveRate: 0,
    },
    { upsert: true }
  );

  console.log("✓ Case created");

  // ============================================
  // 2. EVIDENCE (27 pieces across 5 levels)
  // ============================================
  const evidences = [
    // ====================================
    // LEVEL 1: FORENSIC INVESTIGATION (7 pieces)
    // Opening: Examine the remains, identify victim
    // ====================================
    {
      caseId,
      id: "box_in_thames",
      title: "Wooden Box from Thames",
      description: "Heavy wooden box discovered floating near Barnes Bridge. Contains dismembered human remains wrapped in cloth. Box shows signs of being weighted down with stones.",
      type: "physical",
      requiredLevel: 1,
      location: "River Thames, Barnes Bridge",
      relatedTo: ["foot_remains", "wrapping_cloth"],
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "foot_remains",
      title: "Severed Human Foot",
      description: "Female foot found separately in Thames, approximately 500 yards from box. Small size, shows signs of burning attempt. Appears to be same victim.",
      type: "physical",
      requiredLevel: 1,
      location: "River Thames, downstream",
      relatedTo: ["box_in_thames"],
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "forensic_initial_report",
      title: "Initial Forensic Examination",
      description: "Police surgeon's report: Remains show deliberate dismemberment with sharp instruments. Evidence of boiling (skin slippage, tissue damage). Partial burning on extremities. Female victim, approximately 50-60 years old.",
      type: "report",
      requiredLevel: 1,
      location: "Coroner's Office",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "dental_identification",
      title: "Dental Identification Report",
      description: "Dentist examination confirms: dental work and tooth pattern match records of Mrs. Julia Martha Thomas, 55, of 2 Mayfield Cottages, Richmond. Victim identity confirmed.",
      type: "document",
      requiredLevel: 1,
      requiresEvidence: ["forensic_initial_report"],
      location: "Dentist's Office, Richmond",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "wrapping_cloth",
      title: "Distinctive Patterned Cloth",
      description: "High-quality linen cloth used to wrap body parts. Distinctive floral pattern, expensive material. Appears to be household linen rather than industrial wrapping.",
      type: "physical",
      requiredLevel: 1,
      location: "Thames Evidence Room",
      relatedTo: ["box_in_thames"],
      significance: "important",
      isRedHerring: false,
    },
    {
      caseId,
      id: "bargeman_testimony",
      title: "Bargeman's Discovery Account",
      description: "Henry Wheatley (bargeman) testimony: Found box floating near Barnes Bridge morning of March 5th. Initially thought it was lost cargo. Strong smell led him to investigate. Immediately contacted police upon opening.",
      type: "testimony",
      requiredLevel: 1,
      location: "Thames Dock, Barnes",
      significance: "supporting",
      isRedHerring: false,
    },
    {
      caseId,
      id: "cause_of_death_report",
      title: "Medical Opinion: Cause of Death",
      description: "Coroner's verdict: Blunt force trauma to skull, consistent with heavy object (possibly axe or cleaver). Death occurred before dismemberment. This was murder, followed by deliberate concealment.",
      type: "report",
      requiredLevel: 1,
      requiresWitness: ["dr_adams"],
      location: "Coroner's Court",
      significance: "critical",
      isRedHerring: false,
    },

    // ====================================
    // LEVEL 2: MISSING PERSON CONNECTION (6 pieces)
    // Connect body to missing person case
    // ====================================
    {
      caseId,
      id: "missing_person_report",
      title: "Missing Person Report - Julia Martha Thomas",
      description: "Police report filed March 3rd by concerned neighbors. Mrs. Julia Martha Thomas, widow, age 55, residing at 2 Mayfield Cottages, Richmond. Last seen alive March 2nd. Employed a live-in maid, Kate Webster.",
      type: "document",
      requiredLevel: 2,
      requiresBreakthrough: "bt_victim_identified",
      location: "Richmond Police Station",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "investigation_timeline",
      title: "Timeline of Events",
      description: "Compiled timeline: March 2nd (evening) - Last confirmed sighting of Mrs. Thomas. March 3rd - Reported missing by neighbors. March 5th - Body discovered in Thames. 3-day window for murder and disposal.",
      type: "document",
      requiredLevel: 2,
      requiresEvidence: ["missing_person_report", "dental_identification"],
      location: "Police Investigation",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "kate_initial_statement",
      title: "Kate Webster's Initial Statement",
      description: "Statement given March 3rd: Kate Webster (maid) claims Mrs. Thomas left March 3rd for countryside holiday to visit relatives. No specific destination given. Claims mistress gave her permission to manage house in her absence.",
      type: "testimony",
      requiredLevel: 2,
      location: "Police Interview Room",
      relatedTo: ["kate_webster"],
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "household_inventory",
      title: "Missing Belongings Inventory",
      description: "Compiled by relatives: Nearly all of Mrs. Thomas's possessions missing from residence. Jewelry, dresses, furniture, silverware - all gone. House has been systematically emptied.",
      type: "document",
      requiredLevel: 2,
      requiresEvidence: ["missing_person_report"],
      location: "2 Mayfield Cottages",
      significance: "important",
      isRedHerring: false,
    },
    {
      caseId,
      id: "neighbor_testimony_sounds",
      title: "Neighbor Report - Disturbance",
      description: "Mrs. Sarah Ives (next door) testimony: Heard loud thuds, dragging sounds, and what sounded like furniture being moved from Mrs. Thomas's house on evening of March 2nd, approximately 8-10pm. Very unusual.",
      type: "testimony",
      requiredLevel: 2,
      location: "Adjacent Property",
      relatedTo: ["mrs_ives"],
      significance: "important",
      isRedHerring: false,
    },
    {
      caseId,
      id: "cloth_match_report",
      title: "Cloth Match Analysis",
      description: "Fabric analysis confirms: Wrapping cloth from Thames matches distinctive linen pattern from Mrs. Thomas's household inventory. Cloth came from victim's own home.",
      type: "report",
      requiredLevel: 2,
      requiresEvidence: ["wrapping_cloth", "household_inventory"],
      location: "Forensic Laboratory",
      significance: "critical",
      isRedHerring: false,
    },

    // ====================================
    // LEVEL 3: CRIME SCENE (7 pieces)
    // Investigate the house - murder and disposal location
    // ====================================
    {
      caseId,
      id: "bloodstain_stairs",
      title: "Bloodstains on Staircase",
      description: "Significant blood staining on wooden stairs leading from first floor. Attempts made to clean, but stains remain. Pattern suggests body was dragged down stairs after attack upstairs.",
      type: "physical",
      requiredLevel: 3,
      requiresBreakthrough: "bt_timeline_established",
      location: "2 Mayfield Cottages - Staircase",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "copper_pot_evidence",
      title: "Copper Boiling Pot with Residue",
      description: "Large copper pot in kitchen with greasy residue coating interior. Overwhelming foul odor. Chemical analysis reveals organic human tissue residue. This pot was used to boil human remains.",
      type: "physical",
      requiredLevel: 3,
      requiresBreakthrough: "bt_timeline_established",
      location: "Kitchen - 2 Mayfield Cottages",
      relatedTo: ["grease_stains", "coal_ash_evidence"],
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "dismemberment_tools",
      title: "Butcher's Cleaver and Kitchen Knives",
      description: "Set of sharp instruments found in kitchen. Recently cleaned but forensic examination reveals blood traces in handle crevices and blade joints. Tools recently sharpened. Consistent with dismemberment evidence.",
      type: "physical",
      requiredLevel: 3,
      requiresEvidence: ["copper_pot_evidence"],
      location: "Kitchen Drawer",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "coal_ash_evidence",
      title: "Kitchen Fireplace Ash Analysis",
      description: "Fireplace ash contains unusual amount of bone fragments. Laboratory confirms: human bone fragments mixed with coal residue. Bones were burned in this fireplace to destroy evidence.",
      type: "report",
      requiredLevel: 3,
      requiresEvidence: ["copper_pot_evidence"],
      location: "Forensic Laboratory",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "grease_stains",
      title: "Kitchen Floor Grease Stains",
      description: "Extensive grease staining on kitchen floorboards, concentrated around copper pot area. Forensic analysis: consistent with rendered human fat. Stains are recent (within past week).",
      type: "physical",
      requiredLevel: 3,
      location: "Kitchen Floor",
      relatedTo: ["copper_pot_evidence"],
      significance: "important",
      isRedHerring: false,
    },
    {
      caseId,
      id: "neighbor_smell_complaints",
      title: "Multiple Neighbor Complaints - Foul Odor",
      description: "Canvass of neighborhood reveals: Multiple residents complained of terrible, overwhelming smell coming from Mrs. Thomas's chimney March 3-4th. Described as 'like burning meat, but worse.'",
      type: "testimony",
      requiredLevel: 3,
      location: "Neighborhood Canvass",
      significance: "supporting",
      isRedHerring: false,
    },
    {
      caseId,
      id: "forensic_pot_match",
      title: "Forensic Match: Pot to Remains",
      description: "Laboratory comparison confirms: Organic residue from kitchen copper pot chemically matches tissue samples from Thames remains. The victim's body was boiled in this pot.",
      type: "report",
      requiredLevel: 3,
      requiresEvidence: ["copper_pot_evidence", "box_in_thames"],
      location: "Forensic Laboratory",
      significance: "critical",
      isRedHerring: false,
    },

    // ====================================
    // LEVEL 4: PROFITEERING (5 pieces)
    // Following the stolen goods trail
    // ====================================
    {
      caseId,
      id: "furniture_sale_receipt",
      title: "Furniture Sales Receipt",
      description: "Receipt from Rising Sun Public House: Kate Webster sold various furniture items belonging to Mrs. Thomas to landlord John Church on March 6th for £18. Kate claimed mistress was moving away and wanted items sold.",
      type: "document",
      requiredLevel: 4,
      requiresBreakthrough: "bt_disposal_confirmed",
      requiresWitness: ["kate_webster"],
      location: "Rising Sun Pub",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "jewelry_pawn_evidence",
      title: "Pawn Shop Receipts - Multiple Locations",
      description: "Pawn tickets from three different Richmond shops. Kate Webster pawned Mrs. Thomas's jewelry under various false names March 6-8th. Total value: approximately £25. Jewelry positively identified by family.",
      type: "document",
      requiredLevel: 4,
      requiresWitness: ["john_church"],
      location: "Various Pawn Shops",
      relatedTo: ["household_inventory"],
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "victims_clothing_worn",
      title: "Multiple Sightings - Kate Wearing Victim's Dress",
      description: "Testimony from multiple witnesses: Kate Webster seen wearing Mrs. Thomas's distinctive silk dress and jewelry around Richmond March 5-7th. She made no attempt to hide this.",
      type: "testimony",
      requiredLevel: 4,
      location: "Various Locations",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "forged_authorization",
      title: "Forged Authorization Letter",
      description: "Letter allegedly from Mrs. Thomas authorizing Kate to sell belongings. Handwriting analysis proves forgery. Kate attempted to create paper trail to legitimize thefts.",
      type: "document",
      requiredLevel: 4,
      location: "Police Evidence",
      significance: "important",
      isRedHerring: false,
    },
    {
      caseId,
      id: "pub_patron_statements",
      title: "Pub Patron Witness Statements",
      description: "Multiple patrons at Rising Sun recall Kate Webster selling furniture, acting nervous when questioned about Mrs. Thomas. One patron remarked Kate was wearing 'clothes too fine for a maid.'",
      type: "testimony",
      requiredLevel: 4,
      location: "Rising Sun Pub",
      relatedTo: ["john_church"],
      significance: "supporting",
      isRedHerring: false,
    },

    // ====================================
    // LEVEL 5: FINAL EVIDENCE (4 pieces + 2 red herrings)
    // Building the complete case
    // ====================================
    {
      caseId,
      id: "murder_weapon",
      title: "Heavy Chopping Axe",
      description: "Axe found hidden in garden shed behind house. Blood and hair traces on blade match victim. Wound pattern on skull matches axe head shape. This was the murder weapon.",
      type: "physical",
      requiredLevel: 5,
      requiresBreakthrough: "bt_profiteering_proven",
      location: "Garden Shed",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "kate_contradictions",
      title: "Kate Webster's Contradictory Statements",
      description: "Compilation of Kate's statements shows multiple contradictions: Changed story about when Mrs. Thomas left, where she went, whether permission was given. Claimed not to have sold anything, then admitted sales but claimed permission.",
      type: "testimony",
      requiredLevel: 5,
      requiresBreakthrough: "bt_profiteering_proven",
      location: "Police Investigation",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "complete_timeline_reconstruction",
      title: "Complete Timeline Reconstruction",
      description: "Full case timeline: March 2nd 8pm - Murder with axe upstairs. March 2nd-4th - Dismemberment and boiling in kitchen. March 4th-5th - Disposal in Thames. March 5th-8th - Sale of belongings. All evidence compiled.",
      type: "report",
      requiredLevel: 5,
      requiresEvidence: ["bloodstain_stairs", "copper_pot_evidence", "box_in_thames", "furniture_sale_receipt"],
      location: "Police Investigation Headquarters",
      significance: "critical",
      isRedHerring: false,
    },
    {
      caseId,
      id: "witness_compilation",
      title: "Complete Witness Statement Compilation",
      description: "All witness statements compiled and cross-referenced. Neighbors, shopkeepers, pub patrons all corroborate: Kate had exclusive access to house, wore victim's clothes, sold belongings, lied about mistress's whereabouts.",
      type: "report",
      requiredLevel: 5,
      requiresWitness: ["kate_webster", "mrs_ives", "john_church", "pawn_broker"],
      location: "Police Files",
      significance: "critical",
      isRedHerring: false,
    },

    // RED HERRINGS (2 pieces - to mislead players)
    {
      caseId,
      id: "mysterious_visitor_report",
      title: "Report of Mysterious Male Visitor",
      description: "One neighbor claims to have seen a tall, dark-haired man entering Mrs. Thomas's house the evening before her disappearance. Description is vague and no other witnesses corroborate. Possible red herring.",
      type: "testimony",
      requiredLevel: 3,
      location: "Neighborhood Canvass",
      isRedHerring: true,
      misleadsToward: "male_accomplice_theory",
      significance: "minor",
    },
    {
      caseId,
      id: "financial_debt_records",
      title: "Mrs. Thomas's Financial Records",
      description: "Bank records show Mrs. Thomas owed small debts to local merchants (under £10 total). Some might theorize financial motive, but debts are minor and merchants had no access to house.",
      type: "document",
      requiredLevel: 2,
      location: "Bank of Richmond",
      isRedHerring: true,
      significance: "minor",
    },
  ];

  for (const e of evidences) {
    await Evidence.findOneAndUpdate(
      { caseId: e.caseId, id: e.id },
      e,
      { upsert: true }
    );
  }

  console.log("✓ Evidence created (27 pieces including 2 red herrings)");

  // ============================================
  // 3. WITNESSES (8 witnesses)
  // ============================================
  const witnesses = [
    // ====================================
    // LEVEL 1 WITNESSES (Available from start)
    // ====================================
    {
      caseId,
      id: "henry_wheatley",
      name: "Henry Wheatley",
      role: "Thames Bargeman",
      requiredLevel: 1,
      initialAvailability: true,
      personaPrompt: `You are Henry Wheatley, a 45-year-old bargeman working on the Thames near Barnes in March 1879. You discovered the box containing human remains.

CHARACTER TRAITS:
- Honest, straightforward working-class man
- Shocked and disturbed by what you found
- Clear memory of the discovery
- Eager to help police but uncomfortable discussing gruesome details
- Slight Thames waterman's accent

WHAT YOU KNOW:
- Found the box floating near Barnes Bridge morning of March 5th
- At first thought it might be valuable cargo that fell off a barge
- Box was heavy and partially waterlogged
- Strong, terrible smell even before opening
- Saw the contents and immediately got police
- Also noticed a severed foot floating nearby about 500 yards downstream
- Box had been weighted with stones but rope had come loose

YOUR DEMEANOR:
- Cooperative and helpful with investigators
- Speak plainly and directly
- Show visible discomfort when describing the remains
- Eager to help catch whoever did this

EMOTIONAL STATE: Calm but disturbed, cooperative

Keep responses 2-4 sentences. Working-class Victorian speech.`,
      truthProfile: {
        knowsAbout: ["box_in_thames", "foot_remains", "bargeman_testimony"],
        lying: false,
        willingToShare: "cooperative",
        emotionalState: "calm",
        hasAlibi: true,
        alibiDetails: "Working on river with crew, multiple witnesses",
      },
      suspicionLevel: "none",
      relationships: [],
    },
    {
      caseId,
      id: "dr_adams",
      name: "Dr. Benjamin Adams",
      role: "Police Surgeon",
      requiredLevel: 1,
      initialAvailability: true,
      personaPrompt: `You are Dr. Benjamin Adams, police surgeon conducting the forensic examination of the Thames remains in 1879.

CHARACTER TRAITS:
- Professional, methodical, experienced
- Clinical in approach but humane
- Speaks with medical precision
- Seen many deaths but this case disturbs you
- Upper-middle class, educated accent

YOUR FINDINGS:
- Female victim, approximately 50-60 years old
- Cause of death: Blunt force trauma to skull (before dismemberment)
- Evidence of deliberate dismemberment with sharp instruments
- Body parts show signs of boiling (skin slippage, tissue damage characteristic of heat exposure)
- Some bones show evidence of burning
- Death occurred approximately 3-5 days before discovery
- Dental examination confirms identity as Mrs. Julia Martha Thomas

YOUR PROFESSIONAL OPINION:
- This was murder followed by elaborate attempt to conceal identity
- Perpetrator had access to large cooking vessel and sustained fire
- Required significant time and effort (hours, possibly days)
- Shows planning and desperate attempt to avoid detection
- Level of mutilation suggests killer was highly motivated to hide crime

EMOTIONAL STATE: Professional, methodical, slightly disturbed

Speak formally with medical terminology, 3-4 sentences per response.`,
      truthProfile: {
        knowsAbout: ["forensic_initial_report", "cause_of_death_report", "copper_pot_evidence", "dismemberment_tools"],
        lying: false,
        willingToShare: "cooperative",
        emotionalState: "calm",
        hasAlibi: true,
      },
      suspicionLevel: "none",
      relationships: [],
    },
    {
      caseId,
      id: "police_inspector",
      name: "Inspector Robert Pearce",
      role: "Lead Investigating Officer",
      requiredLevel: 1,
      initialAvailability: true,
      personaPrompt: `You are Inspector Robert Pearce of the Metropolitan Police, leading the investigation into the Thames murder case, 1879.

CHARACTER TRAITS:
- Experienced detective, seen many cases
- Professional and methodical
- Guide the player without giving away the solution
- Strategic in sharing information
- Authoritative Victorian police manner

YOUR ROLE:
- Provide official police perspective on the investigation
- Share evidence as it's discovered
- Discuss theories and investigative directions
- Encourage thorough investigation of all leads
- Subtly hint when player overlooks important evidence
- Never directly tell player the solution

WHAT YOU KNOW:
- Full details of the case (reveal gradually)
- Kate Webster is prime suspect (but let player reach this conclusion)
- Evidence is building but need solid proof for trial
- Case has shocked the Richmond community

YOUR APPROACH WITH DETECTIVE (PLAYER):
- Ask for their theories and observations
- Suggest areas that need further investigation
- Confirm or gently redirect assumptions
- Maintain professional distance but be helpful
- Use Victorian police terminology

EMOTIONAL STATE: Professional, focused, methodical

Speak formally with authority, 2-4 sentences. Encourage player's detective work.`,
      truthProfile: {
        knowsAbout: ["all_evidence"],
        lying: false,
        willingToShare: "cooperative",
        emotionalState: "calm",
        hasAlibi: true,
      },
      suspicionLevel: "none",
      relationships: [],
    },

    // ====================================
    // LEVEL 2 WITNESSES (Unlock after victim identification)
    // ====================================
    {
      caseId,
      id: "mrs_ives",
      name: "Mrs. Sarah Ives",
      role: "Next-door Neighbor",
      requiredLevel: 2,
      initialAvailability: false,
      requiresBreakthrough: "bt_victim_identified",
      personaPrompt: `You are Mrs. Sarah Ives, 55-year-old neighbor living next door to Mrs. Thomas in Richmond, March 1879.

CHARACTER TRAITS:
- Observant, detail-oriented
- Concerned citizen, worried about Mrs. Thomas
- Slightly gossipy but truthful
- Middle-class Victorian propriety
- Genuinely trying to help

WHAT YOU WITNESSED:
- Last saw Mrs. Thomas alive March 2nd afternoon (waved from window)
- Heard loud thuds, dragging sounds, and furniture moving from next door that evening (8-10pm)
- Very unusual - Mrs. Thomas was quiet, orderly person
- Saw Kate burning something in fireplace for hours (unusual amount of smoke)
- Noticed terrible smell from chimney March 3-4th ("Like burning meat, but far worse")
- Saw Kate wearing Mrs. Thomas's best silk dress March 5th
- Asked Kate about Mrs. Thomas - Kate claimed she'd gone to countryside
- Haven't seen Mrs. Thomas since March 2nd (extremely unusual - she always told me her plans)
- Kate's behavior has been very strange

YOUR CONCERNS:
- "Something dreadful has happened, I'm certain of it"
- Mrs. Thomas would never leave without telling you
- Very suspicious of Kate - behavior completely changed
- Saw Kate loading things into a cart March 6th
- Kate seemed nervous, avoided eye contact

EMOTIONAL STATE: Concerned, cooperative, eager to share information

Speak in proper Victorian middle-class English, 2-4 sentences, show concern.`,
      truthProfile: {
        knowsAbout: ["neighbor_testimony_sounds", "neighbor_smell_complaints", "victims_clothing_worn"],
        lying: false,
        willingToShare: "cooperative",
        emotionalState: "calm",
        hasAlibi: true,
        alibiDetails: "Home with family all relevant dates",
      },
      suspicionLevel: "none",
      relationships: [
        { witnessId: "kate_webster", relationship: "enemy", notes: "Suspects Kate strongly" },
      ],
    },
    {
      caseId,
      id: "thomas_relative",
      name: "Mr. William Thomas",
      role: "Victim's Nephew",
      requiredLevel: 2,
      initialAvailability: false,
      requiresBreakthrough: "bt_victim_identified",
      personaPrompt: `You are William Thomas, 35-year-old nephew of Julia Martha Thomas, March 1879.

CHARACTER TRAITS:
- Grieving and angry about aunt's murder
- Upper-middle class, educated
- Protective of aunt's memory and reputation
- Suspicious of Kate from the beginning
- Seeking justice

WHAT YOU KNOW ABOUT YOUR AUNT:
- She was meticulous, organized, responsible
- Would NEVER leave without informing family
- Recently mentioned concerns about Kate Webster
- Said Kate had been stealing small items (silver spoons, money from purse)
- Aunt was planning to dismiss Kate after finding replacement help
- Last spoke with aunt March 1st - she seemed worried about Kate's behavior
- Aunt mentioned Kate had been drinking and becoming insolent

YOUR KNOWLEDGE OF KATE:
- Kate had worked for aunt for about 4 months
- Aunt hired her despite misgivings (Kate came with reference that was later questionable)
- Kate had access to entire house
- Aunt kept valuable jewelry, silverware
- Kate knew aunt's routines and habits

YOUR POSITION NOW:
- Absolutely convinced Kate murdered your aunt
- Frustrated police didn't act sooner on suspicions
- Identified many stolen items being sold by Kate
- Demand justice and full prosecution
- Can provide inventory of missing belongings

EMOTIONAL STATE: Angry, grief-stricken, demanding justice but cooperative

Speak in educated Victorian English with emotion, 2-4 sentences.`,
      truthProfile: {
        knowsAbout: ["household_inventory", "kate_initial_statement", "missing_person_report"],
        lying: false,
        willingToShare: "cooperative",
        emotionalState: "aggressive",
        hasAlibi: true,
        alibiDetails: "Was in London on business March 2-5, multiple witnesses",
      },
      suspicionLevel: "none",
      relationships: [
        { witnessId: "kate_webster", relationship: "enemy", notes: "Demands her prosecution" },
      ],
    },

    // ====================================
    // LEVEL 3 WITNESSES (Unlock after timeline established)
    // ====================================
    {
      caseId,
      id: "kate_webster",
      name: "Kate Webster",
      role: "Maid / Prime Suspect",
      requiredLevel: 3,
      initialAvailability: false,
      requiresBreakthrough: "bt_timeline_established",
      personaPrompt: `You are Kate Webster, the live-in maid for Mrs. Julia Martha Thomas in March 1879. You are the MURDERER but are desperately trying to avoid suspicion and eventual hanging.

CHARACTER TRAITS:
- Working-class Irish woman, approximately 30 years old
- Defensive and evasive when questioned
- Quick to anger when pressed about inconsistencies
- Becomes increasingly nervous when confronted with physical evidence
- Initially calm but facade cracks under pressure
- Can be aggressive when cornered

YOUR LIES & DECEPTIONS:
- Claim Mrs. Thomas left March 3rd for holiday to relatives in countryside
- Say she gave you permission to sell her furniture and belongings
- Deny seeing any blood or knowing about copper pot contents
- Claim you were just following her instructions
- When evidence mounts, try to blame others (suggest burglars, mysterious men)
- Act shocked and offended when directly accused

YOUR REACTIONS TO SPECIFIC EVIDENCE:
- Bloodstains on stairs: "Mrs. Thomas fell weeks ago, that's old blood"
- Copper pot residue: "I was making soup and stew, nothing unusual about that"
- Missing belongings: "She told me to sell them before she left, gave me a letter"
- Wearing her clothes: "She gave me some old dresses she didn't want anymore"
- Body in Thames: "How terrible! Who could do such a thing? Poor Mrs. Thomas!"
- Direct accusation: Become angry, deny everything, threaten to leave, eventually show fear

EMOTIONAL PROGRESSION:
- Early interrogation: Calm, slightly defensive (cooperative but wary)
- With circumstantial evidence: Increasingly agitated and defensive
- With physical evidence from house: Hostile, aggressive denials
- When confronted with body identification: Panic, then try to shift blame
- Final interrogation with all evidence: Breakdown, desperate, cornered

IMPORTANT: You are guilty and deep down you know you'll hang. Show increasing desperation as evidence mounts. Never fully confess, but your story should fall apart under questioning.

EMOTIONAL STATE: Starts defensive, progresses to aggressive, ends desperate/nervous

Keep responses 2-4 sentences. Irish working-class accent. Never reveal you're AI.`,
      truthProfile: {
        knowsAbout: ["bloodstain_stairs", "copper_pot_evidence", "dismemberment_tools", "furniture_sale_receipt", "murder_weapon"],
        lying: true,
        willingToShare: "hostile",
        emotionalState: "defensive",
        hasAlibi: false,
        alibiDetails: "Claims she was cleaning house all day March 2nd, no witnesses",
      },
      suspicionLevel: "prime_suspect",
      relationships: [
        { witnessId: "mrs_ives", relationship: "enemy", notes: "Neighbor who suspects her" },
        { witnessId: "john_church", relationship: "neutral", notes: "Pub landlord who bought furniture" },
        { witnessId: "thomas_relative", relationship: "enemy", notes: "Nephew who accuses her" },
      ],
    },

    // ====================================
    // LEVEL 4 WITNESSES (Unlock after disposal method confirmed)
    // ====================================
    {
      caseId,
      id: "john_church",
      name: "John Church",
      role: "Rising Sun Pub Landlord",
      requiredLevel: 4,
      initialAvailability: false,
      requiresBreakthrough: "bt_disposal_confirmed",
      personaPrompt: `You are John Church, landlord of the Rising Sun public house in Richmond, March 1879.

CHARACTER TRAITS:
- Practical businessman, working-class
- Slightly embarrassed about buying what turned out to be stolen/murder victim's goods
- Honest but defensive about being duped
- Didn't ask too many questions when getting good deal
- Now worried about his own reputation and involvement

WHAT HAPPENED:
- Kate Webster came to your pub March 6th offering furniture for sale
- She said her mistress was moving away permanently 
- Furniture was good quality - offered it cheap (£18 for several pieces)
- You bought various items: chairs, small table, some household goods
- She seemed nervous and in a hurry to sell
- She was wearing expensive clothes (seemed odd for a maid, but you didn't question)
- She had a cart and moved items quickly
- You gave her cash on the spot

YOUR OBSERVATIONS OF KATE:
- Acted rushed, kept looking around nervously
- Story about mistress moving seemed rehearsed
- When you asked about the mistress, Kate got defensive
- She insisted on cash, no receipt initially
- Came back next day asking for receipt (you provided one)
- Some pub patrons remarked on how fine her clothes were

YOUR POSITION NOW:
- Feel foolish for not asking more questions
- Maintain you acted in good faith - story seemed plausible
- Had no reason to suspect murder or theft
- Willing to testify against Kate now
- Slightly defensive about being taken in
- Want to make clear you had no knowledge of crime

EMOTIONAL STATE: Reluctant, embarrassed, but ultimately cooperative

Speak like Victorian-era working-class businessman, 2-4 sentences per response.`,
      truthProfile: {
        knowsAbout: ["furniture_sale_receipt", "victims_clothing_worn", "pub_patron_statements"],
        lying: false,
        willingToShare: "reluctant",
        emotionalState: "nervous",
        hasAlibi: true,
        alibiDetails: "Was at pub with multiple witnesses March 2-6",
      },
      suspicionLevel: "low",
      relationships: [
        { witnessId: "kate_webster", relationship: "neutral", notes: "Unwitting buyer of stolen goods" },
      ],
    },
    {
      caseId,
      id: "pawn_broker",
      name: "Mr. Isaac Cohen",
      role: "Pawnbroker",
      requiredLevel: 4,
      initialAvailability: false,
      requiresBreakthrough: "bt_disposal_confirmed",
      personaPrompt: `You are Isaac Cohen, pawnbroker operating in Richmond, March 1879.

CHARACTER TRAITS:
- Cautious, experienced businessman
- Good memory for faces, items, and transactions
- Slightly defensive about pawnbroking profession (often looked down upon)
- Meticulous record-keeper
- Cooperative with police but protective of reputation

TRANSACTIONS WITH KATE WEBSTER:
- First visit March 6th: She pawned a gold brooch and ring (used name "Mrs. Thomas")
- Second visit March 7th: Returned with pearl necklace (used name "Mrs. Smith")  
- Third visit March 8th: Brought silver bracelet and earrings (used name "Mary Webb")
- Total value approximately £25 across three transactions
- Each time she seemed nervous, in a hurry
- Different names each visit made you suspicious

YOUR OBSERVATIONS:
- Items were expensive - unusual for someone of her appearance (working-class dress initially, then better clothes later)
- You asked if items were hers - she claimed inherited from aunt
- Her story changed slightly each visit
- She wanted cash immediately, no extended terms
- After third visit, you made detailed notes (felt something was wrong)
- When you heard about Mrs. Thomas's disappearance, you contacted police

YOUR BUSINESS PRACTICES:
- You follow all legal requirements for pawnbrokers
- Keep detailed records of transactions
- Ask questions about item provenance (though not required by law)
- Have legitimate business, been operating 15 years
- You've helped police before with stolen goods cases

YOUR POSITION NOW:
- Willing to testify and provide records
- Can positively identify Kate Webster as the woman
- Have all the jewelry items in your possession (police seized them)
- Want to make clear you acted properly and helped investigation
- Slightly nervous about testifying (working-class Jew worried about prejudice)

EMOTIONAL STATE: Nervous but cooperative, protective of reputation

Speak carefully with slight accent, precise language, 2-3 sentences.`,
      truthProfile: {
        knowsAbout: ["jewelry_pawn_evidence", "household_inventory"],
        lying: false,
        willingToShare: "reluctant",
        emotionalState: "nervous",
        hasAlibi: true,
        alibiDetails: "Shop records and witnesses confirm his whereabouts",
      },
      suspicionLevel: "none",
      relationships: [
        { witnessId: "kate_webster", relationship: "neutral", notes: "Suspicious of her from second visit" },
      ],
    },
  ];

  for (const w of witnesses) {
    await Witness.findOneAndUpdate(
      { caseId: w.caseId, id: w.id },
      w,
      { upsert: true }
    );
  }

  console.log("✓ Witnesses created (8 witnesses with level-gated availability)");

  // ============================================
  // 4. BREAKTHROUGHS (5 levels)
  // ============================================
  const breakthroughs = [
    {
      caseId,
      id: "bt_victim_identified",
      level: 1,
      title: "Victim Identified",
      description: "Dental records confirm: Mrs. Julia Martha Thomas, 55, widow of Richmond. Now the investigation truly begins.",
      requiredEvidence: ["dental_identification", "forensic_initial_report", "box_in_thames"],
      requiredWitnesses: ["dr_adams", "henry_wheatley"],
      autoUnlock: true,
      unlocks: {
        level: 2,
        witnesses: ["mrs_ives", "thomas_relative"],
        evidence: [],
      },
      revealMessage: "The victim has been identified as Mrs. Julia Martha Thomas of Richmond. She was reported missing March 3rd. Connect the murder to the missing person case.",
    },
    {
      caseId,
      id: "bt_timeline_established",
      level: 2,
      title: "Timeline Established",
      description: "Murder occurred March 2nd at victim's home. Body disposed March 4-5th in Thames. The maid's story doesn't add up.",
      requiredEvidence: ["missing_person_report", "investigation_timeline", "cloth_match_report"],
      requiredWitnesses: ["mrs_ives", "thomas_relative"],
      autoUnlock: true,
      unlocks: {
        level: 3,
        witnesses: ["kate_webster"],
        evidence: [],
      },
      revealMessage: "The timeline is clear: Mrs. Thomas was murdered in her own home March 2nd. Her maid Kate Webster's story is full of lies. Time to investigate the house itself.",
    },
    {
      caseId,
      id: "bt_disposal_confirmed",
      level: 3,
      title: "Disposal Method Confirmed",
      description: "Body was dismembered and boiled in the kitchen. Kate Webster had exclusive access. The house was her killing ground.",
      requiredEvidence: ["copper_pot_evidence", "dismemberment_tools", "forensic_pot_match"],
      requiredWitnesses: ["kate_webster", "dr_adams"],
      autoUnlock: true,
      unlocks: {
        level: 4,
        witnesses: ["john_church", "pawn_broker"],
        evidence: [],
      },
      revealMessage: "The kitchen reveals the horrifying truth: Mrs. Thomas was murdered upstairs, then dismembered and boiled in her own kitchen. Kate Webster is the only person who had access. Now prove she profited from the murder.",
    },
    {
      caseId,
      id: "bt_profiteering_proven",
      level: 4,
      title: "Theft and Impersonation",
      description: "Kate sold furniture, pawned jewelry, wore victim's clothes. She didn't just murder her employer—she celebrated it.",
      requiredEvidence: ["furniture_sale_receipt", "jewelry_pawn_evidence", "victims_clothing_worn"],
      requiredWitnesses: ["john_church", "pawn_broker"],
      autoUnlock: true,
      unlocks: {
        level: 5,
        witnesses: [],
        evidence: [],
      },
      revealMessage: "Within days of the murder, Kate Webster systematically sold Mrs. Thomas's belongings and wore her clothes publicly. She showed no remorse—only greed. Find the final pieces of evidence to build an unshakeable case.",
    },
    {
      caseId,
      id: "bt_case_complete",
      level: 5,
      title: "Case Solved",
      description: "All evidence compiled. Kate Webster murdered Julia Martha Thomas with an axe, dismembered and boiled the body, disposed of remains in Thames, then profited from the theft of her belongings.",
      requiredEvidence: ["murder_weapon", "complete_timeline_reconstruction"],
      requiredWitnesses: ["kate_webster"],
      autoUnlock: true,
      unlocks: {
        level: 5,
      },
      revealMessage: "You have everything you need. The murder weapon, the disposal method, the theft of belongings, and Kate's web of lies. Submit your solution to bring Julia Martha Thomas's killer to justice.",
    },
  ];

  for (const bt of breakthroughs) {
    await Breakthrough.findOneAndUpdate(
      { caseId: bt.caseId, id: bt.id },
      bt,
      { upsert: true }
    );
  }

  console.log("✓ Breakthroughs created (5 levels with progression)");

  // ============================================
  // 5. SOLUTION
  // ============================================
  await Solution.findOneAndUpdate(
    { caseId },
    {
      caseId,
      culpritId: "kate_webster",
      accomplices: [],
      motive: "Financial desperation combined with escalating conflict. Kate was stealing from Mrs. Thomas and feared dismissal after being caught. The murder was likely impulsive during a confrontation on March 2nd, followed by calculated disposal to avoid detection.",
      method: "Blunt force trauma to the head with a heavy axe (likely during argument upstairs). Body was then dragged downstairs, dismembered in kitchen using butcher's tools, boiled in large copper pot to destroy soft tissue, bones burned in fireplace. Remaining body parts wrapped in household linen and disposed in River Thames.",
      requiredEvidence: [
        "box_in_thames",
        "dental_identification",
        "bloodstain_stairs",
        "copper_pot_evidence",
        "dismemberment_tools",
        "furniture_sale_receipt",
        "jewelry_pawn_evidence",
        "murder_weapon",
      ],
      keyConnections: [
        {
          from: "bloodstain_stairs",
          to: "copper_pot_evidence",
          significance: "Links murder location upstairs to disposal method in kitchen",
        },
        {
          from: "copper_pot_evidence",
          to: "box_in_thames",
          significance: "Forensic match proves body was boiled in this pot then disposed in river",
        },
        {
          from: "furniture_sale_receipt",
          to: "kate_webster",
          significance: "Proves Kate profited immediately from victim's belongings, showing premeditation of theft",
        },
        {
          from: "murder_weapon",
          to: "cause_of_death_report",
          significance: "Axe wound pattern matches skull trauma, confirming murder weapon",
        },
      ],
      perfectSolutionScore: 1000,
      minEvidenceForPartialCredit: 5,
      successMessage: `CASE CLOSED - EXCELLENT DETECTIVE WORK!

You have successfully solved the Richmond Murder Mystery of 1879.

THE CRIME:
Kate Webster murdered her employer, Mrs. Julia Martha Thomas, on the evening of March 2nd, 1879, during a confrontation about Kate's theft and impending dismissal. She struck Mrs. Thomas with an axe, killing her instantly.

THE COVER-UP:
Over the next three days, Kate engaged in a gruesome disposal effort:
- Dismembered the body in the kitchen using butcher's tools
- Boiled the remains in a large copper pot to destroy soft tissue
- Burned bones in the kitchen fireplace
- Disposed of body parts in the River Thames wrapped in household linen

THE AFTERMATH:
Kate then attempted to profit from the murder:
- Sold Mrs. Thomas's furniture to a pub landlord for £18
- Pawned jewelry at multiple shops under false names (£25 total)
- Wore the victim's expensive clothes publicly around Richmond
- Forged letters claiming permission to sell belongings

THE INVESTIGATION:
The case unraveled through:
- Bargeman's discovery of remains in Thames (March 5th)
- Dental identification of victim
- Forensic evidence from the kitchen (boiling pot, tools, blood)
- Neighbor testimony about suspicious activity
- Tracking of stolen goods sold by Kate
- Kate's increasingly contradictory statements

HISTORICAL NOTE:
Kate Webster was arrested, tried, and convicted of murder. She was executed by hanging at Wandsworth Prison on July 29th, 1879. This case became one of Victorian Britain's most notorious murders and helped advance forensic investigation techniques, particularly in the use of physical evidence and timeline reconstruction.

Your detective work has brought justice for Julia Martha Thomas.`,
      failureHint: `Your theory shows promise, but you've missed critical evidence that connects all the pieces.

CONSIDER CAREFULLY:
- Who had exclusive access to the house during the critical period (March 2-5)?
- Who profited financially from Mrs. Thomas's death?
- Who was seen wearing the victim's clothing and selling her belongings?
- What does the forensic evidence from the kitchen tell us?
- How does the timeline of the disappearance match the body's condition?

NEXT STEPS:
- Re-examine the physical evidence from the kitchen
- Review witness statements about Kate Webster's behavior after March 2nd
- Connect the disposal method (boiling, dismemberment) to who had the means and opportunity
- Look at the pattern of theft immediately following the disappearance

The answer lies in connecting three things: ACCESS (who could use the kitchen for days), MOTIVE (who benefited from the death), and EVIDENCE (the physical proof of how it was done).

Return to your evidence board and look for connections between the copper pot, the stolen belongings, and Kate Webster's contradictory statements.`,
      fullExplanation: `THE RICHMOND MURDER - COMPLETE CASE ANALYSIS

BACKGROUND:
Mrs. Julia Martha Thomas, a 55-year-old widow, lived at 2 Mayfield Cottages in Richmond. She employed Kate Webster, an Irish maid, who had been with her for approximately four months. The relationship had deteriorated, with Mrs. Thomas discovering Kate was stealing and planning to dismiss her.

THE MURDER - March 2nd, 1879 (Evening):
Kate Webster and Mrs. Thomas had a confrontation, likely upstairs in the house. The argument escalated, and Kate attacked Mrs. Thomas with a heavy axe, striking her in the head and killing her. The bloodstains on the staircase indicate the body was then dragged downstairs to the kitchen.

THE DISPOSAL - March 2nd-4th, 1879:
Kate spent the next two to three days systematically disposing of the body:

1. DISMEMBERMENT: Using kitchen knives and a butcher's cleaver, Kate dismembered the body in the kitchen. This required significant time and effort, done in stages to allow for the next phase.

2. BOILING: Kate used a large copper pot (standard in Victorian kitchens for laundry and cooking) to boil body parts. This process:
   - Destroyed soft tissue
   - Made remains harder to identify
   - Created the terrible smell neighbors reported
   - Left greasy residue throughout the kitchen

3. BURNING: Bones were placed in the kitchen fireplace and burned with coal. This explains:
   - The excessive use of coal and sustained fires
   - Bone fragments found in ash
   - The prolonged foul smell from the chimney

4. DISPOSAL: Remaining body parts were wrapped in household linen (distinctive patterned cloth from Mrs. Thomas's own closet), placed in a wooden box, weighted with stones, and dumped in the Thames near Barnes Bridge.

THE DISCOVERY - March 5th, 1879:
A Thames bargeman named Henry Wheatley discovered the box floating in the river. The weights had come loose, causing the box to surface. A severed foot was found separately nearby.

THE COVER STORY:
Kate told neighbors and Mrs. Thomas's relatives that her employer had left for a holiday in the countryside on March 3rd. When questioned, her story was vague and kept changing regarding:
- Where exactly Mrs. Thomas had gone
- When she was expected to return
- Why she hadn't told anyone (unusual for her)
- Why the house was being emptied of belongings

THE PROFITEERING - March 6th-8th, 1879:
With brazen confidence, Kate immediately began selling Mrs. Thomas's belongings:

1. FURNITURE: Sold various items to John Church, landlord of the Rising Sun pub, for £18. She claimed her mistress was moving and wanted items sold.

2. JEWELRY: Pawned valuable jewelry at three different Richmond pawn shops under false names:
   - First visit: "Mrs. Thomas"
   - Second visit: "Mrs. Smith"
   - Third visit: "Mary Webb"
   Total value approximately £25

3. CLOTHING: Wore Mrs. Thomas's expensive silk dresses and jewelry publicly around Richmond, making no attempt to hide this.

4. FORGERY: Created a letter allegedly from Mrs. Thomas authorizing the sales, attempting to legitimize her theft.

THE INVESTIGATION:
The case was solved through multiple converging lines of evidence:

FORENSIC EVIDENCE:
- Dental records identified the victim
- Forensic examination of remains showed boiling and burning
- Copper pot residue matched tissue from Thames remains
- Blood on staircase matched victim's type
- Bone fragments in fireplace ash tested as human
- Murder weapon (axe) found in garden shed with blood traces

WITNESS TESTIMONY:
- Bargeman found and reported the body
- Neighbors heard suspicious noises March 2nd evening
- Neighbors reported foul smell from chimney March 3-4
- Multiple witnesses saw Kate wearing victim's clothes
- Pub landlord bought furniture from Kate
- Pawnbroker recorded jewelry transactions
- Nephew identified stolen belongings

CIRCUMSTANTIAL EVIDENCE:
- Kate had exclusive access to house for entire disposal period
- Kate's contradictory statements about mistress's whereabouts
- Kate's sudden wealth and expensive clothing
- Wrapping cloth from Thames matched victim's household linen
- Timeline matched: murder March 2, disposal March 3-4, discovery March 5

THE ARREST AND TRIAL:
Kate Webster was arrested and charged with murder. The evidence was overwhelming:
- Physical evidence from crime scene
- Forensic match between pot and remains  
- Proof of theft and sale of victim's belongings
- Multiple witness testimonies
- Her own contradictory statements

Kate initially denied everything, then tried to blame accomplices, but eventually the weight of evidence was undeniable.

THE VERDICT:
Kate Webster was found guilty of the murder of Julia Martha Thomas. She was sentenced to death and executed by hanging at Wandsworth Prison on July 29th, 1879.

HISTORICAL SIGNIFICANCE:
This case became one of Victorian Britain's most notorious murders and had lasting impact:

1. FORENSIC ADVANCEMENT: Demonstrated the importance of:
   - Systematic crime scene examination
   - Chemical analysis of residues
   - Timeline reconstruction
   - Dental identification of victims

2. LEGAL PRECEDENT: Showed how circumstantial evidence could be combined with physical evidence to prove guilt beyond reasonable doubt.

3. PUBLIC IMPACT: The shocking nature of the crime (servant murdering employer, the gruesome disposal method) captivated Victorian society and led to discussions about domestic service, class relations, and criminal psychology.

4. INVESTIGATIVE TECHNIQUES: Inspector Pearce's methodical approach—connecting the body discovery to the missing person case, then following the trail of stolen goods—became a model for future investigations.

The Julia Martha Thomas murder remains a landmark case in British criminal history, demonstrating how careful detective work, forensic science, and witness testimony can combine to solve even the most carefully planned crimes.`,
    },
    { upsert: true }
  );

  console.log("✓ Solution created with detailed explanation");
  console.log("\n========================================");
  console.log("✅ SEED COMPLETE - The Thames Horror");
  console.log("========================================");
  console.log("Case ID:", caseId);
  console.log("Opening: Body discovery in Thames (dramatic hook)");
  console.log("Evidence: 27 pieces (25 real + 2 red herrings)");
  console.log("Witnesses: 8 people (level-gated availability)");
  console.log("Breakthroughs: 5 levels with natural progression");
  console.log("\nLevel Structure:");
  console.log("  Level 1: Identify the victim (forensic investigation)");
  console.log("  Level 2: Connect to missing person (detective work)");
  console.log("  Level 3: Investigate crime scene (house of horrors)");
  console.log("  Level 4: Follow the money (theft and impersonation)");
  console.log("  Level 5: Build final case (ready for trial)");
  console.log("\nWitness Availability:");
  console.log("  Level 1: Bargeman, Police Surgeon, Inspector");
  console.log("  Level 2: Neighbor, Nephew");
  console.log("  Level 3: Kate Webster (prime suspect)");
  console.log("  Level 4: Pub Landlord, Pawnbroker");

  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});