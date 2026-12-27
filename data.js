/* ============================================================
   МАРГИНАЛИИ — библиотека
   Данные восстановлены по скриншотам Goodreads (ноябрь 2026).
   Снимок v4: 108 книг — полный экспорт goodreads_library_export.csv (27.12.2026).
   77 прочитаны (76 с оценкой), 7 читаются, 20 в беклоге, 4 отложены.
   v4 (дек. 2026): импортированы 41 книга из экспорта; gr для них взят из
   Goodreads (auto_complete, 27.12.2026). В экспорте «Атлант. Том 3» читается с оценкой 5.0.
   v3: оценки, статусы, даты прочтения и годы первых изданий сверены с экспортом
   (22 оценки исправлены, «Слепота» → читаю). Шкала четвертная: бывают 3.75 и 4.25,
   форма правит шагом 0.5.
   v2: «Мы» и «Белые ночи» переведены в прочитанные.
   Поля:
     g      — жанры (первый — основной, задаёт палитру обложки)
     my     — моя оценка (0 = не оценено)
     gr     — средний балл Goodreads
     s      — статус: read | reading | paused | backlog
     d      — дата добавления
   Статусы «paused» у четырёх книг 2020 года — моя реклассификация:
   по Goodreads они «currently reading», но открыты с января 2020.
   ============================================================ */

const GENRES = {
  'ru-classic':  { label: 'Русская классика',        short: 'Рус. классика', c1: '#16233f', c2: '#2c4566', ink: '#f1e6cf', acc: '#d9b26a' },
  'existential': { label: 'Экзистенциализм',         short: 'Экзистенциализм',    c1: '#2a1a1c', c2: '#4a2b2a', ink: '#f4e4d5', acc: '#e08a6a' },
  'scifi':       { label: 'Фантастика',              short: 'Фантастика',    c1: '#0e2a2b', c2: '#164a44', ink: '#e3f3e6', acc: '#9fe6b8' },
  'dystopia':    { label: 'Антиутопия',              short: 'Антиутопия',    c1: '#2b150e', c2: '#5a2a14', ink: '#f6e3cd', acc: '#f0844e' },
  'postmodern':  { label: 'Постмодерн и сатира',     short: 'Постмодерн',    c1: '#231b33', c2: '#3b2a4d', ink: '#f0e6f7', acc: '#c9a6e8' },
  'nonfiction':  { label: 'Нон-фикшн',               short: 'Нон-фикшн',     c1: '#1c1c17', c2: '#33332a', ink: '#efe9d3', acc: '#dcc07a' },
  'novel':       { label: 'Роман',                   short: 'Роман',         c1: '#14251c', c2: '#2a4433', ink: '#e8efdc', acc: '#a8c98b' },
  'thriller':    { label: 'Триллер и хоррор',        short: 'Триллер',       c1: '#1c0d10', c2: '#3d151b', ink: '#f6dcdc', acc: '#e05a5a' }
};

