import type {
  ClueItem,
  EvidenceItem,
  EvidenceResultSequence,
  PerpetratorTraitItem,
} from '../../../types/game';

export const CASE_001_EVIDENCE: EvidenceItem[] = [
  {
    id: 'ev_mayat',
    storyKey: 'mayat_korban',
    sceneId: 'tkp-1',
    name: 'Mayat',
    description: 'Sisa jenazah korban yang hangus terbakar di sudut ruang kerja.',
    labSpecialistId: 'tear',
    labRouteName: 'Lab Otopsi — Dr. Tear .TA',
    starCost: 1,
    clueId: 'clue_1',
    iconKey: 'mayat',
  },
  {
    id: 'ev_cctv',
    storyKey: 'modul_cctv_rusak',
    sceneId: 'tkp-1',
    name: 'CCTV',
    description: 'Kamera CCTV yang terpasang di langit-langit ruang kerja dekat jendela besar.',
    labSpecialistId: 'lissio',
    labRouteName: 'Lab Digital — Lissio',
    starCost: 1,
    clueId: 'clue_3',
    iconKey: 'cctv',
  },
  {
    id: 'ev_dokumen',
    storyKey: 'tumpukkan_dokumen',
    sceneId: 'tkp-1',
    name: 'Tumpukkan Dokumen',
    description: 'Berkas dokumen kerja milik korban yang ditemukan di dekat meja.',
    labSpecialistId: 'ferdy',
    labRouteName: 'Pemeriksaan Berkas — Ferdy Irwan',
    starCost: 1,
    clueId: 'clue_2',
    iconKey: 'tumpukkan_dokumen',
  },
  {
    id: 'ev_koper',
    storyKey: 'koper_sawit',
    sceneId: 'tkp-2',
    name: 'Koper',
    description: 'Koper terkunci yang ditemukan di teras pondok kayu di Lahan Sawit.',
    labSpecialistId: 'ferdy',
    labRouteName: 'Pemeriksaan Koper — Ferdy Irwan',
    starCost: 1,
    clueId: 'clue_4',
    iconKey: 'koper',
  },
  {
    id: 'ev_robekkan_kertas',
    storyKey: 'robekkan_kertas_sawit',
    name: 'Tumpukkan Robekkan Kertas',
    description: 'Potongan kertas yang ditemukan tersimpan tersembunyi di dasar koper Kang Owi.',
    labSpecialistId: 'gheeia',
    labRouteName: 'Rekonstruksi Forensik — Dr. Gheeia',
    starCost: 1,
    clueId: 'clue_5',
    iconKey: 'tumpukkan_robekkan_kertas',
  },
  {
    id: 'ev_tongkat_bisbol',
    storyKey: 'tongkat_bisbol',
    sceneId: 'tkp-3',
    name: 'Tongkat Bisbol',
    description: 'Tongkat bisbol bernoda darah yang ditemukan di halaman Rumah Brando.',
    labSpecialistId: 'gheeia',
    labRouteName: 'Forensik Darah & DNA — Dr. Gheeia',
    starCost: 1,
    clueId: 'clue_6',
    iconKey: 'tkp3_pukulan_baseball',
  },
];

