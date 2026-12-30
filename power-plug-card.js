/* Power Plug Card – metering plugs as sockets with power, the last 24 hours and safe switching.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const PPC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in power-plug-card-lang.js (made from translations/*.json) and are loaded when needed.
const PPC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const PPC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const PPC_CARDS = new Set(), PPC_WAIT = {};
const PPC_LOAD = (l) => {
  if (PPC_WAIT[l]) return;
  PPC_WAIT[l] = import(new URL('./power-plug-card-lang.js?v=' + PPC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    PPC_FORM[l] = x.PPC_FORM; PPC_I18N[l] = x.PPC_I18N;
    PPC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { PPC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('power-plug-card: language file not loaded, texts stay in English', e));
};
const PPC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = PPC_ALIAS[w] || (PPC_CODES.includes(w) ? w : w.split('-')[0]);
  if (PPC_I18N[l]) return l;
  if (PPC_CODES.includes(l)) PPC_LOAD(l);
  return 'en';
};
const PPC_I18N = {
  en: {
    title: "Power now",
    count: "{0} of {1} switched on",
    idle: "standby",
    gone: "not available",
    sure: "Really switch?",
    switch: "Switch",
    locked: "Switching is locked",
    peak: "Peak",
    day: "Last 24 hours",
    run: "Running",
    update: "Update available",
    weak: "Weak Wi-Fi",
    fw: "Firmware",
  },
  de: {
    title: "Leistung jetzt",
    count: "{0} von {1} eingeschaltet",
    idle: "Leerlauf",
    gone: "nicht erreichbar",
    sure: "Wirklich schalten?",
    switch: "Schalten",
    locked: "Schalten ist gesperrt",
    peak: "Spitze",
    day: "Letzte 24 Stunden",
    run: "in Betrieb",
    update: "Update verfügbar",
    weak: "Schwaches WLAN",
    fw: "Firmware",
  },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const PPC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[PPC_LANG(el && el.hass)]; };
const PPC_FORM = {
  en: {
    entities: "Plugs",
    title: "Title",
    confirm: "Ask before switching",
    locked: "Never switch from this card",
    idle: "Standby below (watts)",
    compact: "Compact view",
    advanced: "Advanced",
  },
  de: {
    entities: "Steckdosen",
    title: "Titel",
    confirm: "Vor dem Schalten nachfragen",
    locked: "Über diese Karte nie schalten",
    idle: "Leerlauf unter (Watt)",
    compact: "Kompakte Ansicht",
    advanced: "Erweitert",
  },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let PPC_F = { n: 'en', t: {} }, PPC_L = null;
const PPC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === PPC_L) return; PPC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  PPC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const PPC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; PPC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
const PPC_FILL = (s, ...a) => a.reduce((t, v, i) => t.split(`{${i}}`).join(v), s);
const PPC_ESC = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const PPC_REG = (h, id) => (h && h.entities && h.entities[id]) || {};
const PPC_OK = (s) => !!s && !['unknown', 'unavailable', ''].includes(s.state);
const PPC_NUM = (h, id) => { const s = id && h.states[id], v = PPC_OK(s) ? parseFloat(s.state) : NaN; return Number.isFinite(v) ? v : null; };
// All entities of the same device, without hidden ones.
const PPC_SIB = (h, id) => { const d = PPC_REG(h, id).device_id; return d ? Object.keys(h.entities).filter((i) => h.entities[i].device_id === d && h.states[i] && !h.entities[i].hidden) : []; };
// State and name in the user's language, as Home Assistant itself shows them.
const PPC_TXT = (h, id) => { const s = id && h.states[id]; if (!s) return ''; let t = s.state; try { if (h.formatEntityState) t = h.formatEntityState(s); } catch (e) { /* raw state */ } return t === s.state ? t.replace(/_/g, ' ') : t; };
const PPC_NAME = (h, id, short) => { const s = h.states[id], r = PPC_REG(h, id), d = h.devices && h.devices[r.device_id]; let n = String((s && s.attributes.friendly_name) || id || ''); const p = d && (d.name_by_user || d.name); if (short && p && n.startsWith(p + ' ')) n = n.slice(p.length + 1); return n; };
const PPC_MORE = (el, entityId) => entityId && el.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
const PPC_NF = (v, d = 0) => (v == null ? '–' : Number(v).toLocaleString(PPC_F.n, { maximumFractionDigits: d }));
// Right-to-left languages: number and unit stay together in their order.
const PPC_U = (t) => `\u2066${t}\u2069`;
const PPC_FORMOF = (schema) => { const T = PPC_UI(PPC_FORM); return { schema: schema(T), computeLabel: (s) => T[s.name] || s.title || '' }; };
const PPC_CSS = `ha-card{display:block;padding:16px;container-type:inline-size;box-sizing:border-box;--mut:var(--secondary-text-color,#666);--fg:var(--primary-text-color,#212121);--line:var(--divider-color,#ddd);--soft:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg)}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}.ti{font-size:19px;overflow-wrap:anywhere}.mu{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
button{font:inherit;font-size:13px;border:0;border-radius:99px;padding:7px 14px;min-height:34px;cursor:pointer;background:var(--soft);color:var(--fg)}button:disabled{cursor:default;opacity:.6}
svg text{font-family:inherit}`;
const PPC_W = { W: 1, kW: 1e3, mW: 1e-3 };
const ppcIs = (h, i) => i.startsWith('switch.') && PPC_SIB(h, i).some((e) => h.states[e].attributes.device_class === 'power') && !!h.states[i];
class PowerPlugCard extends HTMLElement {
  static getStubConfig(h) { const S = (h && h.states) || {}; return { entities: Object.keys(S).filter((i) => ppcIs(h, i)).slice(0, 4) }; }
  static getConfigForm() {
    const sw = { entity: { multiple: true, filter: { domain: ['switch', 'light'] } } };
    return { ...PPC_FORMOF((T) => [
      { name: 'entities', required: true, selector: sw }, { name: 'title', selector: { text: {} } }, { name: 'compact', selector: { boolean: {} } },
      { type: 'expandable', name: '', title: T.advanced, schema: [{ name: 'confirm', selector: sw }, { name: 'locked', selector: sw }, { name: 'idle', selector: { number: { mode: 'box', min: 0, max: 1000, step: 0.1 } } }] },
    ]), assertConfig: (c) => { if (((c && c.entities) || []).some((e) => typeof e !== 'string')) throw new Error('Plugs with own names or sensors are edited in YAML'); } };
  }
  setConfig(c) {
    const l = c && Array.isArray(c.entities) ? c.entities.map((e) => (typeof e === 'string' ? { entity: e } : e)) : [];
    if (!l.length || l.some((e) => !e || !/^(switch|light|input_boolean)\./.test(String(e.entity)))) throw new Error('entities (list of switches) is required');
    this._c = c; this._l = l; this._sig = null; this._hist = this._hist || {}; this._t = 0; this._ask = null;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    PPC_A11Y(this, { keys: '.nm', svg: (e) => e.dataset.l || '' });
  }
  disconnectedCallback() { clearTimeout(this._w); }
  getCardSize() { return 2 + this._l.length * 2; }
  getGridOptions() { return { columns: 'full', rows: 'auto', min_columns: 6 }; }

