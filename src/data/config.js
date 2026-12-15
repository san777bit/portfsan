// ======================================================
//  PERSONAL CONFIG — редактируй этот файл для настройки
// ======================================================

export const personalInfo = {
  nickname: 'san777bit',
  fullName: { ru: 'Бидаулет Санжар', en: 'Sanzhar Bidaulet' },
  studio: 'SAN777BIT STUDIO',
  location: { ru: 'Алматы, Казахстан', en: 'Almaty, Kazakhstan' },
  availableForWork: true,
}

// TODO: проверь ссылки, это значения из старого конфига
export const socialLinks = [
  { name: 'GitHub', url: 'https://github.com/san777bit', handle: 'san777bit' },
  { name: 'itch.io', url: 'https://san777bit.itch.io/', handle: 'san777bit' },
  { name: 'YouTube', url: 'https://www.youtube.com/@san777bit', handle: '@san777bit' },
  { name: 'Telegram', url: 'https://t.me/san777bit', handle: '@san777bit' },
]

export const itchProfile = 'https://san777bit.itch.io/'

// same tree as on the GitHub profile: [name, icon from icons.json]
export const stack = [
  { group: 'frontend', items: [['React', 'react'], ['TypeScript', 'typescript'], ['Next.js', 'nextdotjs'], ['React Native', 'react'], ['Tailwind', 'tailwindcss']] },
  { group: 'backend', items: [['Python', 'python'], ['FastAPI', 'fastapi'], ['NestJS', 'nestjs'], ['PostgreSQL', 'postgresql'], ['Redis', 'redis']] },
  { group: 'ml', items: [['vLLM', 'vllm'], ['Triton', 'triton'], ['RDKit', 'rdkit'], ['SciPy', 'scipy'], ['NumPy', 'numpy']] },
  { group: 'tools', items: [['Docker', 'docker'], ['pytest', 'pytest'], ['Godot', 'godotengine'], ['Blender', 'blender']] },
]
