const $ = id => document.getElementById(id);
let deck, order = [], pos = 0;

function typeset() {
  if (window.MathJax?.typesetPromise) MathJax.typesetPromise([$("card")]);
}

function show() {
  const card = order[pos], topic = deck.topics[card.t];
  $("meta").textContent = `${topic.section} · ${card.t}. ${topic.title}`;
  $("question").innerHTML = card.q;
  $("answer").innerHTML = card.a;
  $("answer").hidden = true;
  $("counter").textContent = `${pos + 1} / ${order.length}`;
  typeset();
}

function flip() {
  $("answer").hidden = !$("answer").hidden;
}

function move(step) {
  pos = (pos + step + order.length) % order.length;
  show();
}

function reorder() {
  const topic = Number($("topic").value);
  order = deck.cards.filter(c => !topic || c.t === topic);
  if ($("shuffle").checked) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  }
  pos = 0;
  show();
}

function selectDeck(d) {
  deck = d;
  for (const b of $("decks").children) b.setAttribute("aria-pressed", b.dataset.id === d.id);
  const select = $("topic");
  select.replaceChildren(new Option(`Всички теми (${d.cards.length})`, 0));
  let group;
  for (const [n, t] of Object.entries(d.topics)) {
    const count = d.cards.filter(c => c.t === Number(n)).length;
    if (!count) continue;
    if (group?.label !== t.section) {
      group = document.createElement("optgroup");
      group.label = t.section;
      select.append(group);
    }
    group.append(new Option(`${n}. ${t.title} (${count})`, n));
  }
  $("download").href = d.file;
  reorder();
}

for (const d of DECKS) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = d.name;
  b.dataset.id = d.id;
  b.onclick = () => selectDeck(d);
  $("decks").append(b);
}

$("topic").onchange = reorder;
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
function setShuffle(on) {
  $("shuffle").checked = on;
  $("ordered").classList.toggle("active", !on);
  $("shuffled").classList.toggle("active", on);
  reorder(); // при всяко включване редът е нов
}
$("shuffle").onclick = e => {
  setShuffle($("shuffle").checked);
  if (e.detail) $("shuffle").blur(); // след клик с мишка стрелките пак сменят картите
};
$("ordered").onclick = () => setShuffle(false);
$("shuffled").onclick = () => setShuffle(true);

let startX = 0, startY = 0, swiped = false;
$("card").addEventListener("touchstart", e => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
  swiped = false;
}, { passive: true });
$("card").addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
  // дълга формула се скролира хоризонтално, без да сменя картата
  if (e.target.closest('mjx-container[display="true"]')) return;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) {
    swiped = true;
    move(dx < 0 ? 1 : -1);
  }
});
$("card").onclick = () => { if (!swiped) flip(); swiped = false; };

document.addEventListener("keydown", e => {
  if (e.target.closest("select")) return;
  // интервал и Enter върху бутон или връзка си остават за самия бутон
  if ((e.key === " " || e.key === "Enter") && e.target.closest("button, a, input")) return;
  if (e.key === "ArrowLeft") move(-1);
  else if (e.key === "ArrowRight") move(1);
  else if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
});

$("ordered").classList.add("active");
selectDeck(DECKS[0]);
window.addEventListener("load", typeset);
