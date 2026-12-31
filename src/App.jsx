import React, { useMemo, useState } from 'react';
import { Snowflake, Sparkles, Trees, Sun, Moon, WandSparkles, RotateCcw, Send, Lightbulb, Gift, CloudSnow } from 'lucide-react';
import Village from './Village.jsx';
import HolidayNotes from './HolidayNotes.jsx';

const initialVillage = {
  name: 'Everpine Village',
  mood: 'A quiet alpine Christmas town',
  houses: [
    { x: -2.3, z: -0.8, scale: 1.05, label: 'The Bakery' },
    { x: 0, z: -1.6, scale: 0.85, label: 'The Toy Shop' },
    { x: 2.1, z: -0.5, scale: 1.1, label: 'The Cottage' }
  ]
};

const paletteOptions = [
  { id: 'classic', name: 'Classic Christmas', color: '#a34a43' },
  { id: 'candy', name: 'Candy cane', color: '#d77991' },
  { id: 'alpine', name: 'Alpine pine', color: '#557a69' },
  { id: 'midnight', name: 'Midnight blue', color: '#536c9b' }
];

function localVillage(prompt) {
  const lower = prompt.toLowerCase();
  const name = prompt.trim().split(/[,!.]/)[0].slice(0, 32) || 'Everpine Village';
  const palette = lower.includes('pink') || lower.includes('candy') ? 'candy'
    : lower.includes('blue') || lower.includes('night') ? 'midnight'
    : lower.includes('green') || lower.includes('forest') || lower.includes('alpine') ? 'alpine' : 'classic';
  const count = lower.includes('many') || lower.includes('busy') || lower.includes('market') ? 5 : 3;
  const labels = ['The Bakery', 'The Toy Shop', 'The Cocoa House', 'The Snow Lodge', 'The Bell Cottage'];
  const positions = [[-2.5,-0.8],[0,-1.7],[2.4,-0.6],[-1.4,1.5],[1.6,1.7]];
  const cats = /\b(cat|kitten)\b/i.test(prompt)
    ? [{ x: 0.15, z: 2.35, scale: 1, color: '#17191f', label: 'Black cat' }]
    : [];
  const objectRules = [
    ['snowman', /\b(snowman|snowmen|snow men)\b/i, -1.9, 2.5],
    ['gift', /\b(gifts?|present|presents|gift box)\b/i, 2.1, 2.4],
    ['candy-cane', /\b(candy cane|candy canes)\b/i, -2.8, -2.1],
    ['lamp', /\b(lamp post|lamppost|street lamp)\b/i, 2.9, -2.1],
    ['reindeer', /\b(reindeer|deer)\b/i, 0.1, 2.9]
  ];
  const decorations = objectRules.filter(([, pattern]) => pattern.test(prompt)).map(([type, , x, z]) => ({
    type, x, z, scale: 1, label: type === 'candy-cane' ? 'Candy cane' : type[0].toUpperCase() + type.slice(1)
  }));
  return {
    name: name.length > 3 ? name : 'Everpine Village',
    mood: prompt,
    palette,
    houses: labels.slice(0, count).map((label, i) => ({ x: positions[i][0], z: positions[i][1], scale: i === 1 ? 0.86 : 1, label })),
    cats,
    decorations
  };
}