export const CASE_001_CLUES: ClueItem[] = [
  {
    id: 'clue_1',
    title: 'Bambang · Senjata Benda Tumpul',
    summary:
      'Korban bernama Bambang; dipukul dengan benda tumpul hingga tengkoraknya retak sebelum dibakar cairan kimia.',
    detail:
      'Kesimpulan otopsi: mayat adalah Bambang dan senjata pembunuhan adalah benda tumpul. Kemungkinan pelaku memiliki hubungan dekat dengan korban.',
    discoveredBy: 'tear',
  },
  {
    id: 'clue_2',
    title: 'Konflik Lahan Sawit & Suap',
    summary:
      'Dokumen mengungkap nama Kang Owi (pemilik lahan sawit) dan Brando (pengusaha saingan Bambang).',
    detail:
      'Bambang memergoki Kang Owi disuap Brando agar memihak Brando dalam jual beli lahan sawit dan saham. Bambang hendak membawa kasus ini ke ranah hukum namun keburu dibunuh.',
    discoveredBy: 'ferdy',
  },
  {
    id: 'clue_3',
    title: 'Sosok Tinggi > 170 cm di CCTV',
    summary:
      'Rekaman memperlihatkan orang berbadan tinggi masuk menaruh abu mayat.',
    detail:
      'Dari hasil analisis CCTV, pelaku diperkirakan memiliki tinggi badan di atas 170 cm saat meletakkan sisa abu korban.',
    discoveredBy: 'lissio',
  },
  {
    id: 'clue_4',
    title: 'Perjanjian Sawit & Lahan Ilegal',
    summary:
      'Koper berisi surat perjanjian Kang Owi–Bambang, tumpukkan robekkan kertas, dan bukti lahan sawit ilegal.',
    detail:
      'Dokumen larangan pembukaan lahan diabaikan Kang Owi sehingga lahannya ilegal dan berpotensi denda besar—senjata kuat untuk memojokkan Kang Owi.',
    discoveredBy: 'ferdy',
  },
  {
    id: 'clue_5',
    title: 'Kontrak Lama Atas Nama Brando',
    summary:
      'Rekonstruksi robekkan kertas mengungkap surat perjanjian identik yang awalnya tertulis atas nama Brando.',
    detail:
      'Isi klausul robekkan kertas sama persis dengan perjanjian Bambang, membuktikan perjanjian lama dengan Brando pernah dibatalkan secara sepihak.',
    discoveredBy: 'gheeia',
  },
  {
    id: 'clue_6',
    title: '2 DNA & Golongan Darah A+ Pelaku',
    summary:
      'Jejak darah pada tongkat bisbol mengandung DNA Bambang dan DNA pelaku bergolongan darah A+.',
    detail:
      'Hasil uji forensik menunjukkan ada 2 DNA pada jejak darah di tongkat bisbol: satu milik korban (Bambang) dan satu lagi milik pelaku yang bergolongan darah A+.',
    discoveredBy: 'gheeia',
  },
];

export const CASE_001_PERPETRATOR_TRAITS: PerpetratorTraitItem[] = [
  {
    id: 'trait_relation',
    unlockedByEvidenceId: 'ev_mayat',
    iconKey: 'relation',
    label: 'Hubungan Dekat',
    detail:
      'Pelaku diduga merupakan seseorang yang memiliki hubungan dekat dengan korban (Bambang).',
  },
  {
    id: 'trait_height',
    unlockedByEvidenceId: 'ev_cctv',
    iconKey: 'height',
    label: 'Tinggi > 170 cm',
    detail:
      'Pelaku memiliki tinggi badan di atas 170 cm berdasarkan skala rekaman CCTV.',
  },
  {
    id: 'trait_smoker',
    unlockedByEvidenceId: 'ev_robekkan_kertas',
    unlockedByFlag: 'smokerClueUnlocked',
    iconKey: 'smoker',
    label: 'Perokok',
    detail:
      'Otopsi ulang menemukan partikel abu rokok asing tercampur pada abu jasad korban.',
  },
  {
    id: 'trait_blood_a',
    unlockedByEvidenceId: 'ev_tongkat_bisbol',
    iconKey: 'blood_a',
    label: 'Gol. Darah A+',
    detail:
      'Sampel jejak darah pelaku pada tongkat bisbol dipastikan bergolongan darah A+.',
  },
];

