import React from 'react';
import { ChevronRight } from 'lucide-react';
import useWindowStore from '../store/useWindowStore.js';
import { getProjectsSync } from '../../services/dataService.js';
import { getSkillIcon } from '../apps/SkillIcons.jsx';
import styles from '../../styles/gui/Widgets.module.css';

const MAX_PROJECTS = 3; // rows shown in the widget
const MAX_TAGS = 2;     // stack chips per row

export default function ProjectsWidget() {
  const { openApp } = useWindowStore();
  const projects = (getProjectsSync() ?? []).slice(0, MAX_PROJECTS);

  function openAll() {
    openApp('projects');
  }

  function openProject(projectId) {
    openApp('projects');
    // On a fresh open the Projects window mounts after this call,
    // so wait a moment before sending the "select project" event.
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent('portfolio:openProject', { detail: { projectId } })
      );
    }, 60);
  }

  return (
    <div className={`${styles.glassCard} ${styles.projectsWidget}`}>
      <div className={styles.projectsHeader}>
        <span className={styles.projectsTitle}>Featured Projects</span>
        <button type="button" className={styles.projectsViewAll} onClick={openAll}>
          View all
          <ChevronRight size={13} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.projectsList}>
        {projects.map((p) => {
          const Icon = getSkillIcon(p.stack?.[0]);
          return (
            <div
              key={p._id}
              className={styles.projectRow}
              role="button"
              tabIndex={0}
              title={`Open ${p.name}`}
              onClick={() => openProject(p._id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openProject(p._id);
                }
              }}
            >
              <div className={styles.projectIconTile}>
                {p.logo ? (
                  <img src={p.logo} alt="" className={styles.projectLogo} draggable={false} />
                ) : (
                  <Icon />
                )}
              </div>

              <div className={styles.projectBody}>
                <div className={styles.projectNameRow}>
                  <span className={styles.projectName}>{p.name}</span>
                  {(p.stack ?? []).slice(0, MAX_TAGS).map((tech) => (
                    <span key={tech} className={styles.projectTag}>{tech}</span>
                  ))}
                </div>
                <div className={styles.projectDesc}>{p.subtitle}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