const BOOKS = [
  { id:'mother-night', t:'Mother Night', a:'Курт Воннегут', k:'vonnegut', g:['postmodern','novel'], c:'США', y:1962, gr:4.24, my:0, s:'backlog', d:'2026-11-22', n:'' },
  { id:'white-nights', t:'Белые ночи', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic','existential'], c:'Россия', y:1848, gr:4.05, my:4.25, s:'read', d:'2026-11-21', finish:'2026-12-27', n:'' },
  { id:'blindness', t:'Blindness', a:'Жозе Сарамаго', k:'saramago', g:['dystopia','novel'], c:'Португалия', y:1995, gr:4.19, my:0, s:'reading', d:'2026-11-21', n:'' },
  { id:'unbearable-lightness', t:'Невыносимая лёгкость бытия', a:'Милан Кундера', k:'kundera', g:['existential','novel'], c:'Чехия', y:1984, gr:4.10, my:0, s:'backlog', d:'2026-11-21', n:'' },
  { id:'the-fall', t:'Падение', a:'Альбер Камю', k:'camus', g:['existential'], c:'Франция', y:1956, gr:4.02, my:0, s:'backlog', d:'2026-11-21', n:'' },
  { id:'nausea', t:'Тошнота', a:'Жан-Поль Сартр', k:'sartre', g:['existential'], c:'Франция', y:1938, gr:3.93, my:0, s:'reading', d:'2026-11-21', n:'Открыта в ноябре 2026 — первый Сартр на полке.' },
  { id:'children-of-dune', t:'Children of Dune', a:'Фрэнк Герберт', k:'herbert', g:['scifi'], c:'США', y:1976, gr:3.95, my:4.0, s:'read', d:'2026-11-21', n:'Третья «Дюна» — первая трещина: 4.0 после двух 4.5.' },
  { id:'dune-messiah', t:'Dune Messiah', a:'Фрэнк Герберт', k:'herbert', g:['scifi'], c:'США', y:1969, gr:3.90, my:4.5, s:'read', d:'2026-11-21', n:'' },
  { id:'dune', t:'Dune', a:'Фрэнк Герберт', k:'herbert', g:['scifi'], c:'США', y:1965, gr:4.29, my:4.5, s:'read', d:'2026-11-21', n:'' },
  { id:'golovlyov', t:'Господа Головлёвы', a:'Михаил Салтыков-Щедрин', k:'saltykov', g:['ru-classic'], c:'Россия', y:1880, gr:4.12, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'empire-v', t:'Empire V', a:'Виктор Пелевин', k:'pelevin', g:['postmodern'], c:'Россия', y:2006, gr:3.90, my:3.75, s:'read', d:'2026-11-20', n:'' },
  { id:'buddha-finger', t:'Чапаев и Пустота', a:'Виктор Пелевин', k:'pelevin', g:['postmodern'], c:'Россия', y:1996, gr:4.24, my:4.25, s:'read', d:'2026-11-20', n:'' },
  { id:'fight-club', t:'Fight Club', a:'Чак Паланик', k:'palahniuk', g:['postmodern'], c:'США', y:1996, gr:4.18, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'cuckoo', t:"One Flew Over the Cuckoo's Nest", a:'Кен Кизи', k:'kesey', g:['novel','postmodern'], c:'США', y:1962, gr:4.20, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'cats-cradle', t:"Cat's Cradle", a:'Курт Воннегут', k:'vonnegut', g:['postmodern','scifi'], c:'США', y:1963, gr:4.15, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'flowers-algernon', t:'Flowers for Algernon', a:'Дэниел Киз', k:'keyes', g:['scifi','novel'], c:'США', y:1966, gr:4.25, my:5.0, s:'read', d:'2026-11-20', n:'Одна из тех книг, после которых неделю не читаешь.' },
  { id:'morphine', t:'Морфий', a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic','novel'], c:'Россия', y:1926, gr:4.06, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'country-doctor', t:"Записки юного врача", a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic'], c:'Россия', y:1925, gr:4.29, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'master-margarita', t:'Мастер и Маргарита', a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic','postmodern'], c:'Россия', y:1966, gr:4.27, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'heart-of-a-dog', t:'Собачье сердце', a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic'], c:'Россия', y:1925, gr:4.07, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'we', t:'Мы', a:'Евгений Замятин', k:'zamyatin', g:['dystopia','scifi'], c:'Россия', y:1924, gr:3.87, my:3.75, s:'read', d:'2026-11-20', finish:'2026-12-27', n:'' },
  { id:'solaris', t:'Солярис', a:'Станислав Лем', k:'lem', g:['scifi'], c:'Польша', y:1961, gr:3.98, my:5.0, s:'read', d:'2026-11-20', n:'Оценка выше толпы на целый балл.' },
  { id:'flow-my-tears', t:'Flow My Tears, the Policeman Said', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1974, gr:3.91, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'valis', t:'VALIS', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1981, gr:3.91, my:0, s:'backlog', d:'2026-11-20', n:'' },
  { id:'androids', t:'Do Androids Dream of Electric Sheep?', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1968, gr:4.09, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'perfume', t:'Парфюмер', a:'Патрик Зюскинд', k:'suskind', g:['thriller','novel'], c:'Германия', y:1985, gr:4.04, my:0, s:'backlog', d:'2026-11-20', n:'' },
  { id:'brave-new-world', t:'Brave New World', a:'Олдос Хаксли', k:'huxley', g:['dystopia','scifi'], c:'Великобритания', y:1932, gr:3.98, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'animal-farm', t:'Animal Farm', a:'Джордж Оруэлл', k:'orwell', g:['dystopia'], c:'Великобритания', y:1945, gr:4.03, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'stranger', t:'The Stranger', a:'Альбер Камю', k:'camus', g:['existential'], c:'Франция', y:1942, gr:4.03, my:4.25, s:'read', d:'2026-11-20', n:'' },
  { id:'doomed-city', t:'Град обречённый', a:'Братья Стругацкие', k:'strugatsky', g:['scifi','dystopia'], c:'Россия', y:1989, gr:4.16, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'hard-to-be-god', t:'Трудно быть богом', a:'Братья Стругацкие', k:'strugatsky', g:['scifi'], c:'Россия', y:1964, gr:4.11, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'roadside-picnic', t:'Пикник на обочине', a:'Братья Стругацкие', k:'strugatsky', g:['scifi'], c:'Россия', y:1972, gr:4.11, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'gambler', t:'Игрок', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1866, gr:3.91, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'demons', t:'Бесы', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1871, gr:4.31, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'idiot', t:'Идиот', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1869, gr:4.21, my:5.0, s:'read', d:'2026-11-20', n:'' },
  { id:'notes-underground', t:'Записки из подполья', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic','existential'], c:'Россия', y:1864, gr:4.16, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'brothers-k', t:'Братья Карамазовы', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1879, gr:4.40, my:5.0, s:'read', d:'2026-11-20', n:'Точка отсчёта. Всё остальное измеряется по ней.' },
  { id:'ivan-ilych', t:'Смерть Ивана Ильича', a:'Лев Толстой', k:'tolstoy', g:['ru-classic'], c:'Россия', y:1886, gr:4.14, my:5.0, s:'read', d:'2026-11-20', n:'' },
  { id:'how-to-fail', t:'How to Fail at Almost Everything and Still Win Big', a:'Скотт Адамс', k:'adams', g:['nonfiction'], c:'США', y:2013, gr:4.06, my:0, s:'paused', d:'2020-01-27', n:'Открыта в январе 2020 и не закрыта.' },
  { id:'innovators-dilemma', t:"The Innovator's Dilemma", a:'Клейтон Кристенсен', k:'christensen', g:['nonfiction'], c:'США', y:1997, gr:4.04, my:0, s:'backlog', d:'2020-01-27', n:'' },
  { id:'four-hour', t:'The 4-Hour Workweek', a:'Тимоти Феррис', k:'ferriss', g:['nonfiction'], c:'США', y:2007, gr:3.90, my:0, s:'backlog', d:'2020-01-26', n:'' },
  { id:'atomic-habits', t:'Atomic Habits', a:'Джеймс Клир', k:'clear', g:['nonfiction'], c:'США', y:2018, gr:4.30, my:0, s:'backlog', d:'2020-01-26', n:'' },
  { id:'digital-minimalism', t:'Digital Minimalism', a:'Кэл Ньюпорт', k:'newport', g:['nonfiction'], c:'США', y:2019, gr:4.05, my:0, s:'paused', d:'2020-01-26', n:'Открыта в январе 2020 и не закрыта.' },
  { id:'principles', t:'Principles: Life and Work', a:'Рэй Далио', k:'dalio', g:['nonfiction'], c:'США', y:2017, gr:4.09, my:0, s:'paused', d:'2020-01-26', n:'Открыта в январе 2020 и не закрыта.' },
  { id:'bezos-letters', t:'The Bezos Letters', a:'Стив Андерсон', k:'anderson', g:['nonfiction'], c:'США', y:2019, gr:3.95, my:4.0, s:'read', d:'2020-01-26', n:'' },
  { id:'camera-obscura', t:'Камера обскура', a:'Владимир Набоков', k:'nabokov', g:['ru-classic','novel'], c:'Россия', y:1932, gr:4.02, my:5.0, s:'read', d:'2018-11-04', n:'' },
  { id:'despair', t:'Отчаяние', a:'Владимир Набоков', k:'nabokov', g:['ru-classic'], c:'Россия', y:1934, gr:3.90, my:4.0, s:'read', d:'2018-11-04', n:'' },
  { id:'red-dragon', t:'Red Dragon', a:'Томас Харрис', k:'harris', g:['thriller'], c:'США', y:1981, gr:4.07, my:4.0, s:'read', d:'2018-10-26', finish:'2018-11-02', n:'' },
  { id:'skin-in-game', t:'Skin in the Game', a:'Нассим Талеб', k:'taleb', g:['nonfiction'], c:'США', y:2018, gr:3.91, my:0, s:'paused', d:'2018-10-26', n:'Висит с 2018-го.' },
  { id:'on-madness', t:'О безумии', a:'Лев Толстой', k:'tolstoy', g:['ru-classic','nonfiction'], c:'Россия', y:1888, gr:3.67, my:4.0, s:'read', d:'2016-09-04', finish:'2016-09-04', n:'' },
  { id:'blue-ocean', t:'Blue Ocean Strategy', a:'Чан Ким, Рене Моборн', k:'kim', g:['nonfiction'], c:'США', y:2005, gr:4.01, my:5.0, s:'read', d:'2016-09-03', n:'' },
  { id:'last-lecture', t:'The Last Lecture', a:'Рэнди Пауш', k:'pausch', g:['nonfiction'], c:'США', y:2008, gr:4.26, my:5.0, s:'read', d:'2016-09-03', finish:'2016-09-04', n:'' },
  { id:'outliers', t:'Гении и аутсайдеры', a:'Малкольм Гладуэлл', k:'gladwell', g:['nonfiction'], c:'США', y:2008, gr:4.19, my:4.0, s:'read', d:'2015-07-21', finish:'2015-07-22', n:'' },
  { id:'black-swan', t:'Чёрный лебедь', a:'Нассим Талеб', k:'taleb', g:['nonfiction'], c:'США', y:2007, gr:3.96, my:4.0, s:'read', d:'2015-07-07', finish:'2015-07-22', n:'' },
  { id:'japan-zen', t:'Япония. Год в дзен-буддийском монастыре', a:'Янвиллем ван де Ветеринг', k:'wetering', g:['nonfiction'], c:'Нидерланды', y:1973, gr:4.11, my:4.0, s:'read', d:'2015-06-26', finish:'2015-07-07', n:'' },
  { id:'holographic', t:'The Holographic Universe', a:'Майкл Талбот', k:'talbot', g:['nonfiction'], c:'США', y:1991, gr:4.09, my:5.0, s:'read', d:'2015-06-26', n:'' },
  { id:'rabbit-hole', t:'Кроличья нора, или Что мы знаем о себе и Вселенной', a:'Уильям Арнтц', k:'arntz', g:['nonfiction'], c:'США', y:2005, gr:4.26, my:5.0, s:'read', d:'2015-05-14', n:'' },
  { id:'steppenwolf', t:'Степной волк', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1927, gr:4.13, my:5.0, s:'read', d:'2015-01-23', n:'' },
  { id:'shantaram', t:'Shantaram', a:'Грегори Дэвид Робертс', k:'roberts', g:['novel'], c:'Австралия', y:2003, gr:4.28, my:5.0, s:'read', d:'2015-01-15', n:'' },
  { id:'demian', t:'Демиан', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1919, gr:4.14, my:4.0, s:'read', d:'2014-08-20', n:'' },
  { id:'siddhartha', t:'Сиддхартха', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1922, gr:4.09, my:5.0, s:'read', d:'2014-03-06', finish:'2014-03-29', n:'' },
  { id:'scanner-darkly', t:'A Scanner Darkly', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1977, gr:4.02, my:5.0, s:'read', d:'2014-02-02', n:'' },
  { id:'ubik', t:'Ubik', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1969, gr:4.11, my:5.0, s:'read', d:'2014-02-02', n:'' },
  { id:'good-to-great', t:'Good to Great', a:'Джим Коллинз', k:'collins', g:['nonfiction'], c:'США', y:2001, gr:4.12, my:5.0, s:'read', d:'2013-10-15', n:'' },
  { id:'don-juan', t:'The Teachings of Don Juan', a:'Карлос Кастанеда', k:'castaneda', g:['nonfiction'], c:'США', y:1968, gr:3.93, my:4.0, s:'read', d:'2013-09-12', n:'' },
  { id:'atlas-2', t:'Атлант расправил плечи. Том 2', a:'Айн Рэнд', k:'rand', g:['novel','existential'], c:'США', y:1957, gr:4.37, my:4.0, s:'read', d:'2013-08-25', n:'' },
  { id:'atlas-1', t:'Атлант расправил плечи. Том 1', a:'Айн Рэнд', k:'rand', g:['novel','existential'], c:'США', y:1957, gr:4.24, my:4.0, s:'read', d:'2013-08-25', n:'' }
,
  { id:'glass-bead-game', t:'Игра в бисер', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1943, gr:4.11, my:0, s:'reading', d:'2014-08-20', n:'' },
  { id:'death-in-venice', t:'Смерть в Венеции', a:'Томас Манн', k:'mann', g:['novel','existential'], c:'Германия', y:1911, gr:3.67, my:0, s:'backlog', d:'2026-12-25', n:'' },
  { id:'pishi-sokrashchay', t:'Пиши, сокращай', a:'Максим Ильяхов', k:'ilyahov', g:['nonfiction'], c:'Россия', y:2016, gr:4.32, my:4.0, s:'read', d:'2018-06-01', finish:'2020-01-26', n:'' },
  { id:'atlas-3', t:'Атлант расправил плечи. Том 3', a:'Айн Рэнд', k:'rand', g:['novel','existential'], c:'США', y:1957, gr:4.19, my:5.0, s:'reading', d:'2013-08-25', n:'' },
  { id:'life-3', t:'Life 3.0', a:'Макс Тегмарк', k:'tegmark', g:['nonfiction'], c:'Швеция', y:2017, gr:3.99, my:0, s:'reading', d:'2018-05-31', n:'' },
  { id:'jedai-techniques', t:'Джедайские техники', a:'Максим Дорофеев', k:'dorofeev', g:['nonfiction'], c:'Россия', y:2017, gr:4.38, my:0, s:'read', d:'2018-10-26', finish:'2020-01-26', n:'' },
  { id:'flow-psychology', t:'Поток: психология оптимального переживания', a:'Михай Чиксентмихайи', k:'csikszentmihalyi', g:['nonfiction'], c:'Венгрия', y:1990, gr:4.10, my:4.0, s:'read', d:'2018-05-28', finish:'2018-11-07', n:'' },
  { id:'richest-man-babylon', t:'Самый богатый человек в Вавилоне', a:'Джордж Клейсон', k:'clason', g:['nonfiction'], c:'США', y:1926, gr:4.22, my:4.0, s:'read', d:'2018-08-21', finish:'2018-10-26', n:'' },
  { id:'hard-thing', t:'The Hard Thing About Hard Things', a:'Бен Хоровиц', k:'horowitz', g:['nonfiction'], c:'США', y:2014, gr:4.19, my:0, s:'backlog', d:'2018-06-03', n:'' },
  { id:'emotional-intelligence', t:'Эмоциональный интеллект', a:'Дэниел Гоулман', k:'goleman', g:['nonfiction'], c:'США', y:1995, gr:4.06, my:0, s:'backlog', d:'2018-06-01', n:'' },
  { id:'the-deadline', t:'The Deadline', a:'Том ДеМарко', k:'demarco', g:['nonfiction'], c:'США', y:1997, gr:4.15, my:0, s:'backlog', d:'2018-06-01', n:'' },
  { id:'influence', t:'Психология влияния', a:'Роберт Чалдини', k:'cialdini', g:['nonfiction'], c:'США', y:1984, gr:4.21, my:0, s:'backlog', d:'2018-06-01', n:'' },
  { id:'intercom-marketing', t:'Intercom on Marketing', a:'Дес Трейнор', k:'traynor', g:['nonfiction'], c:'Ирландия', y:2018, gr:4.12, my:0, s:'reading', d:'2018-06-01', n:'' },
  { id:'mom-test', t:'The Mom Test', a:'Роб Фитцпатрик', k:'fitzpatrick', g:['nonfiction'], c:'Великобритания', y:2013, gr:4.35, my:4.0, s:'read', d:'2018-05-29', n:'' },
  { id:'dont-make-me-think', t:"Don't Make Me Think", a:'Стив Круг', k:'krug', g:['nonfiction'], c:'США', y:2000, gr:4.24, my:0, s:'backlog', d:'2018-05-29', n:'' },
  { id:'wine-folly', t:'Wine Folly', a:'Джастин Хаммак', k:'hammack', g:['nonfiction'], c:'США', y:2015, gr:4.34, my:5.0, s:'read', d:'2018-05-28', n:'' },
  { id:'sprint', t:'Sprint', a:'Джейк Кнапп', k:'knapp', g:['nonfiction'], c:'США', y:2016, gr:4.18, my:0, s:'backlog', d:'2018-05-28', n:'' },
  { id:'hooked', t:'Hooked', a:'Нир Эяль', k:'eyal', g:['nonfiction'], c:'США', y:2013, gr:4.12, my:5.0, s:'read', d:'2018-05-28', n:'' },
  { id:'a-confession', t:'Исповедь', a:'Лев Толстой', k:'tolstoy', g:['ru-classic','nonfiction'], c:'Россия', y:1880, gr:4.10, my:0, s:'backlog', d:'2016-09-04', n:'' },
  { id:'resurrection', t:'Воскресение', a:'Лев Толстой', k:'tolstoy', g:['ru-classic'], c:'Россия', y:1899, gr:4.17, my:0, s:'backlog', d:'2016-09-04', n:'' },
  { id:'critical-chain', t:'Критическая цепь', a:'Элияху Голдратт', k:'goldratt', g:['nonfiction'], c:'Израиль', y:1997, gr:4.02, my:0, s:'reading', d:'2015-07-22', n:'' },
  { id:'junky', t:'Junky', a:'Уильям Берроуз', k:'burroughs', g:['novel'], c:'США', y:1953, gr:3.84, my:0, s:'backlog', d:'2015-04-22', n:'' },
  { id:'naked-lunch', t:'Голый завтрак', a:'Уильям Берроуз', k:'burroughs', g:['novel','postmodern'], c:'США', y:1959, gr:3.46, my:0, s:'backlog', d:'2015-04-22', n:'' },
  { id:'dharma-bums', t:'Бродяги дхармы', a:'Джек Керуак', k:'kerouac', g:['novel'], c:'США', y:1958, gr:3.93, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'old-man-sea', t:'Старик и море', a:'Эрнест Хемингуэй', k:'hemingway', g:['novel'], c:'США', y:1952, gr:3.82, my:5.0, s:'read', d:'2013-05-07', finish:'2014-08-12', n:'' },
  { id:'hp-half-blood', t:'Гарри Поттер и Принц-полукровка', a:'Джоан Роулинг', k:'rowling', g:['novel'], c:'Великобритания', y:2005, gr:4.58, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'zarathustra', t:'Так говорил Заратустра', a:'Фридрих Ницше', k:'nietzsche', g:['existential'], c:'Германия', y:1883, gr:4.07, my:0, s:'backlog', d:'2014-03-29', n:'' },
  { id:'rework', t:'Rework. Бизнес без предрассудков', a:'Джейсон Фрайд', k:'fried', g:['nonfiction'], c:'США', y:2010, gr:3.98, my:4.0, s:'read', d:'2013-08-25', n:'' },
  { id:'generation-p', t:'Generation «П»', a:'Виктор Пелевин', k:'pelevin', g:['postmodern'], c:'Россия', y:1999, gr:3.87, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'anatomist', t:'Анатом', a:'Федерико Андахази', k:'andahazi', g:['novel','postmodern'], c:'Аргентина', y:1997, gr:3.64, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'hundred-years', t:'Сто лет одиночества', a:'Габриэль Гарсиа Маркес', k:'marquez', g:['novel','postmodern'], c:'Колумбия', y:1967, gr:4.12, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'hp-goblet', t:'Гарри Поттер и Кубок огня', a:'Джоан Роулинг', k:'rowling', g:['novel'], c:'Великобритания', y:2000, gr:4.56, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'crime-punishment', t:'Преступление и наказание', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1866, gr:4.29, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'huckleberry-finn', t:'Приключения Гекльберри Финна', a:'Марк Твен', k:'twain', g:['novel'], c:'США', y:1885, gr:4.10, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'hp-stone', t:'Гарри Поттер и философский камень', a:'Джоан Роулинг', k:'rowling', g:['novel'], c:'Великобритания', y:1997, gr:4.47, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'nineteen-eighty-four', t:'1984', a:'Джордж Оруэлл', k:'orwell', g:['dystopia','scifi'], c:'Великобритания', y:1949, gr:4.21, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'three-comrades', t:'Три товарища', a:'Эрих Мария Ремарк', k:'remarque', g:['novel'], c:'Германия', y:1936, gr:4.48, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'on-the-road', t:'На дороге', a:'Джек Керуак', k:'kerouac', g:['novel'], c:'США', y:1957, gr:3.61, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'ham-on-rye', t:'Хлеб с ветчиной', a:'Чарльз Буковски', k:'bukowski', g:['novel'], c:'США', y:1982, gr:4.13, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'pulp', t:'Макулатура', a:'Чарльз Буковски', k:'bukowski', g:['novel','postmodern'], c:'США', y:1994, gr:3.67, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'great-gatsby', t:'Великий Гэтсби', a:'Фрэнсис Скотт Фицджеральд', k:'fitzgerald', g:['novel'], c:'США', y:1925, gr:3.92, my:5.0, s:'read', d:'2013-05-07', n:'' }
];

