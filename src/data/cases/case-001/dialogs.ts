import type { DialogFrame } from '../../../types/game';

export const CASE_001_INTRO_DIALOGS: DialogFrame[] = [
  {
    id: 'intro-1',
    speakerId: 'ferdy',
    expression: 'alert',
    text: 'Perhatian semuanya! Kita baru saja menerima laporan kasus pembunuhan mengerikan di Kota Bandung—seorang tokoh penting ditemukan tewas hangus di ruang kerjanya.',
  },
  {
    id: 'intro-2',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Semua tim harap bersiap di pos masing-masing sambil menunggu barang bukti awal yang berhasil kita amankan dari lokasi.',
  },
  {
    id: 'intro-3',
    speakerId: 'ferdy',
    expression: 'neutral',
    text: 'Eh, sebentar... kamu detektif baru yang baru saja ditugaskan di divisi ini, ya? Selamat bergabung di Satuan Investigasi Khusus.',
  },
  {
    id: 'intro-4',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Situasinya mendesak. Aku akan mendampingimu langsung—ayo kita segera menuju ke TKP sekarang juga!',
  },
];

export const CASE_001_POST_TKP_DIALOGS: DialogFrame[] = [
  {
    id: 'post-1',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Astaga... ini kasus pertamamu bersama tim dan kondisinya sudah semengerikan ini. Korban sampai dibakar hangus di ruang kerjanya sendiri.',
  },
  {
    id: 'post-2',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Catat prioritas kita berikutnya: sisa mayat korban harus segera diotopsi oleh dokter otopsi agar kita tahu identitas pastinya dan penyebab kematiannya.',
  },
  {
    id: 'post-3',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Lalu kamera CCTV yang kita amankan harus segera diperiksa oleh pemeriksa teknologi untuk memulihkan rekaman sebelum kebakaran.',
  },
  {
    id: 'post-4',
    speakerId: 'ferdy',
    expression: 'neutral',
    text: 'Sementara bagianmu—periksa tumpukkan dokumen yang kita bawa dari meja korban. Kita harus segera tahu apa yang sebenarnya terjadi.',
  },
];

export const CASE_002_POST_TKP_DIALOGS: DialogFrame[] = [
  {
    id: 'post2-1',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Bagus sekali, Detektif! Dari TKP kedua di lahan sawit itu kita berhasil mengamankan sebuah koper yang ditinggalkan di dekat pondok kayu.',
  },
  {
    id: 'post2-2',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Firasatku kuat bahwa di dalam koper ini tersimpan barang bukti penting yang mengarah langsung pada kecurangan Kang Owi di balik sengketa sawit.',
  },
  {
    id: 'post2-3',
    speakerId: 'ferdy',
    expression: 'neutral',
    text: 'Ayo segera periksa isi koper tersebut di Tab Lab sekarang juga!',
  },
];

export const CASE_001_BRANDO_FOLLOWUP_DIALOGS: DialogFrame[] = [
  {
    id: 'brd-follow-1',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Dengar pengakuan barusan... motif Brando dalam kasus pembunuhan ini sangat kuat setelah proyek tanam sawit dan sahamnya diambil alih oleh Bambang.',
  },
  {
    id: 'brd-follow-2',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Tapi apa boleh buat—secara tidak langsung Brando juga baru saja mengaku bahwa ia ternyata sahabat lama dan punya hubungan dekat dengan Bambang.',
  },
  {
    id: 'brd-follow-3',
    speakerId: 'ferdy',
    expression: 'neutral',
    text: 'Kita catat fakta baru itu sekarang, lalu ayo kita segera periksa TKP baru di lahan sawit milik Kang Owi!',
  },
];

