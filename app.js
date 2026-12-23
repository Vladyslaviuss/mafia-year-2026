/* Год за столом: главная, выбор режима, колода карточек, картинка для шеринга. Адрес: #/<id>/<fun|mar>/<номер карточки> */
'use strict';
const $ = s => document.querySelector(s), home = $('#home'), pick = $('#pick'), deck = $('#deck');
let I, N = {}, lang = 'ru';
try { lang = localStorage.getItem('table-lang') || (/^uk/.test(navigator.language) ? 'uk' : 'ru'); } catch (e) { /* приватный режим */ }
const t = (ru, uk) => lang === 'uk' ? uk : ru;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pl = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return f[a > 10 && a < 20 ? 2 : b === 1 ? 0 : b > 1 && b < 5 ? 1 : 2]; };
const W = {
  game: () => t(['игра', 'игры', 'игр'], ['гра', 'гри', 'ігор']), win: () => t(['победа', 'победы', 'побед'], ['перемога', 'перемоги', 'перемог']),
  loss: () => t(['поражение', 'поражения', 'поражений'], ['поразка', 'поразки', 'поразок']), eve: () => t(['вечер', 'вечера', 'вечеров'], ['вечір', 'вечори', 'вечорів']),
  mar: () => t(['марафон', 'марафона', 'марафонов'], ['марафон', 'марафони', 'марафонів']), time: () => t(['раз', 'раза', 'раз'], ['раз', 'рази', 'разів']),
  person: () => t(['человек', 'человека', 'человек'], ['людина', 'людини', 'людей'])
};
const q = (n, w) => n + ' ' + pl(n, W[w]());
const num = x => String(x).replace('.', ',');
const MON = () => t(['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру']);
const MONG = () => t(['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня']);
const day = d => +d.slice(8) + ' ' + MONG()[+d.slice(5, 7) - 1];
const span = r => r[1] === r[2] ? day(r[1]) : day(r[1]) + ' – ' + day(r[2]);
const WD = () => t(['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'], ['понеділок', 'вівторок', 'середа', 'четвер', 'п’ятниця', 'субота', 'неділя']);
const ROLE = () => t({ 1: 'Мирный', 2: 'Шериф', 3: 'Мафия', 4: 'Дон' }, { 1: 'Мирний', 2: 'Шериф', 3: 'Мафія', 4: 'Дон' });
const ONROLE = () => t({ 1: 'на мирном', 2: 'на шерифе', 3: 'на мафии', 4: 'на доне' }, { 1: 'на мирному', 2: 'на шерифі', 3: 'на мафії', 4: 'на доні' });
const CLUB = { 88: 'Primus', 51: 'Mafia Club Odesa' };
const nick = id => N[id] ? N[id][1] : '?';
const GENT = '<svg viewBox="-60 -68 120 116" width="62%" fill="currentColor"><path d="M-30-24v-16c0-14 10-22 30-22s30 8 30 22v16z"/><ellipse cy="-16" rx="52" ry="10"/><path d="M0 14C14 2 32 8 38 20 44 26 54 20 52 12 64 26 46 42 30 38 16 36 6 30 0 26-6 30-16 36-30 38-46 42-64 26-52 12-54 20-44 26-38 20-32 8-14 2 0 14z"/></svg>';
const av = (id, big) => N[id] && N[id][4] ? `<img class="av" src="av/${id}${big ? '' : 's'}.webp" alt="">` : `<span class="av" aria-hidden="true">${GENT}</span>`;
const dots = (n, k, cap = 60, tiny) => { const z = Math.min(1, cap / n), a = Math.max(1, Math.round(n * z)), h = k ? Math.max(1, Math.round(k * z)) : 0, st = a / Math.max(1, h); let c = 0; return `<div class="dots" style="--s:min(${tiny && a > 15 ? '3.3cqw,1.9cqh' : a > 40 ? '5.6cqw,3.3cqh' : a > 15 ? '7.6cqw,4.4cqh' : '11cqw,6.4cqh'})" aria-hidden="true">${Array.from({ length: a }, (_, i) => { const y = c < h && i >= Math.floor(c * st); if (y) c++; return `<i class="${y ? 'h' : ''}" ${y ? `style="animation-delay:${300 + c * 70}ms"` : ''}></i>`; }).join('')}</div>`; };

/* рекорды и архетипы: [подпись рекорда, формат, имя архетипа, пояснение архетипа] */
const P = '%', X = {
  n: () => [t('Больше всего игр', 'Найбільше ігор'), '', t('Прописка за столом', 'Прописка за столом'), t('Клуб без тебя уже не собирается.', 'Клуб без тебе вже не збирається.')],
  ev: () => [t('Больше всего игровых дней', 'Найбільше ігрових днів'), ''],
  met: () => [t('Больше всего знакомых за столом', 'Найбільше знайомих за столом'), '', t('Душа компании', 'Душа компанії'), t('За твоими столами побывал почти весь клуб.', 'За твоїми столами побував майже весь клуб.')],
  wr: () => [t('Процент побед', 'Відсоток перемог'), P, t('Ходячая победа', 'Ходяча перемога'), t('Твою команду узнают по результату.', 'Твою команду впізнають за результатом.')],
  red: () => [t('Победы за красных', 'Перемоги за червоних'), P, t('Совесть города', 'Совість міста'), t('С тобой за красных городу спокойнее спать.', 'З тобою за червоних місту спокійніше спати.')],
  black: () => [t('Победы за чёрных', 'Перемоги за чорних'), P, t('Ночной директор', 'Нічний директор'), t('Когда город засыпает, у тебя начинается смена.', 'Коли місто засинає, у тебе починається зміна.')],
  don: () => [t('Победы на доне', 'Перемоги на доні'), P, t('Шляпа по размеру', 'Капелюх за розміром'), t('Дон тебе идёт. Городу не идёт.', 'Дон тобі личить. Місту не дуже.')],
  sher: () => [t('Победы на шерифе', 'Перемоги на шерифі'), P, t('Звезда участка', 'Зірка дільниці'), t('Значок в твоих руках работает.', 'Значок у твоїх руках працює.')],
  dop: () => [t('Средний доп', 'Середній доп'), '', t('Слабость судей', 'Слабкість суддів'), t('Судьи пишут плюсы напротив твоего ника чаще, чем у других.', 'Судді пишуть плюси навпроти твого ніка частіше, ніж в інших.')],
  dopred: () => [t('Средний доп за красных', 'Середній доп за червоних'), ''],
  dopblack: () => [t('Средний доп за чёрных', 'Середній доп за чорних'), '', t('Артист ночной сцены', 'Артист нічної сцени'), t('Чёрная карта, и судьи уже достают плюсы.', 'Чорна карта, і судді вже дістають плюси.')],
  top: () => [t('Самый высокий доп за игру', 'Найвищий доп за гру'), ''],
  win: () => [t('Побед подряд', 'Перемог поспіль'), '', t('Паровоз', 'Паротяг'), t('Разгоняется медленно или быстро, но остановить трудно.', 'Розганяється повільно чи швидко, але зупинити важко.')],
  pu: () => [t('Больше всего ПУ', 'Найбільше ПУ'), ''],
  pupct: () => [t('Доля ПУ в красных играх', 'Частка ПУ в червоних іграх'), P, t('Мишень номер один', 'Мішень номер один'), t('Мафия не хочет слышать твою вторую речь.', 'Мафія не хоче чути твою другу промову.')],
  bm: () => [t('ЛХ с двумя и тремя чёрными', 'КХ з двома й трьома чорними'), '', t('Рентген', 'Рентген'), t('Тебя убили первой ночью, но мафию это не спасло.', 'Тебе вбили першої ночі, але мафію це не врятувало.')],
  hit: () => [t('Отстрел шерифа в первую ночь', 'Відстріл шерифа в першу ніч'), P, t('Снайпер', 'Снайпер'), t('Шерифы до утра с тобой не доживают.', 'Шерифи до ранку з тобою не доживають.')],
  lost: () => [t('Сумма допов в проигранных играх', 'Сума допів у програних іграх'), '', t('Герой проигранных столов', 'Герой програних столів'), t('Команда проиграла, но не ты: судьи это видели.', 'Команда програла, але не ти: судді це бачили.')],
  first: () => [t('Победы в первой игре вечера', 'Перемоги в першій грі вечора'), P, t('Без разогрева', 'Без розігріву'), t('Пальто ещё не снято, а победа уже есть.', 'Пальто ще не знято, а перемога вже є.')],
  last: () => [t('Победы в последней игре вечера', 'Перемоги в останній грі вечора'), P, t('Второе дыхание', 'Друге дихання'), t('Все устали, и тут твой выход.', 'Усі втомилися, і тут твій вихід.')],
  long: () => [t('Больше всего игр за вечер', 'Найбільше ігор за вечір'), '', t('Гасит свет в клубе', 'Гасить світло в клубі'), t('Уходить после третьей игры? Нет, не слышали.', 'Йти після третьої гри? Ні, не чули.')],
  nodon: () => [t('Игр подряд без дона', 'Ігор поспіль без дона'), ''],
  blackrun: () => [t('Чёрных карт подряд', 'Чорних карт поспіль'), ''],
  bshare: () => ['', P, t('Вечная ночь', 'Вічна ніч'), t('Доля чёрных карт. Колода к тебе неравнодушна.', 'Частка чорних карт. Колода до тебе небайдужа.')],
  rshare: () => ['', P, t('Заложник красной карты', 'Заручник червоної карти'), t('Доля красных карт. «Я мирный» у тебя обычно правда.', 'Частка червоних карт. «Я мирний» у тебе зазвичай правда.')],
  gold: () => [t('Выигранных марафонов', 'Виграних марафонів'), ''],
  podium: () => [t('Раз в тройке марафона', 'Разів у трійці марафону'), '', t('Житель пьедестала', 'Мешканець п’єдесталу'), t('Место в тройке у тебя почти по прописке.', 'Місце в трійці в тебе майже за пропискою.')],
  mvp: () => [t('MVP марафонов', 'MVP марафонів'), ''],
  half: () => [t('Прибавка побед во второй половине', 'Приріст перемог у другій половині'), t(' п.п.', ' в.п.'), t('Финишный спурт', 'Фінішний спурт'), t('Столько процентных пунктов побед прибавляется после четвёртой игры.', 'Стільки відсоткових пунктів перемог додається після четвертої гри.')],
  guest: () => ['', '', t('Редкий гость', 'Рідкісний гість'), t('Игр за год пока мало. Зато загадка сохраняется.', 'Ігор за рік поки мало. Зате загадка зберігається.')]
};
const fmt = (k, v) => (k === 'half' && v > 0 ? '+' : '') + num(v) + X[k]()[1];

