/* ============================================================
   МАРГИНАЛИИ — библиотека
   Данные восстановлены по скриншотам Goodreads (ноябрь 2026).
   Снимок v4: 108 книг — полный экспорт goodreads_library_export.csv (27.12.2026).
   77 прочитаны (76 с оценкой), 7 читаются, 20 в беклоге, 4 отложены.
   v5 (дек. 2026): у всех книг gid (Goodreads Book Id) и pages (страниц);
   импорт Goodreads CSV ищет книги по gid, затем по названию.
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
     gid    — Goodreads Book Id (ключ для импорта CSV)
     pages  — страниц в издании (0 = в экспорте пусто)
     y      — год первого издания
     s      — статус: read | reading | paused | backlog
     d      — дата добавления
     finish — дата прочтения (если есть)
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
  { id:'mother-night', t:'Mother Night', a:'Курт Воннегут', k:'vonnegut', g:['postmodern','novel'], c:'США', y:1962, gr:4.24, gid:'9592', pages:288, my:0, s:'backlog', d:'2026-11-22', n:'' },
  { id:'white-nights', t:'Белые ночи', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic','existential'], c:'Россия', y:1848, gr:4.05, gid:'1772910', pages:82, my:4.25, s:'read', d:'2026-11-21', finish:'2026-12-27', n:'' },
  { id:'blindness', t:'Blindness', a:'Жозе Сарамаго', k:'saramago', g:['dystopia','novel'], c:'Португалия', y:1995, gr:4.19, gid:'40495148', pages:349, my:0, s:'reading', d:'2026-11-21', n:'' },
  { id:'unbearable-lightness', t:'Невыносимая лёгкость бытия', a:'Милан Кундера', k:'kundera', g:['existential','novel'], c:'Чехия', y:1984, gr:4.10, gid:'9717', pages:314, my:0, s:'backlog', d:'2026-11-21', n:'' },
  { id:'the-fall', t:'Падение', a:'Альбер Камю', k:'camus', g:['existential'], c:'Франция', y:1956, gr:4.02, gid:'11991', pages:147, my:0, s:'backlog', d:'2026-11-21', n:'' },
  { id:'nausea', t:'Тошнота', a:'Жан-Поль Сартр', k:'sartre', g:['existential'], c:'Франция', y:1938, gr:3.93, gid:'298275', pages:178, my:0, s:'reading', d:'2026-11-21', n:'Открыта в ноябре 2026 — первый Сартр на полке.' },
  { id:'children-of-dune', t:'Children of Dune', a:'Фрэнк Герберт', k:'herbert', g:['scifi'], c:'США', y:1976, gr:3.95, gid:'44492286', pages:609, my:4.0, s:'read', d:'2026-11-21', n:'Третья «Дюна» — первая трещина: 4.0 после двух 4.5.' },
  { id:'dune-messiah', t:'Dune Messiah', a:'Фрэнк Герберт', k:'herbert', g:['scifi'], c:'США', y:1969, gr:3.90, gid:'44492285', pages:336, my:4.5, s:'read', d:'2026-11-21', n:'' },
  { id:'dune', t:'Dune', a:'Фрэнк Герберт', k:'herbert', g:['scifi'], c:'США', y:1965, gr:4.29, gid:'44767458', pages:658, my:4.5, s:'read', d:'2026-11-21', n:'' },
  { id:'golovlyov', t:'Господа Головлёвы', a:'Михаил Салтыков-Щедрин', k:'saltykov', g:['ru-classic'], c:'Россия', y:1880, gr:4.12, gid:'132543', pages:358, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'empire-v', t:'Empire V', a:'Виктор Пелевин', k:'pelevin', g:['postmodern'], c:'Россия', y:2006, gr:3.90, gid:'834638', pages:416, my:3.75, s:'read', d:'2026-11-20', n:'' },
  { id:'buddha-finger', t:'Чапаев и Пустота', a:'Виктор Пелевин', k:'pelevin', g:['postmodern'], c:'Россия', y:1996, gr:4.24, gid:'76022', pages:352, my:4.25, s:'read', d:'2026-11-20', n:'' },
  { id:'fight-club', t:'Fight Club', a:'Чак Паланик', k:'palahniuk', g:['postmodern'], c:'США', y:1996, gr:4.18, gid:'36236124', pages:224, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'cuckoo', t:"One Flew Over the Cuckoo's Nest", a:'Кен Кизи', k:'kesey', g:['novel','postmodern'], c:'США', y:1962, gr:4.20, gid:'12697427', pages:277, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'cats-cradle', t:"Cat's Cradle", a:'Курт Воннегут', k:'vonnegut', g:['postmodern','scifi'], c:'США', y:1963, gr:4.15, gid:'135479', pages:306, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'flowers-algernon', t:'Flowers for Algernon', a:'Дэниел Киз', k:'keyes', g:['scifi','novel'], c:'США', y:1966, gr:4.25, gid:'18373', pages:311, my:5.0, s:'read', d:'2026-11-20', n:'Одна из тех книг, после которых неделю не читаешь.' },
  { id:'morphine', t:'Морфий', a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic','novel'], c:'Россия', y:1926, gr:4.06, gid:'4531917', pages:80, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'country-doctor', t:"Записки юного врача", a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic'], c:'Россия', y:1925, gr:4.29, gid:'897363', pages:158, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'master-margarita', t:'Мастер и Маргарита', a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic','postmodern'], c:'Россия', y:1966, gr:4.27, gid:'117833', pages:372, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'heart-of-a-dog', t:'Собачье сердце', a:'Михаил Булгаков', k:'bulgakov', g:['ru-classic'], c:'Россия', y:1925, gr:4.07, gid:'113205', pages:123, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'we', t:'Мы', a:'Евгений Замятин', k:'zamyatin', g:['dystopia','scifi'], c:'Россия', y:1924, gr:3.87, gid:'76171', pages:256, my:3.75, s:'read', d:'2026-11-20', finish:'2026-12-27', n:'' },
  { id:'solaris', t:'Солярис', a:'Станислав Лем', k:'lem', g:['scifi'], c:'Польша', y:1961, gr:3.98, gid:'95558', pages:204, my:5.0, s:'read', d:'2026-11-20', n:'Оценка выше толпы на целый балл.' },
  { id:'flow-my-tears', t:'Flow My Tears, the Policeman Said', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1974, gr:3.91, gid:'22584', pages:204, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'valis', t:'VALIS', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1981, gr:3.91, gid:'216377', pages:242, my:0, s:'backlog', d:'2026-11-20', n:'' },
  { id:'androids', t:'Do Androids Dream of Electric Sheep?', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1968, gr:4.09, gid:'36402034', pages:258, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'perfume', t:'Парфюмер', a:'Патрик Зюскинд', k:'suskind', g:['thriller','novel'], c:'Германия', y:1985, gr:4.04, gid:'343', pages:263, my:0, s:'backlog', d:'2026-11-20', n:'' },
  { id:'brave-new-world', t:'Brave New World', a:'Олдос Хаксли', k:'huxley', g:['dystopia','scifi'], c:'Великобритания', y:1932, gr:3.98, gid:'5129', pages:288, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'animal-farm', t:'Animal Farm', a:'Джордж Оруэлл', k:'orwell', g:['dystopia'], c:'Великобритания', y:1945, gr:4.03, gid:'170448', pages:141, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'stranger', t:'The Stranger', a:'Альбер Камю', k:'camus', g:['existential'], c:'Франция', y:1942, gr:4.03, gid:'49552', pages:123, my:4.25, s:'read', d:'2026-11-20', n:'' },
  { id:'doomed-city', t:'Град обречённый', a:'Братья Стругацкие', k:'strugatsky', g:['scifi','dystopia'], c:'Россия', y:1989, gr:4.16, gid:'27219742', pages:462, my:4.0, s:'read', d:'2026-11-20', n:'' },
  { id:'hard-to-be-god', t:'Трудно быть богом', a:'Братья Стругацкие', k:'strugatsky', g:['scifi'], c:'Россия', y:1964, gr:4.11, gid:'759517', pages:219, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'roadside-picnic', t:'Пикник на обочине', a:'Братья Стругацкие', k:'strugatsky', g:['scifi'], c:'Россия', y:1972, gr:4.11, gid:'331256', pages:145, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'gambler', t:'Игрок', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1866, gr:3.91, gid:'12857', pages:188, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'demons', t:'Бесы', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1871, gr:4.31, gid:'5695', pages:733, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'idiot', t:'Идиот', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1869, gr:4.21, gid:'12505', pages:667, my:5.0, s:'read', d:'2026-11-20', n:'' },
  { id:'notes-underground', t:'Записки из подполья', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic','existential'], c:'Россия', y:1864, gr:4.16, gid:'49455', pages:136, my:4.5, s:'read', d:'2026-11-20', n:'' },
  { id:'brothers-k', t:'Братья Карамазовы', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1879, gr:4.40, gid:'4934', pages:796, my:5.0, s:'read', d:'2026-11-20', n:'Точка отсчёта. Всё остальное измеряется по ней.' },
  { id:'ivan-ilych', t:'Смерть Ивана Ильича', a:'Лев Толстой', k:'tolstoy', g:['ru-classic'], c:'Россия', y:1886, gr:4.14, gid:'18386', pages:86, my:5.0, s:'read', d:'2026-11-20', n:'' },
  { id:'how-to-fail', t:'How to Fail at Almost Everything and Still Win Big', a:'Скотт Адамс', k:'adams', g:['nonfiction'], c:'США', y:2013, gr:4.06, gid:'17859574', pages:248, my:0, s:'paused', d:'2020-01-27', n:'Открыта в январе 2020 и не закрыта.' },
  { id:'innovators-dilemma', t:"The Innovator's Dilemma", a:'Клейтон Кристенсен', k:'christensen', g:['nonfiction'], c:'США', y:1997, gr:4.04, gid:'2615', pages:320, my:0, s:'backlog', d:'2020-01-27', n:'' },
  { id:'four-hour', t:'The 4-Hour Workweek', a:'Тимоти Феррис', k:'ferriss', g:['nonfiction'], c:'США', y:2007, gr:3.90, gid:'368593', pages:308, my:0, s:'backlog', d:'2020-01-26', n:'' },
  { id:'atomic-habits', t:'Atomic Habits', a:'Джеймс Клир', k:'clear', g:['nonfiction'], c:'США', y:2018, gr:4.30, gid:'40121378', pages:319, my:0, s:'backlog', d:'2020-01-26', n:'' },
  { id:'digital-minimalism', t:'Digital Minimalism', a:'Кэл Ньюпорт', k:'newport', g:['nonfiction'], c:'США', y:2019, gr:4.05, gid:'40672036', pages:302, my:0, s:'paused', d:'2020-01-26', n:'Открыта в январе 2020 и не закрыта.' },
  { id:'principles', t:'Principles: Life and Work', a:'Рэй Далио', k:'dalio', g:['nonfiction'], c:'США', y:2017, gr:4.09, gid:'34536488', pages:16, my:0, s:'paused', d:'2020-01-26', n:'Открыта в январе 2020 и не закрыта.' },
  { id:'bezos-letters', t:'The Bezos Letters', a:'Стив Андерсон', k:'anderson', g:['nonfiction'], c:'США', y:2019, gr:3.95, gid:'44096049', pages:262, my:4.0, s:'read', d:'2020-01-26', n:'' },
  { id:'camera-obscura', t:'Камера обскура', a:'Владимир Набоков', k:'nabokov', g:['ru-classic','novel'], c:'Россия', y:1932, gr:4.02, gid:'23259829', pages:416, my:5.0, s:'read', d:'2018-11-04', n:'' },
  { id:'despair', t:'Отчаяние', a:'Владимир Набоков', k:'nabokov', g:['ru-classic'], c:'Россия', y:1934, gr:3.90, gid:'17192119', pages:256, my:4.0, s:'read', d:'2018-11-04', n:'' },
  { id:'red-dragon', t:'Red Dragon', a:'Томас Харрис', k:'harris', g:['thriller'], c:'США', y:1981, gr:4.07, gid:'28877', pages:454, my:4.0, s:'read', d:'2018-10-26', finish:'2018-11-02', n:'' },
  { id:'skin-in-game', t:'Skin in the Game', a:'Нассим Талеб', k:'taleb', g:['nonfiction'], c:'США', y:2018, gr:3.91, gid:'36064445', pages:272, my:0, s:'paused', d:'2018-10-26', n:'Висит с 2018-го.' },
  { id:'on-madness', t:'О безумии', a:'Лев Толстой', k:'tolstoy', g:['ru-classic','nonfiction'], c:'Россия', y:1888, gr:3.67, gid:'23430215', pages:41, my:4.0, s:'read', d:'2016-09-04', finish:'2016-09-04', n:'' },
  { id:'blue-ocean', t:'Blue Ocean Strategy', a:'Чан Ким, Рене Моборн', k:'kim', g:['nonfiction'], c:'США', y:2005, gr:4.01, gid:'4898', pages:240, my:5.0, s:'read', d:'2016-09-03', n:'' },
  { id:'last-lecture', t:'The Last Lecture', a:'Рэнди Пауш', k:'pausch', g:['nonfiction'], c:'США', y:2008, gr:4.26, gid:'2318271', pages:206, my:5.0, s:'read', d:'2016-09-03', finish:'2016-09-04', n:'' },
  { id:'outliers', t:'Гении и аутсайдеры', a:'Малкольм Гладуэлл', k:'gladwell', g:['nonfiction'], c:'США', y:2008, gr:4.19, gid:'23560263', pages:264, my:4.0, s:'read', d:'2015-07-21', finish:'2015-07-22', n:'' },
  { id:'black-swan', t:'Чёрный лебедь', a:'Нассим Талеб', k:'taleb', g:['nonfiction'], c:'США', y:2007, gr:3.96, gid:'10244384', pages:528, my:4.0, s:'read', d:'2015-07-07', finish:'2015-07-22', n:'' },
  { id:'japan-zen', t:'Япония. Год в дзен-буддийском монастыре', a:'Янвиллем ван де Ветеринг', k:'wetering', g:['nonfiction'], c:'Нидерланды', y:1973, gr:4.11, gid:'8081182', pages:191, my:4.0, s:'read', d:'2015-06-26', finish:'2015-07-07', n:'' },
  { id:'holographic', t:'The Holographic Universe', a:'Майкл Талбот', k:'talbot', g:['nonfiction'], c:'США', y:1991, gr:4.09, gid:'319014', pages:338, my:5.0, s:'read', d:'2015-06-26', n:'' },
  { id:'rabbit-hole', t:'Кроличья нора, или Что мы знаем о себе и Вселенной', a:'Уильям Арнтц', k:'arntz', g:['nonfiction'], c:'США', y:2005, gr:4.26, gid:'18620864', pages:384, my:5.0, s:'read', d:'2015-05-14', n:'' },
  { id:'steppenwolf', t:'Степной волк', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1927, gr:4.13, gid:'16631', pages:256, my:5.0, s:'read', d:'2015-01-23', n:'' },
  { id:'shantaram', t:'Shantaram', a:'Грегори Дэвид Робертс', k:'roberts', g:['novel'], c:'Австралия', y:2003, gr:4.28, gid:'33600', pages:936, my:5.0, s:'read', d:'2015-01-15', n:'' },
  { id:'demian', t:'Демиан', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1919, gr:4.14, gid:'24861', pages:193, my:4.0, s:'read', d:'2014-08-20', n:'' },
  { id:'siddhartha', t:'Сиддхартха', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1922, gr:4.09, gid:'52036', pages:152, my:5.0, s:'read', d:'2014-03-06', finish:'2014-03-29', n:'' },
  { id:'scanner-darkly', t:'A Scanner Darkly', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1977, gr:4.02, gid:'14817', pages:217, my:5.0, s:'read', d:'2014-02-02', n:'' },
  { id:'ubik', t:'Ubik', a:'Филип К. Дик', k:'dick', g:['scifi'], c:'США', y:1969, gr:4.11, gid:'22590', pages:288, my:5.0, s:'read', d:'2014-02-02', n:'' },
  { id:'good-to-great', t:'Good to Great', a:'Джим Коллинз', k:'collins', g:['nonfiction'], c:'США', y:2001, gr:4.12, gid:'76865', pages:300, my:5.0, s:'read', d:'2013-10-15', n:'' },
  { id:'don-juan', t:'The Teachings of Don Juan', a:'Карлос Кастанеда', k:'castaneda', g:['nonfiction'], c:'США', y:1968, gr:3.93, gid:'78250', pages:288, my:4.0, s:'read', d:'2013-09-12', n:'' },
  { id:'atlas-2', t:'Атлант расправил плечи. Том 2', a:'Айн Рэнд', k:'rand', g:['novel','existential'], c:'США', y:1957, gr:4.37, gid:'15724751', pages:0, my:4.0, s:'read', d:'2013-08-25', n:'' },
  { id:'atlas-1', t:'Атлант расправил плечи. Том 1', a:'Айн Рэнд', k:'rand', g:['novel','existential'], c:'США', y:1957, gr:4.24, gid:'15724750', pages:431, my:4.0, s:'read', d:'2013-08-25', n:'' }
,
  { id:'glass-bead-game', t:'Игра в бисер', a:'Герман Гессе', k:'hesse', g:['existential','novel'], c:'Германия', y:1943, gr:4.11, gid:'16634', pages:558, my:0, s:'reading', d:'2014-08-20', n:'' },
  { id:'death-in-venice', t:'Смерть в Венеции', a:'Томас Манн', k:'mann', g:['novel','existential'], c:'Германия', y:1911, gr:3.67, gid:'53061', pages:142, my:0, s:'backlog', d:'2026-12-25', n:'' },
  { id:'pishi-sokrashchay', t:'Пиши, сокращай', a:'Максим Ильяхов', k:'ilyahov', g:['nonfiction'], c:'Россия', y:2016, gr:4.32, gid:'31855502', pages:440, my:4.0, s:'read', d:'2018-06-01', finish:'2020-01-26', n:'' },
  { id:'atlas-3', t:'Атлант расправил плечи. Том 3', a:'Айн Рэнд', k:'rand', g:['novel','existential'], c:'США', y:1957, gr:4.19, gid:'15724755', pages:0, my:5.0, s:'reading', d:'2013-08-25', n:'' },
  { id:'life-3', t:'Life 3.0', a:'Макс Тегмарк', k:'tegmark', g:['nonfiction'], c:'Швеция', y:2017, gr:3.99, gid:'34272565', pages:384, my:0, s:'reading', d:'2018-05-31', n:'' },
  { id:'jedai-techniques', t:'Джедайские техники', a:'Максим Дорофеев', k:'dorofeev', g:['nonfiction'], c:'Россия', y:2017, gr:4.38, gid:'34656521', pages:352, my:0, s:'read', d:'2018-10-26', finish:'2020-01-26', n:'' },
  { id:'flow-psychology', t:'Поток: психология оптимального переживания', a:'Михай Чиксентмихайи', k:'csikszentmihalyi', g:['nonfiction'], c:'Венгрия', y:1990, gr:4.10, gid:'11302828', pages:461, my:4.0, s:'read', d:'2018-05-28', finish:'2018-11-07', n:'' },
  { id:'richest-man-babylon', t:'Самый богатый человек в Вавилоне', a:'Джордж Клейсон', k:'clason', g:['nonfiction'], c:'США', y:1926, gr:4.22, gid:'26862147', pages:160, my:4.0, s:'read', d:'2018-08-21', finish:'2018-10-26', n:'' },
  { id:'hard-thing', t:'The Hard Thing About Hard Things', a:'Бен Хоровиц', k:'horowitz', g:['nonfiction'], c:'США', y:2014, gr:4.19, gid:'18176747', pages:304, my:0, s:'backlog', d:'2018-06-03', n:'' },
  { id:'emotional-intelligence', t:'Эмоциональный интеллект', a:'Дэниел Гоулман', k:'goleman', g:['nonfiction'], c:'США', y:1995, gr:4.06, gid:'26329', pages:352, my:0, s:'backlog', d:'2018-06-01', n:'' },
  { id:'the-deadline', t:'The Deadline', a:'Том ДеМарко', k:'demarco', g:['nonfiction'], c:'США', y:1997, gr:4.15, gid:'123716', pages:310, my:0, s:'backlog', d:'2018-06-01', n:'' },
  { id:'influence', t:'Психология влияния', a:'Роберт Чалдини', k:'cialdini', g:['nonfiction'], c:'США', y:1984, gr:4.21, gid:'28815', pages:320, my:0, s:'backlog', d:'2018-06-01', n:'' },
  { id:'intercom-marketing', t:'Intercom on Marketing', a:'Дес Трейнор', k:'traynor', g:['nonfiction'], c:'Ирландия', y:2018, gr:4.12, gid:'37908858', pages:140, my:0, s:'reading', d:'2018-06-01', n:'' },
  { id:'mom-test', t:'The Mom Test', a:'Роб Фитцпатрик', k:'fitzpatrick', g:['nonfiction'], c:'Великобритания', y:2013, gr:4.35, gid:'18529000', pages:134, my:4.0, s:'read', d:'2018-05-29', n:'' },
  { id:'dont-make-me-think', t:"Don't Make Me Think", a:'Стив Круг', k:'krug', g:['nonfiction'], c:'США', y:2000, gr:4.24, gid:'18197267', pages:216, my:0, s:'backlog', d:'2018-05-29', n:'' },
  { id:'wine-folly', t:'Wine Folly', a:'Джастин Хаммак', k:'hammack', g:['nonfiction'], c:'США', y:2015, gr:4.34, gid:'28183286', pages:240, my:5.0, s:'read', d:'2018-05-28', n:'' },
  { id:'sprint', t:'Sprint', a:'Джейк Кнапп', k:'knapp', g:['nonfiction'], c:'США', y:2016, gr:4.18, gid:'25814544', pages:274, my:0, s:'backlog', d:'2018-05-28', n:'' },
  { id:'hooked', t:'Hooked', a:'Нир Эяль', k:'eyal', g:['nonfiction'], c:'США', y:2013, gr:4.12, gid:'22668729', pages:256, my:5.0, s:'read', d:'2018-05-28', n:'' },
  { id:'a-confession', t:'Исповедь', a:'Лев Толстой', k:'tolstoy', g:['ru-classic','nonfiction'], c:'Россия', y:1880, gr:4.10, gid:'26244', pages:108, my:0, s:'backlog', d:'2016-09-04', n:'' },
  { id:'resurrection', t:'Воскресение', a:'Лев Толстой', k:'tolstoy', g:['ru-classic'], c:'Россия', y:1899, gr:4.17, gid:'42641', pages:562, my:0, s:'backlog', d:'2016-09-04', n:'' },
  { id:'critical-chain', t:'Критическая цепь', a:'Элияху Голдратт', k:'goldratt', g:['nonfiction'], c:'Израиль', y:1997, gr:4.02, gid:'25497880', pages:0, my:0, s:'reading', d:'2015-07-22', n:'' },
  { id:'junky', t:'Junky', a:'Уильям Берроуз', k:'burroughs', g:['novel'], c:'США', y:1953, gr:3.84, gid:'23940', pages:166, my:0, s:'backlog', d:'2015-04-22', n:'' },
  { id:'naked-lunch', t:'Голый завтрак', a:'Уильям Берроуз', k:'burroughs', g:['novel','postmodern'], c:'США', y:1959, gr:3.46, gid:'7437', pages:289, my:0, s:'backlog', d:'2015-04-22', n:'' },
  { id:'dharma-bums', t:'Бродяги дхармы', a:'Джек Керуак', k:'kerouac', g:['novel'], c:'США', y:1958, gr:3.93, gid:'412732', pages:244, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'old-man-sea', t:'Старик и море', a:'Эрнест Хемингуэй', k:'hemingway', g:['novel'], c:'США', y:1952, gr:3.82, gid:'2165', pages:96, my:5.0, s:'read', d:'2013-05-07', finish:'2014-08-12', n:'' },
  { id:'hp-half-blood', t:'Гарри Поттер и Принц-полукровка', a:'Джоан Роулинг', k:'rowling', g:['novel'], c:'Великобритания', y:2005, gr:4.58, gid:'1', pages:652, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'zarathustra', t:'Так говорил Заратустра', a:'Фридрих Ницше', k:'nietzsche', g:['existential'], c:'Германия', y:1883, gr:4.07, gid:'51893', pages:327, my:0, s:'backlog', d:'2014-03-29', n:'' },
  { id:'rework', t:'Rework. Бизнес без предрассудков', a:'Джейсон Фрайд', k:'fried', g:['nonfiction'], c:'США', y:2010, gr:3.98, gid:'18335125', pages:208, my:4.0, s:'read', d:'2013-08-25', n:'' },
  { id:'generation-p', t:'Generation «П»', a:'Виктор Пелевин', k:'pelevin', g:['postmodern'], c:'Россия', y:1999, gr:3.87, gid:'9667484', pages:608, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'anatomist', t:'Анатом', a:'Федерико Андахази', k:'andahazi', g:['novel','postmodern'], c:'Аргентина', y:1997, gr:3.64, gid:'540871', pages:224, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'hundred-years', t:'Сто лет одиночества', a:'Габриэль Гарсиа Маркес', k:'marquez', g:['novel','postmodern'], c:'Колумбия', y:1967, gr:4.12, gid:'320', pages:417, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'hp-goblet', t:'Гарри Поттер и Кубок огня', a:'Джоан Роулинг', k:'rowling', g:['novel'], c:'Великобритания', y:2000, gr:4.56, gid:'6', pages:734, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'crime-punishment', t:'Преступление и наказание', a:'Фёдор Достоевский', k:'dostoevsky', g:['ru-classic'], c:'Россия', y:1866, gr:4.29, gid:'7144', pages:671, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'huckleberry-finn', t:'Приключения Гекльберри Финна', a:'Марк Твен', k:'twain', g:['novel'], c:'США', y:1885, gr:4.10, gid:'2956', pages:327, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'hp-stone', t:'Гарри Поттер и философский камень', a:'Джоан Роулинг', k:'rowling', g:['novel'], c:'Великобритания', y:1997, gr:4.47, gid:'3', pages:309, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'nineteen-eighty-four', t:'1984', a:'Джордж Оруэлл', k:'orwell', g:['dystopia','scifi'], c:'Великобритания', y:1949, gr:4.21, gid:'5470', pages:328, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'three-comrades', t:'Три товарища', a:'Эрих Мария Ремарк', k:'remarque', g:['novel'], c:'Германия', y:1936, gr:4.48, gid:'91203', pages:496, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'on-the-road', t:'На дороге', a:'Джек Керуак', k:'kerouac', g:['novel'], c:'США', y:1957, gr:3.61, gid:'70401', pages:307, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'ham-on-rye', t:'Хлеб с ветчиной', a:'Чарльз Буковски', k:'bukowski', g:['novel'], c:'США', y:1982, gr:4.13, gid:'38501', pages:288, my:5.0, s:'read', d:'2013-05-07', n:'' },
  { id:'pulp', t:'Макулатура', a:'Чарльз Буковски', k:'bukowski', g:['novel','postmodern'], c:'США', y:1994, gr:3.67, gid:'141526', pages:208, my:4.0, s:'read', d:'2013-05-07', n:'' },
  { id:'great-gatsby', t:'Великий Гэтсби', a:'Фрэнсис Скотт Фицджеральд', k:'fitzgerald', g:['novel'], c:'США', y:1925, gr:3.92, gid:'4671', pages:180, my:5.0, s:'read', d:'2013-05-07', n:'' }
];

/* ---------- 2027 ---------- */
/* Q1–Q2 — список читателя на начало 2027 (прислан 27.12.2026): десять книг
   канона модернизма и постмодерна; порядок — как в списке. Q3–Q4 — хвост
   прежнего плана: начатые книги, беклог и оставшиеся дыры.
   from: 'backlog' | 'reading' — книга уже на полке, план только задаёт срок;
   bid — id книги на полке, когда название в плане не совпадает с карточкой
   («Слепота» в плане = Blindness на полке).
   gr, y, gid и pages нужны, когда отметка «прочитано» добавляет книгу в коллекцию.
   Приоритеты: P1 — ядро (список читателя и начатые книги), P2 — расширение,
   P3 — свободный слот. Внутри квартала карточки идут от P1 к P3. */