export const CASE_001_TEAR_SMOKER_DIALOGS: DialogFrame[] = [
  {
    id: 'tear-smk-1',
    speakerId: 'suspect_sutardi',
    speakerName: 'Sutardi',
    speakerRole: 'Adik Korban',
    expression: 'alert',
    text: 'Pak Polisi! Sudah sejauh ini penyelidikan, kenapa belum ada satu pun pelaku yang ditangkap?! Kakak saya mati dibakar dan kalian masih terus bertanya-tanya saja?!',
  },
  {
    id: 'tear-smk-2',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Tenang dulu, Pak Sutardi! Kami bekerja penuh bukti—dan justru baru saja menemukan kontrak baru serta keterangan saksi kunci yang makin mempersempit daftar tersangka.',
  },
  {
    id: 'tear-smk-3',
    speakerId: 'tear',
    expression: 'focused',
    text: 'Permisi, Pak Ferdy dan Detektif! Saya membawa hasil otopsi ulang secara mikroskopis dari sisa abu jenazah Bambang yang terbakar.',
  },
  {
    id: 'tear-smk-4',
    speakerId: 'tear',
    expression: 'serious',
    text: 'Ketika memisahkan abu kimia pembakar, saya mendapati partikel tar nikotin dan abu rokok asing terselip di lipatan kerah—tercampur tepat di dalam abu mayat Bambang, padahal korban bukan perokok.',
  },
  {
    id: 'tear-smk-5',
    speakerId: 'tear',
    expression: 'focused',
    text: 'Penjelasan paling masuk akal: pelaku sempat merokok tepat di atas tubuh Bambang saat menuangkan cairan kimia dan menyalakan api, sehingga abu rokoknya jatuh ikut terbakar bersama korban!',
  },
  {
    id: 'tear-smk-6',
    speakerId: 'ferdy',
    expression: 'alert',
    text: 'Penemuan krusial! Berarti pelakunya adalah seorang Perokok. Kang Owi jelas-jelas merokok barusan—sekarang kita harus kembali menginterogasi Brando!',
  },
];

export const CASE_001_BRANDO_PHASE2_FOLLOWUP_DIALOGS: DialogFrame[] = [
  {
    id: 'brd2-follow-1',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Aha! Pengakuan penutupnya membuktikan satu hal lagi—Brando ternyata seorang Perokok, cocok dengan temuan abu rokok di tubuh korban!',
  },
  {
    id: 'brd2-follow-2',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Bukan cuma itu: Brando juga mengakui bahwa Bambang memang sempat datang melabrak langsung ke Rumah Brando membawa ancaman pengadilan sebelum ditemukan tewas.',
  },
  {
    id: 'brd2-follow-3',
    speakerId: 'ferdy',
    expression: 'neutral',
    text: 'Kita catat ciri Perokok pada berkas Brando—lalu bersiaplah memeriksa TKP baru berikutnya: Rumah Brando!',
  },
];

export const CASE_003_POST_TKP_DIALOGS: DialogFrame[] = [
  {
    id: 'post3-1',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Lihat barang bukti yang kau temukan di Rumah Brando ini—sebuah tongkat bisbol yang sempat disembunyikan di balik semak halaman!',
  },
  {
    id: 'post3-2',
    speakerId: 'ferdy',
    expression: 'alert',
    text: 'Di bagian kepalanya ada noda gelap seperti jejak darah yang berusaha dihapus. Ayo segera kirim tongkat bisbol ini ke Dr. Gheeia di Tab Lab untuk pemeriksaan DNA!',
  },
];

export const CASE_001_ARREST_READY_DIALOGS: DialogFrame[] = [
  {
    id: 'arrest-ready-1',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Hubungan dekat dengan korban, tinggi badan di atas 170 cm, seorang perokok, dan kini golongan darah A+ dari jejak darah di tongkat bisbol...',
  },
  {
    id: 'arrest-ready-2',
    speakerId: 'ferdy',
    expression: 'alert',
    text: 'Sepertinya kita sudah tahu persis siapa pelakunya, Detektif! Semua bukti sudah terkunci rapat—ayo kita langsung tangkap pelakunya sekarang!',
  },
];

