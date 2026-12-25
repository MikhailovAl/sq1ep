// Online copy of the ticks. Exists only when the page runs as a Claude artifact; elsewhere the browser keeps them.
import { $ } from './dom.js';
import { save, saveTicks, state } from './store.js';
import { tr } from './text.js';

let online = null, sending = false, status = '';

export const paintStatus = () => { $('save').textContent = status && tr(status); };
const setStatus = key => { status = key; paintStatus(); };

export const sendTicks = async () => {
  if (!online || sending) return;
  sending = true;
  try {
    for (let id; (id = Object.keys(state.unsent)[0]);) {
      const mark = state.unsent[id];
      setStatus('saving');
      await online.doc(id).set({ known: mark === 'known', learning: mark === 'doing' });
      if (state.unsent[id] === mark) delete state.unsent[id]; // unless it changed meanwhile
      save('ep-pend', state.unsent);
    }
    setStatus('saved');
  } catch { setStatus('fail'); }
  sending = false;
};

// onTicks(first) is called whenever ticks arrive
export const connect = async onTicks => {
  try {
    const db = await window.claude?.use('db'), user = db && await window.claude.use('user'), me = user && await user.id();
    if (!me) return setStatus('local');
    online = db.collection('data/users/' + me);
    let first = true;
    online.onSnapshot(snapshot => {
      if (snapshot.metadata?.fromCache && !snapshot.docs.length) return;
      state.known = {};
      state.doing = {};
      const put = (id, mark) => { if (mark) state[mark][id] = true; };
      for (const doc of snapshot.docs) put(doc.id, doc.data().known ? 'known' : doc.data().learning ? 'doing' : '');
      // ticks made here and not sent yet win
      for (const id in state.unsent) {
        delete state.known[id];
        delete state.doing[id];
        put(id, state.unsent[id]);
      }
      saveTicks();
      onTicks(first);
      if (first) { first = false; setStatus('saved'); sendTicks(); }
    }, () => setStatus('off'));
  } catch { setStatus('local'); }
};