const PLAN_2027 = [
  { q:1, p:1, t:'Радуга тяготения', a:'Томас Пинчон', k:'pynchon', g:'postmodern', y:1973, gr:4.02, gid:'415', pages:776, why:'Главный роман постмодерна: война как система, в которой нет частных сюжетов. 776 страниц — самый большой вызов списка.' },
  { q:1, p:1, t:'Не отпускай меня', a:'Кадзуо Исигуро', k:'ishiguro', g:'novel', y:2005, gr:3.85, gid:'6334', pages:288, why:'Тихая антиутопия: сначала быт закрытой школы, потом понимание, что это за школа. Первый Исигуро на полке.' },
  { q:1, p:1, t:'Механическое пианино', a:'Курт Воннегут', k:'vonnegut', g:'scifi', y:1952, gr:3.91, gid:'9597', pages:341, why:'Первый роман Воннегута: инженер против автоматизации. «Cat’s Cradle» у вас 4.0 — посмотреть, с чего он начал.' },
  { q:1, p:1, t:'Чума', a:'Альбер Камю', k:'camus', g:'existential', y:1947, gr:4.02, gid:'11989', pages:308, why:'Второй Камю после «Постороннего» (4.25): город в карантине как экзамен на человечность.' },
  { q:1, p:1, t:'Человек без свойств', a:'Роберт Музиль', k:'musil', g:'postmodern', y:1930, gr:4.18, gid:'527756', pages:1774, why:'Незаконченный роман-эссе Музиля: Австро-Венгрия как лаборатория идей. 1774 страницы — читать как сборник.' },
  { q:2, p:1, t:'Волшебная гора', a:'Томас Манн', k:'mann', g:'novel', y:1924, gr:4.12, gid:'88077', pages:706, why:'Манн на полке есть — «Смерть в Венеции» лежит в беклоге. Гора — та же тема времени и смерти на 706 страниц.' },
  { q:2, p:1, t:'Глас Господа', a:'Станислав Лем', k:'lem', g:'scifi', y:1968, gr:4.05, gid:'28763', pages:199, why:'Второй Лем после «Соляриса» (5.0): сигнал из космоса, который нельзя расшифровать.' },
  { q:2, p:1, t:'Чевенгур', a:'Андрей Платонов', k:'platonov', g:'ru-classic', y:1928, gr:4.18, gid:'800586', pages:333, why:'Русская утопия в степи: коммунизм построили целиком, со всеми последствиями. 333 страницы.' },
  { q:2, p:1, t:'Игра в классики', a:'Хулио Кортасар', k:'cortazar', g:'postmodern', y:1963, gr:4.19, gid:'53413', pages:564, why:'Кортасар: роман-конструктор с таблицей маршрутов. Аргентина на полке уже есть — Андахази.' },
  { q:2, p:1, t:'Бледный огонь', a:'Владимир Набоков', k:'nabokov', g:'postmodern', y:1962, gr:4.17, gid:'7805', pages:246, why:'Набоков: поэма, комментарий и комментатор, который всё переписывает. «Камера обскура» 5.0 — та же игра.' },
  { q:3, p:1, t:'VALIS', a:'Филип К. Дик', k:'dick', g:'scifi', bid:'valis', from:'backlog', why:'Пятая книга Дика и единственная, оставшаяся в беклоге.' },
  { q:3, p:1, t:'Тошнота', a:'Жан-Поль Сартр', k:'sartre', g:'existential', bid:'nausea', from:'reading', why:'Дочитать открытое с ноября. Роман, с которого начинается экзистенциализм.' },
  { q:3, p:1, t:'Слепота', a:'Жозе Сарамаго', k:'saramago', g:'dystopia', bid:'blindness', from:'reading', why:'Открыта в ноябре 2026. Антиутопия без фантастики.' },
  { q:3, p:2, t:'Процесс', a:'Франц Кафка', k:'kafka', g:'existential', y:1925, gr:3.93, gid:'17690', pages:255, why:'Дыра №1: Кафки нет вообще, при том что Булгаков, Пелевин и Камю стоят рядом.' },
  { q:3, p:2, t:'Белая гвардия', a:'Михаил Булгаков', k:'bulgakov', g:'ru-classic', y:1925, gr:4.00, gid:'229733', pages:304, why:'Пятый Булгаков: единственный крупный роман, которого нет.' },
  { q:4, p:1, t:'Улитка на склоне', a:'Братья Стругацкие', k:'strugatsky', g:'scifi', y:1966, gr:3.87, gid:'1535134', pages:243, why:'Самый странный их текст. Закрывает контур Стругацких.' },
  { q:4, p:1, t:'Подросток', a:'Фёдор Достоевский', k:'dostoevsky', g:'ru-classic', y:1875, gr:3.92, gid:'5700', pages:580, why:'Семь Достоевских прочитаны. Из больших романов остался «Подросток».' },
  { q:4, p:2, t:'Вымыслы', a:'Хорхе Луис Борхес', k:'borges', g:'postmodern', y:1944, gr:4.39, gid:'426504', pages:174, why:'Дыра №1 после Кафки: прямой предшественник Дика и Пелевина.' },
  { q:4, p:2, t:'Обделённые', a:'Урсула Ле Гуин', k:'leguin', g:'scifi', y:1974, gr:4.26, gid:'35216583', pages:400, why:'Третья женщина-автор на полке. Утопия и антропология.' },
  { q:4, p:3, t:'Думать системами', a:'Донелла Медоуз', k:'meadows', g:'nonfiction', y:2008, gr:4.17, gid:'3828902', pages:218, why:'Нон-фикшн-полка закрыта в 2020-м. Медоуз — то, что стоит вернуть: системы, петли, рычаги.' }
];

