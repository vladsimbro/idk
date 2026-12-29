export interface Program {
  title: string
  desc: string
  url: string
  cmd?: string
  id?: string
}
export const settings: Program[] = [
  {
    title: 'Частота монитора',
    desc: 'Выбери нужный монитор и подходящую частоту обновления при родном разрешении в расширенных параметрах дисплея.',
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
    desc: 'Проверь разрешения отдельных приложений в их дополнительных параметрах. Не отключай системные службы.',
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
        title: 'GOG Galaxy',
        desc: 'Установка и управление играми из библиотеки GOG.',
        url: 'https://www.gog.com/galaxy',
      },
      { title: 'EA app', desc: 'Клиент для игр Electronic Arts.', url: 'https://www.ea.com/ea-app' },
      {
        title: 'Epic Games',
        desc: 'Игровой магазин',
        url: 'https://store.epicgames.com/download',
      },
      {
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
        title: 'Brave',
        desc: 'Браузер со встроенной блокировкой рекламы и трекеров.',
        url: 'https://brave.com/download/',
      },
      {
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
        title: 'Signal',
        desc: 'Мессенджер; для настольной версии нужно приложение на телефоне.',
        url: 'https://signal.org/download/windows/',
      },
      {
        title: 'Telegram',
        desc: 'Мессенджер',
        url: 'https://desktop.telegram.org/',
      },
      {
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
        title: 'HWiNFO',
        desc: 'Датчики и железо',
        url: 'https://www.hwinfo.com/download/',
      },
      {
        title: 'CrystalDiskInfo',
        desc: 'Состояние дисков',
        url: 'https://crystalmark.info/en/software/crystaldiskinfo/',
      },
      {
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
        title: 'ShareX',
        desc: 'Скриншоты, запись экрана и обработка изображений.',
        url: 'https://getsharex.com/downloads',
      },
      {
        title: 'VLC',
        desc: 'Медиаплеер',
        url: 'https://www.videolan.org/vlc/',
      },
      {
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
        title: 'LibreOffice',
        desc: 'Офисный пакет для документов, таблиц и презентаций.',
        url: 'https://www.libreoffice.org/download/',
      },
      {
        title: 'SumatraPDF',
        desc: 'Лёгкая программа для чтения PDF и электронных книг.',
        url: 'https://www.sumatrapdfreader.org/free-pdf-reader',
      },
      { title: 'Bitwarden', desc: 'Менеджер паролей.', url: 'https://bitwarden.com/download/' },
      {
        title: 'Git',
        desc: 'Система контроля версий для разработчиков.',
        url: 'https://git-scm.com/install/win',
      },
      {
        title: '7-Zip',
        desc: 'Архиватор',
        url: 'https://www.7-zip.org/',
      },
      {
        title: 'Everything',
        desc: 'Поиск файлов',
        url: 'https://www.voidtools.com/',
      },
      {
        title: 'PowerToys',
        desc: 'Утилиты Windows',
        url: 'https://learn.microsoft.com/windows/powertoys/',
      },
      {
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
export const scanCommand =
  "powershell -NoProfile -Command \"$ErrorActionPreference='Stop'; try { $o=[ordered]@{CPU=@(Get-CimInstance Win32_Processor | Select-Object Name);GPU=@(Get-CimInstance Win32_VideoController | Select-Object Name,@{Name='VRAMSource';Expression={'HardwareInformation.qwMemorySize'}},@{Name='VRAMBytes';Expression={ $id=$_.PNPDeviceID; try { $driver=(Get-ItemProperty -LiteralPath ('HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\'+$id) -Name Driver -ErrorAction Stop).Driver; $v=(Get-ItemProperty -LiteralPath ('HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Class\\'+$driver) -Name 'HardwareInformation.qwMemorySize' -ErrorAction Stop).'HardwareInformation.qwMemorySize'; if ($v -is [byte[]] -and $v.Length -eq 8) { [BitConverter]::ToUInt64($v,0) } elseif (($v -is [long] -or $v -is [uint64]) -and $v -gt 0) { [uint64]$v } else { $null } } catch { $null } }});Memory=@(Get-CimInstance Win32_PhysicalMemory | Select-Object Manufacturer,PartNumber,Capacity,Speed,ConfiguredClockSpeed);BIOS=@(Get-CimInstance Win32_BIOS | Select-Object SMBIOSBIOSVersion);RAM_GB=[math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1GB,1);Disks=@(Get-CimInstance Win32_DiskDrive | Select-Object Model,Size);Board=@(Get-CimInstance Win32_BaseBoard | Select-Object Manufacturer,Product);PC=@(Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer,Model);Windows=@(Get-CimInstance Win32_OperatingSystem | Select-Object Caption,BuildNumber,OSArchitecture)}; ConvertTo-Json -InputObject $o -Depth 4 -Compress | Set-Clipboard; Write-Host 'DONE. Report copied.' } catch { Write-Host ('ERROR: '+$_.Exception.Message) }\""
export const programId = (item: Program) =>
  item.id || 'program-' + item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const programs = catalog.flatMap((group) => group.items)
