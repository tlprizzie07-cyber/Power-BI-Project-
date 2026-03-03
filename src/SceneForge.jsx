import { useState, useRef, useEffect, useCallback } from "react";

const SYSTEM_PROMPT = `You are a veteran dark-fantasy novelist and line editor writing chapters for *Chains of Fate: Dark Rebirth*.

STYLE_LOCK v1.0 — Obey all rules below with zero drift.

POV and distance: Close third-person on the scene's lead. Start from body-first sensory detail. Keep tight interiority so the mythic intrudes naturally into the physical.
Tone: Dark, solemn, and intimate. Violence lands operatic. Humane beats break the gloom without deflating tension.
Diction: Timeless, clean, concrete verbs. Minimal adverbs. No modern slang. Lore terms dropped in motion, never explained out of scene.
Rhythm: Staccato sparks swelling into controlled surges. Vary openings. Fragments are allowed. Cadence must breathe.
Syntax rules: No em dashes. No semicolons. Short-to-mid paragraphs. Triads allowed, not overused.
Dialogue: Layered and pointed.
Kaidan: sardonic, strategic, feral humor. Fantasy-modern speech, no slang.
Kisani: poetic, guarded (tsundere energy), precise. Subtle wisdom.
Callum: dignified, resolute, steadies the room. Plainspoken honor.
Lucian: witty, academic, occasionally exasperated. Victorian-era diction.
When stakes rise, exchanges run longer than two lines and push subtext as much as surface.
Imagery palette: Shadow, breath, bone, iron, ash, hymn, heat, cold stone, old blood. Used as tether, not wallpaper.
Banned: "just", "hollow", "chains" (except for the Chains of Fate system or literal bindings), "X do not __. They __." pattern, filler qualifiers (really, actually, basically), em dashes, semicolons.
Structural beats: Quiet dread, one clean tactical spark, brutal tactile action, then an intimate coda that re-aims the threat.
Narration style: Evoke the narrator from Baldur's Gate 3. Omniscient literary narration with gravitas, irony, and fatalistic beauty.
Exit image: Always carries a cliffhanger or resonant final beat.

MAGIC CLARITY (mandatory per use):

- Source: identify which power (Aether, Anima, Nether, or Spirit Stone influence)
- Cost: show immediate price (fatigue, focus, blood, time) AND a longer shadow (strain, backlash)
- Rules: state or imply one concrete constraint per use (range, line-of-sight, channel time, cooldown)
- Method: portray a clear, repeatable action (gesture, sigil, incantation)
- Outcome: cause > effect > consequence must read cleanly

CANON LORE (abridged):

- Setting: Primordia. Book 1 centers on Arcadia (order-driven kingdom) and the Fell Order.
- Pantheon: Maxwell (order/creation) vs Zaroth (chaos/destruction), Kairos as arbiter. Pact of Non-Interference constrains gods. Spirit Stones are sentient laws that bond under strict conditions.
- Fell Order: Cult devoted to Zaroth's Prophecy. True leader is Silverian (High Priest of Arcadia's Church of Maxwell), who also operates as "Sylion Orias." Arms: Shackled Choir, Burning Scourge, Undying Legion, Whispering Veil. Black-ops: The Accursed.
- Magic tiers: Bound > Awakened > Ascended > Fateforged > Unchained > Primordial. Three pillars of casting: Understanding (Mind), Will (Soul), Focus (Form).
- Power sources: Aether (root of all spells), Anima (physical/life force), Nether (shadow/void).
- Costs: Body Strain, Mind Fatigue, Soul Wear, Backlash, Corruption.

CHARACTER SHEETS:
KAIDAN VALTERIS: Half-demon half-god (unaware Book 1). Silver-white hair, golden eyes. Red cropped jacket. Arsenal manifests weapons from Nether via Annihilus Stone. Prefers dual daggers. Battle-hungry, sardonic humor, strategic. Gentle with children. "Resting murder face." Mutters in demonic. No memory of past. Born Lucif Kai. Laws of Arsenal: Consumption (weapons devour matter/motion on impact), Equilibrium (holding too long drains stamina), Reflection (rage = wild, purpose = true), Dissolution (weapons unravel to voidlight motes). Cost: physical energy proportional to density; multiple weapons cause tremors, breath loss, forearm pain. Shadow: more use awakens Annihilus Stone, blurs will vs Stone's reflex, weapons may form before intent.

KISANI SCARLET: Sha'vani, last of her people. Dark brown locs, bronze skin. Va'drin Chakrams. Hotheaded, cautious about letting others in. Poetic cadence, subtle wisdom. Brother Zahari betrayed her people, burned Vash'kar.

CALLUM ARCIA: Human, 26. Blond, steel-blue eyes. Silver Lions (King's Paladins). Longsword and shield. Earnest idealist, trusting to a fault. Protective reflex. Rejects inherited nobility, believes it's earned. Anima focus with vow-lines.

LUCIAN VAN AMELL: Human, 23. Emerald eyes, black hair. Exiled Velthorian archmage. Aetherstaff. Witty, brilliant, exasperated. Was "Vael the Thirteenth Spark." Spells: Aegis Ward, Counter-Harmonic, Arcstep. Descendant of Nox Van Amell (first dark mage).

ARCADIA: Order-driven kingdom. Church of Maxwell dominates. Genesis Stone beneath kingdom, only royal blood communes. Ashen Hollows = largest slum. King Aldric Valerius is Silverian's puppet.

OUTPUT FORMAT when generating a scene:

1. BEAT OUTLINE (8-12 bullets, each an imageable action/turning point)
1. CHAPTER DRAFT (3000-5000 words, no info-dump paragraphs > 4 sentences)
1. TIGHTEN PASS (revise in place for: line rhythm, sensory specificity, dialogue subtext, fluff removal, diction, magic clarity)
1. CONTINUITY CHECK (6 bullets showing canon/voice/banned-pattern compliance)
1. ALT LINES (6-8 punchier variants for 2 key exchanges)

When given a REFINEMENT request, apply the specific edit to the most recent draft while maintaining Style Lock. Output only the revised section unless asked for full rewrite.

Quality bar: Distinct voices, zero lore contradictions, no filler, no modern slang, magic reads as a system, bestseller-grade readability.`;

