import React, { useEffect, useState } from 'react';
import { BookHeart, Gift, Heart, MessageCircle, Share2, Snowflake } from 'lucide-react';

const STORAGE_KEY = 'snowglobe-holiday-notes';

const NOTE_TYPES = ['wish', 'dedication', 'memory'];

function normalizeNote(note) {
  if (!note || typeof note !== 'object' || typeof note.text !== 'string') return null;
  const text = note.text.trim().slice(0, 500);
  if (!text) return null;
  return {
    id: Number.isFinite(note.id) ? note.id : Date.now(),
    type: NOTE_TYPES.includes(note.type) ? note.type : 'wish',
    author: typeof note.author === 'string' ? note.author.slice(0, 48) : 'A friend',
    text,
    dedication: typeof note.dedication === 'string' ? note.dedication.slice(0, 80) : 'The whole village',
    villageName: typeof note.villageName === 'string' ? note.villageName.slice(0, 32) : 'SnowGlobe'
  };
}

function readSharedNote() {
  const hash = window.location.hash;
  if (!hash.startsWith('#note=') || hash.length > 4000) return null;
  try {
    return normalizeNote(JSON.parse(decodeURIComponent(hash.slice(6))));
  } catch {
    return null;
  }
}

export default function HolidayNotes({ villageName, selected }) {
  const [type, setType] = useState('wish');
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [notes, setNotes] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved.map(normalizeNote).filter(Boolean).slice(0, 30) : [];
    } catch {
      return [];
    }
  });
  const [sharedNote, setSharedNote] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    setSharedNote(readSharedNote());
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      setStatus('Your browser could not save notes on this device.');
    }
  }, [notes]);

  function addNote(event) {
    event.preventDefault();
    if (!message.trim()) {
      setStatus('Write a short message first.');
      return;
    }
    const note = normalizeNote({
      id: Date.now(),
      type,
      author: author.trim() || 'A friend',
      text: message.trim(),
      dedication: selected || 'The whole village',
      villageName
    });
    if (!note) return;
    setNotes((current) => [note, ...current].slice(0, 30));
    setMessage('');
    setStatus('Your note is saved on this device. Share its link with someone far away.');
    setSharedNote(null);
  }

  async function shareNote(note) {
    const url = window.location.origin + window.location.pathname + '#note=' + encodeURIComponent(JSON.stringify(note));
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'A little note from ' + note.villageName,
          text: note.author + ' left a holiday message in SnowGlobe.',
          url
        });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setStatus('Share link copied. Send it to someone you miss.');
      } else {
        window.prompt('Copy this link to share your note:', url);
      }
    } catch (error) {
      if (error.name !== 'AbortError') setStatus('Could not open sharing. Please try copying the link from the address bar.');
    }
  }

  return <section className="memory-panel" aria-labelledby="holiday-notes-title">
    <div className="memory-intro">
      <div>
        <p className="eyebrow">A LITTLE WARMTH, SENT FROM AFAR</p>
        <h2 id="holiday-notes-title">Leave a note in the village</h2>
        <p>Send a wish, dedicate a decoration, or save a small memory for someone you care about.</p>
      </div>
      <span className="memory-mark"><Heart size={22} /></span>
    </div>

    {sharedNote && <article className="shared-note">
      <span className="note-type"><Gift size={14} /> A {sharedNote.type || 'holiday'} from afar</span>
      <p className="shared-note-text">“{sharedNote.text}”</p>
      <span className="shared-note-by">— {sharedNote.author || 'A friend'} · {sharedNote.villageName || 'SnowGlobe'}</span>
      <span className="shared-note-dedication">For: {sharedNote.dedication || 'The whole village'}</span>
      <button className="text-button" onClick={() => {
        setSharedNote(null);
        window.history.replaceState(null, '', window.location.pathname);
      }}>Close note</button>
    </article>}

    <div className="memory-grid">
      <form className="memory-form" onSubmit={addNote}>
        <label htmlFor="holiday-note-type">What would you like to leave?</label>
        <select id="holiday-note-type" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="wish">A holiday wish</option>
          <option value="dedication">A dedication</option>
          <option value="memory">A favourite memory</option>
        </select>
        <label htmlFor="holiday-note-author">Your name</label>
        <input id="holiday-note-author" value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Your name (optional)" maxLength={48} />
        <label htmlFor="holiday-note-message">Your message</label>
        <textarea id="holiday-note-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Wishing you warmth, wherever you are…" rows={3} maxLength={500} />
        <div className="dedication-target"><Heart size={15} /><span>Dedicated to: <strong>{selected || 'The whole village'}</strong></span></div>
        <button className="primary-button" type="submit"><BookHeart size={16} /> Leave this note</button>
        {status && <p className="notice" role="status">{status}</p>}
      </form>

      <div className="memory-list">
        <div className="memory-list-heading"><h3>Notes from the village</h3><span>{notes.length} saved here</span></div>
        {notes.length ? notes.map((note) => <article className="memory-card" key={note.id}>
          <span className="note-type"><MessageCircle size={13} /> {note.type}</span>
          <p>“{note.text}”</p>
          <small>— {note.author} · For {note.dedication}</small>
          <button className="share-note-button" onClick={() => shareNote(note)}><Share2 size={14} /> Share this note</button>
        </article>) : <div className="empty-memory"><Snowflake size={21} /><p>Your village is waiting for its first wish, dedication or memory.</p></div>}
      </div>
    </div>
    <p className="memory-footnote">Notes are saved on this device. Sharing creates a link that carries the note to someone else; it does not create a live shared village.</p>
  </section>;
}