export const CASE_001_CONFESSION_DIALOGS: DialogFrame[] = [
  {
    id: 'confess-1',
    speakerId: 'ferdy',
    expression: 'alert',
    text: 'Cukup sampai di sini, Brando! Kau resmi dinyatakan BERSALAH atas pembunuhan Bambang!',
  },
  {
    id: 'confess-2',
    speakerId: 'suspect_brando',
    speakerName: 'Brando',
    speakerRole: 'Pengusaha Saingan',
    expression: 'alert',
    text: 'Apa-apaan ini?! Kalian tidak punya hak menuduh saya sebagai pembunuh! Saya hanya bersaing bisnis dengannya!',
  },
  {
    id: 'confess-3',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Jangan mengelak lagi. Kami menemukan tongkat bisbol berdarah di Rumah Brando lengkap dengan 2 DNA: DNA Bambang dan DNA milikmu yang bergolongan darah A+!',
  },
  {
    id: 'confess-4',
    speakerId: 'suspect_brando',
    speakerName: 'Brando',
    speakerRole: 'Pelaku Pembunuhan',
    expression: 'serious',
    text: '... Sialan! Baik... memang aku yang melakukannya! Kalian puas?!',
  },
  {
    id: 'confess-5',
    speakerId: 'suspect_brando',
    speakerName: 'Brando',
    speakerRole: 'Pelaku Pembunuhan',
    expression: 'alert',
    text: 'Bambang selalu serakah—ia ingin menguasai segalanya sendirian di atas semua orang layaknya sang raja! Proyek lahan sawit yang susah payah kurintis dibatalkan dan direbut seenaknya olehnya!',
  },
  {
    id: 'confess-6',
    speakerId: 'suspect_brando',
    speakerName: 'Brando',
    speakerRole: 'Pelaku Pembunuhan',
    expression: 'serious',
    text: 'Malam itu ia datang ke rumahku membawa berkas hukum dan mengancam akan menghancurkanku. Emosiku meledak... kuraih tongkat bisbol dan kuhantam kepalanya sampai tak bernyawa! Setelah itu jasadnya kubakar di halaman depan rumahku, lalu abunya kubawa kembali dan kutaruh di ruang kerjanya sebagai bukti bahwa sang raja sudah runtuh!',
  },
  {
    id: 'confess-7',
    speakerId: 'suspect_brando',
    speakerName: 'Brando',
    speakerRole: 'Pelaku Pembunuhan',
    expression: 'neutral',
    text: 'Heh... setidaknya akhirnya ada seseorang yang menghentikan keserakahan sang raja itu.',
  },
  {
    id: 'confess-8',
    speakerId: 'ferdy',
    expression: 'serious',
    text: 'Pembunuhan tetap tidak pernah bisa dibenarkan, Brando. Kau akan membusuk di penjara—dan tidak ada satu pun yang pantas duduk di tahta sang raja itu!',
  },
];

export const CASE_001_PROMOTION_DIALOGS: DialogFrame[] = [
  {
    id: 'promo-1',
    speakerId: 'ferdy',
    expression: 'neutral',
    text: 'Kerja luar biasa, Detektif! Di kasus pertamamu saja, kau berhasil membongkar konspirasi pembunuhan berencana Bambang sampai ke akar-akarnya.',
  },
  {
    id: 'promo-2',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Atas ketelitian dan keberanianmu menangkap pelaku, markas resmi menaikkan pangkatmu menjadi Inspektur Polisi!',
  },
  {
    id: 'promo-3',
    speakerId: 'ferdy',
    expression: 'neutral',
    text: 'Mulai sekarang akses penuh Satuan Investigasi telah dibuka untukmu: Sistem Level & XP, Koin Investigasi, Toko Energi, serta 3 Item Taktis untuk persiapan kasus berikutnya yang jauh lebih berat.',
  },
  {
    id: 'promo-4',
    speakerId: 'ferdy',
    expression: 'focused',
    text: 'Kasus kedua dapat segera dibuka hanya dengan menggunakan 2 Bintang. Kumpulkan bintang dari TKP lalu tekan tombol Kasus Berikutnya di papan penyelidikan!',
  },
];