/* ---------- 2027 ---------- */
/* from: 'backlog' | 'reading' — книга уже на полке, план только задаёт срок;
   bid — id книги на полке, когда название в плане не совпадает с карточкой
   («Слепота» в плане = Blindness на полке).
   gr и y нужны, когда отметка «прочитано» добавляет книгу в коллекцию.
   Приоритеты: P1 — ядро (любимые авторы и начатые книги), P2 — расширение
   (новые авторы и закрытие дыр), P3 — свободный слот. Внутри квартала
   карточки идут от P1 к P3. */

const PLAN_2027 = [
  { q:1, p:1, t:'VALIS', a:'Филип К. Дик', k:'dick', g:'scifi', bid:'valis', from:'backlog', why:'Пятая книга Дика и единственная, оставшаяся в беклоге.' },
  { q:1, p:1, t:'Белая гвардия', a:'Михаил Булгаков', k:'bulgakov', g:'ru-classic', y:1925, gr:4.00, why:'Пятый Булгаков: единственный крупный роман, которого нет.' },
  { q:1, p:2, t:'Процесс', a:'Франц Кафка', k:'kafka', g:'existential', y:1925, gr:3.93, why:'Дыра №1: Кафки нет вообще, при том что Булгаков, Пелевин и Камю стоят рядом.' },
  { q:1, p:2, t:'451 градус по Фаренгейту', a:'Рэй Брэдбери', k:'bradbury', g:'dystopia', y:1953, gr:3.97, why:'«Мы», Оруэлл и Хаксли прочитаны. Антиутопия — ваш жанр, а Брэдбери в ней нет.' },
  { q:2, p:1, t:'Тошнота', a:'Жан-Поль Сартр', k:'sartre', g:'existential', bid:'nausea', from:'reading', why:'Дочитать открытое с ноября. Роман, с которого начинается экзистенциализм.' },
  { q:2, p:1, t:'Падение', a:'Альбер Камю', k:'camus', g:'existential', bid:'the-fall', from:'backlog', why:'Второй Камю — короткий и злой.' },
  { q:2, p:2, t:'Обделённые', a:'Урсула Ле Гуин', k:'leguin', g:'scifi', y:1974, gr:4.26, why:'Третья женщина-автор на полке. Утопия и антропология.' },
  { q:2, p:3, t:'Парфюмер', a:'Патрик Зюскинд', k:'suskind', g:'thriller', bid:'perfume', from:'backlog', why:'Беклог с 2026-го. Один из двух триллеров на полке.' },
  { q:3, p:1, t:'Улитка на склоне', a:'Братья Стругацкие', k:'strugatsky', g:'scifi', y:1966, gr:3.87, why:'Самый странный их текст. Закрывает контур Стругацких.' },
  { q:3, p:1, t:'Слепота', a:'Жозе Сарамаго', k:'saramago', g:'dystopia', bid:'blindness', from:'reading', why:'Открыта в ноябре 2026. Антиутопия без фантастики.' },
  { q:3, p:2, t:'Бегуны', a:'Ольга Токарчук', k:'tokarczuk', g:'novel', y:2007, gr:3.74, why:'Четвёртая женщина-автор. Фрагмент как форма — мост к вашей нон-фикшн-фазе.' },
  { q:3, p:2, t:'Вымыслы', a:'Хорхе Луис Борхес', k:'borges', g:'postmodern', y:1944, gr:4.39, why:'Дыра №1 после Кафки: прямой предшественник Дика и Пелевина.' },
  { q:4, p:1, t:'Подросток', a:'Фёдор Достоевский', k:'dostoevsky', g:'ru-classic', y:1875, gr:3.92, why:'Семь Достоевских прочитаны. Из больших романов остался «Подросток».' },
  { q:4, p:1, t:'Омон Ра', a:'Виктор Пелевин', k:'pelevin', g:'postmodern', y:1992, gr:3.91, why:'Ранний Пелевин — до «Generation П». Космос как советская метафора.' },
  { q:4, p:1, t:'Нарцисс и Златоуст', a:'Герман Гессе', k:'hesse', g:'existential', y:1930, gr:4.22, why:'Пятый Гессе: три с оценкой, средняя 4,67, и «Игра в бисер» читается.' },
  { q:4, p:3, t:'Думать системами', a:'Донелла Медоуз', k:'meadows', g:'nonfiction', y:2008, gr:4.17, why:'Нон-фикшн-полка закрыта в 2020-м. Медоуз — то, что стоит вернуть: системы, петли, рычаги.' }
];