/* ---------- элементы ---------- */
const big = (v, u = '') => `<div class="big">${num(v)}${u ? `<small>${u}</small>` : ''}</div>`;
const person = (id, sub, val) => `<div class="row">${av(id)}<b>${esc(nick(id))}<small>${sub}</small></b><strong>${val}</strong></div>`;
const cols = (a, h) => `<div class="cols"${h ? ` style="--h:${h}"` : ''}>${a.map(c => `<div class="${c.hi ? 'hi' : ''}"><span>${c.v ?? ''}</span><i style="height:${c.h}%"></i><span>${c.l}</span></div>`).join('')}</div>`;
const box = (k, v, sub = '', r = '') => `<div class="box ${r}"><span>${k}</span><strong>${v}</strong>${sub ? `<span>${sub}</span>` : ''}</div>`;
const pc = a => a[0] ? Math.round(100 * a[1] / a[0]) : 0;
function rowsOf(s) { const n = s.length, k = n > 130 ? 4 : n > 70 ? 3 : n > 28 ? 2 : 1, per = Math.ceil(n / k), out = []; for (let i = 0; i < n; i += per) out.push(s.slice(i, i + per)); return [out, Math.max(per, 14)]; }
const barH = g => 13 + Math.min(1.2, Math.max(0, g[3])) * 22;
function strip(s, red, black) {
  const [rows, per] = rowsOf(s); let i = 0;
  return `<div class="strip" role="img" aria-label="${t('Все игры года', 'Усі ігри року')}">` + rows.map(r => `<svg viewBox="0 0 ${per * 10} 84" preserveAspectRatio="none" style="height:${rows.length > 2 ? 9.5 : 13}cqh">` + r.map((g, x) => {
    const h = g[2] === 2 ? 4 : barH(g), up = g[2] !== 0; return `<rect class="${up ? 'up' : 'dn'}" style="animation-delay:${Math.round(i++ * 700 / s.length)}ms" x="${x * 10 + 1.4}" width="7.2" y="${up ? 41 - h : 43}" height="${h}" rx="1.5" fill="${g[1] > 2 ? black : red}"/>`;
  }).join('') + '</svg>').join('') + '</div>';
}
const ringPos = i => { const a = (i + .5) / 10 * 2 * Math.PI + Math.PI / 2; return [50 + 41 * Math.cos(a), 50 + 41 * Math.sin(a)]; };

