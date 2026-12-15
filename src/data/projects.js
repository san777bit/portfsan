// ======================================================
//  ПРОЕКТЫ — добавляй/редактируй свои проекты здесь
//  cat: web | 3d | game | other
//  images: файлы из public/projects
//  itch: страница игры на itch.io, web: true = играется в браузере
//  playUrl: web-билд Godot в public/play/<id>/index.html (грузится по клику)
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
    id: 'bospa', cat: 'web', title: 'BosPa', year: 2026,
    tags: ['Python', 'Telegram Mini App', 'Redis', 'Maps'],
    images: ['bospa-home.webp', 'bospa-map.webp'],
    ru: 'Telegram-бот и Mini App с картой: загруженность троллейбуса №7 и автобуса №38А в Алматы по отметкам пассажиров и живые позиции бортов.',
    en: 'Telegram bot and Mini App with a map: how crowded trolleybus #7 and bus #38A in Almaty are, from passenger check-ins, plus live vehicle positions.',
  },
  {
    id: 'soup', cat: 'web', title: 'trysoup.dev', year: 2026,
    tags: ['Node', 'Vanilla JS', 'site.json', 'browser QA'],
    images: ['soup-home.webp', 'soup-project.webp'],
    ru: 'Фронтенд trysoup.dev: каталог open-source инструментов для локального ИИ. Весь контент читается из site.json, проекты сгруппированы по статусу, вёрстку проверяет скрипт в браузере.',
    en: 'Frontend for trysoup.dev, a catalog of open-source tools for local AI. All content comes from site.json, projects are grouped by status, and a browser script checks the layout.',
  },
  {
    id: 'galym', cat: 'web', title: 'galym.org', year: 2026,
    tags: ['Astro', 'Cloudflare Workers', 'Supabase', 'Flutter'],
    images: [],
    ru: 'Образовательная платформа galym.org: сайт на Astro с курсами и заданиями, API на Cloudflare Workers и мобильное приложение на Flutter.',
    en: 'Education platform galym.org: an Astro site with courses and assignments, an API on Cloudflare Workers and a Flutter mobile app.',
  },

  // ---------- 3D ----------
  {
    id: 'apartment', cat: '3d', title: 'Street Junk Apartment', year: 2026,
    tags: ['Blender', 'low-poly', 'baking', 'Unity'],
    images: ['blender-apartment.webp'],
    ru: 'Изометрическая комната Street Junk Apartment: лоу-поли интерьер, собранный и запечённый в Blender, экспортирован пакетом для Unity.',
    en: 'Isometric room Street Junk Apartment: a low-poly interior built and baked in Blender, shipped as a Unity package.',
  },
  {
    id: 'lighthouse', cat: '3d', title: 'Lighthouse', year: 2026,
    tags: ['Blender', 'lighting', 'volumetrics'],
    images: ['blender-render2.webp'],
    ru: 'Ночная сцена с маяком на скале: свет прожектора, вода и туман. Учебная работа по освещению и композиции.',
    en: 'Night scene with a lighthouse on a rock: searchlight, water and fog. A study in lighting and composition.',
  },
  {
    id: 'highway', cat: '3d', title: 'Endless Highway', year: 2026,
    tags: ['Blender', 'Cycles', 'composition'],
    images: ['blender-render1.webp'],
    ru: 'Сюрреалистичная сцена: шар-робот над бесконечной дорогой среди цветных домиков. Первый рендер, упор на перспективу и цвет.',
    en: 'Surreal scene: a robot sphere above an endless road lined with colorful houses. My first render, focused on perspective and color.',
  },
  {
    id: 'chess', cat: '3d', title: 'Chess Pieces', year: 2026,
    tags: ['Blender', 'glTF', 'Godot'],
    images: [],
    ru: 'Набор шахматных фигур, смоделированных в Blender и экспортированных в Godot для игры Babylonian Dataset.',
    en: 'A set of chess pieces modeled in Blender and exported to Godot for the game Babylonian Dataset.',
  },

  // ---------- GAMEDEV ----------
  {
    id: 'lastsignal', cat: 'game', title: 'LAST SIGNAL', genre: 'Arcade', year: 2026,
    tags: ['Godot 4', 'GDScript', 'web export', 'jam'],
    images: ['lastsignal-title.webp', 'lastsignal-road.webp', 'lastsignal-neon.webp'],
    playUrl: null, // положи билд в public/play/lastsignal/ и поставь '/play/lastsignal/index.html'
    ru: 'LAST SIGNAL: пёс Раст с механическими имплантами чинит радиовышки. Тележка едет сама, игрок рулит и заряжает имплант, дороги с ускорителями и масляными пятнами.',
    en: 'LAST SIGNAL: Rust, a dog with mechanical implants, repairs radio towers. The cart drives itself; you steer and charge the implant on roads with boost strips and oil slicks.',
  },
  {
    id: 'megadig', cat: 'game', title: 'Mangyshlak-87', genre: 'Action', web: true, itch: 'https://san777bit.itch.io/mangyshlak-87', year: 2026,
    tagline: { ru: 'Собери челюсть мегалодона, пока экспедиция не исчезла.', en: 'Assemble the megalodon jaw before the expedition vanishes.' },
    tags: ['Godot 4', '3D', 'horror', 'jam'],
    images: ['https://img.itch.zone/aW1nLzMyOTgxNjIwLnBuZw==/315x250%23c/oohLZ%2F.png', 'megadig-camp.webp'],
    ru: 'Mangyshlak-87: палеонтологи ищут зубы мегалодона в пещере. Чем больше зубов, тем меньше друзей и злее акула. Фонарь разряжается, вспышка отпугивает акулу.',
    en: 'Mangyshlak-87: paleontologists dig for megalodon teeth in a cave. More teeth means fewer friends and an angrier shark. The flashlight drains; a flash scares the shark off.',
  },
  {
    id: 'babylon', cat: 'game', title: 'Babylonian Dataset', genre: 'Strategy', itch: 'https://san777bit.itch.io/babylonian-dataset', year: 2026,
    tagline: { ru: 'ИИ-модель спорит с нейросетями в библиотеке ушедших людей.', en: 'An AI model argues with neural networks in a library of people who are gone.' },
    tags: ['Godot 4', 'hex map', 'd20', 'jam'],
    images: ['https://img.itch.zone/aW1nLzMzMzI5Nzc3LnBuZw==/315x250%23c/vxpg4i.png'],
    ru: 'Babylonian Dataset: забег по гекс-карте, где фигуры спорят на d20, а ресурс Ясность работает как HP. Слова джема вплетены в механики.',
    en: 'Babylonian Dataset: a run across a hex map where pieces settle disputes with a d20 and Clarity works as HP. The jam words are built into the mechanics.',
  },
  {
    id: 'directorscut', cat: 'game', title: 'Dogi & Kitty', genre: 'Action', itch: 'https://san777bit.itch.io/dogi-kitty', year: 2026,
    tagline: { ru: 'Два клоуна. Один пропавший фильм. Выиграй билеты, переиграй Редактора и сорви его финальное шоу.', en: 'Two clowns. One missing film. Win tickets, outplay the Editor and crash his final show.' },
    tags: ['Unreal Engine 5', 'Epic MegaJam'],
    images: ['https://img.itch.zone/aW1nLzMyMzUwNTA2LnBuZw==/315x250%23c/fZGcGX.png'],
    ru: "Dogi & Kitty: два брата-клоуна, Луна и Солнце, внутри фильма, который режет Редактор. Способность CUT! замораживает мир на 3 секунды.",
    en: "Dogi & Kitty: two clown brothers, Moon and Sun, trapped in a film that the Editor keeps cutting. The CUT! ability freezes the world for 3 seconds.",
  },
  {
    id: 'usurper', cat: 'game', title: 'THE USURPER: Shattered Crown', genre: 'Action', web: true, itch: 'https://san777bit.itch.io/the-usurper-shattered-crown', year: 2026,
    tagline: { ru: 'Сохрани последнего бога: собирай души, верни пять святилищ и сразись со всеми чемпионами сразу.', en: 'Keep the last god alive: reap souls, reclaim five shrines, and face every champion at once.' },
    tags: ['GDevelop', 'Blender', 'skill trees'],
    images: ['https://img.itch.zone/aW1nLzMyMjcyMDQ3LmpwZw==/315x250%23c/Mn1zPj.jpg'],
    ru: 'The Usurper: Shattered Crown: игра на GDevelop с тремя ветками навыков и уровнем от лагеря ордена до святилища, анимации героя сделаны в Blender.',
    en: 'The Usurper: Shattered Crown: a GDevelop game with three skill branches and a level from the order camp to the sanctuary; hero animations made in Blender.',
  },

  // ---------- OTHER ----------
  {
    id: 'llmr', cat: 'other', title: 'Do LLMs work worse in Kazakh?', year: 2026,
    tags: ['Python', 'statistics', 'LLM eval'],
    images: [],
    ru: 'Исследование: хуже ли ИИ работает на казахском. Одни и те же вопросы на казахском (кириллица и латиница), русском и английском, несколько моделей, проверка гипотез.',
    en: 'Research: do AI models work worse in Kazakh? The same questions in Kazakh (Cyrillic and Latin), Russian and English, several models, hypothesis testing.',
  },
  {
    id: 'kernel', cat: 'other', title: 'Soup Kernel Challenge', year: 2026,
    tags: ['Triton', 'GPU', 'hackathon'],
    images: [],
    ru: 'Хакатон Decentrathon 6.0, Soup Kernel Challenge: оптимизация GPU-ядер на Triton за 36 часов.',
    en: 'Decentrathon 6.0 hackathon, Soup Kernel Challenge: optimizing GPU kernels in Triton in 36 hours.',
  },
]