const SKIP_2027 = [
  { t:'The 4-Hour Workweek', why:'Фаза 2020 года. Вы её уже прошли.' },
  { t:'Atomic Habits', why:'Полезно, но не про ваш вкус. Не тратьте слот.' },
  { t:"The Innovator's Dilemma", why:'Книга из прошлой работы, не из вашего вкуса.' }
];

/* ---------- рекомендации ----------
   Процентов здесь нет: «попадание» и «пользу» считает recs.js из текущей
   полки при каждом рендере. Книги из плана 2027 в рекомендации не попадают
   (исключаются по названию), из 16 кандидатов отбирается 12 с MMR и квотами.
   Кандидат описывает только себя:
     grp — причина (author | gap | formula)
     g   — жанры, первый основной
     c   — страна автора
     f   — женщина-автор (идёт в «пользу» и квоту)
     y, gr, gid, pages — год, средний балл Goodreads, Book Id и объём:
             подставляются в карточку, когда кандидат уходит в беклог
     why — объяснение словами, цифры в тексте — снимок, не расчёт
*/

const REC_CANDIDATES = [
  { grp:'author', t:'Три стигматы Палмера Элдрича', a:'Филип К. Дик', k:'dick', g:['scifi','postmodern'], c:'США', y:1964, gr:4.01, gid:'14185', pages:231,
    why:'Пять книг Дика на полке, четыре с оценкой, средняя 4,63. Всё про реальность, которая не держит форму.' },
  { grp:'author', t:'Бойня номер пять', a:'Курт Воннегут', k:'vonnegut', g:['postmodern','scifi'], c:'США', y:1969, gr:4.10, gid:'4981', pages:275,
    why:'Два Воннегута на полке, и главной книги среди них нет. Тот же абсурд плюс война.' },
  { grp:'author', t:'Кибериада', a:'Станислав Лем', k:'lem', g:['scifi','postmodern'], c:'Польша', y:1965, gr:4.13, gid:'18194', pages:295,
    why:'Лем на полке один — «Солярис», 5.0. «Кибериада» — тот же автор с другой стороны: абсурд, механика и притчи вместо океана.' },
  { grp:'author', t:'Миф о Сизифе', a:'Альбер Камю', k:'camus', g:['existential','nonfiction'], c:'Франция', y:1942, gr:4.15, gid:'91950', pages:192,
    why:'«Посторонний» прочитан на 4.25, «Падение» лежит в беклоге. Эссе, из которого вырос весь экзистенциализм на полке.' },
  { grp:'gap', t:'Педро Парамо', a:'Хуан Рульфо', k:'rulfo', g:['novel','postmodern'], c:'Мексика', y:1955, gr:4.04, gid:'38787', pages:128,
    why:'Латинская Америка на полке — Маркес и Андахази. Мексиканский первоисточник магического реализма, 128 страниц.' },
  { grp:'gap', t:'Миссис Дэллоуэй', a:'Вирджиния Вулф', k:'woolf', g:['novel','existential'], c:'Великобритания', f:true, y:1925, gr:3.77, gid:'14942', pages:194,
    why:'Женщин-авторов на полке две — Рэнд и Роулинг. Вулф — короткий вход: один день, один город, поток сознания.' },
  { grp:'gap', t:'Возлюбленная', a:'Тони Моррисон', k:'morrison', g:['novel','postmodern'], c:'США', f:true, y:1987, gr:4.00, gid:'6149', pages:325,
    why:'Нобелевская проза, которой на полке нет. Тот же вопрос, что у Достоевского: цена свободы и счёт по детям.' },
  { grp:'gap', t:'Норвежский лес', a:'Харуки Мураками', k:'murakami', g:['novel'], c:'Япония', y:1987, gr:3.98, gid:'11297', pages:296,
    why:'Японии на полке нет. Мураками — мост между вашей меланхолией и жанром.' },
  { grp:'gap', t:'Думать медленно и быстро', a:'Даниэль Канеман', k:'kahneman', g:['nonfiction'], c:'Израиль', y:2011, gr:4.16, gid:'11468377', pages:499,
    why:'Треть полки — нон-фикшн, а книги о том, как вы на самом деле принимаете решения, нет. Канеман — первоисточник.' },
  { grp:'formula', t:'Татарская пустыня', a:'Дино Буццати', k:'buzzati', g:['existential','novel'], c:'Италия', y:1940, gr:4.20, gid:'83017', pages:198,
    why:'Кафкианская крепость без Кафки: ожидание, время, недостижимая цель. Новая страна на полке.' },
  { grp:'formula', t:'Уловка-22', a:'Джозеф Хеллер', k:'heller', g:['postmodern','novel'], c:'США', y:1961, gr:3.99, gid:'168668', pages:453,
    why:'Абсурд-бюрократия — тот же контур, что у Воннегута и Кена Кизи.' },
  { grp:'formula', t:'Молчание ягнят', a:'Томас Харрис', k:'harris', g:['thriller','novel'], c:'США', y:1988, gr:4.26, gid:'23807', pages:421,
    why:'«Red Dragon» у вас 4.0. Второй Лектер — тот же жанр на пике.' },
  { grp:'formula', t:'451 градус по Фаренгейту', a:'Рэй Брэдбери', k:'bradbury', g:['dystopia','scifi'], c:'США', y:1953, gr:3.97, gid:'13079982', pages:249,
    why:'«Мы», Оруэлл и Хаксли прочитаны. Антиутопия — ваш жанр, а Брэдбери в ней нет.' },
  { grp:'gap', t:'Бегуны', a:'Ольга Токарчук', k:'tokarczuk', g:['novel'], c:'Польша', f:true, y:2007, gr:3.74, gid:'36885304', pages:416,
    why:'Женщина-автор, Нобель 2018: фрагмент как форма — мост к вашей нон-фикшн-фазе.' },
  { grp:'author', t:'Омон Ра', a:'Виктор Пелевин', k:'pelevin', g:['postmodern'], c:'Россия', y:1992, gr:3.91, gid:'98956', pages:154,
    why:'Три Пелевина на полке, средняя 4,00. Ранний Пелевин — до «Generation П»: космос как советская метафора.' },
  { grp:'author', t:'Нарцисс и Златоуст', a:'Герман Гессе', k:'hesse', g:['existential'], c:'Германия', y:1930, gr:4.22, gid:'5954', pages:315,
    why:'Три Гессе с оценкой, средняя 4,67, и «Игра в бисер» читается. Пятый Гессе — тот, которого нет.' }
];