  // Power and energy sensor of the same device; with several sockets the one whose name fits best.
  _find(h, p, k) {
    if (p[k]) return p[k]; const own = p.entity.split('.')[1], n = own.match(/\d+/g) || [];
    const l = PPC_SIB(h, p.entity).filter((i) => i.startsWith('sensor.') && h.states[i].attributes.device_class === k);
    const score = (i) => (i.split('.')[1].startsWith(own) ? 100 : 0) + n.filter((x) => i.includes(x)).length * 10 - i.length / 100; return l.sort((a, b) => score(b) - score(a))[0];
  }
  _watt(h, id) { const v = PPC_NUM(h, id); return v == null ? null : v * (PPC_W[h.states[id].attributes.unit_of_measurement] || 1); }
  _fmt(v) { return v == null ? '–' : PPC_U(v >= 1000 ? PPC_NF(v / 1000, 2) + ' kW' : PPC_NF(v, v < 10 ? 1 : 0) + ' W'); }

  set hass(h) {
    if (!h) return; PPC_SYNC(h); this._hass = h;
    this._p = this._l.map((p) => ({ ...p, power: this._find(h, p, 'power'), energy: this._find(h, p, 'energy'), signal: p.signal || PPC_SIB(h, p.entity).find((i) => i.startsWith('sensor.') && (h.states[i].attributes.device_class === 'signal_strength' || (h.states[i].attributes.unit_of_measurement === '%' && /wi-?fi|wlan|signal/.test(i)))), update: p.update || PPC_SIB(h, p.entity).find((i) => i.startsWith('update.')) }));
    const sig = PPC_LANG(h) + this._p.flatMap((p) => [p.entity, p.power, p.energy, p.signal, p.update]).map((e) => (e && h.states[e] ? h.states[e].state : '-')).join('|');
    if (sig !== this._sig) { this._sig = sig; this._render(); }
    if (Date.now() - this._t > 6e5) { this._t = Date.now(); this._load(); }
  }
  async _load() {
    const ids = this._c.compact ? [] : [...new Set(this._p.map((p) => p.power).filter(Boolean))]; if (!ids.length) return;
    try {
      const r = await this._hass.callWS({ type: 'history/history_during_period', start_time: new Date(Date.now() - 864e5).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      ids.forEach((id) => { const f = PPC_W[((this._hass.states[id] || {}).attributes || {}).unit_of_measurement] || 1; this._hist[id] = (r[id] || []).map((x) => [(x.lu || x.lc) * 1000, parseFloat(x.s) * f]).filter((x) => Number.isFinite(x[1])); });
      this._render();
    } catch (e) { /* the card works without history */ }
  }
  _spark(p, name, on, T) {
    const a = this._hist[p.power]; if (!a || a.length < 2) return '';
    const W = 220, H = 36, t0 = Date.now() - 864e5, mx = a.reduce((m, x) => Math.max(m, x[1]), 1), n = Array(111).fill(null);
    // One point every 13 minutes, always the highest value, so short peaks stay visible.
    a.forEach((x) => { const i = Math.min(110, Math.max(0, Math.round(110 * (x[0] - t0) / 864e5))); n[i] = Math.max(n[i] == null ? 0 : n[i], x[1]); });
    let v = a[0][1]; const d = n.map((x, i) => { if (x != null) v = x; return `${i ? 'L' : 'M'}${i * 2},${(H - 2 - v / mx * (H - 4)).toFixed(1)}`; }).join('');
    return `<svg class="hi${on ? ' on' : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" data-l="${PPC_ESC(`${name}, ${T.day}, ${T.peak} ${this._fmt(mx)}`)}"><path d="${d}L${W},${H}L0,${H}Z" class="f"/><path d="${d}" class="l"/></svg><div class="mu sm"><span>${T.day}</span><span>${T.peak} ${this._fmt(mx)}</span></div>`;
  }

  _render() {
    const h = this._hass, c = this._c, T = PPC_I18N[PPC_LANG(h)], esc = PPC_ESC, has = (l, e) => Array.isArray(l) && l.includes(e), idle = Number(c.idle) >= 0 && c.idle != null ? Number(c.idle) : 3; let sum = 0, cnt = 0; const hints = [];
    const tiles = this._p.map((p, i) => {
      const s = h.states[p.entity], gone = !s || s.state === 'unavailable', on = !!s && s.state === 'on', w = this._watt(h, p.power), name = p.name || PPC_NAME(h, p.entity); if (on) cnt++; if (on && w != null) sum += w;
      const lock = p.locked || has(c.locked, p.entity), ask1 = p.confirm || has(c.confirm, p.entity), word = PPC_TXT(h, p.entity), st = gone ? T.gone : !on || w == null ? word : w < idle ? `${word} · ${T.idle}` : T.run, e = PPC_NUM(h, p.energy), u = e != null ? h.states[p.energy].attributes.unit_of_measurement || 'kWh' : '', ask = this._ask === p.entity;
      const sg = PPC_NUM(h, p.signal), su = sg == null ? '' : h.states[p.signal].attributes.unit_of_measurement || '%', weak = sg != null && (su === '%' ? sg < 40 : sg < -78), up = p.update && h.states[p.update], old = !!up && up.state === 'on';
      if (gone) hints.push([name, T.gone]); if (old) hints.push([name, T.update]); if (weak) hints.push([name, `${T.weak} (${PPC_NF(sg)} ${su})`]);
      const chips = [e == null ? '' : `⚡ ${PPC_U(`${PPC_NF(e, e < 10 ? 2 : 1)} ${esc(u)}`)}`, sg == null ? '' : `📶 ${PPC_U(`${PPC_NF(sg)} ${esc(su)}`)}`, up ? (old ? `⬆️ ${T.update}` : `✓ ${T.fw}`) : ''].map((t, k) => (t ? `<span class="cp${(k === 1 && weak) || (k === 2 && old) ? ' wa' : ''}">${t}</span>` : '')).join('');
      const g = on ? 'var(--on)' : 'var(--mut)';
      return `<section class="${on ? 'on' : ''}${gone ? ' gone' : ''}"><div class="top"><svg viewBox="0 0 64 64" class="so" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="14" fill="var(--pl)" stroke="${g}" stroke-width="${on ? 3 : 1.5}"/><circle cx="32" cy="32" r="19" fill="var(--soft)"/><circle cx="24" cy="32" r="3.6" fill="${g}"/><circle cx="40" cy="32" r="3.6" fill="${g}"/><path d="M29,14.5h6M29,49.5h6" stroke="${g}" stroke-width="4"/><circle cx="52" cy="12" r="4" fill="${g}"${on ? ' class="bl"' : ' opacity=".5"'}/>${old || weak || gone ? '<circle cx="12" cy="12" r="6.5" fill="#c62828"/><path d="M12,8.5v4M12,14.8v.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>' : ''}</svg><div class="tx"><div class="nm" data-i="${i}"><span aria-hidden="true">${esc(p.icon || '🔌')}</span> ${esc(name)}</div><div class="mu">${p.label ? `${esc(p.label)} · ` : ''}${esc(st)}</div></div>
<button data-s="${i}" class="${ask ? 'ask' : on ? 'is' : ''}"${gone || lock ? ' disabled' : ''} role="switch" aria-checked="${on}" aria-label="${esc(ask ? T.sure : lock ? `${name}: ${T.locked}` : `${T.switch}: ${name}`)}" title="${esc(lock ? T.locked : T.switch)}">${ask ? T.sure : `${lock || ask1 ? '🔒 ' : ''}${esc(word)}`}</button></div>
<div class="va"><b>${this._fmt(gone ? null : w)}</b></div>${c.compact ? '' : this._spark(p, name, on, T)}${chips ? `<div class="cps">${chips}</div>` : ''}${p.note ? `<div class="mu no">${esc(p.note)}</div>` : ''}</section>`;
    }).join('');
    this.shadowRoot.innerHTML = `<style>${PPC_CSS}
ha-card{--on:#1f7a45;--pl:var(--card-background-color,#fff)}.big{font-size:26px;font-weight:700}.gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px;margin-top:12px}
section{border:1px solid var(--line);border-radius:14px;padding:12px;min-width:0}section.on{border-color:color-mix(in srgb,#2ecc71 70%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,#2ecc71 25%,transparent) inset}section.gone .so,section.gone .va{opacity:.5}
.top{display:flex;align-items:center;gap:10px}.so{width:44px;height:44px;flex:none}.tx{flex:1;min-width:0}.nm{font-weight:600;font-size:15px;cursor:pointer;overflow-wrap:anywhere}
button{flex:none;font-weight:600;max-width:46%;overflow-wrap:anywhere}button.is{background:var(--on);color:#fff}button.ask{background:#b3261e;color:#fff}.bl{animation:bl 2.4s infinite}@keyframes bl{50%{opacity:.35}}
.cps{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.cp{font-size:12px;padding:3px 8px;border-radius:10px;background:var(--soft)}.cp.wa{background:color-mix(in srgb,#d32f2f 18%,transparent)}.no{margin-top:7px;font-size:12px}.hn{margin-top:10px;display:grid;gap:6px}.hn div{background:color-mix(in srgb,#f4b400 18%,transparent);border-radius:10px;padding:7px 10px;font-size:13px;overflow-wrap:anywhere}
.va{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:8px}.va b{font-size:22px}.hi{display:block;width:100%;height:36px;margin-top:4px}.hi .l{fill:none;stroke:var(--mut);stroke-width:1.6;vector-effect:non-scaling-stroke}.hi .f{fill:var(--mut);opacity:.15}.hi.on .l{stroke:var(--on)}.hi.on .f{fill:var(--on)}.sm{display:flex;justify-content:space-between;gap:8px;font-size:12px;margin-top:2px}
</style><ha-card><div class="hd"><div><div class="big">${this._fmt(sum)}</div><div class="mu">${[c.title, T.title].filter((x) => x != null && x !== '').map(esc).join(' · ')}</div></div><div class="mu">${PPC_FILL(T.count, PPC_NF(cnt), PPC_NF(this._p.length))}</div></div>${hints.length ? `<div class="hn">${hints.map((x) => `<div>⚠️ ${esc(x[0])}: ${esc(x[1])}</div>`).join('')}</div>` : ''}<div class="gr">${tiles}</div></ha-card>`;
    this.shadowRoot.querySelectorAll('.nm').forEach((e) => e.addEventListener('click', () => { const p = this._p[e.dataset.i]; PPC_MORE(this, p.power || p.entity); }));
    this.shadowRoot.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      const p = this._p[b.dataset.s]; if (b.disabled) return; clearTimeout(this._w);
      if ((p.confirm || has(c.confirm, p.entity)) && this._ask !== p.entity) { this._ask = p.entity; this._w = setTimeout(() => { this._ask = null; this._render(); }, 5000); this._render(); return; }
      this._ask = null; h.callService('homeassistant', 'toggle', { entity_id: p.entity }); this._render();
    }));
  }
}
if (!customElements.get('power-plug-card')) customElements.define('power-plug-card', PowerPlugCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'power-plug-card')) window.customCards.push({ type: 'power-plug-card', name: 'Power Plug Card', description: 'Metering plugs as sockets with power, the last 24 hours and safe switching', preview: true, documentationURL: 'https://github.com/matthiasnattke/power-plug-card', getEntitySuggestion: (h, id) => (ppcIs(h, id) ? { config: { type: 'custom:power-plug-card', entities: [id] } } : null) });
console.info(`%c POWER-PLUG-CARD %c ${PPC_VERSION} `, 'color:#fff;background:#23804a;font-weight:700', 'color:#23804a;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) PPC_LANG(el.hass); }
