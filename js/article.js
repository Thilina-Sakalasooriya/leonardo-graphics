(function () {
  var stories = window.PORTFOLIO_STORIES || [];
  if (!stories.length) return;

  var params = new URLSearchParams(window.location.search);
  var requested = params.get('id');

  // Special landing: social-posts shows sub-category grid
  if (requested === 'social-posts') {
    var subStories = stories.filter(function (s) { return s.group === 'social-posts'; });
    var first = subStories[0] || stories[0];
    document.title = 'Social Posts — LEONARDO';
    var metaEl = document.querySelector('meta[name="description"]');
    if (metaEl) metaEl.setAttribute('content', 'Social media post collections by Leonardo Graphics & Artworks.');
    var byId0 = function(id){ return document.getElementById(id); };
    var setText0 = function(id,v){ var el=byId0(id); if(el) el.textContent=v; };
    setText0('article-category', 'Social Posts');
    setText0('article-issue', 'Collections');
    setText0('article-number', subStories.length + ' collections');
    setText0('article-title', 'Social Posts');
    setText0('article-deck', 'Explore social media post collections — each subfolder is its own story.');
    setText0('article-author', 'Thilina');
    setText0('article-date', '2026');
    setText0('article-time', subStories.length + ' collections');
    var hero0 = byId0('article-image');
    if (hero0 && first) { hero0.src = first.image; hero0.alt = 'Social Posts'; }
    setText0('article-image-caption', 'Social media post collections');
    var body0 = byId0('article-body');
    var toc0 = byId0('article-toc');
    if (toc0) toc0.style.display = 'none';
    if (body0) {
      body0.innerHTML = '';
      var lead = document.createElement('p'); lead.className = 'article-lead'; lead.textContent = 'Browse social post collections by category. Each folder has its own story and gallery.'; body0.appendChild(lead);
      var gridWrap = document.createElement('div'); gridWrap.className = 'work-grid journal-grid'; gridWrap.style.marginTop = '24px';
      subStories.forEach(function (s, i) {
        var a = document.createElement('a'); a.className = 'work-card journal-card reveal is-visible'; a.href = 'story.html?id=' + encodeURIComponent(s.id);
        var art = document.createElement('div'); art.className = 'work-art';
        var img = document.createElement('img'); img.src = s.image; img.alt = s.title; img.loading = 'lazy'; img.style.width='100%'; img.style.height='100%'; img.style.objectFit='contain';
        var badge = document.createElement('i'); badge.textContent = s.number;
        art.appendChild(img); art.appendChild(badge);
        var info = document.createElement('div'); info.className = 'work-info';
        var h3 = document.createElement('h3'); h3.textContent = s.title;
        var p = document.createElement('p'); p.textContent = s.readTime.toUpperCase();
        var ar = document.createElement('span'); ar.className = 'arrow'; ar.textContent = '↗';
        info.appendChild(h3); info.appendChild(p); info.appendChild(ar);
        a.appendChild(art); a.appendChild(info);
        gridWrap.appendChild(a);
      });
      body0.appendChild(gridWrap);
    }
    var next0 = byId0('next-story'); if (next0) { var nsub = stories.find(function(s){return s.group==='work';}); if(nsub){ next0.href='story.html?id='+encodeURIComponent(nsub.id); setText0('next-title', nsub.title); } }
    var rel0 = byId0('related-grid');
    if (rel0) { subStories.slice(0,3).forEach(function(item){ var card=document.createElement('a'); card.className='related-card'; card.href='story.html?id='+encodeURIComponent(item.id); var iw=document.createElement('div'); iw.className='related-image'; var im=document.createElement('img'); im.src=item.image; im.alt=item.imageAlt; im.loading='lazy'; iw.appendChild(im); card.appendChild(iw); var meta=document.createElement('p'); meta.className='story-meta'; meta.textContent=item.category+' · '+item.readTime; card.appendChild(meta); var h=document.createElement('h3'); h.textContent=item.title; card.appendChild(h); rel0.appendChild(card); }); }
    var copyBtn0 = byId0('copy-link');
    if (copyBtn0) { copyBtn0.addEventListener('click', function(){ var lbl=copyBtn0.innerHTML; if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(window.location.href).then(function(){copyBtn0.textContent='Link copied ✓'; setTimeout(function(){copyBtn0.innerHTML=lbl;},2200);});} }); }
    return;
  }

  var index = stories.findIndex(function (story) { return story.id === requested; });
  if (index === -1) index = 0;
  var story = stories[index];

  function byId(id) { return document.getElementById(id); }
  function setText(id, value) { var el = byId(id); if (el) el.textContent = value; }

  document.title = story.title + ' — LEONARDO';
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', story.deck);

  setText('article-category', story.category);
  setText('article-issue', 'Project ' + story.number);
  setText('article-number', 'Story ' + story.number);
  setText('article-title', story.title);
  setText('article-deck', story.deck);
  setText('article-author', story.author);
  setText('article-date', story.date);
  setText('article-time', story.readTime);

  var hero = byId('article-image');
  hero.src = story.image;
  hero.alt = story.imageAlt;
  setText('article-image-caption', 'From the Leonardo archive — ' + story.category.toLowerCase());

  var body = byId('article-body');
  var toc = byId('article-toc');
  var headings = [];

  function element(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  var tocList = element('ul', 'article-toc-list');
  toc.appendChild(tocList);

  story.blocks.forEach(function (block) {
    if (block.type === 'lead' || block.type === 'p') {
      body.appendChild(element('p', block.type === 'lead' ? 'article-lead' : '', block.text));
    } else if (block.type === 'h2') {
      var heading = element('h2', '', block.text);
      heading.id = 'part-' + (headings.length + 1);
      body.appendChild(heading);
      headings.push(heading);
      var link = element('a', '', block.text);
      link.href = '#' + heading.id;
      tocList.appendChild(element('li', '', '')).appendChild(link);
    } else if (block.type === 'quote') {
      var quote = element('blockquote', 'article-quote');
      quote.appendChild(element('p', '', '“' + block.text + '”'));
      quote.appendChild(element('cite', '', block.cite));
      body.appendChild(quote);
    } else if (block.type === 'image') {
      var figure = element('figure', 'article-figure');
      var img = element('img');
      img.src = block.src;
      img.alt = block.alt;
      img.loading = 'lazy';
      figure.appendChild(img);
      figure.appendChild(element('figcaption', '', block.caption));
      body.appendChild(figure);
    } else if (block.type === 'list') {
      var list = element('ul', 'article-list');
      block.items.forEach(function (item) { list.appendChild(element('li', '', item)); });
      body.appendChild(list);
    }
  });

  if (window.RevealOnScroll) window.RevealOnScroll.observe(body);

  var next = stories[(index + 1) % stories.length];
  var nextLink = byId('next-story');
  nextLink.href = 'story.html?id=' + encodeURIComponent(next.id);
  setText('next-title', next.title);

  var grid = byId('related-grid');
  stories.filter(function (item) { return item.id !== story.id; }).slice(0, 3).forEach(function (item) {
    var card = element('a', 'related-card');
    card.href = 'story.html?id=' + encodeURIComponent(item.id);
    var imageWrap = element('div', 'related-image');
    var img = element('img');
    img.src = item.image;
    img.alt = item.imageAlt;
    img.loading = 'lazy';
    imageWrap.appendChild(img);
    card.appendChild(imageWrap);
    card.appendChild(element('p', 'story-meta', item.category + ' · ' + item.readTime));
    card.appendChild(element('h3', '', item.title));
    grid.appendChild(card);
  });

  var copyButton = byId('copy-link');
  if (copyButton) {
    copyButton.addEventListener('click', function () {
      var label = copyButton.innerHTML;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          copyButton.textContent = 'Link copied ✓';
          setTimeout(function () { copyButton.innerHTML = label; }, 2200);
        });
      } else {
        copyButton.textContent = window.location.href;
        setTimeout(function () { copyButton.innerHTML = label; }, 3000);
      }
    });
  }

  if ('IntersectionObserver' in window && headings.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var links = toc.querySelectorAll('a');
        links.forEach(function (link) { link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    headings.forEach(function (heading) { observer.observe(heading); });
  }
})();