/* ---------- карточки игрока ---------- */
function cards(id, mode, all) {
  const d = all[mode], fun = mode === 'fun', A = I.avg[mode], out = [], add = (th, html, cls = '') => out.push({ th, html, cls });
  const R = ROLE(), dayName = fun ? 'eve' : 'mar', enough = d.n >= 10;
  add('a', `<div class="scene" data-s="cover"><div class="fb">${av(id, 1)}</div></div><div class="nick">${esc(nick(id))}</div><p>${fun ? t('Клубные вечера 2026', 'Клубні вечори 2026') : t('Марафоны 2026', 'Марафони 2026')}<br><b>${q(d.n, 'game')}, ${q(d.ev, dayName)}</b></p>`, 'cover');

  add('e', `<h2>${t('Отпечаток твоего года', 'Відбиток твого року')}</h2>${strip(d.strip, '#ff6b12', '#0c0d0d')}<div class="key"><span><i style="background:#ff6b12"></i>${t('за красных', 'за червоних')}</span><span><i style="background:#0c0d0d"></i>${t('за чёрных', 'за чорних')}</span></div>
    <p>${t('Каждый штрих это игра. Вверх победа, вниз поражение, длиннее штрих, выше доп. Второго такого узора нет.', 'Кожен штрих це гра. Вгору перемога, вниз поразка, довший штрих, вищий доп. Другого такого візерунка немає.')}</p>
    <div class="duo push">${box(t('Победы', 'Перемоги'), d.w, d.wr + '%', 'r')}${box(t('Поражения', 'Поразки'), d.l, d.dr ? t('и ничья: ', 'і нічия: ') + d.dr : (100 - d.wr) + '%')}</div>`);

  { const mx = Math.max(...d.months), wi = d.wd.reduce((b, x, i) => x[0] > d.wd[b][0] ? i : b, 0), [r, of] = d.rk.n;
    add('b', `<h2>${t('Время за столом', 'Час за столом')}</h2>${big(d.n)}<p>${pl(d.n, W.game())}. ${t('Это', 'Це')} <b>${t(`${r} место из ${of}`, `${r} місце з ${of}`)}</b>${t(' по числу игр. Если игра идёт минут 45, выходит примерно ', ' за кількістю ігор. Якщо гра триває хвилин 45, виходить приблизно ')}<b>${Math.max(1, Math.round(d.n * .75))} ${t('ч', 'год')}</b>.</p>
      <div class="push"></div>${cols(d.months.map((v, i) => ({ h: 82 * v / mx, l: MON()[i][0].toUpperCase(), v: v || '', hi: v === mx })), '21cqh')}${fun && enough ? `<p>${t('Чаще всего твой день: ', 'Найчастіше твій день: ')}<b>${WD()[wi]}</b>, ${q(d.wd[wi][0], 'game')}.</p>` : ''}`); }

  if (fun && d.clubs[88] && d.clubs[51]) { const a = d.clubs[88], b = d.clubs[51];
    add('c', `<h2>${t('Двойное гражданство', 'Подвійне громадянство')}</h2><p>${t('Твой год прошёл в двух клубах.', 'Твій рік минув у двох клубах.')}</p><div class="rows push">${[[88, a], [51, b]].map(([k, v]) => `<div class="box"><span>${CLUB[k]}</span><strong>${q(v[0], 'game')}</strong><div class="meter"><i style="width:${pc(v)}%"></i></div><span>${pc(v)}% ${t('побед', 'перемог')}</span></div>`).join('')}</div>${a[0] > 9 && b[0] > 9 && Math.abs(pc(a) - pc(b)) > 4 ? `<p>${t('Удачливее стены: ', 'Щасливіші стіни: ')}<b>${pc(a) > pc(b) ? 'Primus' : 'Mafia Club Odesa'}</b>.</p>` : ''}`); }

  if (enough) { const ex = Math.round(d.n * .3), df = d.black[0] - ex;
    add('e', `<h2>${t('Что сдала колода', 'Що здала колода')}</h2><p>${t(`Чёрных карт: <b>${d.black[0]}</b>, по теории должно быть около ${ex}. `, `Чорних карт: <b>${d.black[0]}</b>, за теорією має бути близько ${ex}. `)}${Math.abs(df) < Math.max(2, d.n * .03) ? t('Колода честная.', 'Колода чесна.') : df > 0 ? t('Ночь тебя любит.', 'Ніч тебе любить.') : t('Город держит тебя при себе.', 'Місто тримає тебе при собі.')}</p>
      <div class="scene" data-s="deal"></div><div class="piles">${[1, 2, 3, 4].map(r => `<div><strong>${d.roles[r][0]}</strong><span>${R[r]}</span><small>${t('теория', 'теорія')} ${Math.round(d.n * [0, .6, .1, .2, .1][r])}</small></div>`).join('')}</div>`); }

  add('a', `<h2>${t('Победы по ролям', 'Перемоги за ролями')}</h2><div class="duo">${[1, 2, 3, 4].map(r => { const v = d.roles[r]; return v[0] ? box(R[r], pc(v) + '%', `${q(v[0], 'game')}<br>${t('в среднем', 'у середньому')} ${A.role[r][0]}%`, v[0] >= 4 && pc(v) > A.role[r][0] ? 'r' : '') : box(R[r], '–', t('ни разу за год', 'жодного разу за рік')); }).join('')}</div>
    <div class="rows push">${[[t('За красных', 'За червоних'), d.red], [t('За чёрных', 'За чорних'), d.black]].filter(x => x[1][0]).map(([l, v]) => `<div><div class="row" style="grid-template-columns:1fr auto"><b>${l}</b><strong>${pc(v)}%</strong></div><div class="meter"><i style="width:${pc(v)}%"></i></div></div>`).join('')}</div>`);

  { const o = d.order.filter(x => x[1] >= (fun ? 4 : 2)); if (o.length >= 3) { const b = o.reduce((m, x) => pc(x.slice(1)) > pc(m.slice(1)) ? x : m), w = o.reduce((m, x) => pc(x.slice(1)) < pc(m.slice(1)) ? x : m);
    let txt = fun ? t(`Лучше всего идёт <b>${b[0]}${b[0] === 5 ? '-я и дальше' : '-я'} игра</b> вечера, тяжелее всего <b>${w[0]}${w[0] === 5 ? '-я и дальше' : '-я'}</b>.`, `Найкраще йде <b>${b[0]}${b[0] === 5 ? '-та й далі' : '-а'} гра</b> вечора, найважче <b>${w[0]}${w[0] === 5 ? '-та й далі' : '-а'}</b>.`) : '';
    if (!fun) { const [x, y] = d.half.map(pc), dl = y - x; txt = t(`Первые четыре игры: <b>${x}%</b> побед, дальше: <b>${y}%</b>. `, `Перші чотири гри: <b>${x}%</b> перемог, далі: <b>${y}%</b>. `) + (Math.abs(dl) < 4 ? t('Ровный темп от старта до финиша.', 'Рівний темп від старту до фінішу.') : dl > 0 ? t('Сил на финише больше, чем на старте.', 'Сил на фініші більше, ніж на старті.') : t('Старт мощный, под конец дистанция берёт своё.', 'Старт потужний, під кінець дистанція бере своє.')); }
    add('b', `<h2>${fun ? t('Какая игра вечера твоя', 'Яка гра вечора твоя') : t('Темп на дистанции', 'Темп на дистанції')}</h2><div class="push"></div>${cols(o.map(x => ({ h: Math.max(3, pc(x.slice(1)) * .82), v: pc(x.slice(1)) + '%', l: x[0] + (fun && x[0] === 5 ? '+' : ''), hi: x === b })), '40cqh')}<p>${txt}</p>`); } }

  if (d.bestEv && d.bestEv.w > 0) { const b = d.bestEv, w = d.worstEv, tn = x => fun ? day(x.d) : esc((d.tours.find(z => z.d === x.d && z.n === x.n && z.w === x.w) || {}).name || day(x.d));
    add('c', `<h2>${fun ? t('Лучший вечер года', 'Найкращий вечір року') : t('Лучший марафон по победам', 'Найкращий марафон за перемогами')}</h2><div class="big">${b.w}<small>${t('из', 'з')} ${b.n}</small></div><p><b>${tn(b)}</b>${fun ? ', ' + CLUB[b.c] : ''}. ${b.w === b.n ? t('Ни одного поражения.', 'Жодної поразки.') : t('Столько игр закончилось победой.', 'Стільки ігор закінчилося перемогою.')}</p>
      <div class="rows push">${w && w.d !== b.d && w.w / w.n < b.w / b.n ? box(t('А вот этот лучше забыть', 'А ось цей краще забути'), `${w.w} ${t('из', 'з')} ${w.n}`, tn(w)) : ''}${fun && d.long.n > 3 ? box(t('Самый длинный вечер', 'Найдовший вечір'), q(d.long.n, 'game'), `${day(d.long.d)}, ${CLUB[d.long.c]}`) : ''}</div>`); }

  if (d.run.w && d.n >= 6) { const r = d.run;
    add('d', `<h2>${t('Серии', 'Серії')}</h2>${big(r.w[0])}<p>${pl(r.w[0], W.win())} ${t('подряд', 'поспіль')}, ${span(r.w)}.</p><div class="duo push">${r.l ? box(t('Поражений подряд', 'Поразок поспіль'), r.l[0], span(r.l)) : ''}${r.black ? box(t('Чёрных карт подряд', 'Чорних карт поспіль'), r.black[0], span(r.black)) : ''}${r.red ? box(t('Красных подряд', 'Червоних поспіль'), r.red[0], span(r.red)) : ''}${r.noDon ? box(t('Игр подряд без дона', 'Ігор поспіль без дона'), r.noDon[0], d.roles[4][0] ? span(r.noDon) : t('дон не выпал ни разу', 'дон не випав жодного разу')) : ''}</div>`); }

  if (d.seatB) { const s = d.seats, B = d.seatB, w = d.seatW, need = fun ? 5 : 3;
    add('a', `<h2>${t('Твоё место за столом', 'Твоє місце за столом')}</h2><div class="scene" data-s="table">${s.map((v, i) => `<div class="tag">${i + 1}<small>${v[0] >= need ? pc(v) + '%' : '·'}</small></div>`).join('')}<div class="fb"><div class="ring">${s.map((v, i) => { const [x, y] = ringPos(i); return `<div class="${i + 1 === B ? 'g' : i + 1 === w ? 'x' : ''}" style="left:${x}%;top:${y}%">${i + 1}<small>${v[0] >= need ? pc(v) + '%' : '·'}</small></div>`; }).join('')}<p>${t('победы<br>по местам', 'перемоги<br>за місцями')}</p></div></div></div>
      <p>${t(`Место <b>№${B}</b> приносит удачу: ${pc(s[B - 1])}% побед. На <b>№${w}</b> только ${pc(s[w - 1])}%, при рассадке скрещивай пальцы.`, `Місце <b>№${B}</b> приносить удачу: ${pc(s[B - 1])}% перемог. На <b>№${w}</b> лише ${pc(s[w - 1])}%, при розсадці схрещуй пальці.`)}</p>`); }

  const where = x => (x.t ? esc(x.t) + ', ' : '') + day(x.date), res = x => x.w === 1 ? t('победа', 'перемога') : x.w === 2 ? t('ничья', 'нічия') : t('поражение', 'поразка');
  if (d.dop.top.length) { const x = d.dop.top[0], rk = d.rk.dop;
    add('e', `<h2>${t('Допы', 'Допи')}</h2>${big('+' + num(x.d))}<p>${t('Самый высокий доп года', 'Найвищий доп року')}: ${where(x)}, <b>${ONROLE()[x.r]}</b>, ${t('место', 'місце')} ${x.s}, ${res(x)}.</p><div class="duo push">${box(t('Средний доп', 'Середній доп'), num(d.dop.avg), rk ? t(`${rk[0]} место из ${rk[1]}`, `${rk[0]} місце з ${rk[1]}`) : t('в среднем у всех ', 'у середньому в усіх ') + num(A.dop))}${box(t('Игр с плюсом', 'Ігор із плюсом'), d.dop.plus, t('из ', 'з ') + d.n)}${d.dop.red !== null ? box(t('За красных', 'За червоних'), num(d.dop.red)) : ''}${d.dop.black !== null ? box(t('За чёрных', 'За чорних'), num(d.dop.black)) : ''}</div>`); }

  if (d.dop.lostTop) { const x = d.dop.lostTop;
    add('c', `<h2>${t('Проиграно красиво', 'Програно красиво')}</h2>${big('+' + num(x.d))}<p>${where(x)}, <b>${ONROLE()[x.r]}</b>. ${t('Стол проигран, но доп как у победителя.', 'Стіл програно, але доп як у переможця.')}</p><p class="push">${t(`Всего за проигранные игры набралось <b>${num(d.dop.lost)}</b> допа. Обидно, зато честно.`, `Усього за програні ігри назбиралося <b>${num(d.dop.lost)}</b> допу. Прикро, зате чесно.`)}</p>`); }

  if (d.pu.red >= 8) { const u = d.pu, p = Math.round(100 * u.n / u.red);
    add('d', `<h2>${t('Первая ночь', 'Перша ніч')}</h2>${big(u.n)}<p>${pl(u.n, W.time())} ${t('мафия убивала тебя первой ночью', 'мафія вбивала тебе першої ночі')}. ${t(`Это ${p}% красных игр, в среднем ${u.avg}%.`, `Це ${p}% червоних ігор, у середньому ${u.avg}%.`)} ${p > u.avg + 3 ? t('Тебя боятся.', 'Тебе бояться.') : p < u.avg - 3 ? t('Мафия оставляет тебя на потом.', 'Мафія залишає тебе на потім.') : ''}</p>${dots(u.red, u.n, 60, u.killer || u.bm[1] + u.bm[2] || u.self)}
      <div class="rows push">${u.killer ? `<h3>${t('Твой личный киллер: дон, при котором ты ПУ чаще всего', 'Твій особистий кілер: дон, за якого ти ПУ найчастіше')}</h3>` + person(u.killer.id, t('на доне', 'на доні'), '×' + u.killer.n) : ''}</div><div class="duo ${u.bm[1] + u.bm[2] && u.self ? 'trio' : ''}">${u.bm[1] + u.bm[2] ? box(t('ЛХ: два чёрных', 'КХ: двоє чорних'), u.bm[1]) + box(t('ЛХ: все три', 'КХ: усі троє'), u.bm[2]) : ''}${u.self ? box(t('Самострелы', 'Самостріли'), u.self) : ''}</div>`); }

  if (d.don.k >= 4) { const x = d.don, p = Math.round(100 * x.hit / x.k);
    add('b', `<h2>${t('Охота на шерифа', 'Полювання на шерифа')}</h2><div class="big">${x.hit}<small>${t('из', 'з')} ${x.k}</small></div><p>${t(`Столько раз на доне твоя команда попала в шерифа первой ночью. Это <b>${p}%</b>, в среднем ${x.avg}%.`, `Стільки разів на доні твоя команда влучила в шерифа першої ночі. Це <b>${p}%</b>, у середньому ${x.avg}%.`)}</p>${dots(x.k, x.hit)}${x.vict ? `<div class="rows push"><h3>${t('Кого твой дон убивал первым чаще всего', 'Кого твій дон убивав першим найчастіше')}</h3>${person(x.vict.id, t('первая ночь', 'перша ніч'), '×' + x.vict.n)}</div>` : ''}`); }

  const pp = d.ppl;
  if (pp.most.length >= 4 && pp.most[0].n > pp.most[2].n) { const o = [pp.most[0], pp.most[2], pp.most[3]].sort((a, b) => (a.id * 7919 % 101) - (b.id * 7919 % 101));
    add('a', `<h2>${t('Угадай, с кем у тебя больше всего игр', 'Вгадай, з ким у тебе найбільше ігор')}</h2><div class="opts push" data-guess="${pp.most[0].id}">${o.map(x => `<button data-id="${x.id}">${av(x.id)}<span>${esc(nick(x.id))}</span></button>`).join('')}</div>`, 'guess'); }
  add('a', `<h2>${t('Компания года', 'Компанія року')}</h2><div class="rows">${pp.most.map(x => person(x.id, t(`${x.s} в одной команде`, `${x.s} в одній команді`), x.n)).join('')}</div><p class="push">${t(`Всего за твоими столами: <b>${q(pp.met, 'person')}</b>.`, `Усього за твоїми столами: <b>${q(pp.met, 'person')}</b>.`)}</p>`);

  const sub = x => `${x.w} ${t('из', 'з')} ${x.n}`;
  if (pp.good) add('e', `<h2>${t('Вместе сильнее', 'Разом сильніші')}</h2><div class="rows"><h3>${t('Твой процент побед в одной команде', 'Твій відсоток перемог в одній команді')}</h3>${pp.good.map(x => person(x.id, sub(x), x.p + '%')).join('')}</div>${pp.black ? `<div class="rows push"><h3>${t('Напарник по ночи: чаще всего вместе чёрные', 'Напарник по ночі: найчастіше разом чорні')}</h3>${person(pp.black.id, `${q(pp.black.n, 'game')}`, pp.black.p + '%')}</div>` : ''}`);
  if (pp.bad) add('d', `<h2>${t('Магии пока нет', 'Магії поки немає')}</h2><div class="rows"><h3>${t('Вы в одной команде, а победы не идут', 'Ви в одній команді, а перемоги не йдуть')}</h3>${pp.bad.map(x => person(x.id, sub(x), x.p + '%')).join('')}</div><p class="push">${t('Попробуйте в следующем году сесть друг напротив друга.', 'Спробуйте наступного року сісти одне навпроти одного.')}</p>`);
  if (pp.nem || pp.prey) add('c', `<h2>${t('По разные стороны', 'По різні боки')}</h2><div class="rows">${pp.nem ? `<h3>${t('Против них побеждать трудно', 'Проти них перемагати важко')}</h3>` + pp.nem.slice(0, 2).map(x => person(x.id, sub(x), x.p + '%')).join('') : ''}</div><div class="rows push">${pp.prey ? `<h3>${t('А этим не везёт с тобой', 'А цим не щастить з тобою')}</h3>` + pp.prey.slice(0, 2).map(x => person(x.id, sub(x), x.p + '%')).join('') : ''}</div>`);

  if (d.twin) { const x = d.twin, L = [t('Победы, %', 'Перемоги, %'), t('За красных, %', 'За червоних, %'), t('За чёрных, %', 'За чорних, %'), t('Средний доп', 'Середній доп'), t('Доля ПУ, %', 'Частка ПУ, %')];
    add('b', `<h2>${t('Игровой двойник', 'Ігровий двійник')}</h2><div class="rows">${person(x.id, t('самый похожий профиль среди всех', 'найсхожіший профіль серед усіх'), '')}</div><div class="rows push"><div class="row" style="grid-template-columns:1fr 20cqw 20cqw"><small></small><small>${t('ты', 'ти')}</small><small>${t('двойник', 'двійник')}</small></div>${L.map((l, i) => `<div class="row" style="grid-template-columns:1fr 20cqw 20cqw"><b>${l}</b><strong>${num(x.me[i])}</strong><strong>${num(x.he[i])}</strong></div>`).join('')}</div>`); }

  if (!fun) { const T = d.tours, m = d.medals, many = T.length > 16, show = many ? [...T].sort((a, b) => (a.pl || 99) - (b.pl || 99)).slice(0, 14).sort((a, b) => a.d < b.d ? -1 : 1) : T;
    add('e', `<h2>${t('Все старты', 'Усі старти')}: ${T.length}</h2><div class="tours">${show.map(x => `<div class="${x.pl && x.pl <= 3 ? 'm' : ''}"><strong>${x.pl ?? '–'}</strong><span>${esc(x.name)}</span><small>${+x.d.slice(8)} ${MON()[+x.d.slice(5, 7) - 1]}</small></div>`).join('')}</div>${many ? `<p>${t('Показаны 14 лучших по месту.', 'Показано 14 найкращих за місцем.')}</p>` : ''}<div class="duo push">${box(t('В тройке', 'У трійці'), m[0] + m[1] + m[2], t(`первых мест: ${m[0]}`, `перших місць: ${m[0]}`), 'r')}${d.avgPl ? box(t('Среднее место', 'Середнє місце'), num(d.avgPl)) : ''}</div>`, 'holes');
    const NM = { MVP: 'MVP', 'Кращий "Мирний"': t('Лучший мирный', 'Кращий мирний'), 'Кращий "Шериф"': t('Лучший шериф', 'Кращий шериф'), 'Кращий "Мафія"': t('Лучшая мафия', 'Краща мафія'), 'Кращий "Дон"': t('Лучший дон', 'Кращий дон'), 'Кращий гравець команди Місто': t('Лучший за город', 'Кращий за місто'), 'Кращий гравець команди Мафія': t('Лучший за чёрных', 'Кращий за чорних'), 'Найвбиваніший гравець': t('Чаще всех ПУ', 'Найчастіше ПУ') }, e = Object.entries(d.noms).sort((a, b) => (b[0] === 'MVP') - (a[0] === 'MVP') || b[1] - a[1]);
    if (e.length) add('b', `<h2>${t('Номинации марафонов', 'Номінації марафонів')}</h2>${big(e.reduce((s, x) => s + x[1], 0))}<div class="rows push">${e.slice(0, 7).map(([k, v]) => `<div class="row" style="grid-template-columns:1fr auto"><b>${NM[k] || k}</b><strong>${v}</strong></div>`).join('')}</div>`); }

  if (d.quote) add('d', `<h2>${t('Что о тебе записал судья', 'Що про тебе записав суддя')}</h2><div class="quote push">${esc(d.quote.text)}</div><p>${where(d.quote)}, ${ONROLE()[d.quote.r]}, ${t('доп', 'доп')} ${num(d.quote.d)}, ${res(d.quote)}</p>`);

  const rl = r => (r.tie > 1 ? t('делишь ', 'ділиш ') : '') + t(`${r.rank} место из ${r.of}`, `${r.rank} місце з ${r.of}`);
  if (d.rec[0] && d.rec[0].rank === 1) { const r = d.rec[0];
    add('b', `<h2>${r.tie > 1 ? t('Рекорд года на двоих или троих', 'Рекорд року на двох або трьох') : t('Рекорд года, и он твой', 'Рекорд року, і він твій')}</h2>${big(fmt(r.k, r.v).replace(/( ?[^\d+,−-]+)$/, '<small>$1</small>'))}<p><b>${X[r.k]()[0]}</b>. ${t(`Первое место среди ${r.of}.`, `Перше місце серед ${r.of}.`)}</p>${d.rec.length > 1 ? `<div class="rows push"><h3>${t('И ещё в тройке', 'І ще в трійці')}</h3>${d.rec.slice(1).map(x => `<div class="row" style="grid-template-columns:1fr auto"><b>${X[x.k]()[0]}<small>${rl(x)}</small></b><strong>${fmt(x.k, x.v)}</strong></div>`).join('')}</div>` : ''}`); }
  else if (d.rec.length) add('b', `<h2>${t('Здесь ты в тройке', 'Тут ти в трійці')}</h2><div class="rows push">${d.rec.map(x => `<div class="row" style="grid-template-columns:1fr auto"><b>${X[x.k]()[0]}<small>${rl(x)}</small></b><strong>${fmt(x.k, x.v)}</strong></div>`).join('')}</div>`);

  if (enough) { const b = d.bingo, L = [t('Победа на доне', 'Перемога на доні'), t('Победа на каждой роли', 'Перемога на кожній ролі'), t('3 победы подряд', '3 перемоги поспіль'), t('3 чёрных подряд', '3 чорні поспіль'), t('Доп от 1,0', 'Доп від 1,0'), t('2 чёрных в ЛХ', '2 чорних у КХ'), t('Все 10 мест', 'Усі 10 місць'), t('Победа на шерифе', 'Перемога на шерифі'), fun ? t('Вечер без поражений', 'Вечір без поразок') : t('Марафон без поражений', 'Марафон без поразок')], k = b.reduce((s, x) => s + x, 0);
    const ln = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].filter(l => l.every(i => b[i])).length;
    add('d', `<h2>${t('Мафия-бинго', 'Мафія-бінго')}</h2><div class="bingo">${L.map((l, i) => `<div class="${b[i] ? 'y' : ''}" ${b[i] ? `style="animation-delay:${200 + i * 90}ms"` : ''}>${l}</div>`).join('')}</div><p class="push"><b>${k} ${t('из', 'з')} 9</b>. ${k === 9 ? t('Полное поле. Дальше только судить.', 'Повне поле. Далі тільки судити.') : ln ? t(`Собрано линий: ${ln}. `, `Зібрано ліній: ${ln}. `) + t('Остальное на 2027-й.', 'Решта на 2027-й.') : t('Линии пока нет. План на 2027-й готов.', 'Лінії поки немає. План на 2027-й готовий.')}</p>`); }
  if (d.n >= 20) { const w = { 4: Math.round(d.n * .1) - d.roles[4][0], 2: Math.round(d.n * .1) - d.roles[2][0] }, r = Math.abs(w[4]) >= Math.abs(w[2]) ? 4 : 2, v = w[r], f = r === 4 ? t(['дона', 'донов', 'донов'], ['дона', 'донів', 'донів']) : t(['шерифа', 'шерифов', 'шерифов'], ['шерифа', 'шерифів', 'шерифів']);
    if (v) add('b', `<h2>${v > 0 ? t('Колода тебе должна', 'Колода тобі винна') : t('Ты в долгу у колоды', 'Ти в боргу перед колодою')}</h2>${big(Math.abs(v))}<p><b>${pl(Math.abs(v), f)}</b>. ${v > 0 ? t(`За ${q(d.n, 'game')} эта карта должна была выпасть около ${Math.round(d.n * .1)} раз, а выпала ${d.roles[r][0]}.`, `За ${q(d.n, 'game')} ця карта мала випасти близько ${Math.round(d.n * .1)} разів, а випала ${d.roles[r][0]}.`) : t(`Столько лишних карт пришло сверх теории: ${d.roles[r][0]} вместо ${Math.round(d.n * .1)}.`, `Стільки зайвих карт прийшло понад теорію: ${d.roles[r][0]} замість ${Math.round(d.n * .1)}.`)}</p><p class="push">${t('Колода долгов не помнит, но в 2027-м можно ей намекнуть.', 'Колода боргів не пам’ятає, але у 2027-му можна їй натякнути.')}</p>`); }

  { const a = d.arch, x = X[a.k](), g = a.k === 'guest';
    add('c', `<h2>${t('Кто ты за столом', 'Хто ти за столом')}</h2><button class="flip" aria-label="${t('Открыть карту', 'Відкрити карту')}"><span class="f"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 28V12M19 28V5M30 28V16M41 28V8M52 28V14" stroke="#ffcba6" stroke-width="6"/><path d="M8 33v12M19 33v8M30 33v20M41 33v10M52 33v15" stroke="#0c0d0d" stroke-width="6"/></svg>${t('Нажми, чтобы открыть карту', 'Натисни, щоб відкрити карту')}</span><span class="k"><span class="t">${x[2]}</span><span class="p">${x[3]}</span><span class="val push" style="margin-top:auto">${g ? q(a.v, 'game') : fmt(a.k, a.v)}</span><span class="p">${g ? '' : (a.k === 'bshare' || a.k === 'rshare' ? t('доля карт', 'частка карт') : x[0]) + ', ' + t(`${a.rank} место из ${a.of}. `, `${a.rank} місце з ${a.of}. `)}${a.same ? t(`Такая же карта ещё у ${a.same}.`, `Така сама карта ще в ${a.same}.`) : t('Такой карты больше нет ни у кого.', 'Такої карти більше немає ні в кого.')}</span></span></button>`); }

  const o = all[fun ? 'mar' : 'fun'];
  if (o && o.n >= 10 && enough) { const f = all.fun, m = all.mar, better = f.wr === m.wr ? '' : (f.wr > m.wr) ? t('Фан тебе к лицу: без взноса и побеждается легче.', 'Фан тобі личить: без внеску і перемагається легше.') : t('Чем выше ставки, тем лучше ты играешь.', 'Що вищі ставки, то краще ти граєш.');
    add('e', `<h2>${t('Фан против марафона', 'Фан проти марафону')}</h2><div class="rows push"><div class="row" style="grid-template-columns:1fr 24cqw 24cqw"><small></small><small>${t('фан', 'фан')}</small><small>${t('марафон', 'марафон')}</small></div>${[[t('Игры', 'Ігри'), f.n, m.n], [t('Победы', 'Перемоги'), f.wr + '%', m.wr + '%'], [t('За красных', 'За червоних'), pc(f.red) + '%', pc(m.red) + '%'], [t('За чёрных', 'За чорних'), pc(f.black) + '%', pc(m.black) + '%'], [t('Средний доп', 'Середній доп'), num(f.dop.avg), num(m.dop.avg)]].map(r => `<div class="row" style="grid-template-columns:1fr 24cqw 24cqw"><b>${r[0]}</b><strong>${r[1]}</strong><strong>${r[2]}</strong></div>`).join('')}</div><p>${better || t('Процент побед одинаковый. Железные нервы.', 'Відсоток перемог однаковий. Залізні нерви.')}</p>`); }

  add('e', `<div class="nick" style="font-size:min(9cqw,6cqh)">${esc(nick(id))}</div>${strip(d.strip, '#ff6b12', '#0c0d0d')}<div class="duo">${box(pl(d.n, W.game()), d.n)}${box(t('побед', 'перемог'), d.wr + '%', '', 'r')}${box(t('средний доп', 'середній доп'), num(d.dop.avg))}${box(t('карта года', 'карта року'), `<span style="font:800 min(4.4cqw,2.6cqh)/1.15 Rounded;color:var(--fg);letter-spacing:0">${X[d.arch.k]()[2]}</span>`)}</div><div class="cta push"><button data-act="img">${t('Сохранить картинку', 'Зберегти картинку')}</button><button class="alt" data-act="link">${t('Скопировать ссылку', 'Скопіювати посилання')}</button>${o ? `<button class="alt" data-act="other">${fun ? t('Смотреть марафоны', 'Дивитися марафони') : t('Смотреть фанки', 'Дивитися фанки')}</button>` : ''}</div>`, 'final');
  return out;
}

