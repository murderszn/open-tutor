// Row-major order: avatars-1.jpeg first, then avatars-2.jpeg.
const names = [
  'Neon headphones', 'Star artist', 'Friendly robot', 'Emerald visor',
  'Violet scholar', 'Crimson gamer', 'Cat headphones', 'Midnight ninja',
  'Pastel skater', 'Silver beanie', 'Galaxy elf', 'Neon shades',
  'Cosmic astronaut', 'Golden star', 'Blue explorer', 'Hologram hoodie',
  'Curly star', 'Fox headset', 'Tech glasses', 'Cyber panda',
  'Rainbow headset', 'Little dragon', 'Braided explorer', 'Neon fox',
  'Desert explorer', 'Koala friend', 'Violet waves', 'Robot bunny',
  'Curly visor', 'Cosmic cat', 'Rainbow locs', 'Pilot penguin',
];

export const AVATARS = names.map((label, index) => {
  const id = `avatar-${String(index + 1).padStart(2, '0')}`;
  return Object.freeze({ id, label, path: `assets/avatars/${id}.webp` });
});
export const PROFILE_AVATARS = AVATARS.map(({ id, label }) => [id, label]);
export const DEFAULT_AVATAR = AVATARS[0].id;
const byId = new Map(AVATARS.map(avatar => [avatar.id, avatar]));
// Preserve old saved profiles and backups; resolve their artwork for display.
const legacy = new Map([
  ['🦊', 'avatar-18'], ['🐼', 'avatar-20'], ['🦁', 'avatar-24'],
  ['🐸', 'avatar-22'], ['🦉', 'avatar-32'], ['🐙', 'avatar-03'],
]);
export function getAvatar(value) {
  return byId.get(value) || byId.get(legacy.get(value)) || byId.get(DEFAULT_AVATAR);
}
