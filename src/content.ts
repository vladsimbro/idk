import hardwareScript from './hardware.ps1?raw'

export interface Program {
  title: string
  desc: string
  url: string
  cmd?: string
  id: string
}
export const settings: Omit<Program, 'id'>[] = [
  {
    title: 'Частота монитора',
    desc: 'Выбери нужный монитор и частоту обновления при родном разрешении.',
    url: 'ms-settings:display-advanced',
    cmd: 'start ms-settings:display-advanced',
  },
  {
    title: 'Игровой режим',
    desc: 'Включи игровой режим, если играешь.',
    url: 'ms-settings:gaming-gamemode',
    cmd: 'start ms-settings:gaming-gamemode',
  },
  {
    title: 'Автозагрузка',
    desc: 'Отключи ненужные приложения, не трогая защиту и драйверы.',
    url: 'ms-settings:startupapps',
    cmd: 'start ms-settings:startupapps',
  },
  {
    title: 'Питание',
    desc: 'Обычно достаточно сбалансированного режима. На ноутбуке учитывай автономность.',
    url: 'ms-settings:powersleep',
    cmd: 'start ms-settings:powersleep',
  },
  {
    title: 'Фоновые приложения',
    desc: 'Проверь разрешения фоновой работы приложений. Не отключай системные службы.',
    url: 'ms-settings:appsfeatures',
    cmd: 'start ms-settings:appsfeatures',
  },
  {
    title: 'Запись игр',
    desc: 'Отключи фоновую запись, если она не нужна.',
    url: 'ms-settings:gaming-gamedvr',
    cmd: 'start ms-settings:gaming-gamedvr',
  },
]
export const catalog: { title: string; items: Program[] }[] = [
  {
    title: 'Игры',
    items: [
      {
        id: 'steam',
        title: 'Steam',
        desc: 'Клиент для игр и библиотеки Steam.',
        url: 'https://store.steampowered.com/about/',
        cmd: 'winget install --id Valve.Steam -e',
      },
      {
        id: 'program-gog-galaxy',
        title: 'GOG Galaxy',
        desc: 'Установка и управление играми из библиотеки GOG.',
        url: 'https://www.gog.com/galaxy',
      },
      {
        id: 'program-ea-app',
        title: 'EA app',
        desc: 'Клиент для игр Electronic Arts.',
        url: 'https://www.ea.com/ea-app',
      },
      {
        id: 'program-epic-games',
        title: 'Epic Games',
        desc: 'Игровой магазин',
        url: 'https://store.epicgames.com/download',
      },
      {
        id: 'program-xbox',
        title: 'Xbox',
        desc: 'PC Game Pass и игры',
        url: 'https://www.xbox.com/apps/xbox-app-for-pc',
      },
    ],
  },
  {
    title: 'Браузеры',
    items: [
      {
        id: 'chrome',
        title: 'Google Chrome',
        desc: 'Браузер. Установи, если предпочитаешь его Edge.',
        url: 'https://www.google.com/chrome/',
        cmd: 'winget install --id Google.Chrome -e',
      },
      {
        id: 'program-brave',
        title: 'Brave',
        desc: 'Браузер со встроенной блокировкой рекламы и трекеров.',
        url: 'https://brave.com/download/',
      },
      {
        id: 'program-firefox',
        title: 'Firefox',
        desc: 'Браузер',
        url: 'https://www.mozilla.org/firefox/new/',
      },
    ],
  },
  {
    title: 'Общение',
    items: [
      {
        id: 'program-signal',
        title: 'Signal',
        desc: 'Мессенджер; для настольной версии нужно приложение на телефоне.',
        url: 'https://signal.org/download/windows/',
      },
      {
        id: 'program-telegram',
        title: 'Telegram',
        desc: 'Мессенджер',
        url: 'https://desktop.telegram.org/',
      },
      {
        id: 'program-discord',
        title: 'Discord',
        desc: 'Голосовой чат',
        url: 'https://discord.com/download',
      },
    ],
  },
  {
    title: 'Диагностика',
    items: [
      {
        id: 'program-hwinfo',
        title: 'HWiNFO',
        desc: 'Датчики и железо',
        url: 'https://www.hwinfo.com/download/',
      },
      {
        id: 'program-crystaldiskinfo',
        title: 'CrystalDiskInfo',
        desc: 'Состояние дисков',
        url: 'https://crystalmark.info/en/software/crystaldiskinfo/',
      },
      {
        id: 'program-msi-afterburner',
        title: 'MSI Afterburner',
        desc: 'Мониторинг GPU и FPS через RTSS',
        url: 'https://www.msi.com/Landing/afterburner/graphics-cards',
      },
    ],
  },
  {
    title: 'Мультимедиа',
    items: [
      {
        id: 'program-sharex',
        title: 'ShareX',
        desc: 'Скриншоты, запись экрана и обработка изображений.',
        url: 'https://getsharex.com/downloads',
      },
      {
        id: 'program-vlc',
        title: 'VLC',
        desc: 'Медиаплеер',
        url: 'https://www.videolan.org/vlc/',
      },
      {
        id: 'program-obs-studio',
        title: 'OBS Studio',
        desc: 'Запись и стриминг',
        url: 'https://obsproject.com/',
      },
    ],
  },
  {
    title: 'Работа',
    items: [
      {
        id: 'program-libreoffice',
        title: 'LibreOffice',
        desc: 'Офисный пакет для документов, таблиц и презентаций.',
        url: 'https://www.libreoffice.org/download/',
      },
      {
        id: 'program-sumatrapdf',
        title: 'SumatraPDF',
        desc: 'Лёгкая программа для чтения PDF и электронных книг.',
        url: 'https://www.sumatrapdfreader.org/free-pdf-reader',
      },
      {
        id: 'program-bitwarden',
        title: 'Bitwarden',
        desc: 'Менеджер паролей.',
        url: 'https://bitwarden.com/download/',
      },
      {
        id: 'program-git',
        title: 'Git',
        desc: 'Система контроля версий для разработчиков.',
        url: 'https://git-scm.com/install/win',
      },
      {
        id: 'program-7-zip',
        title: '7-Zip',
        desc: 'Архиватор',
        url: 'https://www.7-zip.org/',
      },
      {
        id: 'program-everything',
        title: 'Everything',
        desc: 'Поиск файлов',
        url: 'https://www.voidtools.com/',
      },
      {
        id: 'program-powertoys',
        title: 'PowerToys',
        desc: 'Утилиты Windows',
        url: 'https://learn.microsoft.com/windows/powertoys/',
      },
      {
        id: 'program-vs-code',
        title: 'VS Code',
        desc: 'Редактор кода',
        url: 'https://code.visualstudio.com/',
      },
    ],
  },
]
export const presets: Record<string, string[]> = {
  'Игровой ПК': ['Steam', 'Epic Games', 'Discord', 'HWiNFO', 'MSI Afterburner', 'CrystalDiskInfo'],
  'Рабочий ПК': ['LibreOffice', 'SumatraPDF', 'Telegram', '7-Zip', 'Everything', 'PowerToys', 'VLC'],
  Минимальный: ['7-Zip', 'VLC'],
  Разработчик: ['Git', 'VS Code', '7-Zip', 'Everything', 'PowerToys'],
}
// The script is also a readable .ps1. Separate statements with semicolons
// so CMD receives one quoted argument, without expansion or continuation.
const script = hardwareScript
  .trim()
  .split(/\r?\n/)
  .map((line) => line.trim())
  .join(' ')
if (/["%!#\r\n]/.test(script) || script.length > 8000) {
  throw new Error('Проверь кавычки, подстановки и длину команды CMD.')
}
export const scanCommand = 'powershell -NoProfile -NonInteractive -Command "' + script + '"'
export const programId = (item: Program) => item.id
export const programs = catalog.flatMap((group) => group.items)
