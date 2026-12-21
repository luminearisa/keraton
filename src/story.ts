export const names = [
  'Raka',
  'Nyi Laras',
  'Jaka Sura',
  'Ki Santang',
  'Prajurit',
  'Wirakrama',
  'Utusan',
  'Ki Wira',
  'Mertawijaya',
  'Kertawijaya',
  'Wangsakerta',
  'Utusan Banten',
]
export const areas = [
  'Keraton Pakungwati',
  'Dermaga Muara Jati',
  'Jalan Pesisir Tegal',
  'Pesanggrahan Plered',
  'Balai Penobatan',
]
export const acts = [
  'Prolog · 1662',
  'Bab I · Bayangan di Pakungwati',
  'Bab II · Jalan Panjang ke Timur',
  'Bab III · Pembebasan di Plered',
  'Bab IV · Dua Takhta di Cirebon',
  'Epilog · 1677',
]
export const codex: [number, string, string][] = [
  [
    0,
    'Sunan Gunung Jati',
    'Tokoh penyebaran Islam di Jawa bagian barat. Ia berperan besar dalam perkembangan Cirebon sebagai pusat politik dan perdagangan.',
  ],
  [
    0,
    'Keraton',
    'Istana sekaligus pusat pemerintahan. Pakungwati merupakan pusat awal kekuasaan Cirebon.',
  ],
  [
    1,
    'Panembahan Girilaya',
    'Panembahan ialah gelar penghormatan bagi penguasa. Girilaya wafat di Mataram pada 1662. Dalam sejarah, dua putranya tertahan di Mataram, sedangkan Wangsakerta mengurus Cirebon. Gim ini mendramatisasi peristiwa itu.',
  ],
  [
    7,
    'Banten & Sultan Ageng Tirtayasa',
    'Banten ialah kesultanan maritim di barat Jawa. Sultan Ageng mendukung kembalinya para pangeran dan berperan dalam penataan kekuasaan Cirebon.',
  ],
  [
    11,
    'Trunojoyo',
    'Bangsawan Madura yang memimpin perlawanan besar terhadap Amangkurat I. Pasukannya merebut ibu kota Mataram di Plered pada 1677.',
  ],
  [
    20,
    'Kasepuhan & Kanoman',
    'Mertawijaya menjadi Sultan Sepuh I dan Kertawijaya menjadi Sultan Anom I. Penataan kekuasaan sejak 1677 melahirkan dua garis kesultanan.',
  ],
  [
    20,
    'Pangeran Wangsakerta',
    'Wangsakerta bergelar Panembahan Cirebon. Dalam tradisi lokal ia juga dikaitkan dengan penulisan naskah sejarah.',
  ],
  [
    21,
    'VOC · Perjanjian 1681',
    'VOC adalah kongsi dagang Belanda yang memiliki angkatan bersenjata. Perjanjian tahun 1681 memperbesar pengaruh VOC atas perdagangan dan politik Cirebon.',
  ],
]
export type Line = [number, string]
export type Scene = {
  act: number
  zone: number
  goal: string
  cast: number[]
  lines?: Line[]
  target?: number[]
  battle?: number
  choices?: string[]
}
export const story: Scene[] = [
  {
    act: 0,
    zone: 0,
    goal: 'Senja di Pakungwati',
    cast: [3, 6, 7],
    lines: [
      [
        -1,
        'Cirebon, 1662. Dahulu, Sunan Gunung Jati menyatukan negeri pesisir ini. Kini keturunannya, Panembahan Girilaya, memimpin dari Keraton Pakungwati.',
      ],
      [
        7,
        'Di timur, Mataram semakin berkuasa. Jika panggilan rajanya kita tolak, rakyat Cirebon bisa menanggung akibatnya.',
      ],
      [
        3,
        'Aku akan menyusul Panembahan dan ketiga putranya ke Plered. Tolong jaga anakku, Raka, selama aku pergi.',
      ],
    ],
  },
  {
    act: 0,
    zone: 3,
    goal: 'Malam di Mataram',
    cast: [3, 6, 8, 9, 10, 4, 5],
    lines: [
      [
        -1,
        'Plered, ibu kota Mataram. Panembahan Girilaya wafat jauh dari rumah. Malam itu, prajurit mengepung tempat tinggal ketiga putranya.',
      ],
      [
        5,
        'Pangeran Mertawijaya, Kertawijaya, dan Wangsakerta! Atas perintah raja, tak seorang pun boleh meninggalkan halaman ini.',
      ],
      [8, 'Ayah baru saja wafat. Siapa yang akan memimpin rakyat kami?'],
      [
        3,
        'Bawa Keris Pamor dan surat ini ke Cirebon. Kelak, berikan kepada Raka. Aku akan menahan mereka di gerbang!',
      ],
      [6, 'Aku bersumpah, Ki. Pesanmu akan sampai.'],
    ],
  },
  {
    act: 0,
    zone: 3,
    goal: 'Hadang prajurit di gerbang',
    cast: [3, 4, 6, 8, 9, 10],
    target: [4, 0],
  },
  { act: 0, zone: 3, goal: 'Lindungi utusan', cast: [], battle: 1 },
  {
    act: 0,
    zone: 3,
    goal: 'Janji seorang ayah',
    cast: [3, 6, 4, 5],
    lines: [
      [3, 'Lari! Jangan menoleh!'],
      [
        3,
        'Raka… menjadi pengawal bukan sekadar menjaga takhta. Jagalah mereka yang tak punya kuasa.',
      ],
      [
        -1,
        'Ki Santang gugur di gerbang. Utusannya lolos. Lima belas tahun berlalu, dan Cirebon tanpa pemimpin terjepit di antara Mataram dan Banten.',
      ],
    ],
  },
  {
    act: 1,
    zone: 1,
    goal: 'Jejak sang pengawal',
    cast: [0, 7, 6],
    lines: [
      [
        -1,
        'Muara Jati, Cirebon, 1677. Raka kini mengenakan ikat kepala merah ayahnya. Pagi tadi, seorang tetua memanggilnya ke dermaga.',
      ],
      [
        0,
        'Ki Wira pasti tahu mengapa perahu Banten itu datang tanpa mengibarkan bendera.',
      ],
    ],
  },
  {
    act: 1,
    zone: 1,
    goal: 'Temui Ki Wira di dermaga',
    cast: [0, 7, 6],
    target: [-4, -1],
  },
  {
    act: 1,
    zone: 1,
    goal: 'Kabar dari barat',
    cast: [0, 7, 6],
    lines: [
      [
        7,
        'Tanpa para pangeran, siapa yang bisa menyatukan para kepala kampung? Mataram meminta upeti, Banten menawarkan bantuan. Orang-orang mulai berpihak.',
      ],
      [
        6,
        'Akulah yang lolos malam itu. Ini Surat Wasiat dan Keris Pamor milik ayahmu. Ia tahu suatu hari kau akan siap.',
      ],
      [
        0,
        '“Pulanglah bersama para pangeran. Namun ingat, rakyat lebih berharga daripada mahkota.”',
      ],
      [
        7,
        'Temui Nyi Laras, tabib dari Banten, di ujung timur dermaga. Dia membawa jalan keluar.',
      ],
    ],
  },
  {
    act: 1,
    zone: 1,
    goal: 'Temui Nyi Laras di timur',
    cast: [0, 1, 7],
    target: [4, 1],
  },
  {
    act: 1,
    zone: 1,
    goal: 'Pesan rahasia Banten',
    cast: [0, 1],
    lines: [
      [
        1,
        'Sultan Ageng Tirtayasa mengutusku diam-diam. Banten ingin Cirebon lepas dari cengkeraman Mataram. Kapal kami akan menunggu saat para pangeran bebas.',
      ],
      [
        0,
        'Kalau ketiganya kembali dan sama-sama ingin memimpin, apa yang harus kita lakukan?',
      ],
      [
        1,
        'Kau sendiri lebih percaya pada satu takhta atau kekuasaan yang dibagi?',
      ],
    ],
    choices: [
      'Satukan Cirebon di bawah satu takhta.',
      'Berbagi kuasa bisa menjaga perdamaian.',
    ],
  },
  { act: 1, zone: 1, goal: 'Kalahkan mata-mata Mataram', cast: [], battle: 2 },
  {
    act: 2,
    zone: 2,
    goal: 'Cari pengintai di jembatan',
    cast: [0, 2, 1],
    target: [3, -1],
  },
  {
    act: 2,
    zone: 2,
    goal: 'Sekutu di perbatasan',
    cast: [0, 2, 1],
    lines: [
      [
        2,
        'Tahan! Aku Jaka Sura, pengintai laskar Trunojoyo. Kami melawan Amangkurat I, raja Mataram yang menekan daerah-daerah bawahannya.',
      ],
      [
        1,
        'Musuh kita sama. Jika pasukan Mataram terpukul mundur, Banten juga tak perlu takut pelabuhannya diserang.',
      ],
      [
        2,
        'Kalau begitu, bantu aku menghadang pengawal perbekalan. Tanpa bekal, garnisun di jalan selatan akan mundur.',
      ],
    ],
  },
  {
    act: 2,
    zone: 2,
    goal: 'Sergap iring-iringan Mataram',
    cast: [],
    battle: 3,
  },
  {
    act: 3,
    zone: 3,
    goal: 'Dekati penjaga pesanggrahan',
    cast: [0, 4, 1, 2],
    target: [-3, -1],
  },
  {
    act: 3,
    zone: 3,
    goal: 'Lewati pos penjagaan',
    cast: [0, 4, 1, 2],
    lines: [
      [
        4,
        'Gerbang tertutup! Di luar sana laskar Trunojoyo sudah mendobrak benteng. Apa urusan kalian?',
      ],
      [
        1,
        'Ada jalan lain selain menghunus senjata. Kita bisa menawarkan kepeng untuk keluarganya.',
      ],
    ],
    choices: ['Beri penjaga 20 kepeng.', 'Terobos pos penjagaan!'],
  },
  { act: 3, zone: 3, goal: 'Buka jalan menuju tahanan', cast: [], battle: 4 },
  {
    act: 3,
    zone: 3,
    goal: 'Tumenggung Wirakrama',
    cast: [0, 5, 1, 2, 8, 9, 10],
    lines: [
      [
        5,
        'Ikat kepala itu… pengawal yang mati di gerbang ini juga mengenakannya. Kau hendak menyusul ayahmu?',
      ],
      [
        0,
        'Aku kemari untuk menuntaskan janjinya. Biarkan para pangeran pulang!',
      ],
      [
        2,
        'Awas! Saat ia mengangkat tombak, bertahanlah atau pecahkan perisainya!',
      ],
    ],
  },
  {
    act: 3,
    zone: 3,
    goal: 'Taklukkan Tumenggung Wirakrama',
    cast: [],
    battle: 5,
  },
  {
    act: 3,
    zone: 3,
    goal: 'Kawal ketiga pangeran',
    cast: [0, 8, 9, 10, 1, 2],
    lines: [
      [8, 'Pintu terbuka… Siapa namamu, Pengawal?'],
      [0, 'Raka, putra Ki Santang. Sudah waktunya pulang, Pangeran.'],
      [
        2,
        'Laskar Trunojoyo sudah masuk Plered. Semua mata tertuju ke benteng utara. Cepat, lewat selatan!',
      ],
      [1, 'Kapal Banten menunggu di pesisir. Tetaplah di belakangku.'],
    ],
  },
  {
    act: 4,
    zone: 4,
    goal: 'Saksikan penobatan',
    cast: [0, 11, 8, 9, 10, 1, 2],
    lines: [
      [
        -1,
        'Cirebon, 1677. Ketiga saudara akhirnya pulang. Namun masing-masing punya pendukung. Perebutan satu takhta bisa memicu perang saudara.',
      ],
      [
        11,
        'Sultan Ageng Tirtayasa mengusulkan pembagian kekuasaan. Dua keraton akan saling mengimbangi agar saudara tidak mengangkat senjata melawan saudara.',
      ],
      [
        8,
        'Aku, Mertawijaya, menerima gelar Sultan Sepuh I. Keratonku akan dikenal sebagai Kasepuhan.',
      ],
      [
        9,
        'Aku, Kertawijaya, menjadi Sultan Anom I dari Keraton Kanoman. Kita tetap saudara.',
      ],
      [
        10,
        'Sebagai Panembahan Cirebon, aku, Wangsakerta, akan mencatat perjalanan negeri kita agar anak cucu dapat belajar darinya.',
      ],
      [
        0,
        'Ayah, ketiganya telah pulang. Tapi Cirebon yang mereka temukan tidak lagi sama.',
      ],
    ],
  },
  {
    act: 5,
    zone: 1,
    goal: 'Warisan Ki Santang',
    cast: [0, 1, 2],
    lines: [
      [1, 'Apakah ini akhir yang kau harapkan, Raka?'],
      [0, ''],
      [
        -1,
        'Di cakrawala, layar kapal dagang Belanda mulai tampak. Perjanjian 1681 kelak memperbesar pengaruh VOC atas Cirebon. Kisah negeri pesisir ini belum berakhir.',
      ],
    ],
  },
]
