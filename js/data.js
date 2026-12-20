/**
 * Portfolio Data Configuration — Ilham Bohlam
 * Semua materi (59 foto & 15 video) tetap dipertahankan utuh.
 * Kamu bisa ubah tag `genre` per foto kapan saja di sini tanpa menyentuh HTML.
 */

const PHOTO_GENRES = [
  { id: 'all', label: 'All Genres' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'event', label: 'Event & Stage' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'street', label: 'Street & Candid' },
];

// Default genre distribution across the 59 existing photos (easy to customize later)
const GENRE_CYCLE = ['portrait', 'architecture', 'event', 'commercial', 'street'];

const PHOTO_ITEMS = Array.from({ length: 59 }, (_, idx) => {
  const num = idx + 1;
  const genre = GENRE_CYCLE[idx % GENRE_CYCLE.length];
  return {
    id: num,
    title: `Frame #${String(num).padStart(2, '0')}`,
    genre,
    thumb: `images/portfolio/thumbs/photo (${num}).webp`,
    full: `images/portfolio/photo (${num}).webp`,
  };
});

const VIDEO_CATEGORIES = [
  { id: 'all', label: 'All Reels' },
  { id: 'after-movie', label: 'After Movie' },
  { id: 'commercial', label: 'Commercial & Brand' },
  { id: 'music-film', label: 'Music & Short Film' },
  { id: 'teaser-podcast', label: 'Teaser & Podcast' },
];