const SKIP_2027 = [
  { t:'The 4-Hour Workweek', why:'Фаза 2020 года. Вы её уже прошли.' },
  { t:'Atomic Habits', why:'Полезно, но не про ваш вкус. Не тратьте слот.' },
  { t:"The Innovator's Dilemma", why:'Книга из прошлой работы, не из вашего вкуса.' }
];

/* ---------- рекомендации ----------
   Процентов здесь нет: «попадание» и «пользу» считает recs.js из текущей
   полки при каждом рендере. Кандидат описывает только себя:
     grp — причина (author | gap | formula)
     g   — жанры, первый основной
     c   — страна автора
     f   — женщина-автор (идёт в «пользу»)
     y, gr — год первого издания и средний балл Goodreads (27.12.2026):
             подставляются в карточку, когда кандидат уходит в беклог
     why — объяснение словами, цифры в тексте — снимок, не расчёт
*/

const REC_CANDIDATES = [
  { grp:'author', t:'Три стигматы Палмера Элдрича', a:'Филип К. Дик', k:'dick', g:['scifi','postmodern'], c:'США', y:1964, gr:4.01,
    why:'Пять книг Дика на полке, четыре с оценкой, средняя 4,63. Всё про реальность, которая не держит форму.' },
  { grp:'author', t:'Белая гвардия', a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic','novel'], c:'Россия', y:1925, gr:4.00,
    why:'Четыре Булгакова, средняя 4,13. Единственный крупный роман, которого нет на полке.' },
  { grp:'author', t:'Нарцисс и Златоуст', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1930, gr:4.22,
    why:'Три Гессе с оценкой, средняя 4,67, и «Игра в бисер» читается. «Нарцисс» — про выбор между духом и жизнью.' },
  { grp:'author', t:'Бойня номер пять', a:'Курт Воннегут', k:'vonnegut', g:['postmodern','scifi'], c:'США', y:1969, gr:4.10,
    why:'Два Воннегута на полке, и главной книги среди них нет. Тот же абсурд плюс война.' },
  { grp:'gap', t:'Процесс', a:'Франц Кафка', k:'kafka', g:['existential','novel'], c:'Чехия', y:1925, gr:3.93,
    why:'В библиотеке нет Кафки — при том что Булгаков, Пелевин и Камю стоят рядом.' },
  { grp:'gap', t:'Вымыслы', a:'Хорхе Луис Борхес', k:'borges', g:['postmodern'], c:'Аргентина', y:1944, gr:4.39,
    why:'Ноль Борхеса на 108 книг. Прямой предшественник Дика и Пелевина.' },
  { grp:'gap', t:'Обделённые', a:'Урсула Ле Гуин', k:'leguin', g:['scifi'], c:'США', f:true, y:1974, gr:4.26,
    why:'Две женщины-автора на 108 книг — Рэнд и Роулинг. Ле Гуин — самый близкий вход: утопия, антропология, та же оптика.' },
  { grp:'gap', t:'Педро Парамо', a:'Хуан Рульфо', k:'rulfo', g:['novel','postmodern'], c:'Мексика', y:1955, gr:4.04,
    why:'Латинская Америка на полке — Маркес и Андахази. Мексиканский первоисточник магического реализма, 128 страниц.' },
  { grp:'gap', t:'Думать системами', a:'Донелла Медоуз', k:'meadows', g:['nonfiction'], c:'США', f:true, y:2008, gr:4.17,
    why:'Треть полки — нон-фикшн, а в рекомендациях его не было. Петли, запасы, рычаги — учебник для вашего мышления.' },
  { grp:'formula', t:'Татарская пустыня', a:'Дино Буццати', k:'buzzati', g:['existential','novel'], c:'Италия', y:1940, gr:4.20,
    why:'Кафкианская крепость без Кафки: ожидание, время, недостижимая цель. Новая страна на полке.' },
  { grp:'formula', t:'Бегуны', a:'Ольга Токарчук', k:'tokarczuk', g:['novel','existential'], c:'Польша', f:true, y:2007, gr:3.74,
    why:'Фрагментарная проза о движении — мост между вашей нон-фикшн-фазой и литературой.' },
  { grp:'formula', t:'Уловка-22', a:'Джозеф Хеллер', k:'heller', g:['postmodern','novel'], c:'США', y:1961, gr:3.99,
    why:'Абсурд-бюрократия — тот же контур, что у Воннегута и Кена Кизи.' }
];

