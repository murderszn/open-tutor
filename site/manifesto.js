(function () {
  'use strict';
  var chapterMenu = document.querySelector('.header-menu');
  chapterMenu.addEventListener('click', function (event) {
    if (event.target.closest('a')) chapterMenu.open = false;
  });
  var header = document.querySelector('.site-header');
  var hero = document.querySelector('.hero');
  var specimens = document.querySelector('.hero-specimens');
  var composition = document.querySelector('.hero-composition');
  var welcome = document.querySelector('.hero-welcome');
  function verticalPadding(element) {
    var style = window.getComputedStyle(element);
    return parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  }
  function fitHero() {
    var chromeHeight = header.getBoundingClientRect().height;
    hero.style.setProperty('--opening-chrome-height', chromeHeight + 'px');
    var contentHeight = verticalPadding(hero) + verticalPadding(composition) + welcome.getBoundingClientRect().height + specimens.getBoundingClientRect().height + 24;
    hero.style.setProperty('--opening-content-height', contentHeight + 'px');
  }
  fitHero();
  if ('ResizeObserver' in window) {
    var openingObserver = new ResizeObserver(fitHero);
    openingObserver.observe(header);
    openingObserver.observe(specimens);
    openingObserver.observe(welcome);
  } else {
    window.addEventListener('resize', fitHero);
  }

  document.querySelector('.hero-actions [data-open-app]').addEventListener('click', function () {
    document.querySelector('#repo details').open = true;
  });

  function initExamplePicker(attribute, choicesId, onSelect) {
    var examples = Array.from(document.querySelectorAll('[' + attribute + ']'));
    var choices = document.getElementById(choicesId);
    if (!choices || !examples.length) return;
    var announcement = document.createElement('p');
    announcement.className = 'sr-only';
    announcement.setAttribute('role', 'status');
    choices.after(announcement);
    examples.forEach(function (example, index) {
      example.hidden = index !== 0;
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = example.getAttribute(attribute);
      button.setAttribute('aria-pressed', String(index === 0));
      button.setAttribute('aria-controls', example.id);
      button.addEventListener('click', function () {
        examples.forEach(function (panel, panelIndex) {
          panel.hidden = panel !== example;
          choices.children[panelIndex].setAttribute('aria-pressed', String(panel === example));
        });
        if (onSelect) onSelect(example);
        announcement.textContent = 'Showing example: ' + example.getAttribute(attribute) + '.';
      });
      choices.appendChild(button);
    });
    if (onSelect) onSelect(examples[0]);
  }
  initExamplePicker('data-example', 'picks');
  initExamplePicker('data-repo-view', 'repo-choices', function (view) {
    var usedFolders = view.dataset.repoUses.split(' ');
    document.querySelectorAll('[data-repo-folder]').forEach(function (folder) {
      folder.classList.toggle('is-relevant', usedFolders.includes(folder.dataset.repoFolder));
    });
  });

  var logoWindow = document.getElementById('logo-marquee');
  var logoToggle = document.querySelector('.stack-toggle');
  if (logoWindow && logoToggle) {
    var logoTrack = logoWindow.querySelector('.stack-track');
    var repeatedLogos = logoTrack.firstElementChild.cloneNode(true);
    repeatedLogos.classList.add('stack-repeat');
    repeatedLogos.setAttribute('aria-hidden', 'true');
    repeatedLogos.querySelectorAll('a').forEach(function (link) {
      link.tabIndex = -1;
    });
    logoTrack.appendChild(repeatedLogos);
    logoWindow.classList.add('is-moving');
    logoToggle.hidden = false;
    logoToggle.addEventListener('click', function () {
      var moving = logoWindow.classList.toggle('is-moving');
      logoWindow.scrollLeft = 0;
      logoToggle.textContent = moving ? 'Pause logos' : 'Play logos';
    });
  }

  document.querySelectorAll('[data-copy]').forEach(function (button) {
    var resetTimer;
    button.hidden = false;
    button.setAttribute('aria-live', 'polite');
    button.addEventListener('click', async function () {
      clearTimeout(resetTimer);
      try {
        await navigator.clipboard.writeText(button.getAttribute('data-copy'));
        button.textContent = 'Copied';
      } catch (error) {
        var range = document.createRange();
        range.selectNodeContents(button.previousElementSibling);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'Select and copy';
      }
      resetTimer = setTimeout(function () { button.textContent = 'Copy address'; }, 2000);
    });
  });
})();
