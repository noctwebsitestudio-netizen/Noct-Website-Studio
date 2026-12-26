/**
 * NOCT WEBSITES - Portfolio Component & Interactive Modal
 */

import { projects } from '../data/projects.js';

export function renderPortfolioGrid(containerId, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const { limit = null, filter = 'all' } = options;

  let filteredProjects = projects;
  if (filter !== 'all') {
    filteredProjects = projects.filter(p => p.category.toLowerCase().includes(filter.toLowerCase()));
  }

  const list = limit ? filteredProjects.slice(0, limit) : filteredProjects;

  if (list.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--color-text-muted);">
        No projects match this category filter.
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(project => `
    <article class="card card-interactive project-card" data-project-id="${project.id}">
      <!-- Project Mockup Header Preview -->
      <div class="project-card-visual" style="
        height: 190px;
        background: radial-gradient(circle at 50% 30%, rgba(37, 99, 235, 0.18), #090E1B);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: var(--radius-sm);
        margin: -1rem -1rem 1.5rem -1rem;
        padding: 1.25rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        overflow: hidden;
      ">
        <div style="display: flex; justify-content: space-between; align-items: center; z-index: 1;">
          <span class="badge badge-concept">${project.badge}</span>
          <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-text-dim);">DEMO CONCEPT</span>
        </div>

        <!-- Stylized UI Wireframe Graphic -->
        <div style="
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid rgba(37, 99, 235, 0.3);
          border-radius: 6px;
          padding: 0.75rem;
          box-shadow: 0 10px 25px rgba(0,0,0,0.5);
          z-index: 1;
        ">
          <div style="display: flex; gap: 4px; margin-bottom: 6px;">
            <div style="width: 6px; height: 6px; border-radius: 50%; background: #EF4444;"></div>
            <div style="width: 6px; height: 6px; border-radius: 50%; background: #F59E0B;"></div>
            <div style="width: 6px; height: 6px; border-radius: 50%; background: #10B981;"></div>
          </div>
          <div style="height: 8px; width: 60%; background: #FFFFFF; border-radius: 2px; margin-bottom: 6px;"></div>
          <div style="height: 6px; width: 40%; background: rgba(255,255,255,0.3); border-radius: 2px;"></div>
        </div>

        <div style="
          position: absolute;
          bottom: -20px;
          right: -20px;
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: radial-gradient(circle, ${project.previewStyle.accentColor} 0%, transparent 70%);
          opacity: 0.2;
          pointer-events: none;
        "></div>
      </div>

      <div style="font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-primary-light); margin-bottom: 0.5rem;">
        ${project.category}
      </div>

      <h3 class="card-title" style="font-size: 1.25rem;">
        ${project.title}
      </h3>

      <p class="card-desc" style="font-size: 0.9rem; line-height: 1.6; margin-bottom: 1.25rem;">
        ${project.summary}
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 1.5rem;">
        ${project.technologies.slice(0, 3).map(tech => `
          <span style="font-size: 0.75rem; color: var(--color-text-dim); background: rgba(255,255,255,0.04); padding: 0.2rem 0.5rem; border-radius: 4px; border: 1px solid rgba(255,255,255,0.06);">
            ${tech}
          </span>
        `).join('')}
      </div>

      <div class="card-footer">
        <button type="button" class="btn btn-sm btn-secondary view-project-btn" data-project-id="${project.id}">
          View Concept Details &rarr;
        </button>
      </div>
    </article>
  `).join('');

  // Attach modal listeners
  initProjectModalListeners(container);
}

function initProjectModalListeners(container) {
  const buttons = container.querySelectorAll('.view-project-btn, .project-card');
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Don't trigger if clicking child link
      if (e.target.tagName === 'A') return;
      const id = btn.getAttribute('data-project-id');
      const project = projects.find(p => p.id === id);
      if (project) {
        openProjectModal(project);
      }
    });
  });
}

export function openProjectModal(project) {
  let modalEl = document.getElementById('project-modal');
  if (!modalEl) {
    modalEl = document.createElement('div');
    modalEl.id = 'project-modal';
    modalEl.className = 'modal-backdrop';
    document.body.appendChild(modalEl);
  }

  modalEl.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-labelledby="modal-project-title" aria-modal="true">
      <div class="modal-header">
        <div>
          <span class="badge badge-concept" style="margin-bottom: 0.35rem;">${project.badge}</span>
          <h3 id="modal-project-title" style="font-size: 1.4rem;">${project.title}</h3>
        </div>
        <button class="modal-close-btn" id="modal-close-btn" aria-label="Close dialog">&times;</button>
      </div>

      <div class="modal-body">
        <div style="
          background: #090E1B;
          border: 1px solid rgba(37, 99, 235, 0.3);
          border-radius: var(--radius-md);
          padding: 1.75rem;
          margin-bottom: 1.5rem;
          position: relative;
        ">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--color-primary-light);">
              CATEGORY: ${project.category.toUpperCase()}
            </span>
            <span style="font-size: 0.75rem; color: var(--color-text-dim);">DEMONSTRATION SPECIFICATION</span>
          </div>

          <p style="color: var(--color-text-light); font-size: 1rem; line-height: 1.7; margin-bottom: 1.25rem;">
            ${project.description}
          </p>

          <h4 style="font-size: 0.95rem; color: var(--color-text-main); margin-bottom: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em;">
            Included Concept Deliverables:
          </h4>
          <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.5rem;">
            ${project.deliverables.map(item => `
              <li style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; color: var(--color-text-muted);">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.5">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                ${item}
              </li>
            `).join('')}
          </ul>

          <h4 style="font-size: 0.95rem; color: var(--color-text-main); margin-bottom: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em;">
            Technology & Standards:
          </h4>
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
            ${project.technologies.map(t => `
              <span style="font-size: 0.8rem; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--color-border); padding: 0.3rem 0.75rem; border-radius: var(--radius-sm); color: var(--color-text-light);">
                ${t}
              </span>
            `).join('')}
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: gap; gap: 1rem;">
          <a href="start-project.html" class="btn btn-primary">
            Request a Website Like This &rarr;
          </a>
          <button type="button" class="btn btn-secondary" id="modal-dismiss-btn">
            Close Preview
          </button>
        </div>
      </div>
    </div>
  `;

  modalEl.classList.add('active');
  document.body.style.overflow = 'hidden';

  const closeBtn = document.getElementById('modal-close-btn');
  const dismissBtn = document.getElementById('modal-dismiss-btn');

  const closeModal = () => {
    modalEl.classList.remove('active');
    document.body.style.overflow = '';
  };

  closeBtn?.addEventListener('click', closeModal);
  dismissBtn?.addEventListener('click', closeModal);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeModal();
  });

  const onKey = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', onKey);
    }
  };
  document.addEventListener('keydown', onKey);
}