/* ---------- общие итоги клубов ---------- */
function clubCards(mode, all) {
  const d = all[mode], fun = mode === 'fun', out = [], add = (th, html, cls = '') => out.push({ th, html, cls });
  add('a', `<h2>${fun ? t('Клубные вечера 2026', 'Клубні вечори 2026') : t('Марафоны 2026', 'Марафони 2026')}</h2>${big(d.n)}<p>${pl(d.n, W.game())}, ${q(d.ev, fun ? 'eve' : 'mar')}, ${t('игроков', 'гравців')}: <b>${d.players}</b></p><div class="push"></div>${cols(d.months.map((v, i) => ({ h: 82 * v / Math.max(...d.months), l: MON()[i][0].toUpperCase(), v: v || '', hi: v === Math.max(...d.months) })), '24cqh')}`);
  const tp = Math.round(100 * d.town / d.dec), F = d.fk;
  add('c', `<h2>${t('Город против мафии', 'Місто проти мафії')}</h2><div class="duo">${box(t('Победы города', 'Перемоги міста'), tp + '%', q(d.town, 'game'))}${box(t('Победы мафии', 'Перемоги мафії'), 100 - tp + '%', q(d.dec - d.town, 'game'))}</div><div class="rows push"><h3>${t('Как часто побеждает мафия, если первой ночью убит', 'Як часто перемагає мафія, якщо першої ночі вбито')}</h3>${[[t('шериф', 'шерифа'), F[2]], [t('мирный', 'мирного'), F[1]]].map(([l, v]) => `<div class="row" style="grid-template-columns:1fr auto"><b>${l}<small>${q(v[0], 'game')}</small></b><strong>${pc(v)}%</strong></div>`).join('')}</div>`);
  ['b', 'd', 'e', 'a'].length; const th = ['b', 'd', 'e', 'a', 'c'];
  Object.entries(d.top).forEach(([k, l], i) => l.length && add(th[i % 5], `<h2>${X[k]()[0]}</h2><div class="rows">${l.map(x => person(x.id, q(x.n, 'game'), fmt(k, x.v))).join('')}</div>`));
  add('e', `<h2>${t('Неразлучные пары', 'Нерозлучні пари')}</h2><div class="rows">${d.pairs.map(([a, b, n]) => `<div class="row"><span style="display:flex">${av(a)}<span style="margin-left:-3cqw">${av(b)}</span></span><b>${esc(nick(a))}<br>${esc(nick(b))}</b><strong>${n}</strong></div>`).join('')}</div><p class="push">${t('Столько игр за одним столом.', 'Стільки ігор за одним столом.')}</p>`);
  return out;
}

