import { PHOTO_META } from './photoMeta.js';

const metaById = new Map(PHOTO_META.map((m) => [m.id, m]));

const GENRE_MAP = {
  architecture: [3, 7, 10, 11, 12, 15, 19, 23, 25, 32, 33, 34, 36, 37, 38, 40, 41, 44],
  street: [4, 16, 20, 26, 31, 35, 39, 42, 43, 45, 46],
  documentary: [1, 2, 53, 54, 55, 56, 57, 58, 59],
  night: [6, 13, 14, 17, 28, 29, 30, 47],
  nature: [8, 22, 48, 49, 50, 51, 52],
  transit: [5, 9, 18, 21, 24, 27],
};

export const PHOTO_GENRES = [
  { id: 'all', label: 'All' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'street', label: 'Street' },
  { id: 'documentary', label: 'Documentary' },
  { id: 'night', label: 'Night' },
  { id: 'nature', label: 'Nature & Macro' },
  { id: 'transit', label: 'Transit' },
];

const genreOf = {};
Object.entries(GENRE_MAP).forEach(([genre, ids]) => {
  ids.forEach((id) => {
    genreOf[id] = genre;
  });
});

const featured = [23, 39, 13, 9, 56, 7, 48, 18, 33, 29, 10, 1, 50, 21, 36, 44];
const rest = Array.from({ length: 59 }, (_, i) => i + 1).filter((id) => !featured.includes(id));

export const pad2 = (n) => String(n).padStart(2, '0');

export const PHOTOS = [...featured, ...rest].map((id) => {
  const nn = pad2(id);
  const meta = metaById.get(id) || { w: 1200, h: 900, blur: '' };
  return {
    id,
    nn,
    genre: genreOf[id] || 'street',
    w: meta.w,
    h: meta.h,
    blur: meta.blur,
    sm: `/assets/photos/sm/${nn}.webp`,
    md: `/assets/photos/md/${nn}.webp`,
    lg: `/assets/photos/lg/${nn}.webp`,
  };
});

export const REEL_IDS = [7, 23, 13, 9, 39, 10, 18, 33, 48, 56, 12, 29];

export const FILM_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'after-movie', label: 'After Movie' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'multimedia', label: 'Multimedia' },
  { id: 'film', label: 'Short Film' },
  { id: 'teaser', label: 'Teaser' },
];

export const FILMS = [
  { id: 'ppg-after-movie', title: 'AFTER MOVIE PPG', description: 'Pembukaan Pembelajaran Pendidikan Profesi Guru', category: 'after-movie', platform: 'YouTube', link: 'https://youtu.be/6sW6yZtTho0?si=4xx-vRcdExSIsKbu' },
  { id: 'wisuda-137', title: 'WISUDA 137 UIN Jakarta', description: 'After Movie Wisuda Ke-137 Day 1 Sesi 1', category: 'after-movie', platform: 'YouTube', link: 'https://youtu.be/4ugZcmGExHw?si=Tqa6UwLK7mJSI-3c' },
  { id: 'ararinda', title: 'Ararinda', description: 'Creative visual storytelling', category: 'film', platform: 'Instagram', link: 'https://www.instagram.com/reel/Cx2NV66BHrx/' },
  { id: 'heaven-sent', title: 'Heaven Sent', description: 'Areeai Official Lyric Video', category: 'multimedia', platform: 'YouTube', link: 'https://youtu.be/Nqjl5XPDQfk?si=Aw5Jz8Ov9Qy7Uo-Q' },
  { id: 'chocodrink-2', title: 'Chocodrink 2', description: 'Product commercial video', category: 'commercial', platform: 'Instagram', link: 'https://www.instagram.com/reel/DTC1os5E3Zt/', vertical: true },
  { id: 'chocodrink-1', title: 'Chocodrink 1', description: 'Product commercial video', category: 'commercial', platform: 'Instagram', link: 'https://www.instagram.com/reel/DSxHn3nE4Xk/', vertical: true },
  { id: 'comprro', title: 'Comprro', description: 'Brand promotional video', category: 'commercial', platform: 'YouTube', link: 'https://youtu.be/Flh7uAudyec' },
  { id: 'film-pendek', title: 'Film Pendek', description: 'Short film collaboration', category: 'film', platform: 'YouTube', link: 'https://youtu.be/R8qBqa0US3o?si=MW8C7j7wjWBB1tsd' },
  { id: 'numb', title: 'Numb', description: 'Creative music video', category: 'multimedia', platform: 'Instagram', link: 'https://www.instagram.com/reel/C9DGg8php3z/' },
  { id: 'podcast-ceritamahasiswa', title: 'Podcast CeritaMahasiswa', description: 'Dakwah Ala Gen Z di Media Sosial', category: 'multimedia', platform: 'YouTube', link: 'https://youtu.be/eaUPvwtbgfM?si=0YKhgSCMEMKApe8Q' },
  { id: 'ramadhan-after-movie', title: 'Ramadhan Series 2025', description: 'After Movie', category: 'after-movie', platform: 'Instagram', link: 'https://www.instagram.com/reel/DHqB3-0Ps4F/' },
  { id: 'fun-run-2025', title: 'Fun Run 2025', description: 'Dies Natalis ke-68 UIN Jakarta', category: 'after-movie', platform: 'YouTube', link: 'https://youtu.be/okuBpK1Kd-w?si=8Yh5S6Hbl65SE2kT' },
  { id: 'ramadhan-teaser', title: 'Ramadhan Series Teaser', description: 'Teaser 2025', category: 'teaser', platform: 'Instagram', link: 'https://www.instagram.com/reel/DGpRvmsv1L5/' },
  { id: 'wisuda-138-teaser', title: 'Teaser Wisuda 138', description: 'Graduation ceremony teaser', category: 'teaser', platform: 'Google Drive', link: 'https://drive.google.com/file/d/1pYZ1Dht1dxYEQ0ixqRhekArznbAt6LeE/view' },
  { id: 'wisuda-139-teaser', title: 'Teaser Wisuda 139', description: 'Graduation ceremony teaser', category: 'teaser', platform: 'Google Drive', link: 'https://drive.google.com/file/d/17TOgsBkom7vO-5kW-12WyYdzZmV1ST4x/view' },
].map((f) => ({
  ...f,
  poster: `/assets/posters/${f.id}.webp`,
  preview: `/assets/previews/${f.id}.mp4`,
  video: `/assets/videos/${f.id}.mp4`,
}));

export const SERVICES = [
  {
    no: '01',
    title: 'Commercial Photography',
    description: 'Product, corporate, and brand imagery that drives sales.',
    preview: '/assets/photos/md/33.webp',
  },
  {
    no: '02',
    title: 'Cinematic Videography',
    description: 'Compelling video content that tells your story with emotion.',
    preview: '/assets/posters/fun-run-2025.webp',
  },
  {
    no: '03',
    title: 'Architectural Photo',
    description: 'Sophisticated documentation of design and spatial relationships.',
    preview: '/assets/photos/md/23.webp',
  },
  {
    no: '04',
    title: 'Creative Direction',
    description: 'End-to-end solutions from concept to final delivery.',
    preview: '/assets/photos/md/39.webp',
  },
];

export const SITE = {
  brand: 'Ilham Bohlam',
  role: 'Visual Storyteller',
  phoneDisplay: '+62 899-8465-084',
  whatsapp: '628998465084',
  email: 'muhammadiff43@gmail.com',
  instagram: 'https://www.instagram.com/ilham_bohlam_/',
  instagramHandle: '@ilham_bohlam_',
};