export const CASE_001_EVIDENCE_RESULTS: Record<string, EvidenceResultSequence> = {
  ev_mayat: {
    dialogs: [
      {
        id: 'mayat-d1',
        speakerId: 'ferdy',
        expression: 'neutral',
        text: 'Detektif, kenalkan ini Dr. Tear .TA, dokter spesialis otopsi di satuan kita yang baru saja selesai memeriksa sisa jenazah dari ruang kerja.',
      },
      {
        id: 'mayat-d2',
        speakerId: 'tear',
        expression: 'focused',
        text: 'Salam kenal, Detektif baru. Dari hasil pemeriksaan forensik, identitas korban dipastikan bernama Bambang.',
      },
      {
        id: 'mayat-d3',
        speakerId: 'tear',
        expression: 'serious',
        text: 'Tubuh Bambang dibakar menggunakan cairan kimia yang mudah terbakar. Namun ia tidak tewas karena api—terdapat retakan fatal di bagian tengkoraknya.',
      },
      {
        id: 'mayat-d4',
        speakerId: 'tear',
        expression: 'focused',
        text: 'Jadi menurut hasil otopsi, korban dibunuh dengan cara dipukul benda tumpul, lalu mayatnya dibakar untuk menghapus jejak. Kesimpulannya: mayat adalah Bambang, dan senjata pembunuhannya adalah benda tumpul.',
      },
      {
        id: 'mayat-d5',
        speakerId: 'ferdy',
        expression: 'serious',
        text: 'Dipukul benda tumpul lalu dibakar di ruang kerjanya sendiri... cara pelaku memperlakukan korban mengarah pada satu dugaan: pelakunya kemungkinan memiliki hubungan dekat dengan Bambang.',
      },
      {
        id: 'mayat-d6',
        speakerId: 'suspect_sutardi',
        speakerName: 'Sutardi',
        speakerRole: 'Pria Tak Dikenal',
        expression: 'alert',
        text: 'Pak! Tolong tegakkan keadilan! Saya tidak rela saudara saya mati dibakar secara kejam begitu saja!',
      },
      {
        id: 'mayat-d7',
        speakerId: 'ferdy',
        expression: 'alert',
        text: 'Tenang dulu, Pak. Bisa jelaskan siapa Anda dan apa hubungan Anda dengan korban?',
      },
      {
        id: 'mayat-d8',
        speakerId: 'suspect_sutardi',
        speakerName: 'Sutardi',
        speakerRole: 'Adik Korban',
        expression: 'serious',
        text: 'Nama saya Sutardi, Pak... saya adik kandung Bambang. Saya cuma minta pelaku pembunuhan kakak saya segera ditangkap!',
      },
      {
        id: 'mayat-d9',
        speakerId: 'ferdy',
        expression: 'focused',
        text: 'Kami turut berduka, Pak Sutardi. Tenanglah, satuan kami berjanji akan mengusut kasus ini sampai pelakunya benar-benar ditemukan.',
      },
      {
        id: 'mayat-d10',
        speakerId: 'suspect_sutardi',
        speakerName: 'Sutardi',
        speakerRole: 'Adik Korban',
        expression: 'neutral',
        text: 'Baik, Pak... saya percaya kepada kalian. Tolong selesaikan kasus ini secepatnya.',
      },
    ],
    modals: [
      {
        id: 'modal-mayat-pelaku',
        photoType: 'victim_bambang',
        title: 'Bambang',
        subtitle: 'Korban',
        ctaLabel: 'Lanjutkan',
        icons: [],
      },
      {
        id: 'modal-mayat-sutardi',
        photoType: 'suspect_sutardi',
        title: 'Sutardi',
        subtitle: 'Tersangka Baru',
        ctaLabel: 'Kembali ke Papan',
        icons: [],
      },
    ],
  },
  ev_cctv: {
    dialogs: [
      {
        id: 'cctv-d1',
        speakerId: 'ferdy',
        expression: 'neutral',
        text: 'Detektif, perkenalkan ini Lissio, ahli IT sekaligus pemeriksa teknologi di tim kita yang memulihkan rekaman dari ruang kerja.',
      },
      {
        id: 'cctv-d2',
        speakerId: 'lissio',
        expression: 'focused',
        text: 'Halo, Detektif baru! Setelah saya pulihkan fragmen video CCTV ruang kerja, terlihat jelas ada seseorang yang berbadan tinggi masuk ke ruangan.',
      },
      {
        id: 'cctv-d3',
        speakerId: 'lissio',
        expression: 'serious',
        text: 'Sosok itu menaruh abu mayat di ruang kerja sebelum bergegas meninggalkan ruangan.',
      },
      {
        id: 'cctv-d4',
        speakerId: 'ferdy',
        expression: 'focused',
        text: 'Dari perbandingan skala pintu dan meja di rekaman itu, pelaku memiliki tinggi badan di atas 170 cm. Mari kita catat ciri baru ini!',
      },
    ],
    modals: [
      {
        id: 'modal-cctv-trait',
        photoType: 'evidence_cctv',
        title: 'Ciri Pelaku Baru',
        subtitle: 'Hasil Analisis Rekaman CCTV',
        ctaLabel: 'Kembali ke Papan',
        icons: [
          {
            id: 'c-hgt',
            iconKey: 'height',
            label: 'Pelaku memiliki tinggi badan > 170 cm',
            detail:
              'Berdasarkan skala pintu dan meja di rekaman CCTV ruang kerja, pelaku bertinggi di atas 170 cm.',
          },
        ],
      },
    ],
  },
  ev_dokumen: {
    dialogs: [
      {
        id: 'dok-d1',
        speakerId: 'ferdy',
        expression: 'focused',
        text: 'Saya sudah meninjau hasil pemeriksaan tumpukkan dokumen yang kau temukan di ruang kerja Bambang. Isinya membuka motif besar!',
      },
      {
        id: 'dok-d2',
        speakerId: 'ferdy',
        expression: 'serious',
        text: 'Di dalam berkas tercatat dua nama penting: Kang Owi sebagai pemilik lahan sawit, dan Brando sebagai pengusaha saingan bisnis Bambang.',
      },
      {
        id: 'dok-d3',
        speakerId: 'ferdy',
        expression: 'focused',
        text: 'Awalnya Bambang bekerja sama dengan Kang Owi untuk membeli lahan sawitnya agar bisa mengalahkan Brando dalam proses jual beli saham.',
      },
      {
        id: 'dok-d4',
        speakerId: 'ferdy',
        expression: 'alert',
        text: 'Namun Bambang memergoki bahwa Kang Owi disuap oleh Brando agar Brando bisa menjadi pembeli pertama lahan sawit itu dan Kang Owi lebih memihak kepada Brando.',
      },
      {
        id: 'dok-d5',
        speakerId: 'ferdy',
        expression: 'serious',
        text: 'Karena kecurangan itu, Bambang hendak membawa hal ini ke ranah hukum—tetapi ia keburu dibunuh. Sekarang Kang Owi dan Brando resmi masuk daftar tersangka baru!',
      },
    ],
    modals: [
      {
        id: 'modal-dok-owi',
        photoType: 'suspect_kang_owi',
        title: 'Kang Owi',
        subtitle: 'Tersangka Baru',
        ctaLabel: 'Lanjutkan',
        icons: [],
      },
      {
        id: 'modal-dok-brando',
        photoType: 'suspect_brando',
        title: 'Brando',
        subtitle: 'Tersangka Baru',
        ctaLabel: 'Kembali ke Papan',
        icons: [],
      },
    ],
  },
  ev_koper: {
    dialogs: [
      {
        id: 'koper-d1',
        speakerId: 'ferdy',
        expression: 'focused',
        text: 'Koper dari lahan sawit itu berhasil kita buka. Di dalamnya terdapat surat perjanjian resmi yang ditandatangani langsung oleh Kang Owi dan juga Bambang!',
      },
      {
        id: 'koper-d2',
        speakerId: 'ferdy',
        expression: 'serious',
        text: 'Anehnya, di dasar koper juga terselip tumpukkan robekkan kertas yang sengaja disobek kecil-kecil. Kita harus segera memeriksa dan menyusun robekkan kertas itu di Lab.',
      },
      {
        id: 'koper-d3',
        speakerId: 'ferdy',
        expression: 'alert',
        text: 'Dan lihat dokumen resmi ini—ada surat larangan dan perintah tegas untuk tidak membuka lahan di wilayah itu, tetapi Kang Owi menghiraukannya dan tetap menanam sawit!',
      },
      {
        id: 'koper-d4',
        speakerId: 'ferdy',
        expression: 'focused',
        text: 'Artinya status lahan sawit milik Kang Owi termasuk ilegal dan berpotensi kena denda sangat besar! Ini kartu as yang sempurna untuk memojokkan Kang Owi saat interogasi nanti.',
      },
    ],
    modals: [
      {
        id: 'modal-koper-robekkan',
        photoType: 'evidence_robekkan',
        title: 'Tumpukkan Robekkan Kertas',
        subtitle: 'Barang Bukti Baru Ditemukan',
        ctaLabel: 'Kembali ke Papan',
        icons: [
          {
            id: 'ic-ilegal',
            iconKey: 'law',
            label: 'Lahan Sawit Ilegal (Potensi Denda)',
            detail:
              'Kang Owi mengabaikan larangan pembukaan lahan—bukti kuat untuk menekan Kang Owi.',
          },
        ],
      },
    ],
  },
  ev_robekkan_kertas: {
    dialogs: [
      {
        id: 'robek-d1',
        speakerId: 'ferdy',
        expression: 'neutral',
        text: 'Detektif, perkenalkan Dr. Gheeia, ahli forensik kimia dan dokumen kita yang baru saja selesai merekonstruksi tumpukkan robekkan kertas dari dalam koper.',
      },
      {
        id: 'robek-d2',
        speakerId: 'gheeia',
        expression: 'focused',
        text: 'Senang bekerja sama denganmu, Detektif baru! Setelah setiap potongan kertas kutempel ulang dengan teliti, hasilnya cukup mengejutkan.',
      },
      {
        id: 'robek-d3',
        speakerId: 'gheeia',
        expression: 'serious',
        text: 'Isi robekkan kertas ini identik kata demi kata dengan surat perjanjian milik Bambang... tetapi kontrak ini dulunya dibuat resmi atas nama Brando sebelum dibatalkan dan dirobek!',
      },
      {
        id: 'robek-d4',
        speakerId: 'ferdy',
        expression: 'alert',
        text: 'Bukti ini kian memperjelas betapa kuatnya motif Brando dan kebohongan Kang Owi. Ayo segera temui dan tekan Kang Owi dengan bukti lahan sawit ilegal kita!',
      },
    ],
    modals: [
      {
        id: 'modal-robekkan-done',
        photoType: 'evidence_robekkan',
        title: 'Kontrak Lama Brando',
        subtitle: 'Rekonstruksi Kertas Selesai',
        ctaLabel: 'Temui Kang Owi',
        icons: [
          {
            id: 'ic-brando-contract',
            iconKey: 'business',
            label: 'Perjanjian Awal Atas Nama Brando',
            detail:
              'Membuktikan Kang Owi pernah membatalkan kontrak Brando demi tawaran Bambang.',
          },
        ],
      },
    ],
  },
  ev_tongkat_bisbol: {
    dialogs: [
      {
        id: 'tongkat-d1',
        speakerId: 'gheeia',
        expression: 'focused',
        text: 'Detektif dan Pak Ferdy, saya sudah mengekstrak jejak darah kering yang menempel di ujung tongkat bisbol dari Rumah Brando.',
      },
      {
        id: 'tongkat-d2',
        speakerId: 'gheeia',
        expression: 'serious',
        text: 'Hasil analisis laboratorium cukup mengejutkan: di bercak darah itu terdapat dua profil DNA yang berbeda!',
      },
      {
        id: 'tongkat-d3',
        speakerId: 'gheeia',
        expression: 'focused',
        text: 'Satu DNA dipastikan milik korban kita, Bambang—membuktikan tongkat bisbol inilah senjata benda tumpul yang meretakkan tengkoraknya.',
      },
      {
        id: 'tongkat-d4',
        speakerId: 'gheeia',
        expression: 'alert',
        text: 'Sedangkan DNA kedua berasal dari luka kecil pelaku saat perkelahian terjadi. Dari sampel darah kedua itu, terkonfirmasi bahwa pelaku memiliki golongan darah A+!',
      },
      {
        id: 'tongkat-d5',
        speakerId: 'ferdy',
        expression: 'focused',
        text: 'Bukti kunci yang menyatukan semuanya! Catat ciri Golongan Darah A+ pada berkas pelaku—sekarang mari lihat hasil akhirnya.',
      },
    ],
    modals: [
      {
        id: 'modal-tongkat-blood',
        photoType: 'evidence_tongkat',
        title: 'Golongan Darah A+',
        subtitle: 'Hasil Uji Forensik Darah & DNA',
        ctaLabel: 'Lanjutkan',
        icons: [
          {
            id: 'ic-blood-a',
            iconKey: 'blood_a',
            label: 'Pelaku Bergolongan Darah A+',
            detail:
              'Ditemukan 2 DNA pada tongkat bisbol: DNA Bambang dan DNA pelaku dengan golongan darah A+.',
          },
        ],
      },
    ],
  },
};