/* ---------- картинка ---------- */
async function shareImage(id, mode, d) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), fun = mode === 'fun'; c.width = 1080; c.height = 1920;
  await Promise.all(['900 100px Rounded', '600 40px Onest'].map(f => document.fonts.load(f, 'Жh1')));
  const ink = '#0c0d0d', hi = fun ? '#00806f' : '#cf4a00', mut = '#41534f';
  x.fillStyle = fun ? '#e6f3f0' : '#fff'; x.fillRect(0, 0, 1080, 1920);
  const text = (s, X0, y, font, col, max) => { let z = +font.match(/(\d+)px/)[1]; x.font = font; while (max && x.measureText(s).width > max && z > 20) x.font = font.replace(/\d+px/, --z + 'px'); x.fillStyle = col; x.fillText(s, X0, y); };
  if (!fun) for (const h of [70, 1010]) { x.fillStyle = '#0c0d0d'; x.beginPath(); x.arc(h, 70, 20, 0, 7); x.fill(); }
  const img = document.createElement('img'); let ok = false; if (N[id][4]) { img.src = `av/${id}.webp`; try { await img.decode(); ok = true; } catch (e) { /* без фото */ } }
  x.save(); x.beginPath(); x.arc(200, 270, 120, 0, 7); x.clip(); x.fillStyle = '#00806f'; x.fillRect(80, 150, 240, 240);
  if (ok) { const s = Math.min(img.width, img.height); x.drawImage(img, (img.width - s) / 2, (img.height - s) * .22, s, s, 80, 150, 240, 240); } x.restore();
  if (!ok) { x.textAlign = 'center'; text([...nick(id)][0], 200, 305, '800 100px Rounded', '#fff'); x.textAlign = 'left'; }
  text(nick(id), 360, 275, '900 84px Rounded', ink, 640); text(fun ? t('Клубные вечера 2026', 'Клубні вечори 2026') : t('Марафоны 2026', 'Марафони 2026'), 360, 340, '600 40px Onest', mut, 640);
  const [rows, per] = rowsOf(d.strip), H = Math.min(190, 640 / rows.length), k = H / 84; rows.forEach((r, j) => r.forEach((g, i) => { const w = 920 / per, h = (g[2] === 2 ? 4 : barH(g)) * k, y = 480 + j * (H + 12) + H / 2; x.fillStyle = g[1] > 2 ? ink : '#ff6b12'; x.fillRect(80 + i * w + w * .14, g[2] !== 0 ? y - h - 1 : y + 1, w * .72, h); }));
  const Y = 1290; [[d.n, pl(d.n, W.game())], [d.wr + '%', t('побед', 'перемог')], [num(d.dop.avg), t('средний доп', 'середній доп')]].forEach((v, i) => { text(String(v[0]), 80 + i * 320, Y, '900 92px Rounded', i === 1 ? hi : ink, 290); text(v[1], 80 + i * 320, Y + 58, '600 38px Onest', mut, 290); });
  x.fillStyle = '#00806f'; x.beginPath(); x.roundRect(80, 1430, 920, 300, 48); x.fill(); x.fillStyle = '#ff6b12'; x.beginPath(); x.moveTo(800, 1430); x.lineTo(960, 1430); x.lineTo(880, 1520); x.fill(); text(t('Карта года', 'Карта року'), 130, 1510, '600 38px Onest', '#d3efe9'); text(X[d.arch.k]()[2], 130, 1600, '900 76px Rounded', '#fff', 820);
  const g = d.arch.k === 'guest'; text(g ? q(d.n, 'game') : fmt(d.arch.k, d.arch.v) + ', ' + t(`${d.arch.rank} место из ${d.arch.of}`, `${d.arch.rank} місце з ${d.arch.of}`), 130, 1675, '600 40px Onest', '#ffcba6', 820);
  text(location.host + location.pathname.replace(/\/$/, ''), 80, 1830, '600 36px Onest', mut, 920);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
