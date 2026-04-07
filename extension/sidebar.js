// Kollegio Fit — Sidebar Script
// Receives college data via postMessage from content.js, renders the full UI

(function () {
  'use strict';

  // ─── Circumference for ring (r=60) ──────────────────────────
  const CIRC = 2 * Math.PI * 60; // 376.99

  // ─── Utility ─────────────────────────────────────────────────
  function el(id) { return document.getElementById(id); }

  function setRingOffset(pct) {
    const offset = CIRC * (1 - pct / 100);
    el('kf-ring-fill').style.strokeDashoffset = offset;
  }

  function animateBar(barId, pct, delay = 0) {
    setTimeout(() => {
      el(barId).style.width = pct + '%';
    }, delay);
  }

  function daysColor(days) {
    if (days === null) return '';
    if (days <= 30)  return 'urgent';
    if (days <= 90)  return 'soon';
    return 'ok';
  }

  function daysLabel(days) {
    if (days === null) return '';
    if (days === 0) return 'Today!';
    if (days === 1) return '1 day left';
    return `${days} days left`;
  }

  function statusClass(status) {
    const map = { safety: 'kf-badge-safety', target: 'kf-badge-target', reach: 'kf-badge-reach' };
    return map[status] || 'kf-badge-unknown';
  }

  function statusIcon(status) {
    if (status === 'safety') return '✓ Safety';
    if (status === 'target') return '◎ Target';
    if (status === 'reach')  return '↑ Reach';
    return '— Unknown';
  }

  // ─── Render ──────────────────────────────────────────────────
  function render(college, user, domain, inList, daysUntil) {

    // Header
    el('kf-college-name').textContent = college.name;

    const badge = el('kf-badge');
    badge.className = 'kf-badge ' + statusClass(college.status);
    badge.textContent = statusIcon(college.status);

    el('kf-location-text').textContent = college.location;

    // ── Fit ring ──
    const hasScore = college.fitScore !== null;

    if (hasScore) {
      el('kf-ring-pct').textContent = college.fitScore + '%';

      // Color the ring green for high scores, purple for financial-heavy
      const ringFill = el('kf-ring-fill');
      if (college.fitScore >= 90) ringFill.style.stroke = '#2d6a42';
      else if (college.fitScore >= 75) ringFill.style.stroke = '#2d6a42';
      else ringFill.style.stroke = '#8b5cf6';

      // Animate ring in after paint
      setTimeout(() => setRingOffset(college.fitScore), 200);

      // Sub-score bars
      el('kf-pct-academic').textContent  = college.academic  + '%';
      el('kf-pct-financial').textContent = college.financial + '%';
      el('kf-pct-vibe').textContent      = college.vibe      + '%';

      animateBar('kf-bar-academic',  college.academic,  300);
      animateBar('kf-bar-financial', college.financial, 400);
      animateBar('kf-bar-vibe',      college.vibe,      500);

    } else {
      // No profile data
      el('kf-ring-container').classList.add('kf-ring-unknown');
      el('kf-ring-pct').textContent = 'N/A';
      el('kf-pct-academic').textContent  = '—';
      el('kf-pct-financial').textContent = '—';
      el('kf-pct-vibe').textContent      = '—';
      el('kf-ring-fill').style.stroke = '#d9d4c7';
      setTimeout(() => setRingOffset(0), 200);
    }

    // ── Quick stats ──
    el('kf-acceptance').textContent = college.acceptance;
    el('kf-aid').textContent        = college.avgAid;
    el('kf-setting').textContent    = college.setting;
    el('kf-size').textContent       = college.size;

    // Program chips
    const programs = el('kf-programs');
    programs.innerHTML = '';
    (college.programs || []).slice(0, 4).forEach(p => {
      const chip = document.createElement('span');
      chip.className = 'kf-chip';
      chip.textContent = p;
      programs.appendChild(chip);
    });

    // ── Application checklist ──
    const checklist = el('kf-checklist');
    checklist.innerHTML = '';

    // Essays
    if (college.essays && college.essays.length > 0) {
      const wordCounts = college.essays.map(e => e.words + ' words').join(' + ');
      const essayItem = createCheckItem(
        'essay', '✎',
        `${college.essays.length} Essay${college.essays.length > 1 ? 's' : ''} Required`,
        wordCounts
      );
      checklist.appendChild(essayItem);
    }

    // Test scores
    if (college.testReq && college.testReq !== '—') {
      checklist.appendChild(createCheckItem('test', '◎', 'Test Scores', college.testReq));
    }

    // Deadline
    if (college.deadline) {
      const deadlineDate = new Date(college.deadline);
      const formatted = deadlineDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      const dc = daysColor(daysUntil);
      const dl = daysLabel(daysUntil);
      const sub = daysUntil !== null
        ? `${formatted} <span class="kf-days-badge ${dc}">${dl}</span>`
        : formatted;
      const item = createCheckItem('deadline', '⏱', 'Regular Decision Deadline', '');
      item.querySelector('.kf-check-sub').innerHTML = sub;
      checklist.appendChild(item);
    }

    // ── Profile comparison ──
    const compareRows = el('kf-compare-rows');
    compareRows.innerHTML = '';

    if (hasScore && user) {
      compareRows.appendChild(createCompareRow('GPA', user.gpa, college.avgGPA || '—'));
      compareRows.appendChild(createCompareRow('SAT', user.sat, college.avgSAT || '—'));

      // Major rank row (special)
      const majorRow = document.createElement('div');
      majorRow.className = 'kf-compare-row';
      majorRow.innerHTML = `
        <span class="kf-cmp-label">Major</span>
        <span class="kf-cmp-you">${user.major}</span>
        <span class="kf-cmp-arrow">→</span>
        <span class="kf-cmp-rank">${college.majorRank || '—'}</span>
      `;
      compareRows.appendChild(majorRow);
    } else {
      el('kf-compare-section').style.display = 'none';
    }

    // ── Add to list button ──
    const addBtn = el('kf-add-btn');
    const btnLabel = el('kf-btn-label');

    if (inList) {
      setAdded(addBtn, btnLabel);
    } else {
      addBtn.addEventListener('click', function () {
        // Optimistic UI
        setAdded(addBtn, btnLabel);
        addBtn.classList.add('pop');
        setTimeout(() => addBtn.classList.remove('pop'), 300);
        // Notify content.js
        window.parent.postMessage({ source: 'kf_sidebar', type: 'KF_ADD_LIST' }, '*');
      });
    }

    // Show content, hide loading
    el('kf-loading').style.display = 'none';
    el('kf-content').style.display = 'block';
  }

  // ─── Helper: check list item ─────────────────────────────────
  function createCheckItem(type, icon, label, sub) {
    const div = document.createElement('div');
    div.className = 'kf-check-item';
    div.innerHTML = `
      <div class="kf-check-icon ${type}">${icon}</div>
      <div>
        <div class="kf-check-label">${label}</div>
        <div class="kf-check-sub">${sub}</div>
      </div>
    `;
    return div;
  }

  // ─── Helper: compare row ─────────────────────────────────────
  function createCompareRow(label, yours, theirs) {
    const div = document.createElement('div');
    div.className = 'kf-compare-row';
    div.innerHTML = `
      <span class="kf-cmp-label">${label}</span>
      <span class="kf-cmp-you">${yours}</span>
      <span class="kf-cmp-arrow">vs</span>
      <span class="kf-cmp-school">${theirs}</span>
    `;
    return div;
  }

  // ─── Helper: set added state ─────────────────────────────────
  function setAdded(btn, label) {
    btn.classList.add('added');
    label.textContent = '✓ Saved to Kollegio';
    btn.style.background = '#255a38';
    btn.removeEventListener('click', () => {});
    btn.disabled = false; // keep clickable visually
    btn.onclick = null;
  }

  // ─── Close / minimize ────────────────────────────────────────
  el('kf-close').addEventListener('click', () => {
    window.parent.postMessage({ source: 'kf_sidebar', type: 'KF_COLLAPSE' }, '*');
  });

  // ─── Listen for init data from content.js ───────────────────
  window.addEventListener('message', (event) => {
    if (!event.data || event.data.type !== 'KF_INIT') return;
    const { college, user, domain, inList, daysUntil } = event.data;

    // Show college in the header immediately — no "Loading..." during analysis
    el('kf-college-name').textContent = college.name;
    const badge = el('kf-badge');
    badge.className = 'kf-badge ' + statusClass(college.status);
    badge.textContent = statusIcon(college.status);
    el('kf-location-text').textContent = college.location;

    // Personalise the loading copy
    const loadingTitle = el('kf-loading-title');
    const loadingSub   = el('kf-loading-sub');
    if (loadingTitle) loadingTitle.textContent = `Analyzing your fit…`;
    if (loadingSub)   loadingSub.textContent   = `Matching your profile to ${college.short || college.name}`;

    // Simulate analysis — render full content after 1.5 s
    setTimeout(() => {
      render(college, user, domain, inList, daysUntil);
    }, 1500);
  });

})();