/* Версия снимка и правки к уже сохранённой в браузере полке.
   При загрузке поля s, my, finish, n у перечисленных книг берутся из данных. */
const DATA_VERSION = 4;
const SEED_UPDATES = {
  2: ['we', 'white-nights'],
  3: ['mother-night', 'white-nights', 'blindness', 'golovlyov', 'empire-v', 'buddha-finger', 'fight-club', 'cats-cradle', 'morphine', 'country-doctor', 'master-margarita', 'heart-of-a-dog', 'we', 'flow-my-tears', 'stranger', 'doomed-city', 'demons', 'brothers-k', 'red-dragon', 'on-madness', 'last-lecture', 'outliers', 'black-swan', 'japan-zen', 'demian', 'siddhartha', 'don-juan', 'atlas-2', 'atlas-1'],
  4: []
};
/* Книги, которых нет в сохранённой полке: добавляются при обновлении до этой версии. */
const SEED_ADD = {
  4: ['glass-bead-game', 'death-in-venice', 'pishi-sokrashchay', 'atlas-3', 'life-3', 'jedai-techniques', 'flow-psychology', 'richest-man-babylon', 'hard-thing', 'emotional-intelligence', 'the-deadline', 'influence', 'intercom-marketing', 'mom-test', 'dont-make-me-think', 'wine-folly', 'sprint', 'hooked', 'a-confession', 'resurrection', 'critical-chain', 'junky', 'naked-lunch', 'dharma-bums', 'old-man-sea', 'hp-half-blood', 'zarathustra', 'rework', 'generation-p', 'anatomist', 'hundred-years', 'hp-goblet', 'crime-punishment', 'huckleberry-finn', 'hp-stone', 'nineteen-eighty-four', 'three-comrades', 'on-the-road', 'ham-on-rye', 'pulp', 'great-gatsby']
};
