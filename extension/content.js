// Kollegio Fit — Content Script
// Detects college pages, injects sidebar iframe, manages minimize/expand state

(function () {
  'use strict';

  // ─── Guard: only inject once ────────────────────────────────
  if (document.getElementById('__kf_host__')) return;

  // ─── College Database ────────────────────────────────────────
  const COLLEGES = {
    'mit.edu': {
      name: 'Massachusetts Institute of Technology',
      short: 'MIT',
      location: 'Cambridge, MA',
      setting: 'Urban',
      size: '11,574',
      fitScore: 84,
      academic: 91,
      financial: 72,
      vibe: 89,
      acceptance: '4.7%',
      avgAid: '$24,700/yr',
      pctAid: '72%',
      programs: ['Computer Science', 'Engineering', 'Physics', 'Math'],
      status: 'reach',
      essays: [
        { name: 'Why MIT + Activities', words: 250 },
        { name: 'Community Background', words: 200 },
      ],
      testReq: 'SAT 1510–1580 or ACT 34–36',
      avgGPA: '4.17 (weighted)',
      avgSAT: '1510–1580',
      majorRank: '#1 in Computer Science',
      deadline: '2026-01-01',
    },
    'harvard.edu': {
      name: 'Harvard University',
      short: 'Harvard',
      location: 'Cambridge, MA',
      setting: 'Urban',
      size: '23,731',
      fitScore: 78,
      academic: 85,
      financial: 68,
      vibe: 81,
      acceptance: '3.4%',
      avgAid: '$55,000/yr',
      pctAid: '55%',
      programs: ['Economics', 'Political Science', 'Biology', 'CS'],
      status: 'reach',
      essays: [
        { name: 'Common App Essay', words: 650 },
        { name: 'Harvard Supplement', words: 150 },
        { name: 'Activity Essay', words: 150 },
      ],
      testReq: 'SAT 1580+ or ACT 35+',
      avgGPA: '4.18 (weighted)',
      avgSAT: '1580–1600',
      majorRank: '#3 in Computer Science',
      deadline: '2026-01-01',
    },
    'stanford.edu': {
      name: 'Stanford University',
      short: 'Stanford',
      location: 'Stanford, CA',
      setting: 'Suburban',
      size: '17,249',
      fitScore: 82,
      academic: 88,
      financial: 76,
      vibe: 82,
      acceptance: '3.9%',
      avgAid: '$62,000/yr',
      pctAid: '70%',
      programs: ['Computer Science', 'Engineering', 'Humanities', 'Business'],
      status: 'reach',
      essays: [
        { name: 'Intellectual Vitality', words: 250 },
        { name: 'What Matters to You', words: 250 },
        { name: 'Stanford Community', words: 250 },
      ],
      testReq: 'SAT 1500+ or ACT 34+',
      avgGPA: '3.96 (unweighted)',
      avgSAT: '1500–1570',
      majorRank: '#1 in Computer Science',
      deadline: '2026-01-02',
    },
    'uchicago.edu': {
      name: 'University of Chicago',
      short: 'UChicago',
      location: 'Chicago, IL',
      setting: 'Urban',
      size: '17,002',
      fitScore: 88,
      academic: 94,
      financial: 81,
      vibe: 89,
      acceptance: '6.2%',
      avgAid: '$52,000/yr',
      pctAid: '62%',
      programs: ['Economics', 'Philosophy', 'Mathematics', 'Statistics'],
      status: 'reach',
      essays: [
        { name: 'UChicago Extended Essay', words: 650 },
        { name: 'Why UChicago', words: 250 },
      ],
      testReq: 'SAT 1530–1580 or ACT 34+',
      avgGPA: '4.17 (weighted)',
      avgSAT: '1530–1580',
      majorRank: '#1 in Economics',
      deadline: '2026-01-03',
    },
    'nyu.edu': {
      name: 'New York University',
      short: 'NYU',
      location: 'New York, NY',
      setting: 'Urban',
      size: '58,227',
      fitScore: 91,
      academic: 87,
      financial: 88,
      vibe: 98,
      acceptance: '12.8%',
      avgAid: '$31,000/yr',
      pctAid: '58%',
      programs: ['Film & TV', 'Business', 'Liberal Arts', 'CS'],
      status: 'target',
      essays: [
        { name: 'Why NYU + School', words: 400 },
        { name: 'Common App Essay', words: 650 },
      ],
      testReq: 'SAT 1350–1530 or ACT 31–34',
      avgGPA: '3.7 (unweighted)',
      avgSAT: '1350–1530',
      majorRank: '#6 in Film & Media',
      deadline: '2026-01-01',
    },
    'byu.edu': {
      name: 'Brigham Young University',
      short: 'BYU',
      location: 'Provo, UT',
      setting: 'Suburban',
      size: '35,407',
      fitScore: 100,
      academic: 100,
      financial: 100,
      vibe: 100,
      acceptance: '67.2%',
      avgAid: '$20,900/yr',
      pctAid: '45%',
      programs: ['Business', 'Education', 'Engineering', 'Life Sciences'],
      status: 'safety',
      essays: [
        { name: 'Personal Statement', words: 650 },
      ],
      testReq: 'SAT 1230+ or ACT 27+',
      avgGPA: '3.83 (unweighted)',
      avgSAT: '1230–1420',
      majorRank: '#15 in Accounting',
      deadline: '2026-02-01',
    },
    'umich.edu': {
      name: 'University of Michigan',
      short: 'UMich',
      location: 'Ann Arbor, MI',
      setting: 'College Town',
      size: '48,090',
      fitScore: 86,
      academic: 89,
      financial: 79,
      vibe: 90,
      acceptance: '17.7%',
      avgAid: '$22,000/yr',
      pctAid: '66%',
      programs: ['Engineering', 'Business', 'Computer Science', 'Law'],
      status: 'target',
      essays: [
        { name: 'Why Michigan Essay', words: 550 },
        { name: 'Short Essays (x3)', words: 100 },
      ],
      testReq: 'SAT 1360–1530 or ACT 32–35',
      avgGPA: '3.9 (unweighted)',
      avgSAT: '1360–1530',
      majorRank: '#4 in Computer Science Engineering',
      deadline: '2026-02-01',
    },
    'gatech.edu': {
      name: 'Georgia Institute of Technology',
      short: 'Georgia Tech',
      location: 'Atlanta, GA',
      setting: 'Urban',
      size: '45,044',
      fitScore: 89,
      academic: 95,
      financial: 84,
      vibe: 88,
      acceptance: '17%',
      avgAid: '$18,500/yr',
      pctAid: '60%',
      programs: ['Computer Science', 'Engineering', 'Business', 'Architecture'],
      status: 'target',
      essays: [
        { name: 'Why Georgia Tech', words: 300 },
        { name: 'Major Interest Essay', words: 300 },
      ],
      testReq: 'SAT 1390–1540 or ACT 32–35',
      avgGPA: '4.0 (weighted)',
      avgSAT: '1390–1540',
      majorRank: '#5 in Computer Science',
      deadline: '2026-01-01',
    },
    'ucla.edu': {
      name: 'University of California, Los Angeles',
      short: 'UCLA',
      location: 'Los Angeles, CA',
      setting: 'Urban',
      size: '47,310',
      fitScore: 83,
      academic: 86,
      financial: 80,
      vibe: 83,
      acceptance: '9%',
      avgAid: '$24,700/yr',
      pctAid: '55%',
      programs: ['Political Science', 'Psychology', 'CS', 'Film'],
      status: 'reach',
      essays: [
        { name: 'Personal Insight Questions (x4)', words: 350 },
      ],
      testReq: 'SAT 1290–1510 or ACT 29–35',
      avgGPA: '4.15 (weighted)',
      avgSAT: '1290–1510',
      majorRank: '#8 in Computer Science',
      deadline: '2025-11-30',
    },
    'cmu.edu': {
      name: 'Carnegie Mellon University',
      short: 'CMU',
      location: 'Pittsburgh, PA',
      setting: 'Urban',
      size: '16,016',
      fitScore: 87,
      academic: 96,
      financial: 74,
      vibe: 91,
      acceptance: '11%',
      avgAid: '$42,000/yr',
      pctAid: '53%',
      programs: ['Computer Science', 'Engineering', 'Drama', 'Design'],
      status: 'reach',
      essays: [
        { name: 'Why CMU', words: 300 },
        { name: 'Short Supplementals (x2)', words: 150 },
      ],
      testReq: 'SAT 1500–1570 or ACT 34–36',
      avgGPA: '3.93 (unweighted)',
      avgSAT: '1500–1570',
      majorRank: '#1 in AI / Machine Learning',
      deadline: '2026-01-01',
    },
  };

  // ─── Mock user profile ───────────────────────────────────────
  const USER = {
    name: 'Alex',
    gpa: '3.8',
    sat: '1420',
    major: 'Computer Science',
    setting: 'Urban',
    aidNeed: 'High',
    savedList: ['harvard.edu', 'nyu.edu', 'byu.edu'],
  };

  // ─── Detect college from current URL ─────────────────────────
  function detectCollege() {
    const hostname = window.location.hostname.replace('www.', '');

    // Direct .edu match
    for (const domain of Object.keys(COLLEGES)) {
      if (hostname === domain || hostname.endsWith('.' + domain)) {
        return { domain, data: COLLEGES[domain] };
      }
    }

    // Google search — look for college in query
    if (hostname.includes('google.com') || hostname.includes('bing.com')) {
      const q = (new URLSearchParams(window.location.search).get('q') || '').toLowerCase();
      for (const [domain, data] of Object.entries(COLLEGES)) {
        if (
          q.includes(data.name.toLowerCase()) ||
          q.includes(data.short.toLowerCase()) ||
          q.includes(domain.split('.')[0])
        ) {
          return { domain, data };
        }
      }
    }

    // Generic .edu
    if (hostname.endsWith('.edu')) {
      const rawName = document.title.split(/[-–|]/)[0].trim();
      return {
        domain: hostname,
        data: {
          name: rawName || hostname,
          short: hostname.split('.')[0].toUpperCase(),
          location: 'United States',
          setting: 'Campus',
          size: 'Unknown',
          fitScore: null, // null = no profile data
          academic: null,
          financial: null,
          vibe: null,
          acceptance: '—',
          avgAid: '—',
          pctAid: '—',
          programs: [],
          status: 'unknown',
          essays: [],
          testReq: '—',
          avgGPA: '—',
          avgSAT: '—',
          majorRank: '—',
          deadline: null,
        },
      };
    }

    return null;
  }

  // ─── Calculate days until deadline ──────────────────────────
  function daysUntil(dateStr) {
    if (!dateStr) return null;
    const deadline = new Date(dateStr);
    const now = new Date();
    const diff = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }

  // ─── Inject the sidebar ──────────────────────────────────────
  function inject(collegeInfo) {
    const { domain, data } = collegeInfo;
    const inList = USER.savedList.includes(domain);
    const days = daysUntil(data.deadline);

    // ── Full-viewport layer — immune to page transforms ──
    // Some pages (e.g. harvard.edu) apply CSS transforms to ancestors which
    // hijacks position:fixed away from the viewport. Wrapping in a fixed
    // full-screen layer that's appended to <html> solves this permanently.
    const layer = document.createElement('div');
    layer.id = '__kf_layer__';
    Object.assign(layer.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100vw',
      height: '100vh',
      pointerEvents: 'none',   // layer itself is click-through
      zIndex: '2147483647',
      overflow: 'hidden',
    });

    // ── Iframe — compact floating card, hidden by default ──
    const frame = document.createElement('iframe');
    frame.id = '__kf_host__';
    frame.src = chrome.runtime.getURL('sidebar.html');
    frame.setAttribute('aria-label', 'Kollegio Fit panel');
    Object.assign(frame.style, {
      position: 'absolute',
      top: '50%',
      right: '0',
      width: '360px',
      height: '480px',
      border: 'none',
      pointerEvents: 'auto',
      boxShadow: '-6px 0 40px rgba(0,0,0,0.28), 0 0 0 1px rgba(0,0,0,0.08)',
      transform: 'translateY(-50%) translateX(110%)',  // hidden: fully off right edge
      transition: 'transform 0.38s cubic-bezier(0.4, 0, 0.2, 1)',
      borderRadius: '14px 0 0 14px',
      overflow: 'hidden',
      display: 'none',  // also hidden via display until first expand
    });

    layer.appendChild(frame);
    document.documentElement.appendChild(layer);

    // ── Side trigger tab — compact square card, visible by default ──
    const tab = document.createElement('div');
    tab.id = '__kf_tab__';
    const scoreLabel = data.fitScore !== null
      ? `<div style="font-size:17px;font-weight:900;color:#4db87a;font-family:Inter,system-ui,sans-serif;letter-spacing:-0.04em;line-height:1;">${data.fitScore}%</div>`
      : `<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.35);font-family:Inter,system-ui,sans-serif;">—</div>`;
    tab.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
        <div style="width:30px;height:30px;border-radius:8px;background:rgba(77,184,122,0.12);display:flex;align-items:center;justify-content:center;">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <line x1="8" y1="1.5" x2="8" y2="14.5" stroke="#4db87a" stroke-width="2" stroke-linecap="round"/>
            <line x1="1.5" y1="8" x2="14.5" y2="8" stroke="#4db87a" stroke-width="2" stroke-linecap="round"/>
            <line x1="3.2" y1="3.2" x2="12.8" y2="12.8" stroke="#4db87a" stroke-width="2" stroke-linecap="round"/>
            <line x1="12.8" y1="3.2" x2="3.2" y2="12.8" stroke="#4db87a" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        ${scoreLabel}
        <div style="font-size:7.5px;font-weight:700;color:rgba(255,255,255,0.32);font-family:Inter,system-ui,sans-serif;letter-spacing:0.1em;text-transform:uppercase;text-align:center;line-height:1.3;">CHECK<br>FIT</div>
      </div>
    `;
    Object.assign(tab.style, {
      position: 'absolute',
      right: '0',
      top: '50%',
      transform: 'translateY(-50%)',
      width: '58px',
      height: '86px',
      background: '#1a2b1e',
      borderRadius: '14px 0 0 14px',
      display: 'flex',          // VISIBLE by default
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: '2147483646',
      cursor: 'pointer',
      pointerEvents: 'auto',
      boxShadow: '-4px 0 24px rgba(0,0,0,0.32)',
      transition: 'opacity 0.2s, transform 0.2s',
      opacity: '1',
      border: '1px solid rgba(77,184,122,0.14)',
      borderRight: 'none',
    });
    // Hover: nudge left slightly to hint it's interactive
    tab.addEventListener('mouseenter', () => {
      tab.style.transform = 'translateY(-50%) translateX(-3px)';
      tab.style.boxShadow = '-6px 0 28px rgba(0,0,0,0.38)';
    });
    tab.addEventListener('mouseleave', () => {
      tab.style.transform = 'translateY(-50%) translateX(0)';
      tab.style.boxShadow = '-4px 0 24px rgba(0,0,0,0.32)';
    });
    layer.appendChild(tab);

    // ── State helpers ──
    let expanded = false;

    function expand() {
      frame.style.display = 'block';
      // Use double rAF so display:block is painted before transform transition fires
      requestAnimationFrame(() => requestAnimationFrame(() => {
        frame.style.transform = 'translateY(-50%) translateX(0)';
      }));
      tab.style.opacity = '0';
      tab.style.pointerEvents = 'none';
      expanded = true;
    }

    function collapse() {
      frame.style.transform = 'translateY(-50%) translateX(110%)';
      tab.style.opacity = '1';
      tab.style.pointerEvents = 'auto';
      expanded = false;
      // Hide from DOM after slide-out finishes
      setTimeout(() => { if (!expanded) frame.style.display = 'none'; }, 420);
    }

    // ── Send data once iframe loads ──
    frame.addEventListener('load', () => {
      setTimeout(() => {
        frame.contentWindow.postMessage(
          {
            type: 'KF_INIT',
            college: data,
            user: USER,
            domain,
            inList,
            daysUntil: days,
          },
          '*'
        );
        // Set icon badge
        chrome.runtime.sendMessage({ type: 'SET_BADGE', score: data.fitScore });
      }, 100);
    });

    // ── Listen for messages from sidebar ──
    window.addEventListener('message', (e) => {
      if (!e.data || e.data.source !== 'kf_sidebar') return;
      if (e.data.type === 'KF_COLLAPSE') collapse();
      if (e.data.type === 'KF_ADD_LIST') {
        if (!USER.savedList.includes(domain)) {
          USER.savedList.push(domain);
        }
      }
    });

    // ── Tab click to expand ──
    // Starts collapsed — user must click the side tab to open
    tab.addEventListener('click', expand);
  }

  // ─── Main ────────────────────────────────────────────────────
  const college = detectCollege();
  if (college) inject(college);
})();