let toastT; function toast(s) { const e = $('#toast'); e.textContent = s; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 2600); }

/* ---------- движение ---------- */
let S3 = null; const lib = () => S3 ||= import('./scene.js').catch(() => null);
async function animate() {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!calm) deck.querySelectorAll('.big, .piles strong, .box strong').forEach(e => { const n = e.firstChild; if (!n || n.nodeType !== 3 || !/^\+?\d+$/.test(n.data.trim())) return; const pre = n.data.trim()[0] === '+' ? '+' : '', to = +n.data, t0 = performance.now(); if (to < 3) return;
    const f = now => { const k = Math.min(1, (now - t0) / 900); n.data = pre + Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && e.isConnected) requestAnimationFrame(f); else n.data = pre + to; }; f(t0); });
  const host = deck.querySelector('.scene'), my = D, i = D.i; if (!host) { if (S3) (await S3)?.unmount(); return; }
  const m = await lib(); if (!m || !host.isConnected || D !== my || D.i !== i) return; const d = D.all[D.mode], k = host.dataset.s;
  if (k === 'cover') { let img = null; if (N[D.id][4]) { img = new Image(); img.src = `av/${D.id}.webp`; try { await img.decode(); } catch (e) { img = null; } } if (host.isConnected) m.mount(host, k, { img }); }
  else if (k === 'deal') m.mount(host, k, { n: [1, 2, 3, 4].map(r => d.roles[r][0]) });
  else m.mount(host, k, { wr: d.seats.map(v => v[0] >= (D.mode === 'fun' ? 5 : 3) ? pc(v) : null), best: d.seatB, worst: d.seatW, labels: [...host.querySelectorAll('.tag')] });
}

