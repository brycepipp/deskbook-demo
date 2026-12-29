/* ShiftFeed — UI Views (Binder Book View, 4 Severities, Strict Role/Hotel Isolation, Auto-Read) */
(function () {
  var S = function () { return window.DeskBookV21State; };
  var D = function () { return window.DeskBookV21Data; };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatTimeOnly(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    var now = new Date();
    var sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    var y = new Date(); y.setDate(y.getDate() - 1);
    var isYest = d.getFullYear() === y.getFullYear() && d.getMonth() === y.getMonth() && d.getDate() === y.getDate();
    var time = formatTimeOnly(iso);
    if (sameDay) return 'Today, ' + time;
    if (isYest) return 'Yesterday, ' + time;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + time;
  }

  function formatGroupLabel(log) {
    var d = new Date(log.createdAt);
    var now = new Date();
    var y = new Date(); y.setDate(y.getDate() - 1);
    var dayPart = (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate())
      ? 'Today'
      : ((d.getFullYear() === y.getFullYear() && d.getMonth() === y.getMonth() && d.getDate() === y.getDate())
        ? 'Yesterday'
        : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }));
    return dayPart + (log.shift ? ' — ' + log.shift : '');
  }

  function formatReminderDate(ymd) {
    if (!ymd) return '';
    var parts = ymd.split('-');
    if (parts.length !== 3) return ymd;
    var target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var diffDays = Math.round((target - today) / 86400000);
    var label = target.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    if (diffDays === 0) return 'Today (' + label + ')';
    if (diffDays === 1) return 'Tomorrow (' + label + ')';
    if (diffDays > 1) return 'In ' + diffDays + ' days (' + label + ')';
    return 'Past due (' + label + ')';
  }

  function countExtraFilters(f) {
    var c = 0;
    if (f.severity !== 'all' && f.severity !== 'high') c++;
    if (f.status !== 'all' && f.status !== 'active') c++;
    if (f.category !== 'all') c++;
    if (f.datePreset !== 'all') c++;
    if (f.sortBy !== 'newest') c++;
    return c;
  }

  function hasAnyFilter(f) {
    return (f.search && f.search.trim() !== '') || f.severity !== 'all' || f.status !== 'all' ||
      f.category !== 'all' || f.datePreset !== 'all' || !!f.tag || !!f.roomKey || f.unreadOnly || f.pinnedOnly;
  }

  function renderBrandLogo() {
    return (
      '<svg width="22" height="22" viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
        '<path d="M43 19H28a8 8 0 0 0 0 16h8a8 8 0 0 1 0 16H21" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>' +
        '<path d="M38 12l8 7-8 7" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M26 44l-8 7 8 7" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function renderTurtleSvg() {
    return '<svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true"><ellipse cx="16" cy="24" rx="7" ry="4.5" transform="rotate(-25 16 24)" fill="#99F6E4"/><ellipse cx="48" cy="24" rx="7" ry="4.5" transform="rotate(25 48 24)" fill="#99F6E4"/><ellipse cx="19" cy="45" rx="6" ry="4" transform="rotate(30 19 45)" fill="#99F6E4"/><ellipse cx="45" cy="45" rx="6" ry="4" transform="rotate(-30 45 45)" fill="#99F6E4"/><circle cx="32" cy="14" r="6.5" fill="#CCFBF1"/><circle cx="29.6" cy="12.5" r="1.2" fill="#0F172A"/><circle cx="34.4" cy="12.5" r="1.2" fill="#0F172A"/><ellipse cx="32" cy="35" rx="15" ry="17" fill="#064E3B" stroke="#CCFBF1" stroke-width="2.5"/><polygon points="32,24 39,29 39,38 32,43 25,38 25,29" fill="#10B981" stroke="#CCFBF1" stroke-width="1.6"/><path d="M32 18V24M39 29L46 27M39 38L45 42M32 43V51M25 38L19 42M25 29L18 27" stroke="#CCFBF1" stroke-width="1.5"/></svg>';
  }

  /* Shared Catch-Up Banner (NO "Mark all seen" button!) */
  function renderCatchUpBanner() {
    var unread = S().getUnreadCount();
    if (unread <= 0) return '';
    var me = S().getActiveUser();
    return (
      '<div class="catchup-banner">' +
        '<div class="catchup-text">' +
          '<h3>Hi ' + esc(me.name) + ' — you have ' + unread + ' ' + (unread === 1 ? 'note' : 'notes') + ' to catch up on</h3>' +
          '<p class="catchup-rule-note">Includes everything from the last 24 hours + Critical (last 7 days) + all 🐢 Per Tanna notes. Opening a note marks it as read automatically.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" data-action="open-briefing">▶ Catch Me Up (' + unread + ')</button>' +
      '</div>'
    );
  }

  function renderMentionBanner() {
    var mentions = S().getMentionsForActiveUser();
    if (!mentions.length) return '';
    return (
      '<div class="mention-banner">' +
        '<span>📣 You were @mentioned in <strong>' + mentions.length + '</strong> unread ' + (mentions.length === 1 ? 'note' : 'notes') + ' — "' + esc(mentions[0].title) + '"</span>' +
        '<button type="button" class="btn btn-sm" data-action="open-log" data-id="' + esc(mentions[0].id) + '">Open Note →</button>' +
      '</div>'
    );
  }

  function renderTopbar() {
    var st = S().get();
    var user = S().getActiveUser();
    var effPid = S().getEffectivePropertyId();
    var activeProp = effPid === 'all' ? null : S().getPropertyById(effPid);
    var propDotColor = activeProp ? activeProp.color : '#10B981';

    var propControl = '';
    if (S().canSeeAllProperties()) {
      var propOptions = '<option value="all"' + (st.activePropertyId === 'all' ? ' selected' : '') + '>All Properties</option>';
      st.properties.forEach(function (p) {
        propOptions += '<option value="' + esc(p.id) + '"' + (st.activePropertyId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>';
      });
      propOptions += '<option value="__add__">+ Add New Business…</option>';
      propControl =
        '<div class="property-select-wrap" title="Switch hotel / business">' +
          '<span class="property-dot" style="background:' + esc(propDotColor) + '"></span>' +
          '<select id="property-switcher" class="property-select" aria-label="Select property">' + propOptions + '</select>' +
        '</div>';
    } else {
      propControl =
        '<div class="property-locked-pill" title="Your account is assigned strictly to this hotel">' +
          '<span class="property-dot" style="background:' + esc(propDotColor) + '"></span>' +
          '<span>' + esc(activeProp ? activeProp.name : 'Hotel') + '</span>' +
        '</div>';
    }

    var darkIcon = st.theme === 'dark' ? '☀️' : '🌙';

    return (
      '<header class="topbar">' +
        '<div class="topbar-inner">' +
          '<div class="topbar-left">' +
            '<button class="brand" data-action="go-home" type="button">' +
              '<span class="brand-icon">' + renderBrandLogo() + '</span>' +
              '<span>Shift<span class="brand-accent">Feed</span></span>' +
            '</button>' +
            '<span class="version-pill">v2.1</span>' +
            propControl +
          '</div>' +
          '<div class="topbar-right">' +
            '<button class="btn btn-sm" data-action="open-contacts" type="button">📞 Contacts</button>' +
            '<button class="user-switch-btn' + (user.isOwner ? ' is-owner' : '') + '" data-action="open-switch-user" type="button" title="Switch account or enter PIN">' +
              '<span class="user-avatar" style="background:' + esc(user.color) + '">' + esc(user.avatar) + '</span>' +
              '<span class="user-meta">' +
                '<span class="user-meta-name">' + (user.isOwner ? '🐢 ' : '') + esc(user.name) + '</span>' +
                '<span class="user-meta-role">' + esc(user.role) + ' • Switch</span>' +
              '</span>' +
            '</button>' +
            '<button class="btn btn-icon" data-action="toggle-theme" type="button" aria-label="Toggle dark mode">' + darkIcon + '</button>' +
            '<button class="btn btn-primary topbar-new-btn" data-action="open-new-log" type="button">+ Write Note</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function renderTabs() {
    var st = S().get();
    var unread = S().getUnreadCount();
    var upcomingCount = S().getUpcomingReminders().length;
    var activeGrudges = st.grudges.filter(function (g) { return g.status !== 'forgiven'; }).length;
    var effPid = S().getEffectivePropertyId();
    var activeProp = effPid === 'all' ? null : S().getPropertyById(effPid);
    var propLabel = activeProp ? activeProp.name : ('All ' + st.properties.length + ' Properties');

    function tabBtn(key, label, badgeHtml, extraCls) {
      var active = st.activeTab === key ? ' active' : '';
      return '<button class="tab-btn' + active + (extraCls || '') + '" data-action="switch-tab" data-tab="' + key + '" type="button">' + label + (badgeHtml || '') + '</button>';
    }

    var badge = unread > 0 ? '<span class="tab-badge">' + unread + '</span>' : '';
    var manageTab = S().isAdminOrOwner() ? tabBtn('manage', 'Team & Hotels', '') : '';
    var tannaTab = S().isOwner() ? tabBtn('tanna', '🐢 Tanna\'s Hub', activeGrudges > 0 ? '<span class="tab-badge">' + activeGrudges + '</span>' : '', ' tab-tanna') : '';

    return (
      '<div class="tab-strip">' +
        '<nav class="tab-nav" aria-label="Main views">' +
          tabBtn('book', '📖 The Book', badge) +
          tabBtn('feed', 'Shift Feed', '') +
          tabBtn('upcoming', 'Reminders', upcomingCount > 0 ? '<span class="tab-badge neutral">' + upcomingCount + '</span>' : '') +
          tabBtn('rooms', 'Room History', '') +
          manageTab +
          tannaTab +
        '</nav>' +
        '<div class="shift-context"><span><strong>' + esc(propLabel) + '</strong></span><span>•</span><span>' + esc(S().getCurrentShift()) + '</span></div>' +
      '</div>'
    );
  }

  function renderMobileBottomNav() {
    var st = S().get();
    var unread = S().getUnreadCount();
    function mbn(key, icon, label, badge, extraCls) {
      var active = st.activeTab === key ? ' active' : '';
      return '<button type="button" class="mbn-btn' + active + (extraCls || '') + '" data-action="switch-tab" data-tab="' + key + '"><span class="mbn-icon">' + icon + '</span><span>' + label + '</span>' + (badge > 0 ? '<span class="mbn-dot">' + badge + '</span>' : '') + '</button>';
    }
    return (
      '<button type="button" class="mobile-fab" data-action="open-new-log" aria-label="Write new note">+</button>' +
      '<nav class="mobile-bottom-nav" aria-label="Mobile navigation">' +
        mbn('book', '📖', 'Book', unread) +
        mbn('feed', '📋', 'Feed', 0) +
        mbn('upcoming', '📅', 'Remind', 0) +
        mbn('rooms', '🚪', 'Rooms', 0) +
        (S().isOwner() ? mbn('tanna', '🐢', 'Tanna', 0, ' mbn-tanna') : '') +
      '</nav>'
    );
  }

  /* ===== NEW: "📖 The Book" Simple Binder View (First Tab!) ===== */
  function renderBookView() {
    var st = S().get();
    var book = S().getBookData();
    var effPid = S().getEffectivePropertyId();
    var activeProp = effPid === 'all' ? null : S().getPropertyById(effPid);
    var hotelTitle = activeProp ? activeProp.name : ('All ' + st.properties.length + ' Properties');

    var selKey = st.selectedBookKey;
    var validDayKeys = book.days.map(function (d) { return d.key; });
    if (selKey !== 'important' && validDayKeys.indexOf(selKey) === -1) {
      selKey = book.days.length ? book.days[0].key : 'important';
    }

    var importantBtn =
      '<button type="button" class="book-tab tab-important' + (selKey === 'important' ? ' active' : '') + '" data-action="select-book-day" data-key="important">' +
        '<span>🚨 Critical &amp; 🐢 Per Tanna</span>' +
        '<span class="book-tab-meta">' +
          (book.importantUnread > 0 ? '<span class="book-unread-dot" title="Unread Catch-Up items"></span>' : '') +
          '<span class="book-tab-count tabular">' + book.importantLogs.length + '</span>' +
        '</span>' +
      '</button>';

    var dayTabs = book.days.map(function (d) {
      return (
        '<button type="button" class="book-tab' + (selKey === d.key ? ' active' : '') + '" data-action="select-book-day" data-key="' + esc(d.key) + '">' +
          '<span>' + esc(d.shortLabel) + '</span>' +
          '<span class="book-tab-meta">' +
            (d.unreadCount > 0 ? '<span class="book-unread-dot" title="' + d.unreadCount + ' unread"></span>' : '') +
            '<span class="book-tab-count tabular">' + d.logs.length + '</span>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    var pageKicker = '';
    var pageTitle = '';
    var pageSub = '';
    var pageLogs = [];
    var prevKey = null, nextKey = null;

    if (selKey === 'important') {
      pageKicker = 'Pinned Standing Binder Tab • ' + hotelTitle;
      pageTitle = '🚨 Critical & 🐢 Per Tanna Notes';
      pageSub = 'All high-priority incidents and standing instructions from Aunt Tanna. Click any note to open and read it.';
      pageLogs = book.importantLogs;
      if (book.days.length) nextKey = book.days[0].key;
    } else {
      var idx = validDayKeys.indexOf(selKey);
      var dayObj = book.days[idx];
      pageKicker = hotelTitle + ' Daily Log Page';
      pageTitle = dayObj ? dayObj.fullLabel : 'Daily Log';
      pageSub = dayObj ? (dayObj.logs.length + (dayObj.logs.length === 1 ? ' entry written on this date' : ' entries written on this date') + ' — click any entry to open the full note.') : '';
      pageLogs = dayObj ? dayObj.logs : [];
      if (idx > 0) prevKey = book.days[idx - 1].key; // newer day
      else prevKey = 'important';
      if (idx >= 0 && idx < book.days.length - 1) nextKey = book.days[idx + 1].key; // older day
    }

    var entriesHtml = pageLogs.length
      ? pageLogs.map(function (log) {
          var sev = D().severities[log.severity] || D().severities.fyi;
          var author = S().getUserById(log.authorId);
          var prop = S().getPropertyById(log.propertyId);
          var isUnread = S().isUnreadForCatchUp(log, st.activeUserId);
          var propBadge = (effPid === 'all' && prop) ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '';
          var replyCount = log.comments ? log.comments.filter(function (c) { return !c.system; }).length : 0;
          return (
            '<button type="button" class="book-entry sev-' + esc(log.severity) + (isUnread ? ' is-unread' : '') + '" data-action="open-log" data-id="' + esc(log.id) + '">' +
              '<div class="book-entry-top">' +
                '<div class="badge-row">' +
                  propBadge +
                  (log.pinned ? '<span class="badge badge-pin">📌 Pinned</span>' : '') +
                  (isUnread ? '<span class="badge badge-unread">New</span>' : '') +
                  '<span class="badge badge-sev-' + esc(log.severity) + '">' + esc(sev.icon) + ' ' + esc(sev.label) + '</span>' +
                  (log.room ? '<span class="badge badge-room">🚪 ' + esc(log.room) + '</span>' : '') +
                  (log.status === 'resolved' ? '<span class="badge badge-status-resolved">Resolved ✓</span>' : '') +
                '</div>' +
                '<span class="book-entry-time tabular">' + esc(selKey === 'important' ? formatDateTime(log.createdAt) : formatTimeOnly(log.createdAt)) + '</span>' +
              '</div>' +
              '<div class="book-entry-title">' + esc(log.title) + '</div>' +
              '<div class="book-entry-body">' + esc(log.body) + '</div>' +
              '<div class="book-entry-foot">' +
                '<span>Written by <strong>' + esc(author ? author.name : 'Staff') + '</strong> • ' + esc(log.shift) + (log.attachments && log.attachments.length ? ' • 📎 Photo' : '') + (replyCount ? ' • 💬 ' + replyCount + (replyCount === 1 ? ' update' : ' updates') : '') + '</span>' +
                '<span class="book-open-link">' + (isUnread ? 'Open to Read →' : 'Read Note →') + '</span>' +
              '</div>' +
            '</button>'
          );
        }).join('')
      : '<div style="padding:52px 24px;text-align:center;color:var(--muted);"><div style="font-size:32px;margin-bottom:8px;">📖</div><div style="font-size:16px;font-weight:700;color:var(--navy);">No notes on this page</div><div style="font-size:14px;margin-top:4px;">Tap Write Note to add an entry to the book.</div></div>';

    var pageNav =
      '<div class="book-page-nav">' +
        (nextKey ? '<button type="button" class="btn btn-sm" data-action="select-book-day" data-key="' + esc(nextKey) + '">← Older Page</button>' : '<span></span>') +
        '<span style="font-size:12.5px;color:var(--muted);font-weight:600;">Simple Binder View</span>' +
        (prevKey ? '<button type="button" class="btn btn-sm" data-action="select-book-day" data-key="' + esc(prevKey) + '">Newer Page →</button>' : '<span></span>') +
      '</div>';

    return (
      renderCatchUpBanner() +
      renderMentionBanner() +
      '<div class="book-layout">' +
        '<aside class="book-tabs-col" aria-label="Date tabs">' +
          importantBtn +
          '<div class="book-tab-heading">By Date</div>' +
          dayTabs +
        '</aside>' +
        '<section class="book-page" aria-label="Logbook page">' +
          '<div class="book-page-header">' +
            '<div>' +
              '<div class="book-page-kicker">' + esc(pageKicker) + '</div>' +
              '<h2 class="book-page-title">' + esc(pageTitle) + '</h2>' +
              '<p class="book-page-sub">' + esc(pageSub) + '</p>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" data-action="open-new-log">+ Write Note</button>' +
          '</div>' +
          '<div class="book-entries">' + entriesHtml + '</div>' +
          pageNav +
        '</section>' +
      '</div>'
    );
  }

  /* ===== Log Card for Shift Feed / Reminders / Rooms ===== */
  function renderLogCard(log) {
    var st = S().get();
    var sev = D().severities[log.severity] || D().severities.fyi;
    var status = D().statuses[log.status] || D().statuses.open;
    var author = S().getUserById(log.authorId);
    var prop = S().getPropertyById(log.propertyId);
    var effPid = S().getEffectivePropertyId();
    var isUnread = S().isUnreadForCatchUp(log, st.activeUserId);
    var replyCount = log.comments ? log.comments.filter(function (c) { return !c.system; }).length : 0;
    var rKey = S().getRoomKeyForLog(log);

    // STRICT: Only Owner (Aunt Tanna) and Admin (cousin) can see read receipt counts!
    var readReceiptHtml = '';
    if (S().canSeeReadReceipts()) {
      var eligibleUsers = S().getUsersForProperty(log.propertyId);
      var readCount = eligibleUsers.filter(function (u) { return log.readBy && log.readBy.indexOf(u.id) !== -1; }).length;
      readReceiptHtml = '<span class="meta-stat tabular" title="Read receipts (Owner & Admin only)">👁 ' + readCount + '/' + eligibleUsers.length + '</span>';
    }

    var propBadge = (effPid === 'all' && prop) ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '';
    var thumbHtml = (log.attachments && log.attachments.length)
      ? '<div class="thumb-strip">' + log.attachments.slice(0, 2).map(function (att) {
          return '<span class="thumb-item"><img class="thumb-img" src="' + esc(att.dataUrl) + '" alt="' + esc(att.name) + '" /><span>' + esc(att.name) + '</span></span>';
        }).join('') + '</div>'
      : '';

    var reactionHtml = '';
    Object.keys(log.reactions || {}).forEach(function (emoji) {
      var list = log.reactions[emoji];
      if (!list || !list.length) return;
      reactionHtml += '<button type="button" class="reaction-pill' + (list.indexOf(st.activeUserId) !== -1 ? ' active' : '') + '" data-action="toggle-reaction" data-id="' + esc(log.id) + '" data-emoji="' + esc(emoji) + '">' + esc(emoji) + ' ' + list.length + '</button>';
    });

    return (
      '<article class="log-card sev-' + esc(log.severity) + (isUnread ? ' is-unread' : '') + (log.status === 'resolved' ? ' is-resolved' : '') + (log.archived ? ' is-archived' : '') + '" data-action="open-log" data-id="' + esc(log.id) + '">' +
        '<div class="log-card-top">' +
          '<div class="badge-row">' +
            propBadge +
            (log.pinned ? '<span class="badge badge-pin">📌 Pinned</span>' : '') +
            (isUnread ? '<span class="badge badge-unread">New</span>' : '') +
            (log.archived ? '<span class="badge badge-status-open">Archived</span>' : '') +
            (log.category === 'Team Shoutout' ? '<span class="badge badge-shoutout">🌟 Shoutout</span>' : '') +
            '<span class="badge badge-sev-' + esc(log.severity) + '">' + esc(sev.icon) + ' ' + esc(sev.short) + '</span>' +
            '<span class="badge badge-status-' + esc(log.status) + '">' + esc(status.label) + '</span>' +
            (log.room ? '<button type="button" class="badge badge-room" data-action="filter-room" data-room-key="' + esc(rKey) + '">🚪 ' + esc(log.room) + '</button>' : '') +
            (log.reminderDate ? '<span class="badge badge-reminder">📅 ' + esc(formatReminderDate(log.reminderDate)) + '</span>' : '') +
          '</div>' +
          '<span class="log-card-time tabular">' + esc(formatDateTime(log.createdAt)) + '</span>' +
        '</div>' +
        '<h3 class="log-title">' + esc(log.title) + '</h3>' +
        '<p class="log-body">' + esc(log.body) + '</p>' +
        thumbHtml +
        '<div class="log-card-footer">' +
          '<div class="footer-left">' +
            '<span class="author-pill"><span class="tiny-avatar" style="background:' + esc(author ? author.color : '#64748B') + '">' + esc(author ? author.avatar : '?') + '</span><strong>' + esc(author ? author.name : 'Staff') + '</strong></span>' +
            reactionHtml +
          '</div>' +
          '<div class="footer-right">' +
            '<span class="meta-stat tabular">💬 ' + replyCount + '</span>' +
            readReceiptHtml +
            '<span class="book-open-link" style="font-size:12.5px;">Open →</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderFilterSummaryHtml(logs) {
    var f = S().get().filters;
    var chips = [];
    if (f.unreadOnly) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="unreadOnly">To Catch Up ✕</button>');
    if (f.pinnedOnly) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="pinnedOnly">Pinned only ✕</button>');
    if (f.status === 'active') chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="status">Open & In Progress ✕</button>');
    if (f.severity === 'high') chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="severity">Critical & Per Tanna ✕</button>');
    if (f.tag) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="tag">#' + esc(f.tag) + ' ✕</button>');
    if (f.roomKey) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="roomKey">Room filter ✕</button>');
    if (f.search && f.search.trim()) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="search">"' + esc(f.search.trim()) + '" ✕</button>');
    return '<div class="active-filters"><span class="filter-summary tabular">Showing <strong>' + logs.length + '</strong> ' + (logs.length === 1 ? 'note' : 'notes') + '</span>' + chips.join('') + (hasAnyFilter(f) ? '<button type="button" class="btn btn-sm btn-ghost" data-action="reset-filters">Clear all</button>' : '') + '</div>';
  }

  function renderFeedListInner(logs) {
    if (!logs.length) {
      return '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-title">No notes match right now</div><div class="empty-sub">Clear your filters or write a new shift note.</div><button class="btn" type="button" data-action="reset-filters">Clear Filters</button></div>';
    }
    var sortBy = S().get().filters.sortBy;
    if (sortBy === 'newest' || sortBy === 'oldest') {
      var html = '', lastLabel = '';
      logs.forEach(function (log) {
        var label = formatGroupLabel(log);
        if (label !== lastLabel) { html += '<div class="shift-divider">' + esc(label) + '</div>'; lastLabel = label; }
        html += renderLogCard(log);
      });
      return '<div class="feed-list">' + html + '</div>';
    }
    return '<div class="feed-list">' + logs.map(renderLogCard).join('') + '</div>';
  }

  function renderFeedView() {
    var st = S().get();
    var f = st.filters;
    var kpis = S().getKPIs();
    var logs = S().getFilteredLogs();
    var pinnedLogs = S().getScopedLogs(false).filter(function (l) { return l.pinned; });
    var extraCount = countExtraFilters(f);
    var catOptions = '<option value="all"' + (f.category === 'all' ? ' selected' : '') + '>All Categories</option>' +
      D().categories.map(function (c) { return '<option value="' + esc(c) + '"' + (f.category === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');

    var pinnedHtml = (pinnedLogs.length && !hasAnyFilter(f))
      ? '<section class="pinned-section"><div class="pinned-header">📌 Pinned Must-Read Alerts (' + pinnedLogs.length + ')</div><div class="pinned-list">' +
          pinnedLogs.map(function (pl) {
            var sev = D().severities[pl.severity] || D().severities.fyi;
            return '<div class="pinned-row" data-action="open-log" data-id="' + esc(pl.id) + '"><div><div class="pinned-row-title">' + esc(sev.icon) + ' ' + esc(pl.title) + '</div><div class="pinned-row-meta">' + (pl.room ? 'Room ' + esc(pl.room) + ' • ' : '') + esc(formatDateTime(pl.createdAt)) + '</div></div><span class="btn btn-sm">Open →</span></div>';
          }).join('') + '</div></section>'
      : '';

    var moreFiltersHtml = st.moreFiltersOpen
      ? '<div class="more-filters-panel">' +
          '<select id="filter-severity" class="select">' +
            '<option value="all"' + (f.severity === 'all' ? ' selected' : '') + '>All Severities</option>' +
            '<option value="high"' + (f.severity === 'high' ? ' selected' : '') + '>Critical & Per Tanna</option>' +
            '<option value="critical"' + (f.severity === 'critical' ? ' selected' : '') + '>🚨 Critical</option>' +
            '<option value="per_tanna"' + (f.severity === 'per_tanna' ? ' selected' : '') + '>🐢 Per Tanna</option>' +
            '<option value="followup"' + (f.severity === 'followup' ? ' selected' : '') + '>🟡 Follow-Up</option>' +
            '<option value="fyi"' + (f.severity === 'fyi' ? ' selected' : '') + '>🔵 FYI</option>' +
          '</select>' +
          '<select id="filter-status" class="select">' +
            '<option value="all"' + (f.status === 'all' ? ' selected' : '') + '>All Statuses</option>' +
            '<option value="active"' + (f.status === 'active' ? ' selected' : '') + '>Open & In Progress</option>' +
            '<option value="open"' + (f.status === 'open' ? ' selected' : '') + '>Open Only</option>' +
            '<option value="in_progress"' + (f.status === 'in_progress' ? ' selected' : '') + '>In Progress Only</option>' +
            '<option value="resolved"' + (f.status === 'resolved' ? ' selected' : '') + '>Resolved</option>' +
            (S().isAdminOrOwner() ? '<option value="archived"' + (f.status === 'archived' ? ' selected' : '') + '>Archived</option>' : '') +
          '</select>' +
          '<select id="filter-category" class="select">' + catOptions + '</select>' +
          '<select id="filter-date" class="select">' +
            '<option value="all"' + (f.datePreset === 'all' ? ' selected' : '') + '>All Dates</option>' +
            '<option value="today"' + (f.datePreset === 'today' ? ' selected' : '') + '>Today</option>' +
            '<option value="yesterday"' + (f.datePreset === 'yesterday' ? ' selected' : '') + '>Yesterday</option>' +
            '<option value="7d"' + (f.datePreset === '7d' ? ' selected' : '') + '>Last 7 Days</option>' +
            '<option value="custom"' + (f.datePreset === 'custom' ? ' selected' : '') + '>Pick a Date…</option>' +
          '</select>' +
          '<select id="filter-sort" class="select">' +
            '<option value="newest"' + (f.sortBy === 'newest' ? ' selected' : '') + '>Sort: Newest</option>' +
            '<option value="oldest"' + (f.sortBy === 'oldest' ? ' selected' : '') + '>Sort: Oldest</option>' +
            '<option value="severity"' + (f.sortBy === 'severity' ? ' selected' : '') + '>Sort: Severity</option>' +
            '<option value="active"' + (f.sortBy === 'active' ? ' selected' : '') + '>Sort: Recent Updates</option>' +
          '</select>' +
        '</div>' + (f.datePreset === 'custom' ? '<div style="margin-top:10px;max-width:220px;"><input type="date" id="filter-custom-date" class="input" value="' + esc(f.customDate) + '" /></div>' : '')
      : '';

    return (
      (!hasAnyFilter(f) ? renderCatchUpBanner() + renderMentionBanner() : '') +
      '<section class="kpi-grid">' +
        '<button type="button" class="kpi-card' + (f.unreadOnly ? ' active' : '') + '" data-action="kpi-filter" data-kpi="unread"><div><div class="kpi-label">To Catch Up</div><div class="kpi-value tabular">' + kpis.unread + '</div><div class="kpi-sub">24h • Crit 7d • Tanna</div></div><span class="kpi-icon blue">👁</span></button>' +
        '<button type="button" class="kpi-card' + (f.status === 'active' && f.severity === 'all' ? ' active' : '') + '" data-action="kpi-filter" data-kpi="active"><div><div class="kpi-label">Open / Active</div><div class="kpi-value tabular">' + kpis.active + '</div><div class="kpi-sub">Open + In Progress</div></div><span class="kpi-icon amber">📂</span></button>' +
        '<button type="button" class="kpi-card' + (f.severity === 'high' ? ' active' : '') + '" data-action="kpi-filter" data-kpi="high"><div><div class="kpi-label">Critical & Per Tanna</div><div class="kpi-value tabular">' + kpis.highActive + '</div><div class="kpi-sub">Top priority</div></div><span class="kpi-icon red">🚨</span></button>' +
        '<button type="button" class="kpi-card' + (f.pinnedOnly ? ' active' : '') + '" data-action="kpi-filter" data-kpi="pinned"><div><div class="kpi-label">Pinned Notices</div><div class="kpi-value tabular">' + kpis.pinned + '</div><div class="kpi-sub">Stuck to top</div></div><span class="kpi-icon orange">📌</span></button>' +
      '</section>' +
      pinnedHtml +
      '<section class="toolbar">' +
        '<div class="toolbar-simple">' +
          '<div class="search-wrap"><span class="search-icon">🔍</span><input id="filter-search" type="search" class="input search-input" placeholder="Search notes, plates, rooms, names…" value="' + esc(f.search) + '" /></div>' +
          '<div class="quick-pills">' +
            '<button type="button" class="quick-pill' + (!hasAnyFilter(f) ? ' active' : '') + '" data-action="quick-filter" data-qf="all">All</button>' +
            '<button type="button" class="quick-pill' + (f.unreadOnly ? ' active' : '') + '" data-action="quick-filter" data-qf="unread">Catch Up</button>' +
            '<button type="button" class="quick-pill' + (f.status === 'active' ? ' active' : '') + '" data-action="quick-filter" data-qf="active">Needs Action</button>' +
          '</div>' +
          '<button type="button" class="btn btn-sm" data-action="toggle-more-filters">More Filters' + (extraCount > 0 ? ' (' + extraCount + ')' : '') + (st.moreFiltersOpen ? ' ▴' : ' ▾') + '</button>' +
        '</div>' +
        moreFiltersHtml +
        '<div id="feed-summary-slot">' + renderFilterSummaryHtml(logs) + '</div>' +
      '</section>' +
      '<div id="feed-list-slot">' + renderFeedListInner(logs) + '</div>'
    );
  }

  /* ===== Aunt Tanna's Owner-Only Turtle Hub ===== */
  function renderTannaView() {
    if (!S().isOwner()) return '<div class="empty-state"><div class="empty-icon">🔒</div><div class="empty-title">Owner-Only Hub</div></div>';
    var st = S().get();
    var sub = st.tannaSubTab || 'snapshot';
    var activeGrudges = st.grudges.filter(function (g) { return g.status !== 'forgiven'; }).length;

    return (
      '<div class="tanna-hub">' +
        '<div class="tanna-hero">' +
          '<div class="tanna-hero-left"><div class="turtle-badge">' + renderTurtleSvg() + '</div><div><h2>Welcome back Tanna!</h2><p>It\'s a good day for turtles and grudges — let\'s see who didn\'t read the shift feed and talk about who is going in the Grudge Book.</p></div></div>' +
          '<span class="tanna-owner-pill">🔒 Owner-Only Turtle Hub</span>' +
        '</div>' +
        '<div class="tanna-subtabs">' +
          '<button type="button" class="tanna-subtab' + (sub === 'snapshot' ? ' active' : '') + '" data-action="tanna-subtab" data-sub="snapshot">📊 Snapshot & Read Check</button>' +
          '<button type="button" class="tanna-subtab' + (sub === 'grudges' ? ' active' : '') + '" data-action="tanna-subtab" data-sub="grudges">🐢 Tanna\'s Grudge Book (' + activeGrudges + ')</button>' +
          '<button type="button" class="tanna-subtab' + (sub === 'manage' ? ' active' : '') + '" data-action="tanna-subtab" data-sub="manage">⚙️ Manage & Backups</button>' +
        '</div>' +
        (sub === 'grudges' ? renderTannaGrudgeBook() : (sub === 'manage' ? renderTannaManage() : renderTannaSnapshot())) +
      '</div>'
    );
  }

  function renderTannaSnapshot() {
    var st = S().get();
    var cards = st.properties.map(function (p) {
      var k = S().getKPIs(p.id);
      return (
        '<div class="prop-card">' +
          '<div class="prop-head"><span class="prop-swatch" style="background:' + esc(p.color) + '">' + esc(p.short) + '</span><div><div style="font-weight:800;font-size:15.5px;color:var(--navy);">' + esc(p.name) + '</div><div style="font-size:12px;color:var(--muted);">' + esc(p.subtitle) + '</div></div></div>' +
          '<div class="prop-stats tabular"><span>' + k.active + ' open</span><span>•</span><span style="color:var(--critical);">' + k.highActive + ' crit/Tanna</span><span>•</span><span style="color:var(--resolved);">' + k.resolvedToday + ' done today</span></div>' +
          '<button class="btn btn-sm" type="button" data-action="jump-property" data-id="' + esc(p.id) + '">Open Book →</button>' +
        '</div>'
      );
    }).join('');

    var auditOpts = '<option value="all"' + (st.auditPropertyId === 'all' ? ' selected' : '') + '>All Properties</option>' +
      st.properties.map(function (p) { return '<option value="' + esc(p.id) + '"' + (st.auditPropertyId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');

    var audit = S().getDailyReadAccountability(st.auditPropertyId);
    var rows = audit.rows.map(function (row) {
      var u = row.user;
      var homeProp = u.propertyId === 'all' ? 'All Hotels' : ((S().getPropertyById(u.propertyId) || {}).name || '');
      var chips = row.missedLogs.map(function (ml) { return '<button type="button" class="missed-chip" data-action="open-log" data-id="' + esc(ml.id) + '">' + esc((D().severities[ml.severity] || D().severities.fyi).icon + ' ' + ml.title) + '</button>'; }).join('');
      return (
        '<div class="read-audit-row ' + (row.missedCount > 0 ? 'has-missed' : 'all-good') + '">' +
          '<div class="read-audit-top">' +
            '<div class="user-row-info"><span class="user-avatar" style="background:' + esc(u.color) + '">' + esc(u.avatar) + '</span><div><div style="font-weight:800;color:var(--navy);">' + esc(u.name) + ' <span style="font-weight:500;font-size:12.5px;color:var(--muted);">• ' + esc(u.role) + ' (' + esc(homeProp) + ')</span></div><div style="font-size:12.5px;font-weight:600;color:' + (row.missedCount > 0 ? 'var(--critical)' : 'var(--resolved)') + ';" class="tabular">' +
              (row.missedCount > 0 ? ('⚠ Hasn\'t opened ' + row.missedCount + ' of ' + row.totalCount + ' Catch-Up notes (' + row.pct + '% read)') : ('✓ Caught up! Opened all ' + row.totalCount + ' Catch-Up notes')) +
            '</div></div></div>' +
            (row.missedCount > 0 ? '<button type="button" class="btn btn-sm btn-turtle" data-action="send-to-grudge" data-user-id="' + esc(u.id) + '">🐢 Add to Grudge Book</button>' : '<span class="badge badge-status-resolved">Turtle Approved ✓</span>') +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill' + (row.missedCount > 0 ? ' warn' : '') + '" style="width:' + row.pct + '%"></div></div>' +
          (row.missedCount > 0 ? '<div class="missed-chips">' + chips + '</div>' : '') +
        '</div>'
      );
    }).join('');

    return (
      '<section class="tanna-section"><div class="section-head"><div><h2>☕ Morning Portfolio Snapshot</h2><p class="section-sub">All your hotels side-by-side.</p></div></div><div class="card-grid-3">' + cards + '</div></section>' +
      '<section class="tanna-section"><div class="section-head"><div><h2>👀 Who Hasn\'t Read the Feed? (Owner &amp; Admin Only)</h2><p class="section-sub">Uses your exact Catch-Up rule: last 24h + Critical (last 7 days) + all 🐢 Per Tanna notes — scoped strictly to each employee\'s own hotel.</p></div><select id="audit-property-filter" class="select" style="width:auto;min-width:170px;">' + auditOpts + '</select></div><div class="audit-list">' + rows + '</div></section>'
    );
  }

  function renderGrudgeCard(g) {
    var target = S().getUserById(g.targetUserId);
    var prop = S().getPropertyById(g.propertyId);
    var lvl = D().grudgeLevels[g.level] || D().grudgeLevels.side_eye;
    var gst = D().grudgeStatuses[g.status] || D().grudgeStatuses.active;
    var rxHtml = '';
    Object.keys(g.reactions || {}).forEach(function (emoji) {
      var list = g.reactions[emoji];
      if (!list || !list.length) return;
      rxHtml += '<button type="button" class="reaction-pill active" data-action="toggle-grudge-reaction" data-id="' + esc(g.id) + '" data-emoji="' + esc(emoji) + '">' + esc(emoji) + ' ' + list.length + '</button>';
    });
    return (
      '<article class="grudge-card level-' + esc(g.level) + (g.status === 'forgiven' ? ' is-forgiven' : '') + '" data-action="open-grudge" data-id="' + esc(g.id) + '">' +
        '<div class="log-card-top"><div class="badge-row"><span class="badge badge-grudge-' + esc(g.level) + '">' + esc(lvl.icon) + ' ' + esc(lvl.label) + '</span><span class="badge badge-gstatus-' + esc(g.status) + '">' + esc(gst.label) + '</span>' + (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') + '</div><span class="log-card-time">' + esc(formatDateTime(g.createdAt)) + '</span></div>' +
        '<h3 class="log-title">' + esc(g.title) + '</h3><p class="log-body">' + esc(g.body) + '</p>' +
        '<div class="log-card-footer"><div class="footer-left"><span class="author-pill"><span class="tiny-avatar" style="background:' + esc(target ? target.color : '#64748B') + '">' + esc(target ? target.avatar : '?') + '</span>About: <strong>' + esc(target ? target.name : 'Staff') + '</strong></span>' + rxHtml + '</div><div class="footer-right"><span class="meta-stat tabular">💬 ' + (g.comments ? g.comments.length : 0) + ' notes</span><span class="btn btn-sm">Open →</span></div></div>' +
      '</article>'
    );
  }

  function renderTannaGrudgeBook() {
    var st = S().get();
    var gf = st.grudgeFilters;
    var list = S().getFilteredGrudges();
    var userOpts = '<option value="all"' + (gf.targetUserId === 'all' ? ' selected' : '') + '>All Staff</option>' + st.users.map(function (u) { return '<option value="' + esc(u.id) + '"' + (gf.targetUserId === u.id ? ' selected' : '') + '>' + esc(u.name) + '</option>'; }).join('');
    return (
      '<section class="tanna-section">' +
        '<div class="section-head"><div><h2>🐢 Tanna\'s Grudge Book</h2><p class="section-sub">Owner-only log for tracking who skipped the feed, reminders, and forgiveness.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn" data-action="open-grudge-templates">📝 Grudge Templates (' + st.grudgeTemplates.length + ')</button><button type="button" class="btn btn-turtle" data-action="open-new-grudge">+ Add to Grudge Book</button></div></div>' +
        '<div class="toolbar-simple" style="margin-bottom:16px;"><div class="search-wrap"><span class="search-icon">🔍</span><input id="grudge-search" type="search" class="input search-input" placeholder="Search grudges…" value="' + esc(gf.search) + '" /></div><select id="grudge-user-filter" class="select" style="width:auto;min-width:150px;">' + userOpts + '</select><select id="grudge-status-filter" class="select" style="width:auto;min-width:150px;"><option value="all"' + (gf.status === 'all' ? ' selected' : '') + '>All Statuses</option><option value="active"' + (gf.status === 'active' ? ' selected' : '') + '>Active Grudge</option><option value="thin_ice"' + (gf.status === 'thin_ice' ? ' selected' : '') + '>On Thin Ice</option><option value="forgiven"' + (gf.status === 'forgiven' ? ' selected' : '') + '>Forgiven ✓</option></select></div>' +
        (list.length ? '<div class="feed-list">' + list.map(renderGrudgeCard).join('') + '</div>' : '<div class="empty-state"><div class="empty-icon">🐢</div><div class="empty-title">The turtles are peaceful today!</div></div>') +
      '</section>'
    );
  }

  function renderTannaManage() {
    var st = S().get();
    return (
      '<section class="tanna-section">' +
        '<div class="section-head"><div><h2>⚙️ Owner Controls & Data Backups</h2></div></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;">' +
          '<button type="button" class="btn btn-turtle" data-action="open-add-user">+ Create Staff Login</button>' +
          '<button type="button" class="btn" data-action="open-add-property">+ Add Business</button>' +
          '<button type="button" class="btn btn-dark" data-action="export-csv">📊 Export Google Sheets (.csv)</button>' +
          '<button type="button" class="btn" data-action="switch-tab" data-tab="manage">Manage Hotels & Team →</button>' +
        '</div>' +
        '<div class="arch-grid">' +
          '<div class="arch-card"><h4>📊 Google Sheets Sync</h4><p>Export CSV now; live build syncs rows automatically into your own Google Sheet.</p></div>' +
          '<div class="arch-card"><h4>💾 UniFi Drive Backups</h4><p>Camera snapshots, PDFs, and nightly encrypted backups save directly onto your UniFi Drive.</p></div>' +
          '<div class="arch-card"><h4>🔒 Hosted on Your Domain</h4><p>Private subdomain with HTTPS, per-user logins, strict per-hotel isolation, and Owner-only lock.</p></div>' +
        '</div>' +
      '</section>' +
      '<section class="tanna-section"><p style="color:var(--text-secondary);font-size:14.5px;">Managing <strong>' + st.properties.length + '</strong> hotels • <strong>' + st.users.length + '</strong> staff accounts • <strong>' + st.logs.length + '</strong> notes • <strong>' + st.grudges.length + '</strong> grudge entries.</p></section>'
    );
  }

  function renderUpcomingView() {
    var list = S().getUpcomingReminders();
    return (
      '<div class="section-card"><div class="section-head"><div><h2>📅 Upcoming Reminders</h2><p class="section-sub">Future-dated notes for check-ins, VIP baskets, and vendors.</p></div><button class="btn btn-primary" type="button" data-action="open-new-reminder">+ Schedule Reminder</button></div>' +
        (list.length ? '<div class="feed-list">' + list.map(renderLogCard).join('') + '</div>' : '<div class="empty-state"><div class="empty-icon">📅</div><div class="empty-title">No scheduled reminders</div></div>') + '</div>'
    );
  }

  function renderRoomsView() {
    var st = S().get();
    var summary = S().getRoomSummary();
    var effPid = S().getEffectivePropertyId();
    if (!summary.length) return '<div class="section-card"><div class="empty-state"><div class="empty-icon">🚪</div><div class="empty-title">No room-tagged notes yet</div></div></div>';
    var selectedGroup = summary.filter(function (g) { return g.roomKey === st.selectedRoomKey; })[0] || summary[0];
    var cardsHtml = summary.map(function (g) {
      return '<button type="button" class="room-card' + (g.roomKey === selectedGroup.roomKey ? ' selected' : '') + '" data-action="select-room" data-room-key="' + esc(g.roomKey) + '"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span class="room-card-title">🚪 ' + esc(g.room) + '</span>' + (effPid === 'all' ? '<span class="badge badge-prop" style="background:' + esc(g.propertyColor) + '">' + esc(g.propertyName) + '</span>' : '') + '</div><div class="room-card-meta tabular"><span>' + g.count + (g.count === 1 ? ' note' : ' notes') + '</span><span>•</span><span>' + g.openCount + ' open</span></div></button>';
    }).join('');
    return (
      '<div class="section-card"><div class="section-head"><div><h2>🚪 Room & Area History</h2><p class="section-sub">Rooms stay separate per hotel.</p></div></div><div class="card-grid-3">' + cardsHtml + '</div></div>' +
      '<div class="section-card"><div class="section-head"><div><h2>History: ' + esc(selectedGroup.room) + ' (' + esc(selectedGroup.propertyName) + ')</h2></div><button class="btn btn-sm btn-primary" type="button" data-action="open-new-log-room" data-room="' + esc(selectedGroup.room) + '" data-prop="' + esc(selectedGroup.propertyId) + '">+ Log for ' + esc(selectedGroup.room) + '</button></div><div class="feed-list">' + selectedGroup.logs.map(renderLogCard).join('') + '</div></div>'
    );
  }

  function renderManageView() {
    if (!S().isAdminOrOwner()) return '<div class="empty-state"><div class="empty-icon">🔒</div><div class="empty-title">Admin & Owner Only</div></div>';
    var st = S().get();
    var propsHtml = st.properties.map(function (p) {
      var pLogs = st.logs.filter(function (l) { return l.propertyId === p.id && !l.archived; });
      return '<div class="prop-card' + (st.activePropertyId === p.id ? ' active' : '') + '"><div class="prop-head"><span class="prop-swatch" style="background:' + esc(p.color) + '">' + esc(p.short) + '</span><div><div style="font-weight:800;font-size:15px;color:var(--navy);">' + esc(p.name) + '</div><div style="font-size:12px;color:var(--muted);">' + esc(p.subtitle) + '</div></div></div><div class="prop-stats tabular"><span>' + pLogs.length + ' notes</span><span>•</span><span>' + (p.contacts ? p.contacts.length : 0) + ' contacts</span></div><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:auto;"><button class="btn btn-sm" type="button" data-action="jump-property" data-id="' + esc(p.id) + '">Open</button><button class="btn btn-sm" type="button" data-action="open-edit-property" data-id="' + esc(p.id) + '">Edit</button><button class="btn btn-sm btn-danger" type="button" data-action="delete-property" data-id="' + esc(p.id) + '">Remove</button></div></div>';
    }).join('');
    var usersHtml = st.users.map(function (u) {
      var isMe = u.id === st.activeUserId;
      var home = u.propertyId === 'all' ? 'All Hotels' : ((S().getPropertyById(u.propertyId) || {}).name || '');
      return '<div class="user-row"><div class="user-row-info"><span class="user-avatar" style="background:' + esc(u.color) + '">' + esc(u.avatar) + '</span><div><div style="font-weight:700;color:var(--navy);">' + (u.isOwner ? '🐢 ' : '') + esc(u.name) + (isMe ? ' <span class="version-pill" style="margin-left:5px;">Active</span>' : '') + '</div><div style="font-size:12.5px;color:var(--muted);">' + esc(u.role) + ' • <strong>' + esc(home) + '</strong></div></div></div><div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;"><span class="pin-tag">PIN: ' + esc(u.pin) + '</span>' + (!isMe ? '<button class="btn btn-sm btn-primary" type="button" data-action="switch-user-direct" data-id="' + esc(u.id) + '">Switch</button>' : '') + '<button class="btn btn-sm" type="button" data-action="open-edit-user" data-id="' + esc(u.id) + '">Edit</button>' + (!isMe ? '<button class="btn btn-sm btn-danger" type="button" data-action="delete-user" data-id="' + esc(u.id) + '">Remove</button>' : '') + '</div></div>';
    }).join('');
    return (
      '<div class="section-card"><div class="section-head"><div><h2>🏨 Businesses & Properties</h2><p class="section-sub">Owner &amp; Admin only. Regular staff only see their assigned hotel.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn" type="button" data-action="export-csv">📊 Export CSV</button><button class="btn btn-primary" type="button" data-action="open-add-property">+ Add Business</button></div></div><div class="card-grid-3">' + propsHtml + '</div></div>' +
      '<div class="section-card"><div class="section-head"><div><h2>👥 Staff Accounts, Assigned Hotels &amp; PINs</h2><p class="section-sub">Each clerk is locked strictly to their hotel. Only Owner (Aunt Tanna) &amp; Admin (cousin) see all hotels and read receipts.</p></div><button class="btn btn-primary" type="button" data-action="open-add-user">+ Add Staff</button></div><div style="display:flex;flex-direction:column;gap:9px;">' + usersHtml + '</div></div>' +
      '<div class="section-card" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;"><div><h3 style="font-size:15.5px;font-weight:800;">Demo Storage Info</h3><p style="font-size:13px;color:var(--muted);">ShiftFeed saves in <code>shiftfeed_v2_1</code> — older bookmarks stay saved untouched.</p></div><button class="btn btn-danger btn-sm" type="button" data-action="reset-demo">Reset Demo</button></div>'
    );
  }

  function renderApp() {
    var tab = S().get().activeTab;
    var body = tab === 'feed' ? renderFeedView()
      : (tab === 'upcoming' ? renderUpcomingView()
        : (tab === 'rooms' ? renderRoomsView()
          : (tab === 'manage' ? renderManageView()
            : (tab === 'tanna' ? renderTannaView() : renderBookView()))));
    return renderTopbar() + '<main class="main">' + renderTabs() + body + '</main>' + renderMobileBottomNav();
  }

  /* ===== Drawers ===== */
  function renderLogDrawer(logId) {
    var log = S().getLogById(logId);
    if (!log) return '';
    var st = S().get();
    var sev = D().severities[log.severity] || D().severities.fyi;
    var prop = S().getPropertyById(log.propertyId);
    var author = S().getUserById(log.authorId);
    var statusOpts = Object.keys(D().statuses).map(function (k) { return '<option value="' + k + '"' + (log.status === k ? ' selected' : '') + '>' + esc(D().statuses[k].label) + '</option>'; }).join('');
    var tagsHtml = (log.tags && log.tags.length) ? '<div class="tag-row" style="margin-top:0;margin-bottom:14px;">' + log.tags.map(function (t) { return '<button type="button" class="tag-chip" data-action="filter-tag-close" data-tag="' + esc(t) + '">#' + esc(t) + '</button>'; }).join('') + '</div>' : '';
    var photosHtml = (log.attachments && log.attachments.length)
      ? '<div class="detail-block"><div class="detail-block-title"><span>📎 Photos (Tap to Zoom)</span></div><div class="photo-grid">' + log.attachments.map(function (att) { return '<button type="button" class="photo-card" data-action="open-lightbox" data-src="' + esc(att.dataUrl) + '" data-cap="' + esc(att.name) + '"><img src="' + esc(att.dataUrl) + '" alt="' + esc(att.name) + '" /><div class="photo-card-cap">' + esc(att.name) + '</div></button>'; }).join('') + '</div></div>'
      : '';
    var reactionsHtml = D().reactions.map(function (r) {
      var list = (log.reactions && log.reactions[r.emoji]) ? log.reactions[r.emoji] : [];
      return '<button type="button" class="reaction-pill' + (list.indexOf(st.activeUserId) !== -1 ? ' active' : '') + '" data-action="toggle-reaction" data-id="' + esc(log.id) + '" data-emoji="' + esc(r.emoji) + '">' + esc(r.emoji) + ' ' + esc(r.label) + (list.length ? ' <strong>' + list.length + '</strong>' : '') + '</button>';
    }).join('');
    var mentionChips = S().getUsersForProperty(log.propertyId).map(function (u) { return '<button type="button" class="suggest-chip" data-action="insert-mention" data-target="comment-text" data-name="' + esc(u.name) + '">@' + esc(u.name) + '</button>'; }).join('');
    var comments = log.comments || [];
    var threadHtml = comments.length
      ? '<div class="thread-list">' + comments.map(function (c) {
          if (c.system) return '<div class="thread-item is-system">' + esc(c.text) + ' • ' + esc(formatDateTime(c.createdAt)) + '</div>';
          var cu = S().getUserById(c.authorId);
          return '<div class="thread-item"><div class="thread-item-head"><span class="author-pill"><span class="tiny-avatar" style="background:' + esc(cu ? cu.color : '#64748B') + '">' + esc(cu ? cu.avatar : '?') + '</span><strong>' + esc(cu ? cu.name : 'Staff') + '</strong></span><span style="color:var(--muted);">' + esc(formatDateTime(c.createdAt)) + '</span></div><div class="thread-item-text">' + esc(c.text) + '</div></div>';
        }).join('') + '</div>'
      : '<p style="font-size:13.5px;color:var(--muted);margin-bottom:12px;">No follow-up notes yet.</p>';

    // STRICT: Only Owner (Aunt Tanna) & Admin (cousin) can see Read Receipts!
    var readReceiptsBlock = '';
    if (S().canSeeReadReceipts()) {
      var eligible = S().getUsersForProperty(log.propertyId);
      var seenCount = eligible.filter(function (u) { return log.readBy && log.readBy.indexOf(u.id) !== -1; }).length;
      var seenHtml = eligible.map(function (u) {
        var seen = log.readBy && log.readBy.indexOf(u.id) !== -1;
        return '<span class="seen-pill' + (seen ? ' read' : '') + '">' + (seen ? '✓ ' : '○ ') + esc(u.name) + '</span>';
      }).join('');
      readReceiptsBlock = '<div class="detail-block"><div class="detail-block-title"><span>🔒 Read Receipts — Owner &amp; Admin Only (' + seenCount + '/' + eligible.length + ')</span></div><div class="seen-grid">' + seenHtml + '</div></div>';
    }

    var historyHtml = (log.editHistory && log.editHistory.length)
      ? '<details class="audit-details"><summary>🕘 Before / After Edit History (' + log.editHistory.length + ')</summary><div style="margin-top:6px;">' + log.editHistory.map(function (h) { return '<div class="audit-item"><strong>' + esc(h.editedBy) + '</strong> • ' + esc(formatDateTime(h.editedAt)) + ' — ' + esc(h.note) + (h.beforeBody ? '<div class="audit-snapshot"><strong>Previous version:</strong>\n' + esc(h.beforeTitle || '') + '\n' + esc(h.beforeBody) + '</div>' : '') + '</div>'; }).join('') + '</div></details>'
      : '';

    return (
      '<div class="overlay" data-action="close-overlay">' +
        '<aside class="drawer" role="dialog" aria-modal="true">' +
          '<div class="drawer-header"><div><div class="badge-row" style="margin-bottom:8px;">' + (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') + '<span class="badge badge-sev-' + esc(log.severity) + '">' + esc(sev.icon) + ' ' + esc(sev.label) + '</span>' + (log.room ? '<span class="badge badge-room">🚪 ' + esc(log.room) + '</span>' : '') + '<span class="auto-read-note">✓ Marked as Read</span></div><h2 style="font-size:20px;line-height:1.25;">' + esc(log.title) + '</h2><div style="font-size:12.5px;color:var(--muted);margin-top:5px;">By <strong>' + esc(author ? author.name : 'Staff') + '</strong> • ' + esc(formatDateTime(log.createdAt)) + ' • ' + esc(log.shift) + '</div></div><button class="btn btn-icon btn-ghost" data-action="close-drawer" type="button">✕</button></div>' +
          '<div class="drawer-body">' +
            '<div class="drawer-actions-bar"><select id="drawer-status-select" class="select" style="width:auto;font-weight:700;" data-id="' + esc(log.id) + '">' + statusOpts + '</select>' +
              ((log.severity === 'per_tanna' && log.pinned && !S().isAdminOrOwner())
                ? '<span class="badge badge-pin" title="Only Aunt Tanna or Admin can unpin a Per Tanna note">📌 Pinned (Admin Only)</span>'
                : '<button type="button" class="btn btn-sm" data-action="toggle-pin" data-id="' + esc(log.id) + '">' + (log.pinned ? '📌 Unpin' : '📌 Pin') + '</button>') +
              '<button type="button" class="btn btn-sm" data-action="open-edit-log" data-id="' + esc(log.id) + '">✏️ Edit</button><button type="button" class="btn btn-sm" data-action="copy-sms" data-id="' + esc(log.id) + '">📋 Copy Text</button><button type="button" class="btn btn-sm btn-dark" data-action="export-report" data-id="' + esc(log.id) + '">🖨 Print PDF</button>' + (S().isAdminOrOwner() ? '<button type="button" class="btn btn-sm" data-action="toggle-archive" data-id="' + esc(log.id) + '">' + (log.archived ? '↩ Restore' : '🗄 Archive') + '</button>' : '') + '</div>' +
            tagsHtml + '<div class="detail-body-text">' + esc(log.body) + '</div>' + photosHtml +
            '<div class="detail-block"><div class="detail-block-title"><span>Reactions</span></div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + reactionsHtml + '</div></div>' +
            '<div class="detail-block"><div class="detail-block-title"><span>Follow-Up Context Thread</span></div>' + threadHtml +
              '<form id="comment-form" data-id="' + esc(log.id) + '" class="reply-box"><div class="form-label-row" style="margin-bottom:6px;"><span class="form-label">Add an update</span><button type="button" class="mic-btn" data-action="voice-dictate" data-target="comment-text">🎙️ Speak</button></div><textarea id="comment-text" class="textarea" style="min-height:80px;" placeholder="Add follow-up context…" required></textarea><div class="helper-chip-row"><span class="helper-chip-label">Ping:</span>' + mentionChips + '</div><div class="reply-actions"><span style="font-size:12px;color:var(--muted);">As <strong>' + esc(S().getActiveUser().name) + '</strong></span><div style="display:flex;gap:7px;flex-wrap:wrap;">' + (log.status !== 'resolved' ? '<button type="submit" class="btn btn-sm" data-resolve="true">Post & Mark Resolved</button>' : '') + '<button type="submit" class="btn btn-sm btn-primary">Post Update</button></div></div></form>' +
            '</div>' +
            readReceiptsBlock + historyHtml +
          '</div>' +
        '</aside>' +
      '</div>'
    );
  }

  function renderGrudgeDrawer(grudgeId) {
    var g = S().getGrudgeById(grudgeId);
    if (!g) return '';
    var target = S().getUserById(g.targetUserId);
    var prop = S().getPropertyById(g.propertyId);
    var lvl = D().grudgeLevels[g.level] || D().grudgeLevels.side_eye;
    var statusOpts = Object.keys(D().grudgeStatuses).map(function (k) { return '<option value="' + k + '"' + (g.status === k ? ' selected' : '') + '>' + esc(D().grudgeStatuses[k].label) + '</option>'; }).join('');
    var rxHtml = D().grudgeReactions.map(function (r) {
      var list = (g.reactions && g.reactions[r.emoji]) ? g.reactions[r.emoji] : [];
      return '<button type="button" class="reaction-pill' + (list.indexOf(S().get().activeUserId) !== -1 ? ' active' : '') + '" data-action="toggle-grudge-reaction" data-id="' + esc(g.id) + '" data-emoji="' + esc(r.emoji) + '">' + esc(r.emoji) + ' ' + esc(r.label) + (list.length ? ' <strong>' + list.length + '</strong>' : '') + '</button>';
    }).join('');
    var threadHtml = (g.comments && g.comments.length) ? '<div class="thread-list">' + g.comments.map(function (c) { var cu = S().getUserById(c.authorId); return '<div class="thread-item"><div class="thread-item-head"><strong>' + esc(cu ? cu.name : 'Owner') + '</strong><span style="color:var(--muted);">' + esc(formatDateTime(c.createdAt)) + '</span></div><div class="thread-item-text">' + esc(c.text) + '</div></div>'; }).join('') + '</div>' : '<p style="font-size:13.5px;color:var(--muted);margin-bottom:12px;">No notes yet.</p>';
    return '<div class="overlay" data-action="close-overlay"><aside class="drawer drawer-turtle" role="dialog" aria-modal="true"><div class="drawer-header"><div><div class="badge-row" style="margin-bottom:8px;"><span class="badge badge-grudge-' + esc(g.level) + '">' + esc(lvl.icon) + ' ' + esc(lvl.label) + '</span>' + (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') + '</div><h2 style="font-size:20px;">' + esc(g.title) + '</h2><div style="font-size:12.5px;color:var(--muted);margin-top:4px;">About: <strong>' + esc(target ? target.name : 'Staff') + '</strong> • ' + esc(formatDateTime(g.createdAt)) + '</div></div><button class="btn btn-icon btn-ghost" data-action="close-drawer" type="button">✕</button></div><div class="drawer-body"><div class="drawer-actions-bar"><select id="grudge-status-select" class="select" style="width:auto;font-weight:700;" data-id="' + esc(g.id) + '">' + statusOpts + '</select><button type="button" class="btn btn-sm" data-action="open-edit-grudge" data-id="' + esc(g.id) + '">✏️ Edit</button><button type="button" class="btn btn-sm btn-danger" data-action="delete-grudge" data-id="' + esc(g.id) + '">Delete</button></div><div class="detail-body-text">' + esc(g.body) + '</div><div class="detail-block"><div class="detail-block-title"><span>Turtle Stamps</span></div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + rxHtml + '</div></div><div class="detail-block"><div class="detail-block-title"><span>Follow-Up Notes</span></div>' + threadHtml + '<form id="grudge-comment-form" data-id="' + esc(g.id) + '" class="reply-box"><textarea id="grudge-comment-text" class="textarea" style="min-height:76px;" placeholder="Add follow-up note…" required></textarea><div class="reply-actions"><span></span><button type="submit" class="btn btn-sm btn-turtle">Add Note</button></div></form></div></div></aside></div>';
  }

  function renderContactsDrawer() {
    var st = S().get();
    var effPid = S().getEffectivePropertyId();
    var prop = effPid === 'all' ? st.properties[0] : (S().getPropertyById(effPid) || st.properties[0]);
    var rows = (prop.contacts || []).map(function (c) {
      return '<div class="contact-row"><div><div style="font-weight:700;color:var(--navy);">' + esc(c.label) + '</div><div style="font-size:12px;color:var(--muted);">' + esc(c.role) + '</div></div><div style="display:flex;align-items:center;gap:9px;"><a class="contact-phone" href="tel:' + esc(c.phone.replace(/[^0-9+]/g, '')) + '">' + esc(c.phone) + '</a>' + (S().isAdminOrOwner() ? '<button type="button" class="btn btn-sm btn-ghost" data-action="delete-contact" data-prop-id="' + esc(prop.id) + '" data-id="' + esc(c.id) + '">✕</button>' : '') + '</div></div>';
    }).join('') || '<p style="color:var(--muted);">No contacts saved yet.</p>';
    return '<div class="overlay" data-action="close-overlay"><aside class="drawer" role="dialog" aria-modal="true"><div class="drawer-header"><div><h2>📞 Quick Contacts — ' + esc(prop.name) + '</h2></div><button class="btn btn-icon btn-ghost" data-action="close-drawer" type="button">✕</button></div><div class="drawer-body">' + rows +
      (S().isAdminOrOwner() ? '<form id="add-contact-form" data-prop-id="' + esc(prop.id) + '" class="reply-box" style="margin-top:16px;"><h4 style="font-size:14px;font-weight:800;margin-bottom:10px;">+ Add Contact</h4><div class="form-grid"><input id="ct-label" class="input" type="text" required placeholder="Name" /><input id="ct-phone" class="input" type="text" required placeholder="(208) 555-0199" /></div><input id="ct-role" class="input" type="text" placeholder="Note" style="margin-bottom:10px;" /><button type="submit" class="btn btn-sm btn-primary">Save</button></form>' : '') + '</div></aside></div>';
  }

  /* ===== Modals ===== */
  function renderLogFormModal(opts) {
    var st = S().get();
    var isEdit = !!(opts && opts.editLog);
    var draft = (!isEdit && opts && opts.initialData) ? opts.initialData : (isEdit ? opts.editLog : (st.draft || {}));
    var attachments = Array.isArray(opts && opts.attachments) ? opts.attachments : (Array.isArray(draft.attachments) ? draft.attachments : []);
    var effPid = S().getEffectivePropertyId();
    var propId = draft.propertyId || (effPid === 'all' ? st.properties[0].id : effPid);
    var propField = S().canSeeAllProperties()
      ? '<div class="form-field"><label class="form-label" for="lf-property">Property</label><select id="lf-property" class="select">' + st.properties.map(function (p) { return '<option value="' + esc(p.id) + '"' + (propId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></div>'
      : '<div class="form-field"><label class="form-label">Property (Locked)</label><input type="hidden" id="lf-property" value="' + esc(effPid) + '" /><div class="property-locked-pill">' + esc((S().getPropertyById(effPid) || {}).name || '') + '</div></div>';

    var catOpts = D().categories.map(function (c) { return '<option value="' + esc(c) + '"' + ((draft.category || 'Shift Handoff') === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
    var sevVal = draft.severity || 'fyi';
    var statusVal = draft.status || 'open';
    var tagsVal = Array.isArray(draft.tags) ? draft.tags.join(', ') : (draft.tags || '');
    var templatesHtml = !isEdit ? '<div class="form-field"><span class="form-label">1-Click Templates</span><div class="template-row">' + D().templates.map(function (t) { return '<button type="button" class="template-btn" data-action="apply-template" data-template="' + esc(t.id) + '">' + esc(t.label) + '</button>'; }).join('') + '</div></div>' : '';
    var tagSuggestHtml = D().suggestedTags.map(function (t) { return '<button type="button" class="suggest-chip" data-action="add-suggested-tag" data-tag="' + esc(t) + '">#' + esc(t) + '</button>'; }).join('');
    var mentionChips = S().getUsersForProperty(propId).map(function (u) { return '<button type="button" class="suggest-chip" data-action="insert-mention" data-target="lf-body" data-name="' + esc(u.name) + '">@' + esc(u.name) + '</button>'; }).join('');
    var previewHtml = attachments.map(function (att, idx) { return '<div class="upload-chip"><img src="' + esc(att.dataUrl) + '" alt="' + esc(att.name) + '" /><button type="button" class="upload-remove" data-action="remove-attachment" data-idx="' + idx + '">✕</button></div>'; }).join('');

    return (
      '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal" role="dialog" aria-modal="true">' +
        '<div class="modal-header"><h3>' + (isEdit ? '✏️ Edit Note' : '📝 Write Shift Note') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div>' +
        '<form id="log-form" data-edit-id="' + esc(isEdit ? opts.editLog.id : '') + '" style="display:flex;flex-direction:column;min-height:0;flex:1;"><div class="modal-body">' +
          templatesHtml +
          '<div class="form-grid">' + propField +
            '<div class="form-field"><label class="form-label" for="lf-severity">Severity Level</label><select id="lf-severity" class="select">' +
              '<option value="fyi"' + (sevVal === 'fyi' ? ' selected' : '') + '>🔵 FYI</option>' +
              '<option value="followup"' + (sevVal === 'followup' ? ' selected' : '') + '>🟡 Follow-Up</option>' +
              '<option value="per_tanna"' + (sevVal === 'per_tanna' ? ' selected' : '') + '>🐢 Per Tanna (Stays in Catch-Up)</option>' +
              '<option value="critical"' + (sevVal === 'critical' ? ' selected' : '') + '>🚨 Critical (7-Day Catch-Up)</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="form-field"><label class="form-label" for="lf-title">Short Headline *</label><input id="lf-title" class="input" type="text" required placeholder="What happened?" value="' + esc(draft.title || '') + '" /></div>' +
          '<div class="form-grid"><div class="form-field"><label class="form-label" for="lf-category">Category</label><select id="lf-category" class="select">' + catOpts + '</select></div><div class="form-field"><label class="form-label" for="lf-room">Room # or Area</label><input id="lf-room" class="input" type="text" placeholder="e.g., 204, Lobby" value="' + esc(draft.room || '') + '" /></div></div>' +
          '<div class="form-grid"><div class="form-field"><label class="form-label" for="lf-status">Status</label><select id="lf-status" class="select"><option value="open"' + (statusVal === 'open' ? ' selected' : '') + '>Open</option><option value="in_progress"' + (statusVal === 'in_progress' ? ' selected' : '') + '>In Progress</option><option value="resolved"' + (statusVal === 'resolved' ? ' selected' : '') + '>Resolved</option></select></div><div class="form-field"><label class="form-label" for="lf-reminder">Future Reminder Date</label><input id="lf-reminder" class="input" type="date" value="' + esc(draft.reminderDate || '') + '" /></div></div>' +
          '<div class="form-field"><label class="form-label" for="lf-tags">Tags</label><input id="lf-tags" class="input" type="text" placeholder="parking-lot, maintenance…" value="' + esc(tagsVal) + '" /><div class="helper-chip-row">' + tagSuggestHtml + '</div></div>' +
          '<div class="form-field"><div class="form-label-row"><label class="form-label" for="lf-body">Full Details *</label><button type="button" class="mic-btn" data-action="voice-dictate" data-target="lf-body">🎙️ Speak Note</button></div><textarea id="lf-body" class="textarea" required placeholder="Type or tap Speak Note…">' + esc(draft.body || '') + '</textarea><div class="helper-chip-row"><span class="helper-chip-label">Ping:</span>' + mentionChips + '</div></div>' +
          '<div class="form-field"><label class="form-label" for="lf-photo">Attach Photo</label><input id="lf-photo" type="file" accept="image/*" class="input" /><div id="lf-upload-previews" class="upload-preview-list">' + previewHtml + '</div></div>' +
          '<label class="checkbox-row"><input id="lf-pinned" type="checkbox"' + ((draft.pinned || sevVal === 'per_tanna') ? ' checked' : '') + ' /><span>📌 Pin to top of Shift Feed <span style="font-weight:500;color:var(--muted);">(auto-pinned for Per Tanna until Admin removes)</span></span></label>' +
        '</div><div class="modal-footer"><span id="draft-status" class="draft-indicator">' + (isEdit ? 'Saves previous version to Edit History' : (st.draft ? '✓ Draft saved' : '')) + '</span><div style="display:flex;gap:8px;">' + (!isEdit ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-draft">Clear</button>' : '') + '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Post Note') + '</button></div></div></form>' +
      '</div></div>'
    );
  }

  function renderGrudgeFormModal(opts) {
    var st = S().get();
    var isEdit = !!(opts && opts.editGrudge);
    var data = isEdit ? opts.editGrudge : ((opts && opts.initialData) || {});
    var userOpts = st.users.map(function (u) { return '<option value="' + esc(u.id) + '"' + (data.targetUserId === u.id ? ' selected' : '') + '>' + esc(u.name) + ' (' + esc(u.role) + ')</option>'; }).join('');
    var propOpts = st.properties.map(function (p) { return '<option value="' + esc(p.id) + '"' + ((data.propertyId || st.properties[0].id) === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    var tplHtml = !isEdit ? '<div class="form-field"><span class="form-label">Tanna\'s Grudge Templates</span><div class="template-row">' + st.grudgeTemplates.map(function (t) { return '<button type="button" class="template-btn turtle-tpl" data-action="apply-grudge-template" data-id="' + esc(t.id) + '">🐢 ' + esc(t.label) + '</button>'; }).join('') + '<button type="button" class="suggest-chip" data-action="open-grudge-templates">+ Manage Templates</button></div></div>' : '';
    return '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal modal-turtle" role="dialog" aria-modal="true"><div class="modal-header"><h3>🐢 ' + (isEdit ? 'Edit Grudge' : 'Add to Tanna\'s Grudge Book') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div><form id="grudge-form" data-edit-id="' + esc(isEdit ? opts.editGrudge.id : '') + '" style="display:flex;flex-direction:column;min-height:0;flex:1;"><div class="modal-body">' + tplHtml + '<div class="form-grid"><div class="form-field"><label class="form-label" for="gf-target">Who?</label><select id="gf-target" class="select">' + userOpts + '</select></div><div class="form-field"><label class="form-label" for="gf-prop">Hotel</label><select id="gf-prop" class="select">' + propOpts + '</select></div></div><div class="form-grid"><div class="form-field"><label class="form-label" for="gf-level">Grudge Level</label><select id="gf-level" class="select"><option value="side_eye"' + ((data.level || 'side_eye') === 'side_eye' ? ' selected' : '') + '>🐢 Mild Side-Eye</option><option value="skipped_book"' + (data.level === 'skipped_book' ? ' selected' : '') + '>🔥 Skipped the Shift Feed</option><option value="repeat"' + (data.level === 'repeat' ? ' selected' : '') + '>🌋 Repeat Offender</option></select></div><div class="form-field"><label class="form-label" for="gf-status">Status</label><select id="gf-status" class="select"><option value="active"' + ((data.status || 'active') === 'active' ? ' selected' : '') + '>Active Grudge</option><option value="thin_ice"' + (data.status === 'thin_ice' ? ' selected' : '') + '>On Thin Ice</option><option value="forgiven"' + (data.status === 'forgiven' ? ' selected' : '') + '>Forgiven ✓</option></select></div></div><div class="form-field"><label class="form-label" for="gf-title">Headline *</label><input id="gf-title" class="input" type="text" required value="' + esc(data.title || '') + '" /></div><div class="form-field"><label class="form-label" for="gf-body">Details *</label><textarea id="gf-body" class="textarea" required>' + esc(data.body || '') + '</textarea></div></div><div class="modal-footer"><span style="font-size:12px;color:var(--turtle-dark);font-weight:600;">🔒 Owner-only</span><div style="display:flex;gap:8px;"><button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-turtle">' + (isEdit ? 'Save' : 'Stamp Into Book 🐢') + '</button></div></div></form></div></div>';
  }

  function renderGrudgeTemplatesModal() {
    var rows = S().get().grudgeTemplates.map(function (t) {
      var lvl = D().grudgeLevels[t.level] || D().grudgeLevels.side_eye;
      return '<div class="user-row"><div><div style="font-weight:700;color:var(--navy);">' + esc(lvl.icon) + ' ' + esc(t.label) + '</div><div style="font-size:12px;color:var(--muted);">' + esc(t.defaultTitle) + '</div></div><button type="button" class="btn btn-sm btn-danger" data-action="delete-grudge-template" data-id="' + esc(t.id) + '">Delete</button></div>';
    }).join('');
    return '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal modal-turtle" role="dialog" aria-modal="true"><div class="modal-header"><h3>📝 Grudge Templates</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div><div class="modal-body"><div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">' + rows + '</div><form id="grudge-template-form" class="reply-box"><h4 style="font-size:14.5px;font-weight:800;margin-bottom:10px;">+ Create Template</h4><div class="form-grid"><input id="gt-label" class="input" type="text" required placeholder="Button name" /><select id="gt-level" class="select"><option value="side_eye">🐢 Mild Side-Eye</option><option value="skipped_book">🔥 Skipped the Shift Feed</option><option value="repeat">🌋 Repeat Offender</option></select></div><input id="gt-title" class="input" type="text" placeholder="Default headline…" style="margin-bottom:9px;" /><textarea id="gt-body" class="textarea" style="min-height:86px;margin-bottom:10px;" placeholder="Template prompt…"></textarea><button type="submit" class="btn btn-sm btn-turtle">Save Template</button></form></div></div></div>';
  }

  function renderBriefingModal(logIds, index) {
    var total = logIds.length;
    var log = S().getLogById(logIds[index]);
    if (!log) return '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal modal-sm" role="dialog" aria-modal="true"><div class="modal-body" style="text-align:center;padding:34px 24px;"><div style="font-size:44px;margin-bottom:10px;">🎉</div><h3 style="font-size:21px;margin-bottom:6px;">You\'re all caught up!</h3><p style="color:var(--muted);margin-bottom:18px;">Every note from the last 24h + Critical (7d) + Per Tanna is now marked as read.</p><button type="button" class="btn btn-primary btn-lg" data-action="close-modal">Back to The Book</button></div></div></div>';
    var sev = D().severities[log.severity] || D().severities.fyi;
    var prop = S().getPropertyById(log.propertyId);
    var author = S().getUserById(log.authorId);
    return '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal" role="dialog" aria-modal="true"><div class="modal-header"><div><span style="font-size:12px;font-weight:800;color:var(--emerald-dark);text-transform:uppercase;">Catch Me Up • ' + (index + 1) + ' of ' + total + '</span><h3>' + esc(sev.icon) + ' ' + esc(log.title) + '</h3></div><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div><div class="modal-body"><div class="badge-row" style="margin-bottom:12px;">' + (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') + '<span class="badge badge-sev-' + esc(log.severity) + '">' + esc(sev.label) + '</span>' + (log.room ? '<span class="badge badge-room">🚪 ' + esc(log.room) + '</span>' : '') + '<span class="badge badge-cat">By ' + esc(author ? author.name : 'Staff') + ' • ' + esc(formatDateTime(log.createdAt)) + '</span></div><div class="detail-body-text">' + esc(log.body) + '</div></div><div class="modal-footer"><button type="button" class="btn btn-sm" data-action="briefing-open-full" data-id="' + esc(log.id) + '">Open Full Thread</button><button type="button" class="btn btn-primary btn-lg" data-action="briefing-next" data-id="' + esc(log.id) + '">✓ Got It — ' + (index + 1 < total ? 'Next →' : 'Finish') + '</button></div></div></div>';
  }

  function renderSwitchUserModal(pinError) {
    var st = S().get();
    var userCards = st.users.map(function (u) {
      var home = u.propertyId === 'all' ? 'All Hotels' : ((S().getPropertyById(u.propertyId) || {}).name || '');
      return '<button type="button" class="user-pick-card' + (u.id === st.activeUserId ? ' current' : '') + '" data-action="switch-user-direct" data-id="' + esc(u.id) + '"><span class="user-row-info"><span class="user-avatar" style="background:' + esc(u.color) + '">' + esc(u.avatar) + '</span><span><span style="display:block;font-weight:700;color:var(--navy);">' + (u.isOwner ? '🐢 ' : '') + esc(u.name) + (u.id === st.activeUserId ? ' (Active)' : '') + '</span><span style="display:block;font-size:12px;color:var(--muted);">' + esc(u.role) + ' • <strong>' + esc(home) + '</strong></span></span></span><span class="pin-tag">' + esc(u.pin) + '</span></button>';
    }).join('');
    return '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal modal-sm" role="dialog" aria-modal="true"><div class="modal-header"><h3>🔁 Switch Account / PIN</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div><div class="modal-body"><div class="hotel-lock-note">Test hotel isolation: switch to <strong>Diane K.</strong> (The Helgeson) or <strong>Trevor B.</strong> (Kamiah Hotel) — read receipts & other hotels hide automatically!</div><div class="pin-box"><div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;">Enter 4-Digit PIN</div><form id="pin-form"><input id="pin-input" class="pin-input" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" /><div class="pin-error" id="pin-error">' + esc(pinError || '') + '</div><div class="pin-keypad">' + ['1','2','3','4','5','6','7','8','9','C','0','OK'].map(function (k) { var act = k === 'OK' ? 'pin-submit' : (k === 'C' ? 'pin-clear' : 'pin-digit'); return '<button type="button" class="pin-key" data-action="' + act + '" data-digit="' + k + '">' + k + '</button>'; }).join('') + '</div></form></div><div class="user-pick-list">' + userCards + '</div></div></div></div>';
  }

  function renderPropertyFormModal(editProp) {
    var colors = ['#0F766E', '#2563EB', '#7C3AED', '#DB2777', '#D97706', '#059669', '#DC2626', '#0F172A'];
    var labels = ['Teal', 'Blue', 'Purple', 'Pink', 'Amber', 'Emerald', 'Red', 'Slate'];
    return '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal modal-sm" role="dialog" aria-modal="true"><div class="modal-header"><h3>🏨 ' + (editProp ? 'Edit Property' : 'Add Business') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div><form id="property-form" data-edit-id="' + esc(editProp ? editProp.id : '') + '"><div class="modal-body"><div class="form-field"><label class="form-label" for="ap-name">Business Name *</label><input id="ap-name" class="input" type="text" required value="' + esc(editProp ? editProp.name : '') + '" /></div><div class="form-field"><label class="form-label" for="ap-sub">Location / Label</label><input id="ap-sub" class="input" type="text" value="' + esc(editProp ? editProp.subtitle : '') + '" /></div><div class="form-field"><label class="form-label" for="ap-color">Color</label><select id="ap-color" class="select">' + colors.map(function (c, i) { return '<option value="' + c + '"' + ((editProp && editProp.color === c) ? ' selected' : '') + '>' + labels[i] + '</option>'; }).join('') + '</select></div></div><div class="modal-footer"><span></span><div style="display:flex;gap:8px;"><button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + (editProp ? 'Save' : 'Add') + '</button></div></div></form></div></div>';
  }

  function renderUserFormModal(editUser, errMsg) {
    var st = S().get();
    var roles = ['Front Desk', 'Front Desk (Day)', 'Front Desk (Evening)', 'Night Audit', 'Maintenance', 'Housekeeping', 'Admin', 'Owner'];
    var propOpts = st.properties.map(function (p) { return '<option value="' + esc(p.id) + '"' + ((editUser && editUser.propertyId === p.id) ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    return '<div class="overlay modal-overlay" data-action="close-overlay"><div class="modal modal-sm" role="dialog" aria-modal="true"><div class="modal-header"><h3>👤 ' + (editUser ? 'Edit Staff' : 'Create Staff Account') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div><form id="user-form" data-edit-id="' + esc(editUser ? editUser.id : '') + '"><div class="modal-body"><div class="form-field"><label class="form-label" for="au-name">Name *</label><input id="au-name" class="input" type="text" required value="' + esc(editUser ? editUser.name : '') + '" /></div><div class="form-grid"><div class="form-field"><label class="form-label" for="au-role">Role</label><select id="au-role" class="select">' + roles.map(function (r) { return '<option value="' + esc(r) + '"' + ((editUser && editUser.role === r) ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') + '</select></div><div class="form-field"><label class="form-label" for="au-pin">Unique 4-Digit PIN *</label><input id="au-pin" class="input" type="text" inputmode="numeric" maxlength="4" required value="' + esc(editUser ? editUser.pin : '') + '" /></div></div><div class="form-field"><label class="form-label" for="au-prop">Assigned Hotel (Owner &amp; Admin automatically see all)</label><select id="au-prop" class="select">' + propOpts + '</select></div><div id="user-form-error" class="pin-error">' + esc(errMsg || '') + '</div></div><div class="modal-footer"><span></span><div style="display:flex;gap:8px;"><button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + (editUser ? 'Save' : 'Create') + '</button></div></div></form></div></div>';
  }

  function renderLightbox(src, cap) {
    return '<div class="lightbox-overlay" data-action="close-lightbox"><img class="lightbox-img" src="' + esc(src) + '" alt="' + esc(cap) + '" /><div class="lightbox-cap">' + esc(cap) + '</div><button type="button" class="btn btn-sm" data-action="close-lightbox">Close Zoom ✕</button></div>';
  }

  function renderPrintReport(logId) {
    var log = S().getLogById(logId);
    if (!log) return '';
    var prop = S().getPropertyById(log.propertyId);
    var author = S().getUserById(log.authorId);
    var sev = D().severities[log.severity] || D().severities.fyi;
    var status = D().statuses[log.status] || D().statuses.open;
    var commentsHtml = (log.comments && log.comments.length) ? log.comments.map(function (c) { var cu = S().getUserById(c.authorId); return '<div style="border-left:3px solid #CBD5E1;padding:6px 12px;margin-bottom:10px;"><div style="font-size:12px;color:#475569;"><strong>' + esc(cu ? cu.name : 'Staff') + '</strong> • ' + esc(new Date(c.createdAt).toLocaleString()) + '</div><div style="white-space:pre-line;font-size:13.5px;">' + esc(c.text) + '</div></div>'; }).join('') : '<p style="color:#64748B;">No follow-up notes.</p>';
    var photosHtml = (log.attachments && log.attachments.length) ? '<h2>Attached Photos</h2><div style="display:flex;flex-wrap:wrap;gap:12px;">' + log.attachments.map(function (a) { return '<div style="width:280px;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;"><img src="' + esc(a.dataUrl) + '" style="width:100%;display:block;"/></div>'; }).join('') + '</div>' : '';
    var receiptsSection = '';
    if (S().canSeeReadReceipts()) {
      var eligible = S().getUsersForProperty(log.propertyId);
      var seenNames = eligible.filter(function (u) { return log.readBy && log.readBy.indexOf(u.id) !== -1; }).map(function (u) { return u.name; }).join(', ');
      receiptsSection = '<h2>Read Receipts (Owner &amp; Admin)</h2><p>' + esc(seenNames || 'None') + '</p>';
    }
    return '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + esc(log.title) + '</title><style>body{font-family:Inter,-apple-system,Segoe UI,sans-serif;color:#0F172A;max-width:780px;margin:28px auto;padding:0 24px;line-height:1.5;}h1{font-size:22px;margin:0 0 6px;}h2{font-size:13px;text-transform:uppercase;color:#475569;margin:20px 0 8px;border-bottom:1px solid #E2E8F0;padding-bottom:4px;}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px;font-size:12.5px;}.box{border:1px solid #CBD5E1;border-radius:8px;padding:14px;white-space:pre-line;}@media print{.no-print{display:none;}}</style></head><body><div style="display:flex;justify-content:space-between;border-bottom:2px solid #0F172A;padding-bottom:12px;margin-bottom:16px;"><div><h1>' + esc(log.title) + '</h1><div>' + esc(prop ? prop.name : 'Hotel') + ' • ID: ' + esc(log.id) + '</div></div><button class="no-print" onclick="window.print()" style="padding:8px 14px;background:#0F172A;color:#fff;border:none;border-radius:6px;cursor:pointer;">Print / Save PDF</button></div><div class="grid"><div><strong>Severity:</strong><br>' + esc(sev.label) + '</div><div><strong>Status:</strong><br>' + esc(status.label) + '</div><div><strong>Room:</strong><br>' + esc(log.room || 'N/A') + '</div><div><strong>Logged By:</strong><br>' + esc(author ? author.name : 'Staff') + '</div><div><strong>Date:</strong><br>' + esc(new Date(log.createdAt).toLocaleString()) + '</div><div><strong>Category:</strong><br>' + esc(log.category) + '</div></div><h2>Original Notes</h2><div class="box">' + esc(log.body) + '</div>' + photosHtml + '<h2>Follow-Up Notes</h2>' + commentsHtml + receiptsSection + '</body></html>';
  }

  window.DeskBookV21Views = {
    esc: esc,
    renderApp: renderApp,
    renderFeedListInner: renderFeedListInner,
    renderFilterSummaryHtml: renderFilterSummaryHtml,
    renderLogDrawer: renderLogDrawer,
    renderGrudgeDrawer: renderGrudgeDrawer,
    renderContactsDrawer: renderContactsDrawer,
    renderLogFormModal: renderLogFormModal,
    renderGrudgeFormModal: renderGrudgeFormModal,
    renderGrudgeTemplatesModal: renderGrudgeTemplatesModal,
    renderBriefingModal: renderBriefingModal,
    renderSwitchUserModal: renderSwitchUserModal,
    renderPropertyFormModal: renderPropertyFormModal,
    renderUserFormModal: renderUserFormModal,
    renderLightbox: renderLightbox,
    renderPrintReport: renderPrintReport
  };
})();
