import { AVATARS, getAvatar } from '../data/avatars.js';

export function Avatar({ value, className = '' }) {
  const avatar = getAvatar(value);
  return <img className={`learner-avatar ${className}`} src={`${import.meta.env.BASE_URL}${avatar.path}`} alt="" aria-hidden="true" width="256" height="256" decoding="async" />;
}

export function AvatarPicker({ value, onChange }) {
  const selected = getAvatar(value).id;
  return <div className="avatar-grid">{AVATARS.map(({ id, label }) =>
    <button type="button" key={id} aria-label={`${label} avatar`} aria-pressed={selected === id} className={selected === id ? 'selected' : ''} onClick={() => onChange(id)}>
      <Avatar value={id} />
    </button>,
  )}</div>;
}