/* ---------- колода ---------- */
let D = null; // {id, mode, all, list, i}
function show(i, rev) {
  if (i < 0 || i >= D.list.length) return; D.i = i; const c = D.list[i], n = D.list.length;
  deck.className = 'deck ' + D.mode; const one = D.id !== 'all' && !(D.all.fun && D.all.mar);
  deck.innerHTML = `<div class="frame"><div class="card t${c.th} ${rev ? 'rev' : ''} "><div class="body ${c.cls}">${c.html}</div>
    <div class="hud"><div class="bars">${D.list.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><div class="tools"><button data-act="home">${t('К столу', 'До столу')}</button>${one ? '' : `<button data-act="other">${D.mode === 'fun' ? t('Марафоны', 'Марафони') : t('Фанки', 'Фанки')}</button>`}</div></div>
    ${i ? `<button class="zone p" data-act="prev" aria-label="${t('Назад', 'Назад')}"></button>` : ''}${i < n - 1 ? `<button class="zone n" data-act="next" aria-label="${t('Дальше', 'Далі')}"></button>` : ''}</div>
    <button class="side p" data-act="prev" ${i ? '' : 'disabled'} aria-label="${t('Назад', 'Назад')}">←</button><button class="side n" data-act="next" ${i < n - 1 ? '' : 'disabled'} aria-label="${t('Дальше', 'Далі')}">→</button></div>`;
  if (/data-guess|data-act|class="flip"/.test(c.html)) deck.querySelectorAll('.zone').forEach(z => { z.style.bottom = 'auto'; z.style.height = '18%'; });
  animate();
  history.replaceState(null, '', `#/${D.id}/${D.mode}${i ? '/' + (i + 1) : ''}`);
}
deck.addEventListener('click', async e => {
  const g = e.target.closest('[data-guess] button'); if (g) { toast(g.dataset.id === g.parentNode.dataset.guess ? t('Точно!', 'Точно!') : t('Мимо. Сейчас увидишь', 'Повз. Зараз побачиш')); return show(D.i + 1); }
  const f = e.target.closest('.flip'); if (f) return f.classList.toggle('open');
  const a = e.target.closest('[data-act]')?.dataset.act;
  if (a === 'prev') show(D.i - 1, true); else if (a === 'next') show(D.i + 1); else if (a === 'home') location.hash = '#/'; else if (a === 'other') location.hash = `#/${D.id}/${D.mode === 'fun' ? 'mar' : 'fun'}`;
  else if (a === 'link') { const u = location.href.split('#')[0] + `#/${D.id}/${D.mode}`; try { await navigator.clipboard.writeText(u); toast(t('Ссылка скопирована', 'Посилання скопійовано')); } catch (x) { prompt(t('Скопируй ссылку', 'Скопіюй посилання'), u); } }
  else if (a === 'img') { const b = await shareImage(D.id, D.mode, D.all[D.mode]), file = new File([b], `mafia-2026-${D.id}-${D.mode}.png`, { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (x) { if (x.name === 'AbortError') return; } }
    const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = file.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9e3); toast(t('Картинка сохранена', 'Картинку збережено')); }
});
addEventListener('keydown', e => { if (deck.hidden) return; if (e.key === 'ArrowRight') show(D.i + 1); else if (e.key === 'ArrowLeft') show(D.i - 1, true); else if (e.key === 'Escape') location.hash = '#/'; });
let sx = null; deck.addEventListener('touchstart', e => sx = [e.touches[0].clientX, e.touches[0].clientY], { passive: true });
deck.addEventListener('touchend', e => { if (!sx) return; const x = e.changedTouches[0].clientX - sx[0], y = e.changedTouches[0].clientY - sx[1]; sx = null; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.4) show(D.i + (x < 0 ? 1 : -1), x > 0); });