/* Версия снимка и правки к уже сохранённой в браузере полке.
   При загрузке поля s, my, finish, n у перечисленных книг берутся из данных. */
const DATA_VERSION = 5;
const SEED_UPDATES = {
  5: ['a-confession', 'anatomist', 'androids', 'animal-farm', 'atlas-1', 'atlas-2', 'atlas-3', 'atomic-habits', 'bezos-letters', 'black-swan', 'blindness', 'blue-ocean', 'brave-new-world', 'brothers-k', 'buddha-finger', 'camera-obscura', 'cats-cradle', 'children-of-dune', 'country-doctor', 'crime-punishment', 'critical-chain', 'cuckoo', 'death-in-venice', 'demian', 'demons', 'despair', 'dharma-bums', 'digital-minimalism', 'don-juan', 'dont-make-me-think', 'doomed-city', 'dune', 'dune-messiah', 'emotional-intelligence', 'empire-v', 'fight-club', 'flow-my-tears', 'flow-psychology', 'flowers-algernon', 'four-hour', 'gambler', 'generation-p', 'glass-bead-game', 'golovlyov', 'good-to-great', 'great-gatsby', 'ham-on-rye', 'hard-thing', 'hard-to-be-god', 'heart-of-a-dog', 'holographic', 'hooked', 'how-to-fail', 'hp-goblet', 'hp-half-blood', 'hp-stone', 'huckleberry-finn', 'hundred-years', 'idiot', 'influence', 'innovators-dilemma', 'intercom-marketing', 'ivan-ilych', 'japan-zen', 'jedai-techniques', 'junky', 'last-lecture', 'life-3', 'master-margarita', 'mom-test', 'morphine', 'mother-night', 'naked-lunch', 'nausea', 'nineteen-eighty-four', 'notes-underground', 'old-man-sea', 'on-madness', 'on-the-road', 'outliers', 'perfume', 'pishi-sokrashchay', 'principles', 'pulp', 'rabbit-hole', 'red-dragon', 'resurrection', 'rework', 'richest-man-babylon', 'roadside-picnic', 'scanner-darkly', 'shantaram', 'siddhartha', 'skin-in-game', 'solaris', 'sprint', 'steppenwolf', 'stranger', 'the-deadline', 'the-fall', 'three-comrades', 'ubik', 'unbearable-lightness', 'valis', 'we', 'white-nights', 'wine-folly', 'zarathustra'],
  2: ['we', 'white-nights'],
  3: ['mother-night', 'white-nights', 'blindness', 'golovlyov', 'empire-v', 'buddha-finger', 'fight-club', 'cats-cradle', 'morphine', 'country-doctor', 'master-margarita', 'heart-of-a-dog', 'we', 'flow-my-tears', 'stranger', 'doomed-city', 'demons', 'brothers-k', 'red-dragon', 'on-madness', 'last-lecture', 'outliers', 'black-swan', 'japan-zen', 'demian', 'siddhartha', 'don-juan', 'atlas-2', 'atlas-1'],
  4: []
};
/* Книги, которых нет в сохранённой полке: добавляются при обновлении до этой версии. */
const SEED_ADD = {
  4: ['glass-bead-game', 'death-in-venice', 'pishi-sokrashchay', 'atlas-3', 'life-3', 'jedai-techniques', 'flow-psychology', 'richest-man-babylon', 'hard-thing', 'emotional-intelligence', 'the-deadline', 'influence', 'intercom-marketing', 'mom-test', 'dont-make-me-think', 'wine-folly', 'sprint', 'hooked', 'a-confession', 'resurrection', 'critical-chain', 'junky', 'naked-lunch', 'dharma-bums', 'old-man-sea', 'hp-half-blood', 'zarathustra', 'rework', 'generation-p', 'anatomist', 'hundred-years', 'hp-goblet', 'crime-punishment', 'huckleberry-finn', 'hp-stone', 'nineteen-eighty-four', 'three-comrades', 'on-the-road', 'ham-on-rye', 'pulp', 'great-gatsby']
};