export default function App() {
  const [village, setVillage] = useState(initialVillage);
  const [palette, setPalette] = useState('classic');
  const [prompt, setPrompt] = useState('');
  const [selected, setSelected] = useState('');
  const [snowfall, setSnowfall] = useState(true);
  const [night, setNight] = useState(true);
  const [busy, setBusy] = useState(false);
  const [frostBusy, setFrostBusy] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hello! I’m Frost. Tell me the kind of Christmas village you want, or ask me for a decorating idea.' }]);
  const [activeTab, setActiveTab] = useState('build');
  const [notice, setNotice] = useState('');

  const activePalette = useMemo(() => paletteOptions.find((item) => item.id === palette)?.name, [palette]);

  async function generateVillage(event) {
    event?.preventDefault();
    if (!prompt.trim()) {
      setNotice('Describe your village idea first, then generate it.');
      document.getElementById('village-prompt')?.focus();
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', prompt, village })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The village generator could not connect to the AI service.');
      if (!data.village?.houses?.length) throw new Error('No village returned');
      const asksForCat = /\b(cat|kitten)\b/i.test(prompt);
      const isAddRequest = /\b(add|also|include|put|place|bring)\b/i.test(prompt);
      const localObjects = localVillage(prompt);
      const generatedVillage = {
        ...data.village,
        houses: isAddRequest && village.houses?.length ? village.houses : (data.village.houses || village.houses),
        cats: [
          ...(isAddRequest ? (village.cats || []) : []),
          ...(data.village.cats || [])
        ],
        decorations: [
          ...(isAddRequest ? (village.decorations || []) : []),
          ...(data.village.decorations || []),
          ...localObjects.decorations.filter((item) =>
            !(data.village.decorations || []).some((existing) => existing.type === item.type)
          )
        ]
      };
      if (asksForCat && !generatedVillage.cats.length) {
        generatedVillage.cats.push({ x: 0.15, z: 2.35, scale: 1, color: '#17191f', label: 'Black cat' });
      }
      setVillage(generatedVillage);
      setPalette(generatedVillage.palette || palette);
      setSelected('');
      setNotice('Your village has been generated.');
    } catch (error) {
      const generated = localVillage(prompt);
      if (/\b(add|also|include|put|place|bring)\b/i.test(prompt) && village.houses?.length) {
        generated.houses = village.houses;
        generated.cats = [...(village.cats || []), ...(generated.cats || [])];
        generated.decorations = [...(village.decorations || []), ...(generated.decorations || [])];
      }
      setVillage(generated);
      setPalette(generated.palette);
      setSelected('');
      setNotice((error?.message || 'AI generation failed.') + ' A basic local layout was created instead.');
    } finally {
      setBusy(false);
    }
  }

  async function askFrost(event) {
    event?.preventDefault();
    const question = chatInput.trim();
    if (!question) return;
    setMessages((current) => [...current, { role: 'user', text: question }]);
    setChatInput('');
    setFrostBusy(true);
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'chat', message: question, village })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Frost could not reach the AI service.');
      if (!data.answer) throw new Error('Frost returned an empty response.');
      setMessages((current) => [...current, { role: 'assistant', text: data.answer }]);
    } catch (error) {
      setMessages((current) => [...current, { role: 'assistant', text: error?.message || 'Frost could not connect. Please try again.' }]);
    } finally {
      setFrostBusy(false);
    }
  }

  function resetVillage() {
    setVillage(initialVillage);
    setPalette('classic');
    setSelected('');
    setNotice('Back to your original village.');
  }

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="SnowGlobe home"><span className="brand-mark"><Snowflake size={19} /></span><span>snowglobe</span></a>
      <div className="top-note"><span className="live-dot" /> YOUR LITTLE WINTER WORLD</div>
      <button className="icon-button" onClick={() => setNight((value) => !value)} aria-label={night ? 'Switch to daytime' : 'Switch to night'}>{night ? <Moon size={18} /> : <Sun size={18} />}</button>
    </header>

    <section className="intro">
      <div><p className="eyebrow">A WORLD OF YOUR OWN</p><h1>Make a little <em>Christmas magic.</em></h1><p className="intro-copy">Build a winter village, add your own festive touches, and watch it come to life.</p></div>
      <div className="intro-stamp"><Sparkles size={17} /><span>Made for slow<br />winter moments</span></div>
    </section>

    <section className="workspace">
      <div className="scene-panel">
        <div className="scene-heading"><div><span className="scene-kicker">YOUR VILLAGE</span><h2>{village.name}</h2></div><span className="scene-status"><span className="live-dot" /> LIVE PREVIEW</span></div>
        <div className="canvas-wrap"><Village village={village} palette={palette} selected={selected} setSelected={setSelected} snowfall={snowfall} night={night} />
          <div className="canvas-tip"><RotateCcw size={13} /> Drag to look around · Scroll to zoom</div>
          <div className="weather-pill"><CloudSnow size={14} /> {snowfall ? 'Snowing softly' : 'Clear skies'}</div>
        </div>
        <div className="scene-footer"><span><Trees size={15} /> {village.houses.length} cosy places</span><span><Gift size={15} /> {activePalette}</span><button onClick={resetVillage}><RotateCcw size={14} /> Reset village</button></div>
      </div>

      <aside className="control-panel">
        <div className="tabs"><button className={activeTab === 'build' ? 'active' : ''} onClick={() => setActiveTab('build')}><WandSparkles size={15} /> Create</button><button className={activeTab === 'frost' ? 'active' : ''} onClick={() => setActiveTab('frost')}><Sparkles size={15} /> Ask Frost</button></div>
        {activeTab === 'build' ? <div className="control-content">
          <div className="section-title"><div><span className="eyebrow">01 / GENERATOR</span><h3>Dream it up</h3></div><span className="step-icon"><Sparkles size={17} /></span></div>
          <p className="helper">Describe the Christmas village you have in mind. Frost will help shape the scene.</p>
          <form onSubmit={generateVillage} className="generator-form">
            <label htmlFor="village-prompt">Your village idea</label>
            <textarea id="village-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="A cosy alpine village with a cocoa shop, warm lights and lots of pine trees..." rows={4} maxLength={500} aria-describedby="prompt-help" />
            <p className="prompt-help" id="prompt-help">Try: “Add a black cat beside the toy shop” or “Put a snowman near the entrance”.</p>
            <button className="primary-button" disabled={busy}>{busy ? 'Creating your village…' : <><Sparkles size={16} /> Generate my village</>}</button>
          </form>
          {notice && <p className="notice" role="status">{notice}</p>}
          <div className="divider" />
          <div className="section-title compact"><div><span className="eyebrow">02 / PERSONALISE</span><h3>Set the mood</h3></div></div>
          <label className="field-label">Colour palette</label>
          <div className="palette-grid">{paletteOptions.map((item) => <button key={item.id} className={palette === item.id ? 'palette-option chosen' : 'palette-option'} onClick={() => setPalette(item.id)} aria-pressed={palette === item.id}><span style={{ background: item.color }} /><span>{item.name}</span></button>)}</div>
          <div className="toggle-row"><div className="toggle-copy"><CloudSnow size={17} /><span><strong>Snowfall</strong><small>Let it snow over your village</small></span></div><button className={snowfall ? 'switch on' : 'switch'} onClick={() => setSnowfall((value) => !value)} aria-label="Toggle snowfall" aria-pressed={snowfall}><span /></button></div>
          <div className="toggle-row"><div className="toggle-copy">{night ? <Moon size={17} /> : <Sun size={17} />}<span><strong>Evening lights</strong><small>Switch between day and night</small></span></div><button className={night ? 'switch on' : 'switch'} onClick={() => setNight((value) => !value)} aria-label="Toggle evening lights" aria-pressed={night}><span /></button></div>
          <div className="divider" />
          <div className="section-title compact"><div><span className="eyebrow">03 / OBJECT LIBRARY</span><h3>What's in the snow globe</h3></div></div>
          <p className="helper">The village includes these built-in and prompt-addable 3D models.</p>
          <div className="object-library">
            {['Pine trees', 'Houses and cottages', 'Cats', 'Snowmen', 'Gift boxes', 'Candy canes', 'Street lamps', 'Reindeer'].map((item) => <span key={item}>{item}</span>)}
          </div>
          <div className="selection-note"><Lightbulb size={16} /><span>{selected ? <><strong>{selected}</strong> is selected in your village.</> : 'Tap a house or festive object in the scene to select it.'}</span></div>
        </div> : <div className="frost-content">
          <div className="frost-heading"><div className="frost-avatar"><Snowflake size={22} /></div><div><h3>Frost</h3><p>Your little Christmas companion</p></div><span className="online-label">HERE TO HELP</span></div>
          <div className="chat-messages" aria-live="polite">{messages.map((message, index) => <div className={'chat-message ' + message.role} key={index}><span>{message.role === 'assistant' ? 'F' : 'You'}</span><p>{message.text}</p></div>)}</div>
          <form className="chat-form" onSubmit={askFrost}><label htmlFor="frost-message">Ask Frost</label><div><input id="frost-message" disabled={frostBusy} value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="How should I decorate my village?" /><button aria-label="Send message" disabled={frostBusy || !chatInput.trim()}><Send size={16} /></button></div>{frostBusy && <p className="notice" role="status">Frost is thinking…</p>}</form>
          <div className="suggestions"><span>TRY ASKING</span><button type="button" onClick={() => setChatInput('Suggest a cosy village layout')}>Cosy layout</button><button type="button" onClick={() => setChatInput('What decorations should I add?')}>Decorations</button></div>
        </div>}
      </aside>
    </section>
    <HolidayNotes villageName={village.name} selected={selected} />
    <footer className="footer"><span>SNOWGLOBE <span className="footer-star">✳</span> A SMALL PLACE FOR BIG CHRISTMAS FEELINGS</span><span>Built one snowflake at a time.</span></footer>
  </main>;
}