/* ---------- главная ---------- */
const LOOK = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', i: 'и', 'і': 'и', 'ї': 'и', 'є': 'е', 'ё': 'е', 'ґ': 'г', 'э': 'е' };
const fold = s => [...s.toLowerCase()].map(c => LOOK[c] || c).filter(c => /[\p{L}\p{N}]/u.test(c)).join('');
function search(v) { const f = fold(v), raw = v.trim().toLowerCase(); if (!raw) return []; return I.players.map(p => { const n = fold(p[1]), s = p[1].toLowerCase() === raw ? 0 : f && n === f ? 1 : f && n.startsWith(f) ? 2 : (f && n.includes(f)) || p[1].toLowerCase().includes(raw) ? 3 : 9; return [s, p]; }).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]); }
function drawHome() {
  document.documentElement.lang = lang; const top = I.players.slice(0, 10);
  home.innerHTML = `<div class="langs"><button data-l="ru" aria-pressed="${lang === 'ru'}">Русский</button><button data-l="uk" aria-pressed="${lang === 'uk'}">Українська</button></div>
    <div class="table"><div class="mid"><h1>${t('Год<br>за столом', 'Рік<br>за столом')}</h1><p>Primus<br>Mafia Club Odesa<br>2026</p></div>${top.map((p, i) => { const [x, y] = ringPos(i); return `<button class="seat" style="left:${x}%;top:${y}%" data-id="${p[0]}" title="${esc(p[1])}" aria-label="${esc(p[1])}">${av(p[0])}<b>${i + 1}</b></button>`; }).join('')}</div>
    <div class="find"><input id="q" type="search" placeholder="${t('Твой ник', 'Твій нік')}" aria-label="${t('Ник игрока', 'Нік гравця')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><div class="list" hidden></div></div>
    <footer><button class="allbtn" data-id="all">${t('Рекорды клубов', 'Рекорди клубів')}</button><p>${t(`За столом сидят 10 самых активных игроков года. Данные iMafia по ${day(I.last)}. Не вошли ${I.skipped} клубных игр, где на iMafia не внесены роли или результат.`, `За столом сидять 10 найактивніших гравців року. Дані iMafia по ${day(I.last)}. Не увійшли ${I.skipped} клубних ігор, де на iMafia не внесено ролі або результат.`)}</p><p>${t('Идея: ', 'Ідея: ')}<a href="https://mafiaelo.com/wrapped2026">iMafia Wrapped</a>. ${t('Проект не связан с iMafia.', 'Проєкт не пов’язаний з iMafia.')}</p></footer>`;
  const inp = $('#q'), list = home.querySelector('.list'); let on = 0, r = [];
  const draw = () => { list.hidden = !inp.value.trim(); list.innerHTML = r.length ? r.map((p, i) => `<button class="${i === on ? 'on' : ''}" data-id="${p[0]}">${av(p[0])}<b>${esc(p[1])}</b><small>${[p[2] && t('фан ', 'фан ') + p[2], p[3] && t('мар. ', 'мар. ') + p[3]].filter(Boolean).join(', ')}</small></button>`).join('') : `<p>${t('Такого ника нет среди игроков Primus и Mafia Club Odesa за 2026 год. Проверь, как он записан на iMafia.', 'Такого ніка немає серед гравців Primus і Mafia Club Odesa за 2026 рік. Перевір, як він записаний на iMafia.')}</p>`; };
  inp.oninput = () => { r = search(inp.value); on = 0; draw(); };
  inp.onkeydown = e => { if (e.key === 'ArrowDown') { on = Math.min(r.length - 1, on + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { on = Math.max(0, on - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter' && r[on]) location.hash = '#/' + r[on][0]; };
}
home.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) { lang = b.dataset.l; try { localStorage.setItem('table-lang', lang); } catch (x) { /* приватный режим */ } drawHome(); } else if (b.dataset.id) location.hash = '#/' + b.dataset.id; });
function drawPick(id, all) {
  const m = (k, name) => { const n = all[k]?.n || 0; return `<button class="mode ${k} ${k === 'mar' ? 'holes' : ''}" ${n ? '' : 'disabled'} data-go="#/${id}/${k}"><em>${name}</em><strong>${n}</strong><span>${pl(n, W.game())}</span></button>`; };
  pick.innerHTML = `<div class="who">${id === 'all' ? '' : av(id)}<h2>${id === 'all' ? t('Рекорды клубов', 'Рекорди клубів') : esc(nick(id))}</h2></div><div class="modes">${m('fun', t('Фанки', 'Фанки'))}${m('mar', t('Марафоны', 'Марафони'))}</div><button class="back" data-go="#/">${t('Другой игрок', 'Інший гравець')}</button>`;
}
pick.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) location.hash = g.dataset.go; });

const cache = {};
async function route() {
  const [, id, mode, k] = location.hash.split('/'); let all = null;
  if (id && (id === 'all' || N[id])) { try { all = cache[id] ||= await (await fetch(`d/${id}.json`)).json(); } catch (e) { toast(t('Данные не загрузились. Проверь интернет и обнови страницу', 'Дані не завантажилися. Перевір інтернет і онови сторінку')); } }
  const inDeck = all && all[mode]; home.hidden = !!all; pick.hidden = !all || !!inDeck; deck.hidden = !inDeck;
  document.title = (all && id !== 'all' ? nick(id) + ': ' : '') + t('год за столом 2026', 'рік за столом 2026');
  if (!inDeck && S3) S3.then(m => m?.unmount());
  if (!all) return drawHome(); if (!inDeck) return drawPick(id, all);
  D = { id, mode, all, list: id === 'all' ? clubCards(mode, all) : cards(id, mode, all), i: 0 }; show(Math.min(D.list.length, Math.max(1, +k || 1)) - 1);
}
fetch('d/index.json').then(r => r.json()).then(x => { I = x; x.players.forEach(p => N[p[0]] = p); addEventListener('hashchange', route); route(); }).catch(() => toast('Данные не загрузились. Обнови страницу'));