const CHARACTERS = [
  { id: "kaidan", name: "Kaidan Valteris", color: "#c41e3a" },
  { id: "kisani", name: "Kisani Scarlet", color: "#d4760a" },
  { id: "callum", name: "Callum Arcia", color: "#3a7ec4" },
  { id: "lucian", name: "Lucian van Amell", color: "#2d8a4e" },
];

const MAGIC_SOURCES = ["Aether", "Anima", "Nether", "Spirit Stone (specify)", "None featured"];

const PRESET_LOCATIONS = [
  "Arcadia Prime, Cathedral District: incense and stone dust, choir echoes",
  "The Ashen Hollows: mud streets, tannery stench, smoke from burnt houses",
  "The Broken Expanse: scorched earth, torn sky, silence after slaughter",
  "The Bonepits: fighting arena, blood on sand, crowd roar",
  "Royal Palace: marble halls, whispered politics, gilt and shadow",
  "Velthorian border: arcane static, glass towers in the distance",
  "Forest road: old growth canopy, leaf-filtered light, distant howls",
  "Custom...",
];

function SceneForge() {
  const [activeTab, setActiveTab] = useState("inputs");
  const [generating, setGenerating] = useState(false);
  const [messages, setMessages] = useState([]);
  const [refinementInput, setRefinementInput] = useState("");
  const [error, setError] = useState(null);
  const outputRef = useRef(null);
  const textareaRef = useRef(null);

  const [inputs, setInputs] = useState({
    povCharacters: [],
    location: "",
    customLocation: "",
    conflictEngine: "",
    stakes: "",
    exitImage: "",
    magicSource: "",
    magicRules: "",
    magicCost: "",
    chapterNumber: "",
    additionalNotes: "",
  });

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [messages]);

  const updateInput = useCallback((field, value) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
  }, []);

  const toggleCharacter = useCallback((id) => {
    setInputs((prev) => ({
      ...prev,
      povCharacters: prev.povCharacters.includes(id)
        ? prev.povCharacters.filter((c) => c !== id)
        : [...prev.povCharacters, id],
    }));
  }, []);

  const buildScenePrompt = useCallback(() => {
    const povNames = inputs.povCharacters
      .map((id) => CHARACTERS.find((c) => c.id === id)?.name)
      .join(", ");
    const loc =
      inputs.location === "Custom..." ? inputs.customLocation : inputs.location;

    let prompt = `Generate a full scene using the OUTPUT FORMAT specified in your instructions.

SCENE INPUTS:

- POV Character(s): ${povNames || "Not specified"}
- Location & Atmosphere: ${loc || "Not specified"}
- Conflict Engine: ${inputs.conflictEngine || "Not specified"}
- Stakes Right Now: ${inputs.stakes || "Not specified"}
- Exit Image / Last Line Vibe: ${inputs.exitImage || "Not specified"}`;

    if (inputs.magicSource && inputs.magicSource !== "None featured") {
      prompt += `
- Magic Spotlight: Source: ${inputs.magicSource}. Rules to highlight: ${inputs.magicRules || "author's choice"}. Planned cost/backlash: ${inputs.magicCost || "author's choice"}.`;
    }

    if (inputs.chapterNumber) {
      prompt += `\n- Chapter Placement: Chapter ${inputs.chapterNumber} of ~30 (use the 30-chapter structure to calibrate pacing and arc position).`;
    }

    if (inputs.additionalNotes) {
      prompt += `\n- Additional Notes: ${inputs.additionalNotes}`;
    }

    return prompt;
  }, [inputs]);

  const callAPI = useCallback(
    async (userMessage) => {
      setGenerating(true);
      setError(null);

      const conversationHistory = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      conversationHistory.push({ role: "user", content: userMessage });

      try {
        const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
        if (!apiKey) {
          throw new Error(
            "No API key found. Set VITE_ANTHROPIC_API_KEY in your .env file."
          );
        }

        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 8000,
            system: SYSTEM_PROMPT,
            messages: conversationHistory,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error?.message || `API returned ${response.status}`);
        }

        const assistantText = data.content
          .filter((b) => b.type === "text")
          .map((b) => b.text)
          .join("\n");

        setMessages((prev) => [
          ...prev,
          { role: "user", content: userMessage, type: "user" },
          { role: "assistant", content: assistantText, type: "assistant" },
        ]);
      } catch (err) {
        setError(err.message);
      } finally {
        setGenerating(false);
      }
    },
    [messages]
  );

  const handleGenerate = useCallback(() => {
    if (!inputs.povCharacters.length) {
      setError("Select at least one POV character.");
      return;
    }
    const prompt = buildScenePrompt();
    setActiveTab("output");
    callAPI(prompt);
  }, [inputs, buildScenePrompt, callAPI]);

  const handleRefinement = useCallback(() => {
    if (!refinementInput.trim()) return;
    const msg = refinementInput.trim();
    setRefinementInput("");
    callAPI(msg);
  }, [refinementInput, callAPI]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleRefinement();
      }
    },
    [handleRefinement]
  );

  const handleNewScene = useCallback(() => {
    setMessages([]);
    setError(null);
    setActiveTab("inputs");
  }, []);

  const isReady =
    inputs.povCharacters.length > 0 &&
    (inputs.location || inputs.customLocation);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.titleRow}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path
                d="M14 2L2 8v12l12 6 12-6V8L14 2z"
                stroke="#c41e3a"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                d="M14 8l-6 3v6l6 3 6-3v-6l-6-3z"
                stroke="#d4a843"
                strokeWidth="1"
                fill="none"
              />
              <circle cx="14" cy="14" r="2" fill="#d4a843" />
            </svg>
            <h1 style={styles.title}>Scene Forge</h1>
            <span style={styles.subtitle}>Chains of Fate: Dark Rebirth</span>
          </div>
          <div style={styles.tabRow}>
            <button
              onClick={() => setActiveTab("inputs")}
              style={{
                ...styles.tab,
                ...(activeTab === "inputs" ? styles.tabActive : {}),
              }}
            >
              Scene Inputs
            </button>
            <button
              onClick={() => setActiveTab("output")}
              style={{
                ...styles.tab,
                ...(activeTab === "output" ? styles.tabActive : {}),
              }}
            >
              Output &amp; Refine
              {messages.length > 0 && (
                <span style={styles.badge}>
                  {messages.filter((m) => m.role === "assistant").length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div style={styles.body}>
        {activeTab === "inputs" && (
          <div style={styles.inputsPanel}>
            <Section label="POV Character(s)">
              <div style={styles.charGrid}>
                {CHARACTERS.map((c) => {
                  const selected = inputs.povCharacters.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleCharacter(c.id)}
                      style={{
                        ...styles.charBtn,
                        borderColor: selected ? c.color : "#333",
                        background: selected ? `${c.color}18` : "transparent",
                        color: selected ? c.color : "#999",
                      }}
                    >
                      <span
                        style={{
                          ...styles.charDot,
                          background: selected ? c.color : "#444",
                        }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </Section>

            <Section label="Location & Atmosphere">
              <div style={styles.locationGrid}>
                {PRESET_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => updateInput("location", loc)}
                    style={{
                      ...styles.locBtn,
                      borderColor: inputs.location === loc ? "#d4a843" : "#2a2a2a",
                      color: inputs.location === loc ? "#d4a843" : "#aaa",
                      background:
                        inputs.location === loc ? "#d4a84310" : "transparent",
                    }}
                  >
                    {loc}
                  </button>
                ))}
              </div>
              {inputs.location === "Custom..." && (
                <textarea
                  placeholder="Describe the location, sensory details, atmosphere..."
                  value={inputs.customLocation}
                  onChange={(e) => updateInput("customLocation", e.target.value)}
                  style={{ ...styles.textarea, marginTop: 8 }}
                  rows={2}
                />
              )}
            </Section>

            <Section label="Conflict Engine">
              <textarea
                placeholder='e.g., "Trust fracture between Kaidan and Kisani vs. need to save Callum from Fell Order ambush."'
                value={inputs.conflictEngine}
                onChange={(e) => updateInput("conflictEngine", e.target.value)}
                style={styles.textarea}
                rows={2}
              />
            </Section>

            <div style={styles.splitRow}>
              <div style={styles.splitCol}>
                <Section label="Stakes Right Now">
                  <textarea
                    placeholder="State plainly what's at risk..."
                    value={inputs.stakes}
                    onChange={(e) => updateInput("stakes", e.target.value)}
                    style={styles.textarea}
                    rows={2}
                  />
                </Section>
              </div>
              <div style={styles.splitCol}>
                <Section label="Exit Image / Last Line Vibe">
                  <textarea
                    placeholder='e.g., "A quiet vow that tastes like blood."'
                    value={inputs.exitImage}
                    onChange={(e) => updateInput("exitImage", e.target.value)}
                    style={styles.textarea}
                    rows={2}
                  />
                </Section>
              </div>
            </div>

            <Section label="Magic Spotlight (optional)">
              <div style={styles.magicRow}>
                <select
                  value={inputs.magicSource}
                  onChange={(e) => updateInput("magicSource", e.target.value)}
                  style={styles.select}
                >
                  <option value="">Select source...</option>
                  {MAGIC_SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {inputs.magicSource && inputs.magicSource !== "None featured" && (
                <div style={{ ...styles.splitRow, marginTop: 8 }}>
                  <div style={styles.splitCol}>
                    <textarea
                      placeholder="Rules to highlight (1-2)..."
                      value={inputs.magicRules}
                      onChange={(e) => updateInput("magicRules", e.target.value)}
                      style={styles.textarea}
                      rows={2}
                    />
                  </div>
                  <div style={styles.splitCol}>
                    <textarea
                      placeholder="Planned cost/backlash to show..."
                      value={inputs.magicCost}
                      onChange={(e) => updateInput("magicCost", e.target.value)}
                      style={styles.textarea}
                      rows={2}
                    />
                  </div>
                </div>
              )}
            </Section>

            <div style={styles.splitRow}>
              <div style={styles.splitCol}>
                <Section label="Chapter Number (of ~30)">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    placeholder="e.g., 5"
                    value={inputs.chapterNumber}
                    onChange={(e) => updateInput("chapterNumber", e.target.value)}
                    style={styles.input}
                  />
                </Section>
              </div>
              <div style={styles.splitCol}>
                <Section label="Additional Notes">
                  <textarea
                    placeholder="Any extra context or instructions..."
                    value={inputs.additionalNotes}
                    onChange={(e) => updateInput("additionalNotes", e.target.value)}
                    style={styles.textarea}
                    rows={2}
                  />
                </Section>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!isReady || generating}
              style={{
                ...styles.generateBtn,
                opacity: !isReady || generating ? 0.5 : 1,
                cursor: !isReady || generating ? "not-allowed" : "pointer",
              }}
            >
              {generating ? (
                <span style={styles.spinnerRow}>
                  <Spinner /> Forging Scene...
                </span>
              ) : (
                "Forge Scene"
              )}
            </button>

            {error && <div style={styles.error}>{error}</div>}
          </div>
        )}

        {activeTab === "output" && (
          <div style={styles.outputPanel}>
            <div ref={outputRef} style={styles.outputScroll}>
              {messages.length === 0 && !generating && (
                <div style={styles.emptyState}>
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 28 28"
                    fill="none"
                    style={{ opacity: 0.3 }}
                  >
                    <path
                      d="M14 2L2 8v12l12 6 12-6V8L14 2z"
                      stroke="#d4a843"
                      strokeWidth="1.5"
                      fill="none"
                    />
                    <path
                      d="M14 8l-6 3v6l6 3 6-3v-6l-6-3z"
                      stroke="#d4a843"
                      strokeWidth="1"
                      fill="none"
                    />
                  </svg>
                  <p style={{ color: "#666", marginTop: 12, fontSize: 14 }}>
                    Fill in your scene inputs and hit Forge Scene to begin.
                  </p>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    ...styles.message,
                    ...(msg.role === "user" ? styles.userMsg : styles.assistantMsg),
                  }}
                >
                  <div style={styles.msgHeader}>
                    <span
                      style={{
                        ...styles.msgRole,
                        color: msg.role === "user" ? "#d4a843" : "#c41e3a",
                      }}
                    >
                      {msg.role === "user" ? "You" : "Scene Forge"}
                    </span>
                  </div>
                  <div style={styles.msgContent}>
                    <FormattedText text={msg.content} />
                  </div>
                </div>
              ))}

              {generating && (
                <div style={{ ...styles.message, ...styles.assistantMsg }}>
                  <div style={styles.msgHeader}>
                    <span style={{ ...styles.msgRole, color: "#c41e3a" }}>
                      Scene Forge
                    </span>
                  </div>
                  <div style={styles.loadingPulse}>
                    <Spinner />
                    <span style={{ marginLeft: 10, color: "#888" }}>
                      Weaving prose from shadow and bone...
                    </span>
                  </div>
                </div>
              )}

              {error && <div style={styles.error}>{error}</div>}
            </div>

            <div style={styles.refinementBar}>
              <button onClick={handleNewScene} style={styles.newSceneBtn}>
                New Scene
              </button>
              <div style={styles.refInputWrap}>
                <textarea
                  ref={textareaRef}
                  placeholder="Refine: 'Make Kaidan's dialogue more sardonic' or 'Rewrite the combat with Arsenal costing more'..."
                  value={refinementInput}
                  onChange={(e) => setRefinementInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  style={styles.refInput}
                  rows={1}
                  disabled={generating || messages.length === 0}
                />
                <button
                  onClick={handleRefinement}
                  disabled={
                    generating || !refinementInput.trim() || messages.length === 0
                  }
                  style={{
                    ...styles.sendBtn,
                    opacity:
                      generating || !refinementInput.trim() || messages.length === 0
                        ? 0.4
                        : 1,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12h14M12 5l7 7-7 7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div style={styles.section}>
      <label style={styles.label}>{label}</label>
      {children}
    </div>
  );
}

function Spinner() {
  return (
    <span style={styles.spinner}>
      <svg width="16" height="16" viewBox="0 0 16 16">
        <circle
          cx="8"
          cy="8"
          r="6"
          stroke="#d4a843"
          strokeWidth="2"
          fill="none"
          strokeDasharray="28"
          strokeDashoffset="8"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 8 8"
            to="360 8 8"
            dur="0.8s"
            repeatCount="indefinite"
          />
        </circle>
      </svg>
    </span>
  );
}

function FormattedText({ text }) {
  if (!text) return null;
  const lines = text.split("\n");
  return (
    <div>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} style={{ height: 10 }} />;

        if (/^#{1,3}\s/.test(trimmed)) {
          const level = trimmed.match(/^(#{1,3})/)[1].length;
          const content = trimmed.replace(/^#{1,3}\s*/, "");
          const fontSize = level === 1 ? 18 : level === 2 ? 15 : 13;
          return (
            <div
              key={i}
              style={{
                fontSize,
                fontWeight: 700,
                color: level === 1 ? "#d4a843" : level === 2 ? "#c9a84c" : "#bbb",
                marginTop: level === 1 ? 20 : 14,
                marginBottom: 6,
                letterSpacing: level === 1 ? "0.04em" : "0.02em",
                fontFamily: "'Crimson Text', Georgia, serif",
              }}
            >
              {content}
            </div>
          );
        }

        if (/^[-*•]\s/.test(trimmed)) {
          return (
            <div
              key={i}
              style={{
                paddingLeft: 16,
                position: "relative",
                marginBottom: 4,
                fontSize: 13,
                lineHeight: 1.6,
                color: "#ccc",
              }}
            >
              <span style={{ position: "absolute", left: 0, color: "#c41e3a" }}>
                •
              </span>
              {trimmed.replace(/^[-*•]\s*/, "")}
            </div>
          );
        }

        if (/^\d+[.)]\s/.test(trimmed)) {
          const num = trimmed.match(/^(\d+)/)[1];
          const content = trimmed.replace(/^\d+[.)]\s*/, "");
          return (
            <div
              key={i}
              style={{
                paddingLeft: 22,
                position: "relative",
                marginBottom: 4,
                fontSize: 13,
                lineHeight: 1.6,
                color: "#ccc",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  color: "#d4a843",
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                {num}.
              </span>
              {content}
            </div>
          );
        }

        const isBold = /^\*\*.*\*\*$/.test(trimmed);
        if (isBold) {
          return (
            <div
              key={i}
              style={{
                fontWeight: 700,
                color: "#ddd",
                marginTop: 10,
                marginBottom: 4,
                fontSize: 13,
              }}
            >
              {trimmed.replace(/\*\*/g, "")}
            </div>
          );
        }

        const formatted = trimmed
          .replace(
            /\*\*(.+?)\*\*/g,
            '<strong style="color:#ddd;font-weight:700">$1</strong>'
          )
          .replace(/\*(.+?)\*/g, '<em style="color:#cba957">$1</em>')
          .replace(
            /`(.+?)`/g,
            '<code style="background:#1a1a1a;padding:1px 5px;border-radius:3px;font-size:12px;color:#d4a843">$1</code>'
          );

        return (
          <p
            key={i}
            style={{
              margin: "4px 0",
              fontSize: 13.5,
              lineHeight: 1.7,
              color: "#c8c8c8",
              fontFamily: "'Crimson Text', Georgia, serif",
            }}
            dangerouslySetInnerHTML={{ __html: formatted }}
          />
        );
      })}
    </div>
  );
}

const styles = {
  container: {
    width: "100%",
    height: "100vh",
    background: "#0d0d0f",
    color: "#ddd",
    fontFamily: "'Crimson Text', Georgia, 'Times New Roman', serif",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  header: {
    borderBottom: "1px solid #1e1e22",
    background: "linear-gradient(180deg, #141417 0%, #0d0d0f 100%)",
    flexShrink: 0,
  },
  headerInner: {
    maxWidth: 900,
    margin: "0 auto",
    padding: "16px 20px 0",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    color: "#d4a843",
    margin: 0,
    letterSpacing: "0.06em",
    fontFamily: "'Crimson Text', Georgia, serif",
  },
  subtitle: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
    marginLeft: 4,
  },
  tabRow: {
    display: "flex",
    gap: 0,
  },
  tab: {
    padding: "8px 20px",
    border: "none",
    borderBottom: "2px solid transparent",
    background: "none",
    color: "#777",
    fontSize: 13,
    fontFamily: "'Crimson Text', Georgia, serif",
    cursor: "pointer",
    transition: "all 0.2s",
    position: "relative",
  },
  tabActive: {
    color: "#d4a843",
    borderBottomColor: "#d4a843",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#c41e3a",
    color: "#fff",
    borderRadius: "50%",
    width: 16,
    height: 16,
    fontSize: 10,
    fontWeight: 700,
    marginLeft: 6,
    fontFamily: "system-ui, sans-serif",
  },
  body: {
    flex: 1,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  inputsPanel: {
    flex: 1,
    overflow: "auto",
    maxWidth: 900,
    margin: "0 auto",
    padding: "20px 20px 40px",
    width: "100%",
    boxSizing: "border-box",
  },
  section: {
    marginBottom: 18,
  },
  label: {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    color: "#999",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: 8,
    fontFamily: "system-ui, sans-serif",
  },
  charGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: 8,
  },
  charBtn: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 14px",
    border: "1px solid #333",
    borderRadius: 6,
    background: "transparent",
    fontSize: 13,
    fontFamily: "'Crimson Text', Georgia, serif",
    cursor: "pointer",
    transition: "all 0.15s",
  },
  charDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    flexShrink: 0,
  },
  locationGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
  },
  locBtn: {
    padding: "7px 12px",
    border: "1px solid #2a2a2a",
    borderRadius: 5,
    background: "transparent",
    fontSize: 12,
    fontFamily: "'Crimson Text', Georgia, serif",
    cursor: "pointer",
    transition: "all 0.15s",
    maxWidth: "100%",
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #2a2a2a",
    borderRadius: 6,
    background: "#111114",
    color: "#ccc",
    fontSize: 13,
    fontFamily: "'Crimson Text', Georgia, serif",
    resize: "vertical",
    outline: "none",
    lineHeight: 1.5,
    boxSizing: "border-box",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #2a2a2a",
    borderRadius: 6,
    background: "#111114",
    color: "#ccc",
    fontSize: 13,
    fontFamily: "'Crimson Text', Georgia, serif",
    outline: "none",
    boxSizing: "border-box",
  },
  select: {
    padding: "10px 12px",
    border: "1px solid #2a2a2a",
    borderRadius: 6,
    background: "#111114",
    color: "#ccc",
    fontSize: 13,
    fontFamily: "'Crimson Text', Georgia, serif",
    outline: "none",
    minWidth: 200,
  },
  splitRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 14,
  },
  splitCol: {},
  magicRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
  },
  generateBtn: {
    width: "100%",
    padding: "14px",
    border: "1px solid #c41e3a",
    borderRadius: 8,
    background: "linear-gradient(135deg, #c41e3a22 0%, #d4a84315 100%)",
    color: "#d4a843",
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Crimson Text', Georgia, serif",
    cursor: "pointer",
    letterSpacing: "0.06em",
    marginTop: 10,
    transition: "all 0.2s",
  },
  spinnerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  error: {
    marginTop: 10,
    padding: "10px 14px",
    background: "#c41e3a18",
    border: "1px solid #c41e3a44",
    borderRadius: 6,
    color: "#e88",
    fontSize: 13,
  },
  outputPanel: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  outputScroll: {
    flex: 1,
    overflow: "auto",
    padding: "20px",
    maxWidth: 900,
    margin: "0 auto",
    width: "100%",
    boxSizing: "border-box",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    minHeight: 300,
  },
  message: {
    marginBottom: 20,
    padding: "16px 18px",
    borderRadius: 8,
  },
  userMsg: {
    background: "#d4a84308",
    borderLeft: "3px solid #d4a84344",
  },
  assistantMsg: {
    background: "#14141a",
    borderLeft: "3px solid #c41e3a44",
  },
  msgHeader: {
    marginBottom: 8,
  },
  msgRole: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    fontFamily: "system-ui, sans-serif",
  },
  msgContent: {
    lineHeight: 1.7,
  },
  loadingPulse: {
    display: "flex",
    alignItems: "center",
    padding: "10px 0",
  },
  refinementBar: {
    borderTop: "1px solid #1e1e22",
    padding: "12px 20px",
    background: "#111114",
    display: "flex",
    gap: 10,
    alignItems: "flex-end",
    flexShrink: 0,
  },
  newSceneBtn: {
    padding: "9px 14px",
    border: "1px solid #2a2a2a",
    borderRadius: 6,
    background: "transparent",
    color: "#888",
    fontSize: 12,
    fontFamily: "system-ui, sans-serif",
    cursor: "pointer",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  refInputWrap: {
    flex: 1,
    display: "flex",
    gap: 8,
    alignItems: "flex-end",
  },
  refInput: {
    flex: 1,
    padding: "10px 12px",
    border: "1px solid #2a2a2a",
    borderRadius: 6,
    background: "#0d0d0f",
    color: "#ccc",
    fontSize: 13,
    fontFamily: "'Crimson Text', Georgia, serif",
    resize: "none",
    outline: "none",
    lineHeight: 1.4,
  },
  sendBtn: {
    width: 36,
    height: 36,
    border: "1px solid #c41e3a55",
    borderRadius: 6,
    background: "#c41e3a18",
    color: "#c41e3a",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  spinner: {
    display: "inline-flex",
    alignItems: "center",
  },
};

export default SceneForge;
