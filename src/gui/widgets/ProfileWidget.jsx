import React, { useState } from 'react';
import { MapPin, Mail } from 'lucide-react';
import useWindowStore from '../store/useWindowStore.js';
import {
  getProfileSync,
  getSocialsSync,
  getWidgetsDataSync,
} from '../../services/dataService.js';
import styles from '../../styles/gui/Widgets.module.css';

/* Inline brand icons (lucide has deprecated its brand glyphs) */
function GithubIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

const ICONS = {
  Github: <GithubIcon />,
  Linkedin: <LinkedinIcon />,
  Mail: <Mail size={18} aria-hidden="true" />,
};

export default function ProfileWidget() {
  const { openApp } = useWindowStore();
  const profile = getProfileSync();
  const socials = getSocialsSync();
  const cfg = getWidgetsDataSync()?.profile ?? {};
  const [photoFailed, setPhotoFailed] = useState(false);

  const title = cfg.title ?? profile.role;
  const location = cfg.location ?? profile.location;
  const tagline = cfg.tagline ?? profile.tagline;
  const aboutLabel = cfg.aboutLabel ?? 'About Me';
  const iconKeys = cfg.socialIcons ?? ['Github', 'Linkedin', 'Mail'];

  // Keep the order defined in data, only show icons that exist in socials
  const links = iconKeys
    .map((key) => socials.find((s) => s.icon === key))
    .filter(Boolean);

  const initials = (profile.name || '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);

  const openAbout = () => openApp(cfg.appTarget ?? 'about');

  return (
    <div
      className={`${styles.glassCard} ${styles.profileWidget}`}
      title="Open About"
      role="button"
      tabIndex={0}
      onClick={openAbout}
      onKeyDown={(e) => {
        // Only react when the card itself is focused, not its inner links/button
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAbout();
        }
      }}
    >      <div className={styles.profileTop}>
        {photoFailed || !profile.photo ? (
          <div className={styles.profileAvatarFallback}>{initials}</div>
        ) : (
          <img
            src={profile.photo}
            alt={profile.name}
            className={styles.profileAvatar}
            draggable={false}
            onError={() => setPhotoFailed(true)}
          />
        )}

        <div className={styles.profileInfo}>
          <div className={styles.profileName}>{profile.name}</div>
          <div className={styles.profileTitle}>{title}</div>
          <div className={styles.profileLocation}>
            <MapPin size={12} aria-hidden="true" />
            <span>{location}</span>
          </div>
        </div>
      </div>

      <div className={styles.profileTagline}>{tagline}</div>

      <div className={styles.profileFooter}>
        <div className={styles.profileSocials}>
          {links.map((s) => (
            <a
              key={s._id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className={styles.profileSocialLink}
              aria-label={s.label}
              title={s.label}
            >
              {ICONS[s.icon]}
            </a>
          ))}
        </div>

        <button type="button" className={styles.profileAboutBtn}>
          {aboutLabel}
        </button>
      </div>
    </div>
  );
}
