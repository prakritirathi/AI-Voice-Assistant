'use client';

import { useEffect } from 'react';
import './style.css';



export default function LegacyPage() {
  /* ------------- run the old script after DOM mounts ------------- */
  useEffect(() => {
    (function () {
      /* ---------------- Speech helpers ---------------- */
      const synth = window.speechSynthesis;
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const recog = SpeechRecognition ? new SpeechRecognition() : null;
      if (!recog) {
        alert(
          'Web Speech API not supported in this browser. Please use recent Chrome / Edge.'
        );
        return;
      }
      recog.lang = 'en-US';
      recog.continuous = false;
      recog.interimResults = false;

      let isListening = false;
      function listen() {
        if (isListening) return;
        try {
          recog.start();
          isListening = true;
        } catch (e) {}
      }
      function pause() {
        if (!isListening) return;
        try {
          recog.abort();
        } catch (e) {}
        isListening = false;
      }
      function speak(text, cb) {
        pause();
        const ut = new SpeechSynthesisUtterance(text);
        ut.lang = 'en-US';
        ut.rate = 1;
        ut.onend = () => {
          if (cb) cb();
          else resumeIfNeeded();
        };
        synth.speak(ut);
      }
      function resumeIfNeeded() {
        if (
          state.awaitingTitle ||
          state.awaitingDeleteConfirm ||
          state.awaitingDeleteSelect ||
          state.awaitingReadMethod ||
          state.awaitingReadSelection ||
          state.mode === 'creating' ||
          state.mode === 'reading'
        )
          listen();
      }

      /* ---------------- UI helpers ---------------- */
      const el = (id) => document.getElementById(id);
      const messages = el('messages');
      function addMsg(role, txt) {
        const d = document.createElement('div');
        d.className = 'message ' + role;
        d.textContent = txt;
        messages.appendChild(d);
        messages.scrollTop = messages.scrollHeight;
      }
      const say = (txt, cb) => {
        addMsg('assistant', txt);
        speak(txt, cb);
      };
      const user = (txt) => addMsg('user', txt);

      /* ---------------- Storage helpers ---------------- */
      const loadDocs = () => JSON.parse(localStorage.getItem('docs') || '[]');
      const saveDocs = (d) => localStorage.setItem('docs', JSON.stringify(d));
      function refreshDocList() {
        const docs = loadDocs();
        const sel = el('savedSelect');
        sel.innerHTML = '';
        docs.forEach((d, i) => {
          const o = document.createElement('option');
          o.value = i;
          o.textContent = d.title || 'Untitled ' + (i + 1);
          sel.appendChild(o);
        });
      }

      /* ---------------- State ---------------- */
      const state = {
        mode: 'idle',
        awaitingTitle: false,
        pendingContent: '',
        awaitingDeleteSelect: false,
        awaitingDeleteConfirm: false,
        deleteIdx: null,
        awaitingReadMethod: false,
        awaitingReadSelection: false,
      };

      /* ---------------- Modes ---------------- */
      function toReadingMode() {
        state.mode = 'reading';
        state.awaitingReadMethod = true;
        state.awaitingReadSelection = false;
        el('savedList').hidden = false;
        el('docArea').hidden = true;
        refreshDocList();
        say(
          'Would you like to select a document from the list, or say its name or number?',
          listen
        );
      }
      function toCreatingMode() {
        state.mode = 'creating';
        el('savedList').hidden = true;
        el('docArea').hidden = false;
        el('docContent').value = '';
        say(
          'I am listening. Start dictating your document. When finished, say "save document".',
          listen
        );
      }

      /* ---------------- Voice delete flow ---------------- */
      function voiceDeleteStart() {
        state.awaitingDeleteSelect = true;
        state.awaitingDeleteConfirm = false;
        state.mode = 'idle';
        el('savedList').hidden = false;
        el('docArea').hidden = true;
        refreshDocList();
        const docs = loadDocs();
        if (!docs.length) {
          say(
            'You have no saved documents to delete. What would you like to do next?',
            listen
          );
          return;
        }
        const names = docs
          .map((d, i) => `Document ${i + 1}: ${d.title || 'Untitled'}`)
          .join('. ');
        say(
          'Please say the NUMBER of the document you want to delete. ' + names,
          listen
        );
      }
      function handleDeleteSelection(text) {
        const numMatch = text.match(/\d+/);
        if (!numMatch) {
          say(
            'I did not catch a number. Please say something like "document two" or just "two".',
            listen
          );
          return;
        }
        const idx = parseInt(numMatch[0], 10) - 1;
        const docs = loadDocs();
        if (idx < 0 || idx >= docs.length) {
          say(
            'That number does not match any document. Please try again.',
            listen
          );
          return;
        }
        state.deleteIdx = idx;
        state.awaitingDeleteSelect = false;
        state.awaitingDeleteConfirm = true;
        say(
          `Are you sure you want to delete document ${
            idx + 1
          }, titled ${docs[idx].title || 'Untitled'}? Say yes to confirm or no to cancel.`,
          listen
        );
      }
      function handleDeleteConfirm(text) {
        if (/\b(yes|sure|confirm)\b/.test(text)) {
          execDelete();
        } else {
          state.awaitingDeleteConfirm = false;
          say('Deletion cancelled. What would you like to do next?', listen);
        }
      }
      function execDelete() {
        const docs = loadDocs();
        docs.splice(state.deleteIdx, 1);
        saveDocs(docs);
        refreshDocList();
        state.awaitingDeleteConfirm = false;
        state.deleteIdx = null;
        say('Document deleted. What would you like to do next?', listen);
      }

      /* ---------------- Save flow ---------------- */
      function prepareSave() {
        const content = el('docContent').value.trim();
        if (!content) {
          say('Your document is empty. Please dictate something first.', listen);
          return;
        }
        state.pendingContent = content;
        state.awaitingTitle = true;
        say(
          'What title should I give this document? You can say a name, or say "skip" to use a default title.',
          listen
        );
      }
      function finalizeSave(titleSpoken) {
        let title = titleSpoken.trim();
        if (/\bskip\b/.test(title.toLowerCase())) title = '';
        const docs = loadDocs();
        docs.push({
          title: title || 'Document ' + (docs.length + 1),
          content: state.pendingContent,
        });
        saveDocs(docs);
        refreshDocList();
        state.awaitingTitle = false;
        state.mode = 'idle';
        state.pendingContent = '';
        say('Document saved successfully! What would you like to do next?', listen);
      }

      /* ---------------- Manual buttons ---------------- */
      function btnDeleteSelected() {
        voiceDeleteStart();
      }
      function btnReadSelected() {
        const idx = el('savedSelect').value;
        const docs = loadDocs();
        const doc = docs[idx];
        if (!doc) {
          say('I could not find that document.', listen);
          return;
        }
        say('Reading ' + (doc.title || 'your document') + '.');
        speak(doc.content, () =>
          say('Finished reading. What would you like to do next?', listen)
        );
      }

      /* ---------------- Intent detection ---------------- */
      function detectIntent(tx) {
        if (state.awaitingTitle) return 'title';
        if (state.awaitingDeleteSelect) return 'delete-select';
        if (state.awaitingDeleteConfirm) return 'delete-confirm';
        if (/\b(read|open).*document\b/.test(tx) || /saved document/.test(tx))
          return 'read-doc';
        if (/\b(new|create|add).*document\b/.test(tx)) return 'new-doc';
        if (state.mode === 'creating' && /\bsave\b/.test(tx)) return 'save-doc';
        if (/\bdelete.*document\b/.test(tx)) return 'start-delete';
        return null;
      }

      /* ---------------- Recognition events ---------------- */
      recog.onresult = (e) => {
        isListening = false;
        const txt = e.results[0][0].transcript.trim();
        user(txt);
        handleInput(txt.toLowerCase());
      };
      recog.onend = () => {
        isListening = false;
        resumeIfNeeded();
      };

      function handleInput(text) {
        /* Primary intent switch */
        switch (detectIntent(text)) {
          case 'read-doc':
            return toReadingMode();
          case 'new-doc':
            return toCreatingMode();
          case 'save-doc':
            return prepareSave();
          case 'title':
            return finalizeSave(text);
          case 'start-delete':
            return voiceDeleteStart();
          case 'delete-select':
            return handleDeleteSelection(text);
          case 'delete-confirm':
            return handleDeleteConfirm(text);
        }

        /* ---------------- Reading flow ---------------- */
        /* Step 1: choose method (voice or list) */
        if (state.awaitingReadMethod) {
          state.awaitingReadMethod = false;
          if (/say|voice|number|name/i.test(text)) {
            state.awaitingReadSelection = true;
            const docs = loadDocs();
            if (!docs.length) {
              say(
                'There are no saved documents. Please create one first.',
                listen
              );
              return;
            }
            const names = docs
              .map((d, i) => `Document ${i + 1}: ${d.title || 'Untitled'}`)
              .join('. ');
            say(
              'Please say the number or name of the document. ' + names,
              listen
            );
            return;
          }
          if (/select|choose|list|dropdown/i.test(text)) {
            say(
              'Great! Please select a document from the list below and click the read aloud button.',
              listen
            );
            return;
          }
          /* Unclear answer */
          state.awaitingReadMethod = true;
          say(
            "I didn't catch that. Would you like to say the document's name or number, or select from the list?",
            listen
          );
          return;
        }

        /* Step 2: user speaks doc name/number */
        if (state.awaitingReadSelection) {
          const docs = loadDocs();

          /* Try number match */
          const numMatch = text.match(/\d+/);
          if (numMatch) {
            const idx = parseInt(numMatch[0], 10) - 1;
            if (docs[idx]) {
              state.awaitingReadSelection = false;
              say('Reading ' + (docs[idx].title || 'your document') + '.');
              speak(docs[idx].content, () =>
                say('Finished reading. What would you like to do next?', listen)
              );
              return;
            }
          }

          /* Try exact title match */
          const doc = docs.find(
            (d) => d.title.toLowerCase() === text.trim()
          );
          if (doc) {
            state.awaitingReadSelection = false;
            say('Reading ' + (doc.title || 'your document') + '.');
            speak(doc.content, () =>
              say('Finished reading. What would you like to do next?', listen)
            );
            return;
          }

          /* Nothing matched */
          say(
            "I couldn't find that document. Please try again by saying its number or exact name.",
            listen
          );
          return;
        }

        /* ---------------- Default handling ---------------- */
        if (state.mode === 'creating') {
          el('docContent').value += text + ' ';
        } else {
          say(
            "I didn't get that. You can say things like create new document, read saved document, or delete document",
            listen
          );
        }
      }

      /* ---------------- Button bindings ---------------- */
      el('btnRead').onclick = toReadingMode;
      el('btnNew').onclick = toCreatingMode;
      el('saveDoc').onclick = prepareSave;
      el('readSelected').onclick = btnReadSelected;
      el('deleteSelected').onclick = btnDeleteSelected;
      el('btnVoiceDelete').onclick = voiceDeleteStart;

      /* ---------------- Kick‑off ---------------- */
      say(
        'Hi! How can I help you today? You can say "create new document", "read saved document", or "delete document".',
        listen
      );
    })();
  }, []);
  /* ------------- JSX markup (converted) ------------- */
  return (
    <div id="assistant">
      <h2>AI Voice Assistant</h2>

      <div id="messages"></div>

      <div id="controls">
        <button id="btnRead" title="Read one of your saved docs aloud">
          📂 Read Saved Document
        </button>
        <button id="btnNew" title="Create a new doc with your voice">
          📝 Create New Document
        </button>
        <button id="btnVoiceDelete" title="Delete a document by voice">
          🗑️ Delete Document
        </button>
      </div>

      <div id="savedList" hidden>
        <label>Select a document:</label>
        <select id="savedSelect" />
        <button id="readSelected">🔊 Read Aloud</button>
        <button id="deleteSelected">🗑️ Delete</button>
      </div>

      <div id="docArea" hidden>
        <label>Your document (voice‑typed):</label>
        <textarea
          id="docContent"
          placeholder="Start speaking – your words will appear here…"
        />
        <button id="saveDoc">💾 Save Document</button>
      </div>
    </div>
  );
}

