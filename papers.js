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

  window.renderRecords = function renderRecords() {
    const root = document.getElementById('records');
    const library = el('section', 'rec-library');
    const bar = el('div', 'rec-bar');
    const title = el('h2', '', 'Publications');
    title.id = 'rec-heading';
    library.setAttribute('aria-labelledby', title.id);
    const list = el('div', 'rec-list');
    list.id = 'rec-catalogue';
    list.setAttribute('role', 'region');
    list.setAttribute('aria-label', 'Papers by research area');
    list.tabIndex = 0;
    const select = el('select', 'rec-filter');
    select.setAttribute('aria-label', 'Filter publications by topic');
    select.setAttribute('aria-controls', list.id);
    const groups = window.HAN_PAPERS;
    const count = groups.reduce((n, group) => n + group.items.length, 0);
    const topics = ['Generation & video', 'Audio-visual learning', 'AI for Science'];
    select.add(new Option('All ' + count + ' papers', 'all'));
    bar.append(title, el('p', 'rec-equal', '* Equal contribution'), select);

    const sections = groups.map(({label,items}, index) => {
      const section = el('section', 'rec-group');
      section.id = 'pubs' + index;
      section.append(el('h3', '', label), ...items.map(publication));
      select.add(new Option(topics[index] || label, section.id));
      list.append(section);
      return section;
    });
    select.addEventListener('change', () => {
      for (const group of sections) group.hidden = select.value !== 'all' && group.id !== select.value;
      list.scrollTop = 0;
    });
    // Some systems hide the native thumb until the first scroll.
    const rail = el('div', 'rec-rail');
    rail.setAttribute('aria-hidden', 'true');
    const thumb = el('span');
    rail.append(thumb);
    const frame = el('div', 'rec-frame');
    frame.append(list, rail);
    library.append(bar, frame);
    root.replaceChildren(library);
    function indicateScroll() {
      const {clientHeight, scrollHeight, scrollTop} = list;
      rail.hidden = !clientHeight || scrollHeight <= clientHeight + 1 || list.offsetWidth > list.clientWidth;
      if (!rail.hidden) {
        const ratio = clientHeight / scrollHeight;
        thumb.style.height = (100 * ratio) + '%';
        thumb.style.transform = 'translateY(' + (ratio * scrollTop) + 'px)';
      }
      frame.classList.toggle('rec-more', scrollHeight - scrollTop > clientHeight + 2);
    }
    const size = new ResizeObserver(indicateScroll);
    [list, ...sections].forEach(node => size.observe(node));
    list.addEventListener('scroll', indicateScroll, {passive: true});
    indicateScroll();
  };
})();
