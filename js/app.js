/* DeskBook v2 — Application Controller & Event Delegation */
(function () {
  var S = window.DeskBookV2State;
  var D = window.DeskBookV2Data;
  var V = window.DeskBookV2Views;

  var appEl = document.getElementById('app');
  var drawerRoot = document.getElementById('drawer-root');
  var modalRoot = document.getElementById('modal-root');
  var lightboxRoot = document.getElementById('lightbox-root');
  var toastRoot = document.getElementById('toast-root');

  var activeDrawer = null; // null | { type: 'log'|'grudge'|'contacts', id: string }
  var activeModal = null;  // null | { type: 'log-form'|'grudge-form'|'grudge-templates'|'briefing'|'switch-user'|'property-form'|'user-form', ... }
  var lightboxState = null; // null | { src, cap }
  var lastCommentResolve = false;
  var speechRec = null;
  var activeMicBtn = null;

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', S.get().theme || 'light');
  }

  function showToast(msg, variant) {
    var el = document.createElement('div');
    el.className = 'toast' + (variant ? ' toast-' + variant : '');
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 2900);
  }

  function renderAll() {
    applyTheme();
    appEl.innerHTML = V.renderApp();
    renderOverlays();
  }

  function renderOverlays() {
    if (!activeDrawer) drawerRoot.innerHTML = '';
    else if (activeDrawer.type === 'log') drawerRoot.innerHTML = V.renderLogDrawer(activeDrawer.id);
    else if (activeDrawer.type === 'grudge') drawerRoot.innerHTML = V.renderGrudgeDrawer(activeDrawer.id);
    else if (activeDrawer.type === 'contacts') drawerRoot.innerHTML = V.renderContactsDrawer();

    if (!activeModal) modalRoot.innerHTML = '';
    else if (activeModal.type === 'log-form') {
      modalRoot.innerHTML = V.renderLogFormModal({
        editLog: activeModal.editId ? S.getLogById(activeModal.editId) : null,
        initialData: activeModal.initialData || null,
        attachments: activeModal.attachments || []
      });
    } else if (activeModal.type === 'grudge-form') {
      modalRoot.innerHTML = V.renderGrudgeFormModal({
        editGrudge: activeModal.editId ? S.getGrudgeById(activeModal.editId) : null,
        initialData: activeModal.initialData || null
      });
    } else if (activeModal.type === 'grudge-templates') {
      modalRoot.innerHTML = V.renderGrudgeTemplatesModal();
    } else if (activeModal.type === 'briefing') {
      modalRoot.innerHTML = V.renderBriefingModal(activeModal.logIds, activeModal.index);
    } else if (activeModal.type === 'switch-user') {
      modalRoot.innerHTML = V.renderSwitchUserModal(activeModal.pinError || '');
    } else if (activeModal.type === 'property-form') {
      modalRoot.innerHTML = V.renderPropertyFormModal(activeModal.editId ? S.getPropertyById(activeModal.editId) : null);
    } else if (activeModal.type === 'user-form') {
      modalRoot.innerHTML = V.renderUserFormModal(activeModal.editId ? S.getUserById(activeModal.editId) : null, activeModal.errMsg || '');
    }

    lightboxRoot.innerHTML = lightboxState ? V.renderLightbox(lightboxState.src, lightboxState.cap) : '';
  }

  function updateFeedOnly() {
    var slot = document.getElementById('feed-list-slot');
    var sumSlot = document.getElementById('feed-summary-slot');
    if (!slot) { renderAll(); return; }
    var logs = S.getFilteredLogs();
    slot.innerHTML = V.renderFeedListInner(logs);
    if (sumSlot) sumSlot.innerHTML = V.renderFilterSummaryHtml(logs);
  }

  function stopVoice() {
    if (speechRec) {
      try { speechRec.stop(); } catch (e) {}
      speechRec = null;
    }
    if (activeMicBtn) {
      activeMicBtn.classList.remove('listening');
      activeMicBtn.textContent = activeMicBtn.getAttribute('data-orig') || '🎙️ Speak';
      activeMicBtn = null;
    }
  }

  function startVoice(btn, targetId) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast('Voice dictation works best in Chrome, Edge, or Safari.');
      return;
    }
    if (speechRec) { stopVoice(); return; }
    var field = document.getElementById(targetId);
    if (!field) return;

    btn.setAttribute('data-orig', btn.textContent);
    btn.classList.add('listening');
    btn.textContent = '⏹ Listening…';
    activeMicBtn = btn;

    speechRec = new SR();
    speechRec.continuous = true;
    speechRec.interimResults = false;
    speechRec.lang = 'en-US';
    speechRec.onresult = function (ev) {
      var transcript = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        transcript += ev.results[i][0].transcript + ' ';
      }
      field.value = (field.value ? field.value.trim() + ' ' : '') + transcript.trim();
      field.dispatchEvent(new Event('input', { bubbles: true }));
    };
    speechRec.onerror = function () { stopVoice(); showToast('Microphone stopped or permission denied.'); };
    speechRec.onend = function () { stopVoice(); };
    try { speechRec.start(); } catch (e) { stopVoice(); }
  }

  function openNewLogModal(initialData) {
    var st = S.get();
    var atts = (initialData && Array.isArray(initialData.attachments))
      ? initialData.attachments.slice()
      : (st.draft && Array.isArray(st.draft.attachments) ? st.draft.attachments.slice() : []);
    activeModal = { type: 'log-form', editId: null, initialData: initialData || null, attachments: atts };
    renderOverlays();
  }

  function collectDraft() {
    var form = document.getElementById('log-form');
    if (!form || form.getAttribute('data-edit-id')) return;
    var ok = S.saveDraft({
      propertyId: document.getElementById('lf-property').value,
      severity: document.getElementById('lf-severity').value,
      title: document.getElementById('lf-title').value,
      category: document.getElementById('lf-category').value,
      room: document.getElementById('lf-room').value,
      status: document.getElementById('lf-status').value,
      reminderDate: document.getElementById('lf-reminder').value,
      tags: document.getElementById('lf-tags').value,
      body: document.getElementById('lf-body').value,
      pinned: document.getElementById('lf-pinned').checked,
      attachments: (activeModal && activeModal.attachments) ? activeModal.attachments.slice() : []
    });
    var ind = document.getElementById('draft-status');
    if (ind) ind.textContent = ok ? '✓ Draft saved' : '⚠ Browser storage nearly full';
    if (!ok) showToast('Demo storage is full — try removing old photos or resetting demo data.');
  }

  function refreshUploadPreviews() {
    var wrap = document.getElementById('lf-upload-previews');
    if (!wrap || !activeModal) return;
    wrap.innerHTML = (activeModal.attachments || []).map(function (att, idx) {
      return '<div class="upload-chip"><img src="' + V.esc(att.dataUrl) + '" alt="' + V.esc(att.name) + '" /><button type="button" class="upload-remove" data-action="remove-attachment" data-idx="' + idx + '">✕</button></div>';
    }).join('');
  }

  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxW = 860;
        var w = img.width, h = img.height;
        if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(c.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = function () { cb(ev.target.result); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function copySmsSummary(logId) {
    var l = S.getLogById(logId);
    if (!l) return;
    var p = S.getPropertyById(l.propertyId);
    var text = [
      '[' + (p ? p.name : 'Hotel') + ' — ' + l.severity.toUpperCase() + ']',
      l.title,
      l.room ? ('Room/Area: ' + l.room) : '',
      'Status: ' + (D.statuses[l.status] ? D.statuses[l.status].label : l.status),
      '',
      l.body
    ].filter(function (line, i) { return i === 4 || !!line; }).join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Copied SMS summary — ready to paste!');
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Copied SMS summary!'); } catch (e) { showToast('Could not copy automatically.'); }
    document.body.removeChild(ta);
  }

  function downloadCsv() {
    var csv = S.buildLogsCsv();
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'DeskBook_Logs_' + S.todayYmd() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Downloaded Google Sheets-ready CSV!');
  }

  function exportReport(logId) {
    var html = V.renderPrintReport(logId);
    var win = window.open('', '_blank', 'width=860,height=720');
    if (!win) { showToast('Please allow pop-ups to print the PDF report.'); return; }
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  function handlePinAttempt(pin) {
    var user = S.findUserByPin(pin);
    if (!user) {
      activeModal = { type: 'switch-user', pinError: 'PIN not found. Try 0000 (Aunt Tanna) or 1234 (cousin).' };
      renderOverlays();
      var inp = document.getElementById('pin-input');
      if (inp) inp.focus();
      return;
    }
    S.setUser(user.id);
    activeModal = null;
    renderAll();
    showToast(user.isOwner ? '🐢 Welcome back, Aunt Tanna!' : ('Switched to ' + user.name), user.isOwner ? 'turtle' : '');
  }

  // ===== Click Delegation =====
  document.addEventListener('click', function (e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');

    if (action === 'close-overlay') {
      if (e.target !== target) return;
      stopVoice();
      if (activeModal) activeModal = null;
      else if (activeDrawer) activeDrawer = null;
      renderOverlays();
      return;
    }
    if (action === 'close-lightbox') { lightboxState = null; renderOverlays(); return; }

    if (
      action === 'toggle-read' || action === 'toggle-reaction' ||
      action === 'toggle-grudge-reaction' || action === 'filter-room'
    ) { e.stopPropagation(); }

    switch (action) {
      case 'go-home': S.setTab('feed'); renderAll(); break;
      case 'switch-tab': S.setTab(target.getAttribute('data-tab')); renderAll(); break;
      case 'tanna-subtab': S.setTannaSubTab(target.getAttribute('data-sub')); renderAll(); break;
      case 'toggle-theme':
        S.setTheme(S.get().theme === 'dark' ? 'light' : 'dark');
        renderAll();
        showToast(S.get().theme === 'dark' ? 'Night Audit dark mode on 🌙' : 'Light mode on ☀️');
        break;
      case 'toggle-more-filters':
        S.get().moreFiltersOpen = !S.get().moreFiltersOpen;
        S.save();
        renderAll();
        break;
      case 'open-contacts': activeDrawer = { type: 'contacts' }; renderOverlays(); break;
      case 'open-new-log': openNewLogModal(null); break;
      case 'open-new-reminder': {
        var tom = new Date();
        tom.setDate(tom.getDate() + 1);
        var ymd = tom.getFullYear() + '-' + String(tom.getMonth() + 1).padStart(2, '0') + '-' + String(tom.getDate()).padStart(2, '0');
        openNewLogModal({ severity: 'followup', reminderDate: ymd, category: 'VIP / Special Request' });
        break;
      }
      case 'open-new-log-room':
        openNewLogModal({ room: target.getAttribute('data-room'), propertyId: target.getAttribute('data-prop'), category: 'Maintenance', severity: 'followup' });
        break;
      case 'open-edit-log': {
        var el = S.getLogById(target.getAttribute('data-id'));
        if (!el) return;
        activeModal = { type: 'log-form', editId: el.id, attachments: (el.attachments || []).slice() };
        renderOverlays();
        break;
      }
      case 'open-log': activeDrawer = { type: 'log', id: target.getAttribute('data-id') }; renderOverlays(); break;
      case 'open-grudge': activeDrawer = { type: 'grudge', id: target.getAttribute('data-id') }; renderOverlays(); break;
      case 'open-new-grudge':
        activeModal = { type: 'grudge-form', editId: null, initialData: { propertyId: S.get().activePropertyId === 'all' ? S.get().properties[0].id : S.get().activePropertyId } };
        renderOverlays();
        break;
      case 'open-edit-grudge':
        activeModal = { type: 'grudge-form', editId: target.getAttribute('data-id') };
        renderOverlays();
        break;
      case 'send-to-grudge': {
        var uid = target.getAttribute('data-user-id');
        var audit = S.getDailyReadAccountability(S.get().auditPropertyId);
        var row = audit.rows.filter(function (r) { return r.user.id === uid; })[0];
        var missedNames = row ? row.missedLogs.map(function (m) { return '• ' + m.title; }).join('\n') : '';
        activeModal = {
          type: 'grudge-form',
          editId: null,
          initialData: {
            targetUserId: uid,
            propertyId: S.get().auditPropertyId === 'all' ? S.get().properties[0].id : S.get().auditPropertyId,
            level: row && row.missedCount >= 3 ? 'repeat' : 'skipped_book',
            status: 'active',
            title: 'Missed ' + (row ? row.missedCount : 'multiple') + ' posts on the daily shift feed',
            body: 'Posts not marked as read yet:\n' + missedNames + '\n\nReminder: tap "Catch Me Up" at start of shift so nothing slips past! 🐢'
          }
        };
        renderOverlays();
        break;
      }
      case 'open-grudge-templates': activeModal = { type: 'grudge-templates' }; renderOverlays(); break;
      case 'open-briefing': {
        var ids = S.getUnreadLogs().map(function (l) { return l.id; });
        if (!ids.length) { showToast('You are already caught up!'); break; }
        activeModal = { type: 'briefing', logIds: ids, index: 0 };
        renderOverlays();
        break;
      }
      case 'briefing-next': {
        S.markAsRead(target.getAttribute('data-id'));
        var nextIdx = activeModal.index + 1;
        activeModal.index = nextIdx;
        renderAll();
        break;
      }
      case 'briefing-open-full': {
        var bid = target.getAttribute('data-id');
        activeModal = null;
        activeDrawer = { type: 'log', id: bid };
        renderOverlays();
        break;
      }
      case 'mark-all-read': {
        var cnt = S.markAllRead();
        renderAll();
        showToast('Marked ' + cnt + ' notes as read!');
        break;
      }
      case 'open-switch-user':
        activeModal = { type: 'switch-user', pinError: '' };
        renderOverlays();
        var pinInp = document.getElementById('pin-input');
        if (pinInp) pinInp.focus();
        break;
      case 'open-add-property': activeModal = { type: 'property-form', editId: null }; renderOverlays(); break;
      case 'open-edit-property': activeModal = { type: 'property-form', editId: target.getAttribute('data-id') }; renderOverlays(); break;
      case 'delete-property': {
        var dp = S.getPropertyById(target.getAttribute('data-id'));
        if (dp && window.confirm('Remove "' + dp.name + '" from your property list?')) {
          var dr = S.deleteProperty(dp.id);
          if (!dr.ok) showToast(dr.error);
          else { renderAll(); showToast('Removed ' + dp.name); }
        }
        break;
      }
      case 'open-add-user': activeModal = { type: 'user-form', editId: null, errMsg: '' }; renderOverlays(); break;
      case 'open-edit-user': activeModal = { type: 'user-form', editId: target.getAttribute('data-id'), errMsg: '' }; renderOverlays(); break;
      case 'delete-user': {
        var du = S.getUserById(target.getAttribute('data-id'));
        if (du && window.confirm('Remove staff member "' + du.name + '"?')) {
          var ur = S.deleteUser(du.id);
          if (!ur.ok) showToast(ur.error);
          else { renderAll(); showToast('Removed ' + du.name); }
        }
        break;
      }
      case 'delete-contact':
        S.deleteContact(target.getAttribute('data-prop-id'), target.getAttribute('data-id'));
        renderOverlays();
        showToast('Removed contact.');
        break;
      case 'delete-grudge':
        if (window.confirm('Delete this entry from Tanna\'s Grudge Book?')) {
          S.deleteGrudge(target.getAttribute('data-id'));
          activeDrawer = null;
          renderAll();
          showToast('Removed from Grudge Book.', 'turtle');
        }
        break;
      case 'delete-grudge-template':
        S.deleteGrudgeTemplate(target.getAttribute('data-id'));
        renderOverlays();
        showToast('Template deleted.', 'turtle');
        break;
      case 'close-modal': stopVoice(); activeModal = null; renderOverlays(); break;
      case 'close-drawer': stopVoice(); activeDrawer = null; renderOverlays(); break;
      case 'open-lightbox': lightboxState = { src: target.getAttribute('data-src'), cap: target.getAttribute('data-cap') }; renderOverlays(); break;
      case 'toggle-read': S.toggleRead(target.getAttribute('data-id')); renderAll(); break;
      case 'toggle-reaction': S.toggleReaction(target.getAttribute('data-id'), target.getAttribute('data-emoji')); renderAll(); break;
      case 'toggle-grudge-reaction': S.toggleGrudgeReaction(target.getAttribute('data-id'), target.getAttribute('data-emoji')); renderAll(); break;
      case 'toggle-pin': {
        var pu = S.togglePin(target.getAttribute('data-id'));
        renderAll();
        showToast(pu && pu.pinned ? 'Pinned to top of feed.' : 'Unpinned.');
        break;
      }
      case 'toggle-archive': {
        var al = S.getLogById(target.getAttribute('data-id'));
        if (!al) break;
        S.archiveLog(al.id, !al.archived);
        renderAll();
        showToast(al.archived ? 'Post archived cleanly.' : 'Post restored!');
        break;
      }
      case 'copy-sms': copySmsSummary(target.getAttribute('data-id')); break;
      case 'export-report': exportReport(target.getAttribute('data-id')); break;
      case 'export-csv': downloadCsv(); break;
      case 'voice-dictate': startVoice(target, target.getAttribute('data-target')); break;
      case 'add-suggested-tag': {
        var ti = document.getElementById('lf-tags');
        var newTag = target.getAttribute('data-tag');
        if (ti) {
          var existing = ti.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
          if (existing.indexOf(newTag) === -1) existing.push(newTag);
          ti.value = existing.join(', ');
          collectDraft();
        }
        break;
      }
      case 'insert-mention': {
        var mf = document.getElementById(target.getAttribute('data-target'));
        var mName = '@' + target.getAttribute('data-name');
        if (mf) {
          mf.value = (mf.value ? mf.value + ' ' : '') + mName + ' ';
          mf.focus();
          mf.dispatchEvent(new Event('input', { bubbles: true }));
        }
        break;
      }
      case 'quick-filter': {
        var qf = target.getAttribute('data-qf');
        S.resetFilters();
        if (qf === 'unread') S.get().filters.unreadOnly = true;
        else if (qf === 'active') S.get().filters.status = 'active';
        S.save();
        renderAll();
        break;
      }
      case 'kpi-filter': {
        var kpi = target.getAttribute('data-kpi');
        var kf = S.get().filters;
        if (kpi === 'unread') { var nu = !kf.unreadOnly; S.resetFilters(); S.get().filters.unreadOnly = nu; }
        else if (kpi === 'active') { var na = kf.status !== 'active'; S.resetFilters(); S.get().filters.status = na ? 'active' : 'all'; }
        else if (kpi === 'high') { var nh = kf.severity !== 'high'; S.resetFilters(); if (nh) { S.get().filters.severity = 'high'; S.get().filters.status = 'active'; } }
        else if (kpi === 'pinned') { var np = !kf.pinnedOnly; S.resetFilters(); S.get().filters.pinnedOnly = np; }
        S.save();
        renderAll();
        break;
      }
      case 'filter-room':
        S.get().filters.roomKey = target.getAttribute('data-room-key');
        S.get().activeTab = 'feed';
        S.save();
        renderAll();
        break;
      case 'filter-tag-close':
        S.get().filters.tag = target.getAttribute('data-tag');
        S.get().activeTab = 'feed';
        S.save();
        activeDrawer = null;
        renderAll();
        break;
      case 'clear-filter': {
        var key = target.getAttribute('data-key');
        var cf = S.get().filters;
        if (key === 'unreadOnly' || key === 'pinnedOnly') cf[key] = false;
        else if (key === 'status' || key === 'severity') cf[key] = 'all';
        else cf[key] = '';
        S.save();
        renderAll();
        break;
      }
      case 'reset-filters': S.resetFilters(); renderAll(); break;
      case 'select-room': S.get().selectedRoomKey = target.getAttribute('data-room-key'); S.save(); renderAll(); break;
      case 'jump-property': S.setProperty(target.getAttribute('data-id')); S.setTab('feed'); renderAll(); break;
      case 'switch-user-direct': {
        var targetId = target.getAttribute('data-id');
        if (S.setUser(targetId)) {
          var u = S.getUserById(targetId);
          activeModal = null;
          renderAll();
          showToast(u.isOwner ? '🐢 Welcome back, Aunt Tanna!' : ('Switched to ' + u.name), u.isOwner ? 'turtle' : '');
        }
        break;
      }
      case 'pin-digit': {
        var pi = document.getElementById('pin-input');
        if (pi && pi.value.length < 4) {
          pi.value += target.getAttribute('data-digit');
          if (pi.value.length === 4) handlePinAttempt(pi.value);
        }
        break;
      }
      case 'pin-clear': {
        var pc = document.getElementById('pin-input');
        if (pc) { pc.value = ''; pc.focus(); }
        break;
      }
      case 'pin-submit': {
        var ps = document.getElementById('pin-input');
        if (ps) handlePinAttempt(ps.value);
        break;
      }
      case 'apply-template': {
        var tid = target.getAttribute('data-template');
        var tpl = D.templates.filter(function (t) { return t.id === tid; })[0];
        if (!tpl) return;
        document.getElementById('lf-category').value = tpl.category;
        document.getElementById('lf-severity').value = tpl.severity;
        document.getElementById('lf-title').value = tpl.title;
        document.getElementById('lf-body').value = tpl.body;
        modalRoot.querySelectorAll('.template-btn').forEach(function (b) { b.classList.toggle('active', b === target); });
        collectDraft();
        break;
      }
      case 'apply-grudge-template': {
        var gt = S.getGrudgeTemplateById(target.getAttribute('data-id'));
        if (!gt) return;
        document.getElementById('gf-level').value = gt.level;
        document.getElementById('gf-title').value = gt.defaultTitle;
        document.getElementById('gf-body').value = gt.defaultBody;
        modalRoot.querySelectorAll('.turtle-tpl').forEach(function (b) { b.classList.toggle('active', b === target); });
        break;
      }
      case 'remove-attachment':
        activeModal.attachments.splice(Number(target.getAttribute('data-idx')), 1);
        refreshUploadPreviews();
        collectDraft();
        break;
      case 'clear-draft':
        S.clearDraft();
        activeModal.attachments = [];
        activeModal.initialData = {};
        renderOverlays();
        showToast('Draft cleared.');
        break;
      case 'reset-demo':
        if (window.confirm('Reset DeskBook v2 demo data? (Your v1 demo is untouched.)')) {
          S.reset();
          activeDrawer = null;
          activeModal = null;
          renderAll();
          showToast('v2 demo data reset.');
        }
        break;
      default: break;
    }
  });

  document.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-resolve') === 'true') lastCommentResolve = true;
    else if (e.target && e.target.type === 'submit' && e.target.closest('#comment-form')) lastCommentResolve = false;
  }, true);

  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'filter-search') {
      S.get().filters.search = e.target.value;
      S.save();
      updateFeedOnly();
      return;
    }
    if (id === 'grudge-search') {
      S.get().grudgeFilters.search = e.target.value;
      S.save();
      renderAll();
      var gs = document.getElementById('grudge-search');
      if (gs) { gs.focus(); gs.setSelectionRange(gs.value.length, gs.value.length); }
      return;
    }
    if (e.target.closest('#log-form') && id !== 'lf-photo') collectDraft();
  });

  document.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'property-switcher') {
      if (e.target.value === '__add__') { activeModal = { type: 'property-form', editId: null }; renderAll(); return; }
      S.setProperty(e.target.value);
      renderAll();
      return;
    }
    if (id === 'audit-property-filter') { S.get().auditPropertyId = e.target.value; S.save(); renderAll(); return; }
    if (id === 'grudge-user-filter') { S.get().grudgeFilters.targetUserId = e.target.value; S.save(); renderAll(); return; }
    if (id === 'grudge-status-filter') { S.get().grudgeFilters.status = e.target.value; S.save(); renderAll(); return; }
    if (id === 'filter-severity') { S.get().filters.severity = e.target.value; S.save(); renderAll(); return; }
    if (id === 'filter-status') { S.get().filters.status = e.target.value; S.save(); renderAll(); return; }
    if (id === 'filter-category') { S.get().filters.category = e.target.value; S.save(); renderAll(); return; }
    if (id === 'filter-date') {
      S.get().filters.datePreset = e.target.value;
      // BUG FIX: auto-fill today when switching to custom date
      if (e.target.value === 'custom' && !S.get().filters.customDate) {
        S.get().filters.customDate = S.todayYmd();
      }
      S.save();
      renderAll();
      return;
    }
    if (id === 'filter-custom-date') { S.get().filters.customDate = e.target.value; S.save(); renderAll(); return; }
    if (id === 'filter-sort') { S.get().filters.sortBy = e.target.value; S.save(); renderAll(); return; }
    if (id === 'drawer-status-select') {
      var l = S.getLogById(e.target.getAttribute('data-id'));
      S.setLogStatus(l.id, e.target.value);
      renderAll();
      if (e.target.value === 'resolved' && (l.severity === 'critical' || l.severity === 'urgent')) {
        showToast('🎉 Big win! High-priority issue resolved!', 'celebrate');
      } else {
        showToast('Status updated to ' + D.statuses[e.target.value].label);
      }
      return;
    }
    if (id === 'grudge-status-select') {
      S.setGrudgeStatus(e.target.getAttribute('data-id'), e.target.value);
      renderAll();
      showToast(e.target.value === 'forgiven' ? '🐢 Forgiven! The turtles approve.' : 'Grudge status updated.', 'turtle');
      return;
    }
    if (id === 'lf-photo' && e.target.files && e.target.files[0]) {
      var file = e.target.files[0];
      compressImage(file, function (dataUrl) {
        if (!activeModal || activeModal.type !== 'log-form') return;
        activeModal.attachments.push({ name: file.name, dataUrl: dataUrl });
        refreshUploadPreviews();
        collectDraft();
        showToast('Attached ' + file.name);
      });
      e.target.value = '';
      return;
    }
    if (e.target.closest('#log-form') && id !== 'lf-photo') collectDraft();
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    e.preventDefault();

    if (form.id === 'log-form') {
      var editId = form.getAttribute('data-edit-id');
      var payload = {
        propertyId: document.getElementById('lf-property').value,
        severity: document.getElementById('lf-severity').value,
        title: document.getElementById('lf-title').value,
        category: document.getElementById('lf-category').value,
        room: document.getElementById('lf-room').value,
        status: document.getElementById('lf-status').value,
        reminderDate: document.getElementById('lf-reminder').value,
        tags: document.getElementById('lf-tags').value,
        body: document.getElementById('lf-body').value,
        pinned: document.getElementById('lf-pinned').checked,
        attachments: (activeModal.attachments || []).slice()
      };
      stopVoice();
      var res = editId ? S.updateLog(editId, payload) : S.createLog(payload);
      activeModal = null;
      if (!editId && res.entry && S.get().activePropertyId !== 'all' && S.get().activePropertyId !== res.entry.propertyId) {
        S.setProperty(res.entry.propertyId);
      }
      if (!editId) S.setTab('feed');
      renderAll();
      if (!res.saved) showToast('Saved in session, but browser demo storage is full!');
      else if (payload.category === 'Team Shoutout' && !editId) showToast('🌟 Team Shoutout posted!', 'celebrate');
      else showToast(editId ? 'Saved changes & before/after snapshot.' : 'Note posted to shift feed!');
      return;
    }

    if (form.id === 'comment-form') {
      stopVoice();
      var cid = form.getAttribute('data-id');
      var log = S.getLogById(cid);
      var txt = document.getElementById('comment-text').value;
      if (!txt.trim()) return;
      S.addComment(cid, txt, lastCommentResolve ? 'resolved' : null);
      var wasBigWin = lastCommentResolve && log && (log.severity === 'critical' || log.severity === 'urgent');
      lastCommentResolve = false;
      renderAll();
      showToast(wasBigWin ? '🎉 Resolved a high-priority issue! Great teamwork!' : 'Update posted.', wasBigWin ? 'celebrate' : '');
      return;
    }

    if (form.id === 'grudge-form') {
      var geid = form.getAttribute('data-edit-id');
      var gp = {
        targetUserId: document.getElementById('gf-target').value,
        propertyId: document.getElementById('gf-prop').value,
        level: document.getElementById('gf-level').value,
        status: document.getElementById('gf-status').value,
        title: document.getElementById('gf-title').value,
        body: document.getElementById('gf-body').value
      };
      if (geid) S.updateGrudge(geid, gp);
      else {
        S.createGrudge(gp);
        S.setTab('tanna');
        S.setTannaSubTab('grudges');
      }
      activeModal = null;
      renderAll();
      showToast(geid ? 'Updated grudge entry.' : '🐢 Stamped into Tanna\'s Grudge Book!', 'turtle');
      return;
    }

    if (form.id === 'grudge-comment-form') {
      S.addGrudgeComment(form.getAttribute('data-id'), document.getElementById('grudge-comment-text').value);
      renderAll();
      showToast('Added grudge note.', 'turtle');
      return;
    }

    if (form.id === 'grudge-template-form') {
      S.createGrudgeTemplate({
        label: document.getElementById('gt-label').value,
        level: document.getElementById('gt-level').value,
        defaultTitle: document.getElementById('gt-title').value,
        defaultBody: document.getElementById('gt-body').value
      });
      renderOverlays();
      showToast('Saved reusable grudge template!', 'turtle');
      return;
    }

    if (form.id === 'add-contact-form') {
      S.addContact(form.getAttribute('data-prop-id'), {
        label: document.getElementById('ct-label').value,
        phone: document.getElementById('ct-phone').value,
        role: document.getElementById('ct-role').value
      });
      renderOverlays();
      showToast('Saved quick contact.');
      return;
    }

    if (form.id === 'pin-form') { handlePinAttempt(document.getElementById('pin-input').value); return; }

    if (form.id === 'property-form') {
      var peid = form.getAttribute('data-edit-id');
      var pp = { name: document.getElementById('ap-name').value, subtitle: document.getElementById('ap-sub').value, color: document.getElementById('ap-color').value };
      if (peid) S.updateProperty(peid, pp);
      else S.addProperty(pp);
      activeModal = null;
      renderAll();
      showToast(peid ? 'Property updated.' : ('Added ' + pp.name + '!'));
      return;
    }

    if (form.id === 'user-form') {
      var ueid = form.getAttribute('data-edit-id');
      var up = { name: document.getElementById('au-name').value, role: document.getElementById('au-role').value, pin: document.getElementById('au-pin').value };
      var ures = ueid ? S.updateUser(ueid, up) : S.addUser(up);
      if (!ures.ok) {
        activeModal.errMsg = ures.error;
        var errEl = document.getElementById('user-form-error');
        if (errEl) errEl.textContent = ures.error;
        return;
      }
      activeModal = null;
      renderAll();
      showToast(ueid ? 'Staff account updated.' : ('Created ' + ures.user.name + ' (PIN ' + ures.user.pin + ')'));
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      stopVoice();
      if (lightboxState) lightboxState = null;
      else if (activeModal) activeModal = null;
      else if (activeDrawer) activeDrawer = null;
      renderOverlays();
    }
  });

  renderAll();
})();
