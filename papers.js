(() => {
  'use strict';

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function external(label, url) {
    const a = el('a', '', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function authors(markup) {
    const line = el('p', 'rec-authors');
    markup.replace(/<\/?strong>/g, '').split(/,\s*/).forEach((author, i) => {
      if (i) line.append(', ');
      const name = author.replace(/\*$/, '');
      const part = el('span');
      part.append(name === 'Han Hu' ? el('strong', '', name) : name);
      if (author.endsWith('*')) part.append(el('sup', '', '*'));
      line.append(part);
    });
    return line;
  }

  function publication(paper) {
    const row = el('article', 'rec-paper');
    const citation = el('div', 'rec-cite');
    const heading = el('h4', 'rec-title');
    const primary = paper.links.find(([label]) => label === 'Paper') || paper.links[0];
    heading.append(external(paper.title, primary[1]));
    citation.append(heading, authors(paper.authors));
    const links = el('div', 'rec-links');
    for (const [label, url] of paper.links) {
      const a = external(label, url);
      a.setAttribute('aria-label', label + ' for ' + paper.title);
      links.append(a);
    }
    row.append(el('p', 'rec-venue', paper.venue), citation, links);
    return row;
  }

  let resize, refitFonts;
  window.renderRecords = function renderRecords() {
    resize?.disconnect();
    if (refitFonts) document.fonts.removeEventListener('loadingdone', refitFonts);
    const root = document.getElementById('records');
    const groups = window.HAN_PAPERS;
    const library = el('section', 'rec-library');
    const bar = el('div', 'rec-bar');
    const title = el('h2', '', 'Publications');
    const list = el('div', 'rec-list');
    const select = el('select', 'rec-filter');
    const count = groups.reduce((sum, group) => sum + group.items.length, 0);
    const shortNames = ['Generation & video', 'Audio-visual learning', 'AI for Science'];

    title.id = 'rec-heading';
    library.setAttribute('aria-labelledby', title.id);
    list.id = 'rec-catalogue';
    select.setAttribute('aria-label', 'Filter publications by topic');
    select.setAttribute('aria-controls', list.id);
    select.add(new Option('All ' + count + ' papers', 'all'));
    bar.append(title, el('p', 'rec-equal', '* Equal contribution'), select);

    groups.forEach(({ label, items }, index) => {
      const section = el('section', 'rec-group');
      section.id = 'pubs' + index;
      section.append(el('h3', '', label));
      for (const paper of items) section.append(publication(paper));
      if (index === 2) {
        const review = el('p', 'rec-review');
        review.append(el('strong', '', 'AI for Science'), 'Manuscript under review');
        section.append(review);
      }
      select.add(new Option(shortNames[index] || label, section.id));
      list.append(section);
    });
    const pager = el('div', 'rec-pager');
    const previous = el('button', 'rec-prev', 'Previous');
    const next = el('button', 'rec-next', 'Next');
    const status = el('span', 'rec-status');
    pager.setAttribute('role', 'group');
    pager.setAttribute('aria-label', 'Publication pages');
    for (const button of [previous, next]) {
      button.type = 'button';
      button.setAttribute('aria-controls', list.id);
    }
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    pager.append(previous, status, next);
    pager.hidden = true;
    library.append(bar, list, pager);
    root.replaceChildren(library);

    const entries = [...list.querySelectorAll('.rec-paper')];
    const sections = [...list.children];
    let pages = [];
    let current = 0;

    function display(rows) {
      for (const row of entries) row.hidden = !rows.includes(row);
      for (const section of sections) section.hidden = !rows.some(row => row.parentNode === section);
    }

    function turn(index) {
      if (index < 0 || index >= pages.length) return;
      current = index;
      const rows = pages[index];
      display(rows);
      previous.disabled = index === 0;
      next.disabled = index === pages.length - 1;
      status.textContent = 'Page ' + (index + 1) + ' of ' + pages.length;
      list.scrollTop = 0;
      list.classList.toggle('rec-scroll', rows.length === 1 && list.scrollHeight > list.clientHeight);
    }

    function fitIndex() {
      library.classList.add('rec-fitted');
      library.style.setProperty('--rec-extra', '0px');
      const last = sections[sections.length - 1];
      function remaining(scale) {
        library.style.setProperty('--rec-scale', scale);
        return list.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom;
      }
      // Measure the final row rather than scrollHeight, which includes unused space.
      let low = 0;
      let high = 1;
      if (remaining(low) < 0) return;
      if (remaining(high) >= 1) low = high;
      else for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        if (remaining(mid) >= 1) low = mid;
        else high = mid;
      }
      // A title wrapping onto a second line may leave room between size steps.
      const extra = Math.min(16, Math.max(0, remaining(low) - 1) / (2 * entries.length));
      library.style.setProperty('--rec-extra', extra + 'px');
    }

    function layout(reset = false) {
      if (!library.offsetWidth || !library.offsetHeight) return;
      const first = reset ? null : pages[current]?.[0];
      const filtered = entries.filter(row => select.value === 'all' || row.parentNode.id === select.value);
      pager.hidden = true;
      list.classList.remove('rec-scroll');
      library.classList.remove('rec-fitted');
      display(filtered);
      list.scrollTop = 0;
      if (select.value === 'all' && getComputedStyle(library).getPropertyValue('--rec-columns').trim() === '3') fitIndex();
      pages = [filtered];
      if (list.scrollHeight > list.clientHeight) {
        // Measure whole citations with their real section headings, links and fonts.
        library.classList.remove('rec-fitted');
        pager.hidden = false;
        pages = [[]];
        for (const row of filtered) {
          const page = pages[pages.length - 1];
          page.push(row);
          display(page);
          if (page.length > 1 && list.scrollHeight > list.clientHeight) {
            pages.push([page.pop()]);
          }
        }
        pager.hidden = pages.length === 1;
      }
      turn(Math.max(0, pages.findIndex(page => page.includes(first))));
    }

    previous.addEventListener('click', () => turn(current - 1));
    next.addEventListener('click', () => turn(current + 1));
    select.addEventListener('change', () => layout(true));
    library.addEventListener('keydown', event => {
      if (pager.hidden || event.target === select || event.metaKey || event.altKey || event.ctrlKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      turn(current + (event.key === 'ArrowRight' ? 1 : -1));
      if (list.contains(event.target)) list.querySelector('.rec-paper:not([hidden]) a')?.focus({ preventScroll: true });
    });
    let touch;
    list.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    list.addEventListener('touchend', event => {
      if (!touch || event.touches.length || pager.hidden) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - touch.clientX;
      const dy = end.clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        turn(current + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
    resize = new ResizeObserver(() => layout());
    resize.observe(library);
    refitFonts = () => layout();
    document.fonts.addEventListener('loadingdone', refitFonts);
    document.fonts.ready.then(refitFonts);
    layout();
  };
})();
