const VERSION = 'he-intake-1';
const labels = {right:'כתף ימין', left:'כתף שמאל', back:'גב'};
const cases = {
  shoulder: {title:'כתף לאחר נפילה', text:'מאז שנפלתי אתמול, כואבת לי כתף ימין כשאני מרים את היד.', areas:['right']},
  back: {title:'גב ללא חבלה', text:'כבר שבוע כואב לי הגב התחתון, בעיקר אחרי ישיבה ממושכת. לא הייתה נפילה.', areas:['back']},
  both: {title:'כתף וגב', text:'בימים האחרונים כואבות לי כתף שמאל כשאני מתלבש והגב כשאני קם מכיסא.', areas:['left','back']}
};
const symptoms = ['כאב','נוקשות','הגבלה בתנועה','נימול','לא בטוח/ה'];
const time = ['היום או אתמול','במהלך השבוע האחרון','לפני יותר משבוע','לא בטוח/ה'];
const trauma = ['כן','לא','לא בטוח/ה'];
const events = ['נפילה','מכה','תנועה פתאומית','לא בטוח/ה'];
const activities = {
  shoulder:['הרמת היד','לבישת חולצה','שכיבה על הצד','אין פעולה מסוימת','לא בטוח/ה'],
  back:['ישיבה ממושכת','קימה מכיסא','כיפוף','אין פעולה מסוימת','לא בטוח/ה']
};
const stepLabels = ['סיפור','אזורים','שאלות','סיכום'];
const blank = () => ({step:0, demo:null, areas:[], answers:{}, confirmed:false});
let state = blank();
try {
  const saved = JSON.parse(localStorage.getItem(VERSION));
  if (saved && Object.hasOwn(cases, saved.demo)) state = saved;
} catch {}
let view = state.areas.includes('back') && state.areas.length === 1 ? 'back' : 'front';
const panel = document.querySelector('#panel');
const footer = document.querySelector('#actions');
const button = (label, run, {className='', pressed, disabled=false, ariaLabel}={}) => {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.className = className;
  element.disabled = disabled;
  if (ariaLabel) element.setAttribute('aria-label', ariaLabel);
  if (pressed !== undefined) element.setAttribute('aria-pressed', pressed);
  element.addEventListener('click', run);
  return element;
};
function add(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  parent.append(element);
  return element;
}
function heading(text, hint) {
  const title = add(panel, 'h2', text);
  title.id = 'question';
  title.tabIndex = -1;
  if (hint) add(panel, 'p', hint);
}
function selectArea(area, origin) {
  const existing = state.areas.indexOf(area);
  if (existing === -1) state.areas.push(area);
  else {
    state.areas.splice(existing, 1);
    delete state.answers[area];
  }
  update(origin);
}
function update(focus) {
  try { localStorage.setItem(VERSION, JSON.stringify(state)); } catch {}
  render();
  if (focus) {
    const target = typeof focus === 'function' ? focus() : document.querySelector(focus);
    target?.focus({preventScroll: focus !== '#question'});
  }
}
function go(step) {
  state.confirmed = false;
  state.step = step;
  update('#question');
}
function confirmedValues(area) {
  const answer = state.answers[area] || {};
  return [
    ['תסמינים', answer.symptoms?.join(', ')], ['התחלה', answer.start],
    ['חבלה', answer.trauma], ['סוג חבלה', answer.trauma === 'כן' ? answer.event : null],
    ['פעולה שמקשה', answer.activity]
  ].filter(([, value]) => value);
}
function complete(area) {
  const answer = state.answers[area];
  return answer?.symptoms?.length && answer.start && answer.trauma && answer.activity &&
    (answer.trauma !== 'כן' || answer.event);
}
function renderMap() {
  document.querySelectorAll('[data-view]').forEach(item => {
    item.setAttribute('aria-pressed', view === item.dataset.view);
  });
  const positions = view === 'front' ? {a:'right', b:'left'} : {a:'left', b:'right'};
  document.querySelectorAll('[data-pin]').forEach(pin => {
    const area = positions[pin.dataset.pin] || 'back';
    pin.hidden = area === 'back' && view === 'front';
    pin.setAttribute('aria-label', labels[area]);
    pin.setAttribute('aria-pressed', state.areas.includes(area));
    pin.setAttribute('aria-disabled', state.step !== 1);
    pin.tabIndex = state.step === 1 ? 0 : -1;
    pin.onclick = () => {
      if (state.step === 1) selectArea(area, '[data-pin="' + pin.dataset.pin + '"]');
    };
  });
  document.querySelector('#map-help').textContent = state.step === 1
    ? 'בחרו נקודה במפה או השתמשו ברשימת האזורים.'
    : 'הנקודות המסומנות מציגות את האזורים שנבחרו.';
}
document.querySelectorAll('[data-view]').forEach(item => item.addEventListener('click', () => {
  view = item.dataset.view;
  renderMap();
}));
function renderSummary() {
  const summary = document.querySelector('#summary');
  summary.replaceChildren();
  if (!state.areas.length) add(summary, 'div', 'האזורים שתבחרו יופיעו כאן.', 'empty');
  state.areas.forEach((area, index) => {
    const entry = add(summary, 'div', '', 'summary-entry');
    add(entry, 'strong', labels[area] + (index === 0 ? ' · ראשי' : ''));
    for (const [label, value] of confirmedValues(area)) add(entry, 'span', label + ' — ' + value);
  });
}
function renderCases() {
  heading('מה מביא אותך לביקור?', 'בחרו סיפור לדוגמה כדי להתחיל.');
  for (const [id, story] of Object.entries(cases)) {
    const choice = button(story.title, () => {
      if (state.demo !== id) state = {...blank(), demo:id, areas:[...story.areas]};
      view = story.areas[0] === 'back' ? 'back' : 'front';
      update('[data-case="' + id + '"]');
    }, {className:'choice', pressed:state.demo === id});
    choice.dataset.case = id;
    panel.append(choice);
  }
  if (state.demo) add(panel, 'blockquote', cases[state.demo].text, 'quote');
  footer.append(button('המשך לאזורים', () => go(1), {className:'primary', disabled:!state.demo}));
}
function renderAreas() {
  heading('איפה מורגש הקושי?', 'בדקו את האזורים שהוצעו לפי התרחיש. אפשר להוסיף, להסיר או לבחור אזור ראשי.');
  for (const area of Object.keys(labels)) {
    const row = add(panel, 'div', '', 'row');
    const choice = button(labels[area], () => {
      if (area === 'back') view = 'back';
      selectArea(area, '[data-area="' + area + '"]');
    }, {pressed:state.areas.includes(area), className:'priority'});
    choice.dataset.area = area;
    row.append(choice);
    if (state.areas[0] === area) add(row, 'small', 'אזור ראשי');
    else if (state.areas.includes(area)) row.append(button('לקבוע כראשי', () => {
      state.areas = [area, ...state.areas.filter(item => item !== area)];
      update('[data-area="' + area + '"]');
    }, {ariaLabel:'לקבוע כראשי: ' + labels[area]}));
  }
  footer.append(button('המשך לשאלות', () => go(2), {className:'primary', disabled:!state.areas.length}),
    button('חזרה', () => go(0)));
}
function answerGroup(container, area, field, title, options, multiple=false) {
  const group = add(container, 'div', '', 'details');
  const label = add(group, 'h3', title);
  label.id = area + '-' + field;
  const row = add(group, 'div', '', 'row');
  row.setAttribute('role','group');
  row.setAttribute('aria-labelledby', label.id);
  const answer = state.answers[area] || {};
  options.forEach((value, index) => {
    const pressed = multiple ? !!answer[field]?.includes(value) : answer[field] === value;
    const id = label.id + '-' + index;
    const option = button(value, () => {
      if (multiple) {
        const list = answer[field] || [];
        answer[field] = pressed ? list.filter(item => item !== value)
          : value === 'לא בטוח/ה' ? [value]
          : [...list.filter(item => item !== 'לא בטוח/ה'), value];
      } else answer[field] = value;
      if (field === 'trauma' && value !== 'כן') delete answer.event;
      state.answers[area] = answer;
      update('#' + id);
    }, {pressed});
    option.id = id;
    row.append(option);
  });
}
function renderQuestions() {
  heading('עוד כמה פרטים', 'ענו לכל אזור בנפרד. אפשר לבחור ״לא בטוח/ה״.');
  state.areas.forEach(area => {
    const section = add(panel, 'section', '');
    add(section, 'h3', labels[area]);
    answerGroup(section, area, 'symptoms','מה מורגש?',symptoms,true);
    answerGroup(section, area, 'start','מתי התחיל?',time);
    answerGroup(section, area, 'trauma','האם זה התחיל בעקבות חבלה?',trauma);
    if (state.answers[area]?.trauma === 'כן') answerGroup(section, area,'event','מה קרה?',events);
    answerGroup(section, area, 'activity','איזו פעולה מקשה במיוחד?',area === 'back' ? activities.back : activities.shoulder);
  });
  footer.append(button('לבדיקת הסיכום', () => go(3), {className:'primary', disabled:!state.areas.every(complete)}),
    button('חזרה', () => go(1)));
}
function renderReview() {
  heading(state.confirmed ? 'הסיכום אושר' : 'בדיקה לפני אישור',
    state.confirmed ? 'ההדגמה הושלמה. הסיכום נשאר בדפדפן.'
      : 'בדקו שהסיכום תואם לבחירות שלכם. אפשר לחזור ולתקן.');
  add(panel, 'blockquote', cases[state.demo].text, 'quote');
  state.areas.forEach(area => {
    const entry = add(panel, 'div', '', 'summary-entry');
    add(entry, 'b', labels[area]);
    for (const [label, value] of confirmedValues(area)) add(entry, 'span', label + ' — ' + value);
  });
  if (state.confirmed) footer.append(button('להתחיל מחדש', () => {
    state = blank();
    view = 'front';
    update('#question');
  }, {className:'primary'}));
  else footer.append(button('אישור הסיכום', () => {
    state.confirmed = true;
    update('#question');
  }, {className:'primary'}));
  footer.append(button('חזרה לתשובות', () => go(2)));
}
function render() {
  const steps = document.querySelector('#steps');
  steps.replaceChildren();
  stepLabels.forEach((label, index) => {
    const step = add(steps, 'li', label, 'step');
    if (index === state.step) step.setAttribute('aria-current','step');
    if (index < state.step) step.classList.add('done');
  });
  panel.replaceChildren();
  footer.replaceChildren();
  [renderCases, renderAreas, renderQuestions, renderReview][state.step]();
  renderMap();
  renderSummary();
}
render();
