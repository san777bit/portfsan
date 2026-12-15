// ======================================================
//  ПРОЕКТЫ — добавляй/редактируй свои проекты здесь
//  cat: web | 3d | game | other
//  images: файлы из public/projects
//  itch: страница игры на itch.io, web: true = играется в браузере
//  video: id ролика на YouTube (открывается первым кадром), wide: true для горизонтального, videoLast: true ставит его последним
//  links: [название, адрес] для остальных ссылок
// ======================================================

export const categories = [
  { id: 'web', label: 'WEB', file: 'web.exe' },
  { id: '3d', label: '3D', file: 'blender.exe' },
  { id: 'game', label: 'GAMEDEV', file: 'games.exe' },
  { id: 'other', label: 'ML / ETC', file: 'misc.exe' },
]

export const projects = [
  // ---------- WEB ----------
  {
    id: 'prebiotic', cat: 'web', title: 'Prebiotic Lab', year: 2026,
    tags: ['React', 'three.js', 'Express', 'PostgreSQL', 'RDKit'],
    images: [],
    links: [['prebiotic-lab.onrender.com', 'https://prebiotic-lab.onrender.com/'], ['GitHub', 'https://github.com/san777bit/Prebiotic-Ml']],
    ru: 'Веб-приложение о том, как из простых молекул могла появиться жизнь. В атласе 8 опубликованных путей и 45 молекул в 3D, у каждого шага указаны условия, у каждого пути статьи. Конструктор строит сеть реакций по 17 правилам и находит в ней самоусиливающиеся циклы, модель реактора считает кинетику. Хостинг бесплатный, первый вход может занять около минуты.',
    en: 'A web app about how life could have started from simple molecules. The atlas has 8 published routes and 45 molecules in 3D, with conditions for every step and papers for every route. The builder grows a reaction network from 17 rules and finds self-amplifying cycles in it; a reactor model computes the kinetics. Hosting is free, so the first visit may take about a minute.',
  },
  {
    id: 'bospa', cat: 'web', title: 'BosPa', year: 2026,
    tags: ['Python', 'Telegram Mini App', 'Redis', 'Maps'],
    images: ['bospa-home.webp', 'bospa-map.webp'],
    links: [['GitHub', 'https://github.com/san777bit/BosPa']],
    ru: 'Карта загруженности троллейбуса №7 и автобуса №38А в Алматы по отметкам пассажиров, в Telegram.',
    en: 'A Telegram map of how crowded trolleybus 7 and bus 38A in Almaty are, based on passenger check-ins.',
  },
  {
    id: 'tracker', cat: 'web', title: 'Mini Experiment Tracker', year: 2026,
    tags: ['FastAPI', 'PostgreSQL', 'SSE', 'Docker'],
    images: ['tracker-run.webp', 'tracker-runs.webp'],
    links: [['GitHub', 'https://github.com/san777bit/mini-experiment-tracker']],
    ru: 'Трекер ML-экспериментов: принимает метрики по нестабильной сети без потерь и дублей, графики обновляются вживую.',
    en: 'An ML experiment tracker that ingests metrics over an unreliable network with no losses or duplicates and updates charts live.',
  },
  {
    id: 'galym', cat: 'web', title: 'galym.org', year: 2026,
    tags: ['Astro', 'frontend', 'redesign'],
    images: [],
    links: [['galym.org', 'https://galym.org']],
    ru: 'Образовательная платформа с курсами и заданиями. Я переписал сайт на Astro, обновил дизайн всего фронтенда, добавил новые функции и внёс много правок.',
    en: 'An education platform with courses and assignments. I rewrote the site in Astro, redesigned the whole frontend, added new features and made many fixes.',
  },

  // ---------- 3D ----------
  {
    id: 'apartment', cat: '3d', title: 'Street Junk Apartment', year: 2026,
    tags: ['Blender', 'low-poly', 'baking', 'Unity'],
    images: ['blender-apartment.webp'],
    video: 'lkmfQg259fA', videoLast: true,
    ru: 'Лоу-поли комната для Unity со столом из дорожного конуса, собрана и запечена в Blender.',
    en: 'A low-poly room for Unity with a table made from a traffic cone, built and baked in Blender.',
  },
  {
    id: 'lighthouse', cat: '3d', title: 'Lighthouse', year: 2026,
    tags: ['Blender', 'lighting', 'volumetrics'],
    images: ['blender-render2.webp'],
    video: 'dmG9D4iMQng',
    ru: 'Ночная сцена с маяком на скале, сделана в Blender. Главное здесь свет: луч прожектора, вода и туман. Учебная работа по освещению и композиции.',
    en: 'A night scene with a lighthouse on a rock, made in Blender. It is all about light: a searchlight, water and fog. A study in lighting and composition.',
  },
  {
    id: 'highway', cat: '3d', title: 'Endless Highway', year: 2026,
    tags: ['Blender', 'Cycles', 'composition'],
    images: ['blender-render1.webp'],
    video: 'eR5Nla_aJgQ',
    ru: 'Шар-робот висит над бесконечной дорогой среди цветных домиков. Мой первый рендер в Blender Cycles. Работал над перспективой и цветом.',
    en: 'A robot sphere hangs over an endless road lined with colorful houses. My first render in Blender Cycles, focused on perspective and color.',
  },
  {
    id: 'chess', cat: '3d', title: 'Chess Pieces', year: 2026,
    tags: ['Blender', 'glTF', 'Godot'],
    images: [],
    links: [['Babylonian Dataset', 'https://san777bit.itch.io/babylonian-dataset']],
    ru: 'Шахматные фигуры для игры Babylonian Dataset: модели в Blender, экспорт в Godot.',
    en: 'Chess pieces for the game Babylonian Dataset, modeled in Blender and exported to Godot.',
  },

  // ---------- GAMEDEV ----------
  {
    id: 'babylon', cat: 'game', title: 'Babylonian Dataset', genre: 'Strategy', itch: 'https://san777bit.itch.io/babylonian-dataset', year: 2026,
    tagline: { ru: 'ИИ-модель спорит с нейросетями в библиотеке ушедших людей.', en: 'An AI model argues with neural networks in a library of people who are gone.' },
    tags: ['Godot 4', 'hex map', 'd20', 'jam'],
    images: ['https://img.itch.zone/aW1nLzMzMzI5Nzc3LnBuZw==/315x250%23c/vxpg4i.png'],
    ru: 'Пошаговый забег по гекс-карте: фигуры спорят броском d20, а ресурс «Ясность» заменяет здоровье. Командная работа для геймджема, слова джема вплетены в механики. На мне геймдизайн, код, звук и 3D.',
    en: 'A run across a hex map: pieces settle disputes with a d20 roll, and Clarity replaces health. A team entry for a game jam, with the jam words built into the mechanics. I did game design, code, sound and 3D.',
  },
  {
    id: 'megadig', cat: 'game', title: 'Mangyshlak-87', genre: 'Action', web: true, itch: 'https://san777bit.itch.io/mangyshlak-87', year: 2026,
    tagline: { ru: 'Собери челюсть мегалодона, пока экспедиция не исчезла.', en: 'Assemble the megalodon jaw before the expedition vanishes.' },
    tags: ['Godot 4', '3D', 'horror', 'jam'],
    images: ['https://img.itch.zone/aW1nLzMyOTgxNjIwLnBuZw==/315x250%23c/oohLZ%2F.png', 'megadig-camp.webp'],
    links: [['GitHub', 'https://github.com/san777bit/StreamGameJam']],
    ru: 'Хоррор на Godot: ищешь зубы мегалодона в пещере, и с каждым найденным акула становится злее.',
    en: 'A Godot horror game: you dig for megalodon teeth in a cave, and the shark gets angrier with each one.',
  },
  {
    id: 'directorscut', cat: 'game', title: 'Dogi & Kitty', genre: 'Action', itch: 'https://san777bit.itch.io/dogi-kitty', year: 2026,
    tagline: { ru: 'Два клоуна. Один пропавший фильм. Выиграй билеты, переиграй Редактора и сорви его финальное шоу.', en: 'Two clowns. One missing film. Win tickets, outplay the Editor and crash his final show.' },
    tags: ['Unreal Engine 5', 'Epic MegaJam'],
    video: 'QpWLzb7s-R4', wide: true,
    images: ['https://img.itch.zone/aW1nLzMyMzUwNTA2LnBuZw==/315x250%23c/fZGcGX.png'],
    ru: 'Игра на Unreal Engine 5 про двух братьев-клоунов внутри фильма, способность CUT! останавливает мир на 3 секунды.',
    en: 'An Unreal Engine 5 game about two clown brothers trapped in a film; the CUT! ability freezes the world for 3 seconds.',
  },

  // ---------- OTHER ----------
  {
    id: 'devops', cat: 'other', title: 'Soup DevOps', year: 2026,
    tags: ['vLLM', 'Python', 'GPTQ', 'EAGLE3', '2× T4'],
    images: [],
    links: [['GitHub', 'https://github.com/san777bit/soup-DevOps']],
    ru: 'Конкурсная задача: ускорить Qwen3-8B на двух GPU T4. Одна модель на обеих картах через vLLM, свои веса W8A16, спекулятивное декодирование EAGLE3 и роутер, который придерживает длинные запросы. Итог: в 1,57-4,55 раза быстрее базового решения в зависимости от сценария, качество 75,7% против 75,3%, ошибок нет.',
    en: 'Contest task: speed up Qwen3-8B on two T4 GPUs. One model across both cards in vLLM, my own W8A16 weights, EAGLE3 speculative decoding and a router that holds back long prompts. Result: 1.57x to 4.55x over the baseline depending on the scenario, quality 75.7% against 75.3%, no errors.',
  },
  {
    id: 'llmr', cat: 'other', title: 'Do LLMs work worse in Kazakh?', year: 2026,
    tags: ['Python', 'statistics', 'LLM eval'],
    images: [],
    ru: 'Исследование: хуже ли языковые модели отвечают на казахском. Нескольким моделям задавали одни и те же вопросы на казахском (кириллица и латиница), русском и английском, разницу проверяли статистически. Вывод: да, хуже. В планах научная статья.',
    en: 'Research: do language models answer worse in Kazakh? Several models got the same questions in Kazakh (Cyrillic and Latin), Russian and English, and the difference was tested statistically. The answer is yes. A paper is planned.',
  },
  {
    id: 'kernel', cat: 'other', title: 'Soup Kernel Challenge', year: 2026,
    tags: ['Triton', 'GPU', 'hackathon'],
    images: [],
    ru: 'Хакатон Decentrathon 6.0: 36 часов на ускорение GPU-ядер на Triton.',
    en: 'Decentrathon 6.0 hackathon: 36 hours to speed up GPU kernels in Triton.',
  },
]
