export interface Step {
  id: string
  title: string
  desc: string
  cmd?: string
  links: [string, string][]
  optional: boolean
}
export const steps: Step[] = [
  {
    id: 'update',
    title: 'Обновления Windows',
    desc: 'Открой Windows Update, установи обычные обновления безопасности и накопительные обновления, перезагрузи ПК и повтори проверку. Не устанавливай все необязательные драйверы подряд.',
    cmd: 'start ms-settings:windowsupdate',
    links: [['Инструкция Microsoft', 'https://support.microsoft.com/windows/windows-update']],
    optional: false,
  },
  {
    id: 'gpu',
    title: 'Проверка драйвера видеокарты',
    desc: 'Проверь, что видеокарта определена корректно и работает с подходящим драйвером. Если видишь Microsoft Basic Display Adapter, есть ошибки или нужен свежий драйвер для игр — выбери своего производителя. На ноутбуке, особенно с гибридной графикой, сначала проверь сайт производителя модели. NVIDIA: Game Ready для игр или Studio для творческих задач; NVIDIA App необязателен. AMD и Intel — выбирай конкретную модель.',
    links: [
      ['NVIDIA App', 'https://www.nvidia.com/en-eu/software/nvidia-app/'],
      ['NVIDIA — ручной поиск', 'https://www.nvidia.com/en-us/drivers/'],
      ['AMD', 'https://www.amd.com/en/support/download/drivers.html'],
      ['Intel', 'https://www.intel.com/content/www/us/en/support/detect.html'],
    ],
    optional: false,
  },
  {
    id: 'drivers',
    title: 'Проверка остальных драйверов',
    desc: 'После Windows Update проверь устройства с ошибками. На сайте производителя конкретной материнской платы, ноутбука или готового ПК найди раздел поддержки. При необходимости установи драйвер чипсета, затем Ethernet, Wi-Fi, Bluetooth, звук и контроллер накопителей. Если команда ниже не показывает проблем, не переустанавливай всё наугад: проверь, что устройства работают.',
    cmd: 'pnputil /enum-devices /problem',
    links: [['Intel — драйверы', 'https://www.intel.com/content/www/us/en/download-center/home.html']],
    optional: false,
  },
  {
    id: 'winget',
    title: 'Проверка winget',
    desc: 'Нужен только для установки через команды. Выполни winget --version. Если команда не найдена, установи или обнови App Installer через Microsoft Store, затем открой CMD заново. Можно также скачать программы вручную. Перед установкой проверяй название пакета, источник и лицензию.',
    cmd: 'winget --version',
    links: [
      ['App Installer — Microsoft Store', 'https://apps.microsoft.com/detail/9nblggh4nns1'],
      ['Документация Microsoft', 'https://learn.microsoft.com/windows/package-manager/winget/'],
    ],
    optional: true,
  },
  {
    id: 'vc',
    title: 'Visual C++ Redistributable',
    desc: 'Если приложениям нужны библиотеки Visual C++, на Windows x64 обычно устанавливают обе версии: x64 и x86. Старые библиотеки 2013 и ранее — только если их требует конкретная программа.',
    cmd: 'winget install --id Microsoft.VCRedist.2015+.x64 -e\nwinget install --id Microsoft.VCRedist.2015+.x86 -e',
    links: [
      ['Скачать x64', 'https://aka.ms/vc14/vc_redist.x64.exe'],
      ['Скачать x86', 'https://aka.ms/vc14/vc_redist.x86.exe'],
      ['Документация', 'https://learn.microsoft.com/cpp/windows/latest-supported-vc-redist'],
    ],
    optional: true,
  },
  {
    id: 'dx',
    title: 'DirectX — старые игры',
    desc: 'Необязательно. Устанавливай, если игре нужны старые библиотеки D3DX или XInput. DirectX 12 уже входит в Windows 11.',
    links: [['Microsoft DirectX Runtime', 'https://www.microsoft.com/en-us/download/details.aspx?id=35']],
    optional: true,
  },
  {
    id: 'old',
    title: 'Проверка Windows.old',
    desc: 'Только после того, как убедился, что Windows и программы работают нормально, проверь, осталась ли папка предыдущей установки Windows. Если она есть, сначала сохрани нужные личные файлы. Для удаления открой Параметры → Система → Память → Временные файлы → Предыдущие установки Windows. Удаление необратимо и лишает возможности штатного отката к предыдущей версии. Не удаляй папку вручную через rd.',
    cmd: 'if exist "%SystemDrive%\\Windows.old\\" (echo Windows.old FOUND) else (echo Windows.old NOT FOUND)\nstart ms-settings:storagesense',
    links: [],
    optional: true,
  },
  {
    id: 'check',
    title: 'Проверка после перезагрузки',
    desc: 'Перезагрузи ПК. Проверь диспетчер устройств, Wi-Fi или Ethernet, звук и микрофон, родное разрешение монитора и сон/пробуждение. Ещё раз открой Windows Update. Проверь статус активации и убедись, что защита Windows включена. Если всё работает, дополнительные драйверы не нужны.',
    cmd: 'devmgmt.msc\nstart ms-settings:activation\nstart ms-settings:windowsdefender',
    links: [],
    optional: false,
  },
]
export const groups = [
  { title: '01 / ОБЯЗАТЕЛЬНЫЕ ПРОВЕРКИ', ids: ['update', 'drivers', 'gpu', 'check'] },
  { title: '02 / ПО НЕОБХОДИМОСТИ', ids: ['winget', 'vc', 'dx'] },
  { title: '05 / ОЧИСТКА', ids: ['old'] },
]
