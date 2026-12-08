/* 主题切换 + 列表筛选 + 快捷键，纯原生实现，无依赖。 */
(function () {
  'use strict';

  var STORAGE_KEY = 'theme';

  function currentTheme() {
    var explicit = document.documentElement.dataset.theme;
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function updateLabel(theme) {
    var button = document.querySelector('.theme-toggle');
    if (button) {
      button.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
      button.setAttribute('title', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    }
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* 隐私模式下写不进去也没关系 */
    }
    updateLabel(theme);
  }

  function initTheme() {
    var button = document.querySelector('.theme-toggle');
    if (!button) return;
    // 默认跟随系统；只有用户手动切换过才写死主题，
    // 所以这里不把当前系统偏好写进 localStorage。
    updateLabel(currentTheme());
    button.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  function initSearchShortcut() {
    document.addEventListener('keydown', function (event) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      var active = document.activeElement;
      var tag = active && active.tagName ? active.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || (active && active.isContentEditable)) return;

      var input = document.querySelector('.gh-search input');
      if (input) {
        event.preventDefault();
        input.focus();
        input.select();
      }
    });
  }

  function initFilter() {
    var input = document.getElementById('filter-input');
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-search]'));
    if (!items.length) return;

    var pills = Array.prototype.slice.call(document.querySelectorAll('.tag-pill'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('.year-group'));
    var hint = document.getElementById('empty-hint');
    var params = new URLSearchParams(window.location.search);
    var activeTag = params.get('tag') || '';
    var keywordFromUrl = params.get('q') || '';

    if (input && keywordFromUrl) input.value = keywordFromUrl;

    function normalize(text) {
      return String(text || '').toLowerCase();
    }

    function visibleCount() {
      return items.filter(function (item) {
        return !item.hidden;
      }).length;
    }

    function apply() {
      var keyword = normalize(input ? input.value.trim() : '');
      var visible = 0;

      items.forEach(function (item) {
        var haystack = normalize(item.getAttribute('data-search'));
        var tags = item.querySelectorAll('.topic');
        var hasTag =
          !activeTag ||
          Array.prototype.some.call(tags, function (topic) {
            return normalize(topic.textContent) === normalize(activeTag);
          });
        var matched = hasTag && (!keyword || haystack.indexOf(keyword) !== -1);
        item.hidden = !matched;
        if (matched) visible += 1;
      });

      groups.forEach(function (group) {
        var any = group.querySelector('[data-search]:not([hidden])');
        group.hidden = !any;
      });

      if (hint) hint.hidden = visible !== 0;
      return visible;
    }

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        activeTag = pill.getAttribute('data-tag') || '';
        pills.forEach(function (other) {
          other.classList.toggle('is-active', other === pill);
        });
        params.set('tag', activeTag);
        var query = params.toString();
        window.history.replaceState(
          null,
          '',
          window.location.pathname + (query ? '?' + query : '')
        );
        apply();
      });

      if ((pill.getAttribute('data-tag') || '') === activeTag) {
        pill.classList.add('is-active');
      } else {
        pill.classList.remove('is-active');
      }
    });

    if (input) {
      input.addEventListener('input', apply);
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          input.value = '';
          apply();
        }
      });
    }

    apply();
    if (!visibleCount()) {
      /* 全部被过滤掉时，滚动到提示信息，避免用户以为页面坏了 */
      if (hint && hint.scrollIntoView) hint.scrollIntoView({ block: 'nearest' });
    }
  }

  function init() {
    initTheme();
    initSearchShortcut();
    initFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
