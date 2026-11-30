// traitModal.js — Phase 4.1C Interactive Character Stat, Skill, Gear, Knowledge & Influence Popover Modal
function toSlug(str) {
  return String(str || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function abilityMod(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return "";
  const mod = Math.floor((n - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

const FALLBACK_ABILITIES = {
  STR: {
    name: "Strength (STR)",
    desc: "Raw physical power, chrome-assisted muscle output, and close-quarters force.",
    benefit: "Governs melee attack/damage rolls, Athletics checks, grappling, and carrying heavy gear.",
    playstyle: "Frontline Enforcer, cyber-augmented brawler, or heavy-weapons breach specialist.",
    stats: "Modifier = floor((Score - 10) / 2) • Carry Capacity = STR × 15 lbs",
  },
  DEX: {
    name: "Dexterity (DEX)",
    desc: "Reflexes, hand-eye precision, balance, and combat reaction speed.",
    benefit: "Boosts ranged firearm accuracy, Armor Class (AC), Initiative order, Stealth, and Acrobatics.",
    playstyle: "Rooftop sniper, stealth infiltrator, dual-pistol street runner, or agile ghost.",
    stats: "Modifier = floor((Score - 10) / 2) • Adds directly to Initiative & light-armor AC",
  },
  CON: {
    name: "Constitution (CON)",
    desc: "Physical resilience, stamina, and tolerance for trauma, toxins, and heavy cyberware.",
    benefit: "Increases maximum Hit Points every level and strengthens resistance against bio-hazards and shock.",
    playstyle: "Chrome-heavy tank, fearless point-man, or endurance runner who outlasts firefights.",
    stats: "Modifier = floor((Score - 10) / 2) • Adds to Max HP per level",
  },
  INT: {
    name: "Intelligence (INT)",
    desc: "Analytical processing, neural-deck aptitude, and deep technical mastery.",
    benefit: "Drives Hacking, Computing, Technology, Investigation, and breaking corporate ICE.",
    playstyle: "Black-hat netrunner, drone rigger, cyber-forensics investigator, or tactical mastermind.",
    stats: "Modifier = floor((Score - 10) / 2) • Primary stat for Hacker cyberdeck actions",
  },
  WIS: {
    name: "Wisdom (WIS)",
    desc: "Street intuition, situational awareness, and reading people or ambushes before they strike.",
    benefit: "Powers Perception, Insight, Medicine, Survival, and resisting psychological manipulation.",
    playstyle: "Paranoid scout, street-doc medic, hardened detective, or ambush-proof overwatch.",
    stats: "Modifier = floor((Score - 10) / 2) • Passive Perception = 10 + Perception bonus",
  },
  CHA: {
    name: "Charisma (CHA)",
    desc: "Force of personality, street presence, and command over social or corporate rooms.",
    benefit: "Governs Persuasion, Deception, Intimidation, Performance, and leveraging fixer networks.",
    playstyle: "Silver-tongued corporate face, gang lieutenant, Daimyo squad leader, or con artist.",
    stats: "Modifier = floor((Score - 10) / 2) • Key for social negotiations & squad command",
  },
};

const FALLBACK_SKILLS = {
  hacking: { stat: "INT", desc: "Breaching encrypted nodes, spoofing credentials, and bypassing security ICE.", benefit: "Lets you disable cameras, hijack turrets, and siphon paydata without firing a shot.", playstyle: "Ghost netrunner, remote overwatch, or mid-combat system saboteur." },
  computing: { stat: "INT", desc: "Operating networks, decoding software architecture, and tracing digital footprints.", benefit: "Speeds up data extraction, decryption, and identifying spoofed signals.", playstyle: "Digital forensics specialist or tech-support analyst." },
  computers: { stat: "INT", desc: "Operating networks, decoding software architecture, and tracing digital footprints.", benefit: "Speeds up data extraction, decryption, and identifying spoofed signals.", playstyle: "Digital forensics specialist or tech-support analyst." },
  technology: { stat: "INT", desc: "Understanding cyberware, drones, smart-weapons, and experimental megacorp hardware.", benefit: "Helps identify rare tech, diagnose malfunctions, and rig field modifications.", playstyle: "Gadgeteer, chrome tinkerer, or counter-tech specialist." },
  investigation: { stat: "INT", desc: "Piecing together forensic clues, hidden compartments, and corporate cover-ups.", benefit: "Directly improves your 360° Scene Investigation rolls and reveals hidden loot.", playstyle: "Noir gumshoe, corporate auditor, or bounty hunter." },
  stealth: { stat: "DEX", desc: "Moving unseen through neon alleys, sensor grids, and patrolling security.", benefit: "Grants ambush openings, lets you bypass lethal fights, and keeps your profile dark.", playstyle: "Shadow infiltrator, sniper, or quiet extraction specialist." },
  perception: { stat: "WIS", desc: "Spotting concealed weapons, tripwires, tailing drones, and subtle visual tells.", benefit: "Prevents ambushes and catches environmental clues before anyone else.", playstyle: "Point-man scout, bodyguard, or vigilant marksman." },
  streetwise: { stat: "INT/CHA", desc: "Navigating underworld territories, black markets, gang etiquette, and fixer rumors.", benefit: "Unlocks safe routes, black-market discounts, and credible street intel.", playstyle: "Fixer-connected runner, alley survivor, or local guide." },
  persuasion: { stat: "CHA", desc: "Negotiating contracts, talking past security, and winning allies under pressure.", benefit: "Increases mission payouts, defuses standoffs, and earns faction favors.", playstyle: "Smooth corporate negotiator or charismatic crew face." },
  deception: { stat: "CHA", desc: "Bluffing checkpoints, forging personas, and misdirecting corporate investigators.", benefit: "Gets you into restricted zones with false credentials and hides your true motives.", playstyle: "Undercover infiltrator, grifter, or social engineer." },
  intimidation: { stat: "CHA/STR", desc: "Projecting lethal intent to force compliance without pulling the trigger.", benefit: "Breaks enemy morale, extracts quick confessions, and clears crowded rooms.", playstyle: "Heavy enforcer, syndicate collector, or ruthless mercenary." },
  medicine: { stat: "WIS/INT", desc: "Stabilizing trauma, patching damaged chrome, and identifying toxins or stims.", benefit: "Keeps squadmates alive mid-run and extracts value from salvaged biotech.", playstyle: "Combat street-doc or bio-hacker." },
  mechanics: { stat: "INT", desc: "Repairing vehicles, bypassing physical locks, and jury-rigging industrial machinery.", benefit: "Opens alternate physical entry routes and keeps getaway rigs running.", playstyle: "Wheelman rigger, breach engineer, or scavenger." },
  athletics: { stat: "STR", desc: "Climbing fire escapes, forcing jammed blast doors, and overpowering foes up close.", benefit: "Expands vertical mobility and dominance in close-quarters brawls.", playstyle: "Parkour bruiser or breach-and-clear specialist." },
  acrobatics: { stat: "DEX", desc: "Vaulting cover, landing rooftop drops, and slipping free of restraints.", benefit: "Keeps you mobile in tight vertical arenas and dodges environmental hazards.", playstyle: "Agile street ninja or rooftop courier." },
  insight: { stat: "WIS", desc: "Reading micro-expressions, vocal stress, and hidden agendas during tense talks.", benefit: "Detects double-crosses, fixer traps, and nervous informants early.", playstyle: "Human lie-detector or cautious syndicate broker." },
  "sleight-of-hand": { stat: "DEX", desc: "Lifting keycards, palming datashards, and concealing compact weapons.", benefit: "Acquires mission-critical items in plain sight without triggering alarms.", playstyle: "Pickpocket ghost or close-quarters saboteur." },
};

export class TraitModal {
  constructor(resolver) {
    this.resolver = resolver;
    this._injectStyles();
    this._buildDom();
  }

  _injectStyles() {
    if (document.getElementById("c2185-trait-modal-styles")) return;
    const style = document.createElement("style");
    style.id = "c2185-trait-modal-styles";
    style.textContent = `
      .c2185-tmodal-backdrop {
        position: fixed; inset: 0; z-index: 120;
        background: rgba(3, 6, 15, 0.82); backdrop-filter: blur(5px);
        display: flex; align-items: center; justify-content: center; padding: 18px;
        opacity: 0; pointer-events: none; transition: opacity 0.18s ease;
      }
      .c2185-tmodal-backdrop.open { opacity: 1; pointer-events: auto; }
      .c2185-tmodal-card {
        width: 100%; max-width: 680px; max-height: 88vh; overflow-y: auto;
        background: linear-gradient(160deg, #0b1326 0%, #050811 100%);
        border: 2px solid #00f0ff; border-radius: 14px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85), 0 0 28px rgba(0, 240, 255, 0.22);
        color: #e2f1ff; font-family: system-ui, -apple-system, sans-serif;
        padding: 18px 20px; position: relative;
        transform: translateY(10px) scale(0.98); transition: transform 0.18s ease;
      }
      .c2185-tmodal-backdrop.open .c2185-tmodal-card { transform: translateY(0) scale(1); }
      .c2185-tmodal-close {
        position: absolute; top: 12px; right: 14px; width: 32px; height: 32px;
        border-radius: 8px; border: 1px solid rgba(255, 42, 133, 0.6);
        background: rgba(255, 42, 133, 0.14); color: #ff2a85;
        font-size: 16px; font-weight: 800; cursor: pointer;
      }
      .c2185-tmodal-close:hover { background: #ff2a85; color: #050811; }
.c2185-tmodal-grid {
        display: grid; grid-template-columns: 140px 1fr; gap: 20px; align-items: start;
      }
      @media (max-width: 600px) { .c2185-tmodal-grid { grid-template-columns: 1fr; } }
      .c2185-tmodal-square {
        box-sizing: border-box;
        width: 140px; height: 140px; aspect-ratio: 1 / 1; border-radius: 12px;
        border: 2px solid rgba(0, 240, 255, 0.55); overflow: hidden;
        background: radial-gradient(circle at top, #1e1b4b, #050811 82%);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        text-align: center; padding: 8px; position: relative;
      }
      .c2185-tmodal-square img {
        position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      }
      .c2185-tmodal-glyph { font-size: 30px; font-weight: 900; color: #00f0ff; letter-spacing: 0.06em; }
      @media (max-width: 600px) { .c2185-tmodal-grid { grid-template-columns: 1fr; } }
      .c2185-tmodal-square {
        width: 180px; height: 180px; aspect-ratio: 1 / 1; border-radius: 12px;
        border: 2px solid rgba(0, 240, 255, 0.55); overflow: hidden;
        background: radial-gradient(circle at top, #1e1b4b, #050811 82%);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        text-align: center; padding: 10px; position: relative;
      }
      .c2185-tmodal-square img {
        position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      }
      .c2185-tmodal-glyph { font-size: 38px; font-weight: 900; color: #00f0ff; letter-spacing: 0.06em; }
      .c2185-tmodal-file {
        margin-top: 8px; font-size: 9.5px; font-family: monospace; color: #94a3b8; word-break: break-all;
      }
      .c2185-tmodal-badge {
        display: inline-block; font-size: 10.5px; font-weight: 800; letter-spacing: 0.1em;
        text-transform: uppercase; padding: 3px 8px; border-radius: 4px;
        background: rgba(0, 240, 255, 0.14); color: #00f0ff; border: 1px solid rgba(0, 240, 255, 0.45);
        margin-bottom: 6px;
      }
      .c2185-tmodal-title { margin: 0 0 8px; font-size: 20px; color: #fff; padding-right: 32px; }
      .c2185-tmodal-statpill {
        display: inline-block; font-size: 12px; font-weight: 700; font-family: monospace;
        padding: 4px 10px; border-radius: 6px; margin-bottom: 10px;
        background: rgba(255, 42, 133, 0.16); color: #fbcfe8; border: 1px solid rgba(255, 42, 133, 0.5);
      }
      .c2185-tmodal-sec { margin: 10px 0; font-size: 13px; line-height: 1.48; color: #cbd5e1; }
      .c2185-tmodal-sec strong {
        display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em;
        color: #38bdf8; margin-bottom: 2px;
      }
    `;
    document.head.appendChild(style);
  }

  _buildDom() {
    this.backdrop = document.createElement("div");
    this.backdrop.className = "c2185-tmodal-backdrop";
    this.backdrop.innerHTML = `
      <div class="c2185-tmodal-card" role="dialog" aria-modal="true">
        <button type="button" class="c2185-tmodal-close" id="tm-close" aria-label="Close">✕</button>
        <div class="c2185-tmodal-grid">
          <div class="c2185-tmodal-square" id="tm-visual"></div>
          <div>
            <div class="c2185-tmodal-badge" id="tm-badge">CODEX</div>
            <h3 class="c2185-tmodal-title" id="tm-title">Title</h3>
            <div class="c2185-tmodal-statpill" id="tm-statpill"></div>
            <div class="c2185-tmodal-sec"><strong>Description</strong><span id="tm-desc"></span></div>
            <div class="c2185-tmodal-sec"><strong id="tm-benefit-lbl">Operative Benefit</strong><span id="tm-benefit"></span></div>
            <div class="c2185-tmodal-sec"><strong>Playstyle Inspirations</strong><span id="tm-playstyle"></span></div>
            <div class="c2185-tmodal-sec"><strong>Stats & Mechanics</strong><span id="tm-stats"></span></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(this.backdrop);

    this.backdrop.querySelector("#tm-close").onclick = () => this.close();
    this.backdrop.onclick = (e) => {
      if (e.target === this.backdrop) this.close();
    };
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.backdrop.classList.contains("open")) this.close();
    });
  }

  _findInCollection(tabName, name) {
    const list = this.resolver?.getCollection?.(tabName) || [];
    const targetSlug = toSlug(name);
    return (
      list.find((item) => toSlug(item.name) === targetSlug || toSlug(item.short_code) === targetSlug) ||
      list.find((item) => toSlug(item.name).includes(targetSlug) || targetSlug.includes(toSlug(item.name)))
    );
  }

  open({ category, name, value = "", characterName = "Operative" }) {
    const slug = toSlug(name);
    const catUpper = category.toUpperCase();
    let title = name;
    let desc = "";
    let benefit = "";
    let playstyle = "";
    let stats = "";
    let imgUrl = "";
    let expectedFile = `trait-${category}-${slug}.png`;

    // 1. Check Traits_Codex in carbon2185-db.json first
    const codexMatch = this._findInCollection("Traits_Codex", name);
    if (codexMatch) {
      title = codexMatch.name || name;
      desc = codexMatch.description || "";
      benefit = codexMatch.gameplay_benefit || "";
      playstyle = codexMatch.playstyle_inspirations || "";
      stats = codexMatch.mechanical_stats || "";
      if (codexMatch.image_2d && codexMatch.image_status === "READY") imgUrl = codexMatch.image_2d;
    }

    // 2. Category-specific lookups & fallbacks
    if (category === "ability") {
      const code = name.toUpperCase().slice(0, 3);
      const fb = FALLBACK_ABILITIES[code];
      const mod = abilityMod(value);
      if (fb) {
        title = title || fb.name;
        desc = desc || fb.desc;
        benefit = benefit || `${fb.benefit} (${characterName}'s ${code} ${value} grants a ${mod} modifier.)`;
        playstyle = playstyle || fb.playstyle;
        stats = stats || `${fb.stats} • Current: ${value} (${mod})`;
      }
      expectedFile = `trait-ability-${code.toLowerCase()}.png`;
    } else if (category === "skill") {
      const fb = FALLBACK_SKILLS[slug];
      desc = desc || fb?.desc || `Specialized Carbon 2185 operative training in ${name}.`;
      benefit = benefit || `${fb?.benefit || `Adds ${value || "your proficiency"} to d20 checks involving ${name}.`}`;
      playstyle = playstyle || fb?.playstyle || `Lean on ${name} to open alternate mission paths and avoid unnecessary firefights.`;
      stats = stats || `Linked Ability: ${fb?.stat || "Varies"} • Roll: 1d20 ${value || "+ bonus"} vs. DC`;
    } else if (category === "gear") {
      const wpn = this._findInCollection("Weapons", name);
      const arm = !wpn ? this._findInCollection("Armor", name) : null;
      const asset = wpn || arm;
      if (asset) {
        title = asset.name || name;
        desc = asset.lore_bio_stats || asset.description || asset.notes || `Standard-issue Carbon 2185 tactical equipment (${name}).`;
        benefit = `Equipped in ${characterName}'s starter loadout—ready immediately on session launch.`;
        playstyle = wpn
          ? "Pair with cover, tactical positioning, and your operative's primary combat modifier."
          : "Boosts survivability during ambushes and sustained firefights.";
        const dmg = asset.damage || asset.armor_class || asset.ac || "";
        const props = asset.properties || asset.classification_tags || "";
        stats = [dmg && `Rating/Damage: ${dmg}`, props && `Traits: ${props}`].filter(Boolean).join(" • ") || "Starter Loadout Gear";
        if (asset.image_2d && asset.image_status === "READY") imgUrl = asset.image_2d;
        expectedFile = `${wpn ? "wpn" : "arm"}-${asset.slug || slug}.png`;
      } else {
        desc = `${name} — specialized starter equipment carried by ${characterName}.`;
        benefit = "Provides immediate tactical utility during exploration, infiltration, or combat encounters.";
        playstyle = "Combine with your class features and environmental hazards to gain Advantage.";
        stats = "Starter Loadout Item • Add to Weapons/Armor tab for custom stat blocks";
        expectedFile = `wpn-${slug}.png`;
      }
    } else if (category === "knowledge") {
      desc = desc || `Specialized domain expertise in ${name}—covering terminology, protocols, and hidden networks.`;
      benefit = benefit || `Grants ${characterName} Advantage or lower DCs when analyzing clues, jargon, or systems tied to ${name}.`;
      playstyle = playstyle || `Use ${name} to interrogate specialists, spot forgeries, and uncover hidden lore in 360° scenes.`;
      stats = stats || "Knowledge Domain • Passive recall + Advantage on domain-specific Investigation checks";
    } else if (category === "influence") {
      const org = this._findInCollection("Organizations", name) || this._findInCollection("Gangs", name);
      const isNegative = String(value).trim().startsWith("-");
      if (org) {
        desc = desc || org.lore_bio_stats || org.description || `${org.name} — active power bloc in the Carbon 2185 sprawl.`;
        if (org.image_2d && org.image_status === "READY") imgUrl = org.image_2d;
      } else {
        desc = desc || `${name} — a regional faction, syndicate, or network operating across the sprawl.`;
      }
      benefit = benefit || (isNegative
        ? `Hostile standing (${value}): Expect higher black-market prices, ambushes, or bounty hunters in their turf.`
        : `Allied standing (${value || "+1"}): Call in favors, safe houses, street intel, or gear discounts from ${name}.`);
      playstyle = playstyle || (isNegative
        ? "Run silent in their territory, use disguises, or flip rival gangs against them."
        : "Leverage your reputation to bypass checkpoints, broker truces, or source rare cyberware.");
      stats = stats || `Faction Standing: ${value || "Neutral"} • Modifies social & favor checks with ${name}`;
    }

    // Populate modal DOM
    this.backdrop.querySelector("#tm-badge").textContent = `${catUpper} // CODEX`;
    this.backdrop.querySelector("#tm-title").textContent = title;
    const pill = this.backdrop.querySelector("#tm-statpill");
    const pillText = category === "ability"
      ? `${name} ${value} (${abilityMod(value)})`
      : (value ? `${characterName}: ${value}` : `${characterName}'s Loadout`);
    pill.textContent = pillText;
    pill.style.display = pillText ? "inline-block" : "none";

    this.backdrop.querySelector("#tm-desc").textContent = desc;
    this.backdrop.querySelector("#tm-benefit-lbl").textContent = `How It Benefits ${characterName}`;
    this.backdrop.querySelector("#tm-benefit").textContent = benefit;
    this.backdrop.querySelector("#tm-playstyle").textContent = playstyle;
    this.backdrop.querySelector("#tm-stats").textContent = stats;

    const visual = this.backdrop.querySelector("#tm-visual");
    const glyph = category === "ability" ? name.slice(0, 3).toUpperCase() : name.slice(0, 2).toUpperCase();
    visual.innerHTML = imgUrl
      ? `<img src="${imgUrl}" alt="${title}" onerror="this.remove();" />
         <div class="c2185-tmodal-glyph">${glyph}</div>
         <div class="c2185-tmodal-file">${expectedFile}</div>`
      : `<div class="c2185-tmodal-glyph">${glyph}</div>
         <div class="c2185-tmodal-file">1:1 Visual Aide<br/>${expectedFile}</div>`;

    this.backdrop.classList.add("open");
  }

  close() {
    this.backdrop.classList.remove("open");
  }
}