const VIDEO_ITEMS = [
  {
    id: 'after-movie-ppg',
    title: 'AFTER MOVIE PPG',
    description: 'Pembukaan Pembelajaran Pendidikan Profesi Guru',
    category: 'after-movie',
    platform: 'YouTube',
    src: 'videos/AFTER MOVIE Pembukaan Pembelajaran Pendidikan Profesi Guru (PPG).mp4',
    poster: 'videos/posters/AFTER MOVIE Pembukaan Pembelajaran Pendidikan Profesi Guru (PPG).webp',
    link: 'https://youtu.be/6sW6yZtTho0?si=4xx-vRcdExSIsKbu',
  },
  {
    id: 'wisuda-137',
    title: 'WISUDA 137 UIN Jakarta',
    description: 'After Movie Wisuda Ke-137 Day 1 Sesi 1',
    category: 'after-movie',
    platform: 'YouTube',
    src: 'videos/AFTER MOVIE WISUDA KE-137 DAY 1 SESI 1  UIN SYARIF HIDAYATULLAH JAKARTA.mp4',
    poster: 'videos/posters/AFTER MOVIE WISUDA KE-137 DAY 1 SESI 1  UIN SYARIF HIDAYATULLAH JAKARTA.webp',
    link: 'https://youtu.be/4ugZcmGExHw?si=Tqa6UwLK7mJSI-3c',
  },
  {
    id: 'ararinda',
    title: 'Ararinda',
    description: 'Creative visual storytelling',
    category: 'music-film',
    platform: 'Instagram',
    src: 'videos/Ararinda..mp4',
    poster: 'videos/posters/Ararinda..webp',
    link: 'https://www.instagram.com/reel/Cx2NV66BHrx/',
  },
  {
    id: 'heaven-sent',
    title: 'Heaven Sent',
    description: 'Areeai Official Lyric Video',
    category: 'music-film',
    platform: 'YouTube',
    src: 'videos/Areeai - Heaven Sent (Official Lyric Video).mp4',
    poster: 'videos/posters/Areeai - Heaven Sent (Official Lyric Video).webp',
    link: 'https://youtu.be/Nqjl5XPDQfk?si=Aw5Jz8Ov9Qy7Uo-Q',
  },
  {
    id: 'chocodrink-2',
    title: 'Chocodrink 2',
    description: 'Product commercial video',
    category: 'commercial',
    platform: 'Instagram',
    src: 'videos/Chocodrink 2.mp4',
    poster: 'videos/posters/Chocodrink 2.webp',
    link: 'https://www.instagram.com/reel/Cx2NV66BHrx/',
  },
  {
    id: 'chocodrink-1',
    title: 'Chocodrink 1',
    description: 'Product commercial video',
    category: 'commercial',
    platform: 'Instagram',
    src: 'videos/chocodrink 1.mp4',
    poster: 'videos/posters/chocodrink 1.webp',
    link: 'https://www.instagram.com/reel/DSxHn3nE4Xk/',
  },
  {
    id: 'comprro',
    title: 'Comprro',
    description: 'Brand promotional video',
    category: 'commercial',
    platform: 'YouTube',
    src: 'videos/Comprro.mp4',
    poster: 'videos/posters/Comprro.webp',
    link: 'https://youtu.be/Flh7uAudyec',
  },
  {
    id: 'film-pendek',
    title: 'Film Pendek',
    description: 'Short film collaboration',
    category: 'music-film',
    platform: 'YouTube',
    src: 'videos/FILM PENDEKMOHAMAD SYAFIQ SATRIOMUHAMMAD ILHAM F.FSMAN 78 JAKARTAJAKARTA BARATDKI JAKARTA.mp4',
    poster: 'videos/posters/FILM PENDEKMOHAMAD SYAFIQ SATRIOMUHAMMAD ILHAM F.FSMAN 78 JAKARTAJAKARTA BARATDKI JAKARTA.webp',
    link: 'https://youtu.be/R8qBqa0US3o?si=MW8C7j7wjWBB1tsd',
  },
  {
    id: 'numb',
    title: 'Numb',
    description: 'Creative music video',
    category: 'music-film',
    platform: 'Instagram',
    src: 'videos/Numb.mp4',
    poster: 'videos/posters/Numb.webp',
    link: 'https://www.instagram.com/reel/C9DGg8php3z/',
  },
  {
    id: 'podcast-ceritamahasiswa',
    title: 'Podcast CeritaMahasiswa',
    description: 'Dakwah Ala Gen Z di Media Sosial',
    category: 'teaser-podcast',
    platform: 'YouTube',
    src: 'videos/Podcast CeritaMahasiswa _ Dakwah Ala Gen Z di Media Sosial.mp4',
    poster: 'videos/posters/Podcast CeritaMahasiswa _ Dakwah Ala Gen Z di Media Sosial.webp',
    link: 'https://youtu.be/eaUPvwtbgfM?si=0YKhgSCMEMKApe8Q',
  },
  {
    id: 'ramadhan-after-movie',
    title: 'Ramadhan Series 2025',
    description: 'After Movie',
    category: 'after-movie',
    platform: 'Instagram',
    src: 'videos/RAMADHAN SERIES 2025 AFTER MOVIE.mp4',
    poster: 'videos/posters/RAMADHAN SERIES 2025 AFTER MOVIE.webp',
    link: 'https://www.instagram.com/reel/DHqB3-0Ps4F/',
  },
  {
    id: 'fun-run-2025',
    title: 'Fun Run 2025',
    description: 'Dies Natalis ke-68 UIN Jakarta',
    category: 'after-movie',
    platform: 'YouTube',
    src: 'videos/Semarak Dies Natalis ke-68, UIN Jakarta Gelar Fun Run 2025.mp4',
    poster: 'videos/posters/Semarak Dies Natalis ke-68, UIN Jakarta Gelar Fun Run 2025.webp',
    link: 'https://youtu.be/okuBpK1Kd-w?si=8Yh5S6Hbl65SE2kT',
  },
  {
    id: 'ramadhan-teaser',
    title: 'Ramadhan Series Teaser',
    description: 'Teaser 2025',
    category: 'teaser-podcast',
    platform: 'Instagram',
    src: 'videos/TEASER RAMADHAN SERIES 2025 .mp4',
    poster: 'videos/posters/TEASER RAMADHAN SERIES 2025 .webp',
    link: 'https://www.instagram.com/reel/DGpRvmsv1L5/',
  },
  {
    id: 'wisuda-138',
    title: 'Teaser Wisuda 138',
    description: 'Graduation ceremony teaser',
    category: 'teaser-podcast',
    platform: 'Google Drive',
    src: 'videos/Teaser grad si 138.mp4',
    poster: 'videos/posters/Teaser grad si 138.webp',
    link: 'https://drive.google.com/file/d/1pYZ1Dht1dxYEQ0ixqRhekArznbAt6LeE/view',
  },
  {
    id: 'wisuda-139',
    title: 'Teaser Wisuda 139',
    description: 'Graduation ceremony teaser',
    category: 'teaser-podcast',
    platform: 'Google Drive',
    src: 'videos/teaser grad 139 6.mp4',
    poster: 'videos/posters/teaser grad 139 6.webp',
    link: 'https://drive.google.com/file/d/17TOgsBkom7vO-5kW-12WyYdzZmV1ST4x/view',
  },
];

window.PORTFOLIO_DATA = {
  PHOTO_GENRES,
  PHOTO_ITEMS,
  VIDEO_CATEGORIES,
  VIDEO_ITEMS,
  WHATSAPP_NUMBER: '628998465084',
};
