import { assetUrl } from '../utils/assetUrl';

export const STICKER_CATEGORIES = [
  { id: 'hearts', label: 'Hearts', icon: 'Heart' },
  { id: 'stars', label: 'Stars', icon: 'Star' },
  { id: 'flowers', label: 'Flowers', icon: 'Flower2' },
  { id: 'ribbons', label: 'Ribbons', icon: 'Ribbon' },
  { id: 'cute-animals', label: 'Cute Animals', icon: 'Cat' },
  { id: 'emoji', label: 'Emoji', icon: 'Smile' },
  { id: 'sparkles', label: 'Sparkles', icon: 'Sparkles' },
  { id: 'birthday', label: 'Birthday', icon: 'Cake' },
  { id: 'graduation', label: 'Graduation', icon: 'GraduationCap' },
  { id: 'friendship', label: 'Friendship', icon: 'Users' },
  { id: 'love', label: 'Love', icon: 'HeartHandshake' },
  { id: 'bandung-edition', label: 'Bandung Edition', icon: 'MapPin' },
];

const RAW_STICKERS = [
  // Hearts
  { id: 'heart-pink', name: 'Soft Pink Heart', category: 'hearts', path: '/stickers/heart-pink.svg' },
  { id: 'heart-double', name: 'Double Hearts', category: 'hearts', path: '/stickers/heart-double.svg' },
  { id: 'heart-wing', name: 'Winged Heart', category: 'hearts', path: '/stickers/heart-wing.svg' },
  { id: 'heart-pixel', name: 'Pixel Heart', category: 'hearts', path: '/stickers/heart-pixel.svg' },

  // Stars
  { id: 'star-pastel', name: 'Pastel Star', category: 'stars', path: '/stickers/star-pastel.svg' },
  { id: 'star-happy', name: 'Happy Star', category: 'stars', path: '/stickers/star-happy.svg' },
  { id: 'star-shooting', name: 'Shooting Star', category: 'stars', path: '/stickers/star-shooting.svg' },
  { id: 'star-cluster', name: 'Star Cluster', category: 'stars', path: '/stickers/star-cluster.svg' },

  // Flowers
  { id: 'flower-daisy', name: 'White Daisy', category: 'flowers', path: '/stickers/flower-daisy.svg' },
  { id: 'flower-tulip', name: 'Pink Tulip', category: 'flowers', path: '/stickers/flower-tulip.svg' },
  { id: 'flower-cherry', name: 'Sakura Blossom', category: 'flowers', path: '/stickers/flower-cherry.svg' },
  { id: 'flower-clover', name: 'Lucky Clover', category: 'flowers', path: '/stickers/flower-clover.svg' },

  // Ribbons
  { id: 'ribbon-pink', name: 'Coquette Bow', category: 'ribbons', path: '/stickers/ribbon-pink.svg' },
  { id: 'ribbon-blue', name: 'Sky Blue Bow', category: 'ribbons', path: '/stickers/ribbon-blue.svg' },
  { id: 'ribbon-lace', name: 'Lace Ribbon', category: 'ribbons', path: '/stickers/ribbon-lace.svg' },
  { id: 'ribbon-pearl', name: 'Pearl Bow', category: 'ribbons', path: '/stickers/ribbon-pearl.svg' },

  // Cute Animals
  { id: 'animal-bunny', name: 'Mochi Bunny', category: 'cute-animals', path: '/stickers/animal-bunny.svg' },
  { id: 'animal-bear', name: 'Butter Bear', category: 'cute-animals', path: '/stickers/animal-bear.svg' },
  { id: 'animal-cat', name: 'Cream Kitty', category: 'cute-animals', path: '/stickers/animal-cat.svg' },
  { id: 'animal-chick', name: 'Sunny Chick', category: 'cute-animals', path: '/stickers/animal-chick.svg' },

  // Emoji
  { id: 'emoji-blush', name: 'Blushing Smile', category: 'emoji', path: '/stickers/emoji-blush.svg' },
  { id: 'emoji-wink', name: 'Playful Wink', category: 'emoji', path: '/stickers/emoji-wink.svg' },
  { id: 'emoji-kiss', name: 'Heart Kiss', category: 'emoji', path: '/stickers/emoji-kiss.svg' },
  { id: 'emoji-cool', name: 'Retro Shades', category: 'emoji', path: '/stickers/emoji-cool.svg' },

  // Sparkles
  { id: 'sparkle-trio', name: 'Sparkle Trio', category: 'sparkles', path: '/stickers/sparkle-trio.svg' },
  { id: 'sparkle-diamond', name: 'Twinkle Diamond', category: 'sparkles', path: '/stickers/sparkle-diamond.svg' },
  { id: 'sparkle-aura', name: 'Dreamy Aura', category: 'sparkles', path: '/stickers/sparkle-aura.svg' },
  { id: 'sparkle-cloud', name: 'Starry Cloud', category: 'sparkles', path: '/stickers/sparkle-cloud.svg' },

  // Birthday
  { id: 'bday-cake', name: 'Strawberry Cake', category: 'birthday', path: '/stickers/bday-cake.svg' },
  { id: 'bday-balloon', name: 'Pastel Balloons', category: 'birthday', path: '/stickers/bday-balloon.svg' },
  { id: 'bday-hat', name: 'Party Hat', category: 'birthday', path: '/stickers/bday-hat.svg' },
  { id: 'bday-badge', name: 'HBD Badge', category: 'birthday', path: '/stickers/bday-badge.svg' },

  // Graduation
  { id: 'grad-cap', name: 'Grad Cap', category: 'graduation', path: '/stickers/grad-cap.svg' },
  { id: 'grad-scroll', name: 'Diploma Scroll', category: 'graduation', path: '/stickers/grad-scroll.svg' },
  { id: 'grad-medal', name: 'Gold Star Medal', category: 'graduation', path: '/stickers/grad-medal.svg' },
  { id: 'grad-badge', name: 'Congrats Grad', category: 'graduation', path: '/stickers/grad-badge.svg' },

  // Friendship
  { id: 'friend-bff', name: 'BFF Heart', category: 'friendship', path: '/stickers/friend-bff.svg' },
  { id: 'friend-peace', name: 'Peace Sign', category: 'friendship', path: '/stickers/friend-peace.svg' },
  { id: 'friend-ticket', name: 'Bestie Ticket', category: 'friendship', path: '/stickers/friend-ticket.svg' },
  { id: 'friend-highfive', name: 'Sparkle Hands', category: 'friendship', path: '/stickers/friend-highfive.svg' },

  // Love
  { id: 'love-letter', name: 'Love Letter', category: 'love', path: '/stickers/love-letter.svg' },
  { id: 'love-xoxo', name: 'XOXO Stamp', category: 'love', path: '/stickers/love-xoxo.svg' },
  { id: 'love-ring', name: 'Sweet Ring', category: 'love', path: '/stickers/love-ring.svg' },
  { id: 'love-cupid', name: 'Love Arrow', category: 'love', path: '/stickers/love-cupid.svg' },

  // Bandung Edition
  { id: 'bdg-margaasih', name: 'Margaasih Stamp', category: 'bandung-edition', path: '/stickers/bdg-margaasih.svg' },
  { id: 'bdg-sate', name: 'Bandung Vibes', category: 'bandung-edition', path: '/stickers/bdg-vibes.svg' },
  { id: 'bdg-gedungsate', name: 'Gedung Sate Cute', category: 'bandung-edition', path: '/stickers/bdg-gedungsate.svg' },
  { id: 'bdg-flower', name: 'Kota Kembang', category: 'bandung-edition', path: '/stickers/bdg-flower.svg' },
  { id: 'bdg-scooter', name: 'Bandung Scooter', category: 'bandung-edition', path: '/stickers/bdg-scooter.svg' },
];

export const STICKERS = RAW_STICKERS.map((s) => ({
  ...s,
  src: assetUrl(s.path),
}));
