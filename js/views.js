/* DeskBook v2 — UI Views (Decluttered, Mobile-Ready, Aunt Tanna's Turtle Hub & Grudge Book) */
(function () {
  var S = function () { return window.DeskBookV2State; };
  var D = function () { return window.DeskBookV2Data; };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    var now = new Date();
    var sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var isYest = d.getFullYear() === y.getFullYear() && d.getMonth() === y.getMonth() && d.getDate() === y.getDate();
    var time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (sameDay) return 'Today, ' + time;
    if (isYest) return 'Yesterday, ' + time;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + time;
  }

  function formatGroupLabel(log) {
    var d = new Date(log.createdAt);
    var now = new Date();
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var dayPart = '';
    if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) {
      dayPart = 'Today';
    } else if (d.getFullYear() === y.getFullYear() && d.getMonth() === y.getMonth() && d.getDate() === y.getDate()) {
      dayPart = 'Yesterday';
    } else {
      dayPart = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
    return dayPart + (log.shift ? ' — ' + log.shift : '');
  }

  function formatReminderDate(ymd) {
    if (!ymd) return '';
    var parts = ymd.split('-');
    if (parts.length !== 3) return ymd;
    var target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var today = new Date();
    today.setHours(0, 0, 0, 0);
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
    return (
      (f.search && f.search.trim() !== '') ||
      f.severity !== 'all' ||
      f.status !== 'all' ||
      f.category !== 'all' ||
      f.datePreset !== 'all' ||
      !!f.tag ||
      !!f.roomKey ||
      f.unreadOnly ||
      f.pinnedOnly
    );
  }

  function renderBrandLogo() {
    return (
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<rect x="4" y="2.5" width="16" height="19" rx="3" fill="#10B981"/>' +
        '<rect x="7.5" y="7" width="9" height="1.8" rx="0.9" fill="#0F172A"/>' +
        '<rect x="7.5" y="11" width="9" height="1.8" rx="0.9" fill="#0F172A"/>' +
        '<rect x="7.5" y="15" width="5.5" height="1.8" rx="0.9" fill="#0F172A"/>' +
      '</svg>'
    );
  }

  function renderTurtleSvg() {
    return (
      '<svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
        '<ellipse cx="16" cy="24" rx="7" ry="4.5" transform="rotate(-25 16 24)" fill="#99F6E4"/>' +
        '<ellipse cx="48" cy="24" rx="7" ry="4.5" transform="rotate(25 48 24)" fill="#99F6E4"/>' +
        '<ellipse cx="19" cy="45" rx="6" ry="4" transform="rotate(30 19 45)" fill="#99F6E4"/>' +
        '<ellipse cx="45" cy="45" rx="6" ry="4" transform="rotate(-30 45 45)" fill="#99F6E4"/>' +
        '<circle cx="32" cy="14" r="6.5" fill="#CCFBF1"/>' +
        '<circle cx="29.6" cy="12.5" r="1.2" fill="#0F172A"/>' +
        '<circle cx="34.4" cy="12.5" r="1.2" fill="#0F172A"/>' +
        '<ellipse cx="32" cy="35" rx="15" ry="17" fill="#064E3B" stroke="#CCFBF1" stroke-width="2.5"/>' +
        '<polygon points="32,24 39,29 39,38 32,43 25,38 25,29" fill="#10B981" stroke="#CCFBF1" stroke-width="1.6"/>' +
        '<path d="M32 18V24M39 29L46 27M39 38L45 42M32 43V51M25 38L19 42M25 29L18 27" stroke="#CCFBF1" stroke-width="1.5"/>' +
      '</svg>'
    );
  }

  function renderTopbar() {
    var st = S().get();
    var user = S().getActiveUser();
    var activeProp = st.activePropertyId === 'all' ? null : S().getPropertyById(st.activePropertyId);
    var propDotColor = activeProp ? activeProp.color : '#10B981';

    var propOptions = '<option value="all"' + (st.activePropertyId === 'all' ? ' selected' : '') + '>All Properties</option>';
    st.properties.forEach(function (p) {
      propOptions += '<option value="' + esc(p.id) + '"' + (st.activePropertyId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>';
    });
    propOptions += '<option value="__add__">+ Add New Business…</option>';

    var darkIcon = st.theme === 'dark' ? '☀️' : '🌙';

    return (
      '<header class="topbar">' +
        '<div class="topbar-inner">' +
          '<div class="topbar-left">' +
            '<button class="brand" data-action="go-home" type="button">' +
              '<span class="brand-icon">' + renderBrandLogo() + '</span>' +
              '<span>Desk<span class="brand-accent">Book</span></span>' +
            '</button>' +
            '<span class="version-pill">v2</span>' +
            '<div class="property-select-wrap" title="Switch hotel / business">' +
              '<span class="property-dot" style="background:' + esc(propDotColor) + '"></span>' +
              '<select id="property-switcher" class="property-select" aria-label="Select property">' + propOptions + '</select>' +
            '</div>' +
          '</div>' +
          '<div class="topbar-right">' +
            '<button class="btn btn-sm" data-action="open-contacts" type="button" title="Quick hotel phone numbers">📞 Contacts</button>' +
            '<button class="user-switch-btn' + (user.isOwner ? ' is-owner' : '') + '" data-action="open-switch-user" type="button" title="Switch active user or enter PIN">' +
              '<span class="user-avatar" style="background:' + esc(user.color) + '">' + esc(user.avatar) + '</span>' +
              '<span class="user-meta">' +
                '<span class="user-meta-name">' + (user.isOwner ? '🐢 ' : '') + esc(user.name) + '</span>' +
                '<span class="user-meta-role">' + esc(user.role) + ' • Switch</span>' +
              '</span>' +
            '</button>' +
            '<button class="btn btn-icon" data-action="toggle-theme" type="button" title="Toggle Night Audit dark mode" aria-label="Toggle dark mode">' + darkIcon + '</button>' +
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
    var activeProp = st.activePropertyId === 'all' ? null : S().getPropertyById(st.activePropertyId);
    var propLabel = activeProp ? activeProp.name : ('All ' + st.properties.length + ' Properties');

    function tabBtn(key, label, badgeHtml, extraCls) {
      var active = st.activeTab === key ? ' active' : '';
      return '<button class="tab-btn' + active + (extraCls || '') + '" data-action="switch-tab" data-tab="' + key + '" type="button">' + label + (badgeHtml || '') + '</button>';
    }

    var tannaTab = S().isOwner()
      ? tabBtn('tanna', '🐢 Tanna\'s Hub', activeGrudges > 0 ? '<span class="tab-badge">' + activeGrudges + '</span>' : '', ' tab-tanna')
      : '';

    return (
      '<div class="tab-strip">' +
        '<nav class="tab-nav" aria-label="Main views">' +
          tabBtn('feed', 'Shift Feed', unread > 0 ? '<span class="tab-badge">' + unread + '</span>' : '') +
          tabBtn('upcoming', 'Reminders', upcomingCount > 0 ? '<span class="tab-badge neutral">' + upcomingCount + '</span>' : '') +
          tabBtn('rooms', 'Room History', '') +
          tabBtn('manage', 'Team & Hotels', '') +
          tannaTab +
        '</nav>' +
        '<div class="shift-context">' +
          '<span><strong>' + esc(propLabel) + '</strong></span>' +
          '<span>•</span>' +
          '<span>' + esc(S().getCurrentShift()) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderMobileBottomNav() {
    var st = S().get();
    var unread = S().getUnreadCount();
    var isTanna = S().isOwner();

    function mbn(key, icon, label, badge, extraCls) {
      var active = st.activeTab === key ? ' active' : '';
      return (
        '<button type="button" class="mbn-btn' + active + (extraCls || '') + '" data-action="switch-tab" data-tab="' + key + '">' +
          '<span class="mbn-icon">' + icon + '</span>' +
          '<span>' + label + '</span>' +
          (badge > 0 ? '<span class="mbn-dot">' + badge + '</span>' : '') +
        '</button>'
      );
    }

    return (
      '<button type="button" class="mobile-fab" data-action="open-new-log" aria-label="Write new note">+</button>' +
      '<nav class="mobile-bottom-nav" aria-label="Mobile navigation">' +
        mbn('feed', '📋', 'Feed', unread) +
        mbn('upcoming', '📅', 'Remind', 0) +
        mbn('rooms', '🚪', 'Rooms', 0) +
        mbn('manage', '🏨', 'Team', 0) +
        (isTanna ? mbn('tanna', '🐢', 'Tanna', 0, ' mbn-tanna') : '') +
      '</nav>'
    );
  }

  function renderLogCard(log) {
    var st = S().get();
    var sev = D().severities[log.severity] || D().severities.fyi;
    var status = D().statuses[log.status] || D().statuses.open;
    var author = S().getUserById(log.authorId);
    var prop = S().getPropertyById(log.propertyId);
    var isRead = log.readBy && log.readBy.indexOf(st.activeUserId) !== -1;
    var readCount = log.readBy ? log.readBy.length : 0;
    var totalUsers = st.users.length;
    var replyCount = log.comments ? log.comments.filter(function (c) { return !c.system; }).length : 0;
    var rKey = S().getRoomKeyForLog(log);

    var propBadge = (st.activePropertyId === 'all' && prop)
      ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>'
      : '';
    var pinBadge = log.pinned ? '<span class="badge badge-pin">📌 Pinned</span>' : '';
    var unreadBadge = !isRead && !log.archived ? '<span class="badge badge-unread">New</span>' : '';
    var archivedBadge = log.archived ? '<span class="badge badge-status-open">Archived</span>' : '';
    var shoutBadge = log.category === 'Team Shoutout' ? '<span class="badge badge-shoutout">🌟 Shoutout</span>' : '';
    var roomBadge = log.room
      ? '<button type="button" class="badge badge-room" data-action="filter-room" data-room-key="' + esc(rKey) + '" title="Show all logs for this room">🚪 ' + esc(log.room) + '</button>'
      : '';
    var reminderBadge = log.reminderDate
      ? '<span class="badge badge-reminder">📅 ' + esc(formatReminderDate(log.reminderDate)) + '</span>'
      : '';

    var thumbHtml = '';
    if (log.attachments && log.attachments.length) {
      thumbHtml = '<div class="thumb-strip">' + log.attachments.slice(0, 2).map(function (att) {
        return '<span class="thumb-item"><img class="thumb-img" src="' + esc(att.dataUrl) + '" alt="' + esc(att.name) + '" /><span>' + esc(att.name) + '</span></span>';
      }).join('') + '</div>';
    }

    var reactionHtml = '';
    var rObj = log.reactions || {};
    Object.keys(rObj).forEach(function (emoji) {
      var list = rObj[emoji];
      if (!list || !list.length) return;
      var active = list.indexOf(st.activeUserId) !== -1 ? ' active' : '';
      reactionHtml +=
        '<button type="button" class="reaction-pill' + active + '" data-action="toggle-reaction" data-id="' + esc(log.id) + '" data-emoji="' + esc(emoji) + '">' +
          '<span>' + esc(emoji) + '</span><span class="tabular">' + list.length + '</span>' +
        '</button>';
    });

    return (
      '<article class="log-card sev-' + esc(log.severity) + (!isRead && !log.archived ? ' is-unread' : '') + (log.status === 'resolved' ? ' is-resolved' : '') + (log.archived ? ' is-archived' : '') + '" data-action="open-log" data-id="' + esc(log.id) + '">' +
        '<div class="log-card-top">' +
          '<div class="badge-row">' +
            propBadge +
            pinBadge +
            unreadBadge +
            archivedBadge +
            shoutBadge +
            '<span class="badge badge-sev-' + esc(log.severity) + '">' + esc(sev.icon) + ' ' + esc(sev.short) + '</span>' +
            '<span class="badge badge-status-' + esc(log.status) + '">' + esc(status.label) + '</span>' +
            roomBadge +
            reminderBadge +
          '</div>' +
          '<span class="log-card-time tabular">' + esc(formatDateTime(log.createdAt)) + '</span>' +
        '</div>' +
        '<h3 class="log-title">' + esc(log.title) + '</h3>' +
        '<p class="log-body">' + esc(log.body) + '</p>' +
        thumbHtml +
        '<div class="log-card-footer">' +
          '<div class="footer-left">' +
            '<span class="author-pill">' +
              '<span class="tiny-avatar" style="background:' + esc(author ? author.color : '#64748B') + '">' + esc(author ? author.avatar : '?') + '</span>' +
              '<strong>' + esc(author ? author.name : 'Unknown') + '</strong>' +
            '</span>' +
            reactionHtml +
          '</div>' +
          '<div class="footer-right">' +
            '<span class="meta-stat tabular" title="Follow-up notes">💬 ' + replyCount + '</span>' +
            '<span class="meta-stat tabular" title="Read receipts">👁 ' + readCount + '/' + totalUsers + '</span>' +
            '<button type="button" class="read-toggle-btn' + (isRead ? ' is-read' : '') + '" data-action="toggle-read" data-id="' + esc(log.id) + '">' +
              (isRead ? '✓ Seen' : 'Mark Read') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderFilterSummaryHtml(logs) {
    var f = S().get().filters;
    var chips = [];
    if (f.unreadOnly) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="unreadOnly">Unread only ✕</button>');
    if (f.pinnedOnly) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="pinnedOnly">Pinned only ✕</button>');
    if (f.status === 'active') chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="status">Open & In Progress ✕</button>');
    if (f.severity === 'high') chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="severity">Urgent & Critical ✕</button>');
    if (f.tag) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="tag">#' + esc(f.tag) + ' ✕</button>');
    if (f.roomKey) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="roomKey">Room filter ✕</button>');
    if (f.search && f.search.trim()) chips.push('<button type="button" class="filter-chip" data-action="clear-filter" data-key="search">"' + esc(f.search.trim()) + '" ✕</button>');

    var clearAll = hasAnyFilter(f)
      ? '<button type="button" class="btn btn-sm btn-ghost" data-action="reset-filters">Clear all</button>'
      : '';

    return (
      '<div class="active-filters">' +
        '<span class="filter-summary tabular">Showing <strong>' + logs.length + '</strong> ' + (logs.length === 1 ? 'note' : 'notes') + '</span>' +
        chips.join('') +
        clearAll +
      '</div>'
    );
  }

  function renderFeedListInner(logs) {
    if (!logs.length) {
      return (
        '<div class="empty-state">' +
          '<div class="empty-icon">📭</div>' +
          '<div class="empty-title">No notes match right now</div>' +
          '<div class="empty-sub">Clear your filters or write a new shift note.</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
            '<button class="btn" type="button" data-action="reset-filters">Clear Filters</button>' +
            '<button class="btn btn-primary" type="button" data-action="open-new-log">+ Write Note</button>' +
          '</div>' +
        '</div>'
      );
    }

    // Group under calm notebook-style Date & Shift dividers when sorted chronologically
    var sortBy = S().get().filters.sortBy;
    if (sortBy === 'newest' || sortBy === 'oldest') {
      var html = '';
      var lastLabel = '';
      logs.forEach(function (log) {
        var label = formatGroupLabel(log);
        if (label !== lastLabel) {
          html += '<div class="shift-divider">' + esc(label) + '</div>';
          lastLabel = label;
        }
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
    var mentions = S().getMentionsForActiveUser();
    var me = S().getActiveUser();

    var catchUpHtml = '';
    if (kpis.unread > 0 && !hasAnyFilter(f)) {
      catchUpHtml =
        '<div class="catchup-banner">' +
          '<div class="catchup-text">' +
            '<h3>Hi ' + esc(me.name) + ' — you have ' + kpis.unread + ' unread ' + (kpis.unread === 1 ? 'note' : 'notes') + '</h3>' +
            '<p>Walk through them one big card at a time so nothing gets missed.</p>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-primary" data-action="open-briefing">▶ Catch Me Up (' + kpis.unread + ')</button>' +
            '<button type="button" class="btn btn-sm btn-ghost" data-action="mark-all-read">Mark all seen</button>' +
          '</div>' +
        '</div>';
    }

    var mentionHtml = '';
    if (mentions.length > 0 && !hasAnyFilter(f)) {
      mentionHtml =
        '<div class="mention-banner">' +
          '<span>📣 You were @mentioned in <strong>' + mentions.length + '</strong> unread ' + (mentions.length === 1 ? 'note' : 'notes') + ' — "' + esc(mentions[0].title) + '"</span>' +
          '<button type="button" class="btn btn-sm" data-action="open-log" data-id="' + esc(mentions[0].id) + '">Open Note →</button>' +
        '</div>';
    }

    var pinnedHtml = '';
    if (pinnedLogs.length && !hasAnyFilter(f)) {
      pinnedHtml =
        '<section class="pinned-section" aria-label="Pinned alerts">' +
          '<div class="pinned-header">📌 Pinned Must-Read Alerts (' + pinnedLogs.length + ')</div>' +
          '<div class="pinned-list">' +
            pinnedLogs.map(function (pl) {
              var prop = S().getPropertyById(pl.propertyId);
              var sev = D().severities[pl.severity] || D().severities.fyi;
              return (
                '<div class="pinned-row" data-action="open-log" data-id="' + esc(pl.id) + '">' +
                  '<div>' +
                    '<div class="pinned-row-title">' + esc(sev.icon) + ' ' + esc(pl.title) + '</div>' +
                    '<div class="pinned-row-meta">' +
                      (st.activePropertyId === 'all' && prop ? esc(prop.name) + ' • ' : '') +
                      (pl.room ? 'Room ' + esc(pl.room) + ' • ' : '') +
                      esc(formatDateTime(pl.createdAt)) +
                    '</div>' +
                  '</div>' +
                  '<span class="btn btn-sm">Open →</span>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</section>';
    }

    var extraCount = countExtraFilters(f);
    var catOptions = '<option value="all"' + (f.category === 'all' ? ' selected' : '') + '>All Categories</option>';
    D().categories.forEach(function (c) {
      catOptions += '<option value="' + esc(c) + '"' + (f.category === c ? ' selected' : '') + '>' + esc(c) + '</option>';
    });

    var moreFiltersHtml = st.moreFiltersOpen
      ? '<div class="more-filters-panel">' +
          '<select id="filter-severity" class="select" aria-label="Filter by severity">' +
            '<option value="all"' + (f.severity === 'all' ? ' selected' : '') + '>All Severities</option>' +
            '<option value="high"' + (f.severity === 'high' ? ' selected' : '') + '>🚨 Urgent & Critical</option>' +
            '<option value="critical"' + (f.severity === 'critical' ? ' selected' : '') + '>Critical Only</option>' +
            '<option value="urgent"' + (f.severity === 'urgent' ? ' selected' : '') + '>Urgent Only</option>' +
            '<option value="followup"' + (f.severity === 'followup' ? ' selected' : '') + '>Follow-Up</option>' +
            '<option value="fyi"' + (f.severity === 'fyi' ? ' selected' : '') + '>FYI</option>' +
          '</select>' +
          '<select id="filter-status" class="select" aria-label="Filter by status">' +
            '<option value="all"' + (f.status === 'all' ? ' selected' : '') + '>All Statuses</option>' +
            '<option value="active"' + (f.status === 'active' ? ' selected' : '') + '>Open & In Progress</option>' +
            '<option value="open"' + (f.status === 'open' ? ' selected' : '') + '>Open Only</option>' +
            '<option value="in_progress"' + (f.status === 'in_progress' ? ' selected' : '') + '>In Progress Only</option>' +
            '<option value="resolved"' + (f.status === 'resolved' ? ' selected' : '') + '>Resolved</option>' +
            '<option value="archived"' + (f.status === 'archived' ? ' selected' : '') + '>Archived</option>' +
          '</select>' +
          '<select id="filter-category" class="select" aria-label="Filter by category">' + catOptions + '</select>' +
          '<select id="filter-date" class="select" aria-label="Filter by date">' +
            '<option value="all"' + (f.datePreset === 'all' ? ' selected' : '') + '>All Dates</option>' +
            '<option value="today"' + (f.datePreset === 'today' ? ' selected' : '') + '>Today</option>' +
            '<option value="yesterday"' + (f.datePreset === 'yesterday' ? ' selected' : '') + '>Yesterday</option>' +
            '<option value="7d"' + (f.datePreset === '7d' ? ' selected' : '') + '>Last 7 Days</option>' +
            '<option value="custom"' + (f.datePreset === 'custom' ? ' selected' : '') + '>Pick a Date…</option>' +
          '</select>' +
          '<select id="filter-sort" class="select" aria-label="Sort logs">' +
            '<option value="newest"' + (f.sortBy === 'newest' ? ' selected' : '') + '>Sort: Newest</option>' +
            '<option value="oldest"' + (f.sortBy === 'oldest' ? ' selected' : '') + '>Sort: Oldest</option>' +
            '<option value="severity"' + (f.sortBy === 'severity' ? ' selected' : '') + '>Sort: Severity</option>' +
            '<option value="active"' + (f.sortBy === 'active' ? ' selected' : '') + '>Sort: Recent Updates</option>' +
          '</select>' +
        '</div>' +
        (f.datePreset === 'custom'
          ? '<div style="margin-top:10px;max-width:220px;"><input type="date" id="filter-custom-date" class="input" value="' + esc(f.customDate) + '" /></div>'
          : '')
      : '';

    return (
      catchUpHtml +
      mentionHtml +
      '<section class="kpi-grid" aria-label="Start of shift summary">' +
        '<button type="button" class="kpi-card' + (f.unreadOnly ? ' active' : '') + '" data-action="kpi-filter" data-kpi="unread">' +
          '<div><div class="kpi-label">Unread for You</div><div class="kpi-value tabular">' + kpis.unread + '</div><div class="kpi-sub">Tap to view</div></div>' +
          '<span class="kpi-icon blue">👁</span>' +
        '</button>' +
        '<button type="button" class="kpi-card' + (f.status === 'active' && f.severity === 'all' ? ' active' : '') + '" data-action="kpi-filter" data-kpi="active">' +
          '<div><div class="kpi-label">Open / Active</div><div class="kpi-value tabular">' + kpis.active + '</div><div class="kpi-sub">Open + In Progress</div></div>' +
          '<span class="kpi-icon amber">📂</span>' +
        '</button>' +
        '<button type="button" class="kpi-card' + (f.severity === 'high' ? ' active' : '') + '" data-action="kpi-filter" data-kpi="high">' +
          '<div><div class="kpi-label">Urgent & Critical</div><div class="kpi-value tabular">' + kpis.highActive + '</div><div class="kpi-sub">Needs attention</div></div>' +
          '<span class="kpi-icon red">🚨</span>' +
        '</button>' +
        '<button type="button" class="kpi-card' + (f.pinnedOnly ? ' active' : '') + '" data-action="kpi-filter" data-kpi="pinned">' +
          '<div><div class="kpi-label">Pinned Notices</div><div class="kpi-value tabular">' + kpis.pinned + '</div><div class="kpi-sub">Stuck to top</div></div>' +
          '<span class="kpi-icon orange">📌</span>' +
        '</button>' +
      '</section>' +
      pinnedHtml +
      '<section class="toolbar" aria-label="Search and filter notes">' +
        '<div class="toolbar-simple">' +
          '<div class="search-wrap">' +
            '<span class="search-icon">🔍</span>' +
            '<input id="filter-search" type="search" class="input search-input" placeholder="Search notes, plates, rooms, names…" value="' + esc(f.search) + '" />' +
          '</div>' +
          '<div class="quick-pills">' +
            '<button type="button" class="quick-pill' + (!hasAnyFilter(f) ? ' active' : '') + '" data-action="quick-filter" data-qf="all">All</button>' +
            '<button type="button" class="quick-pill' + (f.unreadOnly ? ' active' : '') + '" data-action="quick-filter" data-qf="unread">Unread</button>' +
            '<button type="button" class="quick-pill' + (f.status === 'active' ? ' active' : '') + '" data-action="quick-filter" data-qf="active">Needs Action</button>' +
          '</div>' +
          '<button type="button" class="btn btn-sm" data-action="toggle-more-filters">' +
            'More Filters' + (extraCount > 0 ? ' (' + extraCount + ')' : '') + (st.moreFiltersOpen ? ' ▴' : ' ▾') +
          '</button>' +
        '</div>' +
        moreFiltersHtml +
        '<div id="feed-summary-slot">' + renderFilterSummaryHtml(logs) + '</div>' +
      '</section>' +
      '<div id="feed-list-slot">' + renderFeedListInner(logs) + '</div>'
    );
  }

  /* ===== Aunt Tanna's Owner-Only Turtle Hub ===== */
  function renderTannaView() {
    if (!S().isOwner()) {
      return '<div class="empty-state"><div class="empty-icon">🔒</div><div class="empty-title">Owner-Only Hub</div><div class="empty-sub">Switch to Aunt Tanna (PIN 0000) to open Tanna\'s Turtle Hub & Grudge Book.</div></div>';
    }
    var st = S().get();
    var sub = st.tannaSubTab || 'snapshot';
    var activeGrudges = st.grudges.filter(function (g) { return g.status !== 'forgiven'; }).length;

    var hero =
      '<div class="tanna-hero">' +
        '<div class="tanna-hero-left">' +
          '<div class="turtle-badge">' + renderTurtleSvg() + '</div>' +
          '<div>' +
            '<h2>Welcome back Tanna!</h2>' +
            '<p>It\'s a good day for turtles and grudges — let\'s see who didn\'t read the shift feed and talk about who is going in the Grudge Book.</p>' +
          '</div>' +
        '</div>' +
        '<span class="tanna-owner-pill">🔒 Owner-Only Turtle Hub</span>' +
      '</div>';

    var subtabs =
      '<div class="tanna-subtabs">' +
        '<button type="button" class="tanna-subtab' + (sub === 'snapshot' ? ' active' : '') + '" data-action="tanna-subtab" data-sub="snapshot">📊 Snapshot & Read Check</button>' +
        '<button type="button" class="tanna-subtab' + (sub === 'grudges' ? ' active' : '') + '" data-action="tanna-subtab" data-sub="grudges">🐢 Tanna\'s Grudge Book (' + activeGrudges + ')</button>' +
        '<button type="button" class="tanna-subtab' + (sub === 'manage' ? ' active' : '') + '" data-action="tanna-subtab" data-sub="manage">⚙️ Manage & Backups</button>' +
      '</div>';

    var body = '';
    if (sub === 'grudges') body = renderTannaGrudgeBook();
    else if (sub === 'manage') body = renderTannaManage();
    else body = renderTannaSnapshot();

    return '<div class="tanna-hub">' + hero + subtabs + body + '</div>';
  }

  function renderTannaSnapshot() {
    var st = S().get();
    var cards = st.properties.map(function (p) {
      var k = S().getKPIs(p.id);
      return (
        '<div class="prop-card">' +
          '<div class="prop-head">' +
            '<span class="prop-swatch" style="background:' + esc(p.color) + '">' + esc(p.short) + '</span>' +
            '<div>' +
              '<div style="font-weight:800;font-size:15.5px;color:var(--navy);">' + esc(p.name) + '</div>' +
              '<div style="font-size:12px;color:var(--muted);">' + esc(p.subtitle) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="prop-stats tabular">' +
            '<span>' + k.active + ' open</span><span>•</span>' +
            '<span style="color:var(--critical);">' + k.highActive + ' urgent/crit</span><span>•</span>' +
            '<span style="color:var(--resolved);">' + k.resolvedToday + ' done today</span>' +
          '</div>' +
          '<button class="btn btn-sm" type="button" data-action="jump-property" data-id="' + esc(p.id) + '">Open Feed →</button>' +
        '</div>'
      );
    }).join('');

    var auditPropOpts = '<option value="all"' + (st.auditPropertyId === 'all' ? ' selected' : '') + '>All Properties</option>';
    st.properties.forEach(function (p) {
      auditPropOpts += '<option value="' + esc(p.id) + '"' + (st.auditPropertyId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>';
    });

    var audit = S().getDailyReadAccountability(st.auditPropertyId);
    var auditRowsHtml = audit.rows.map(function (row) {
      var u = row.user;
      var cls = row.missedCount > 0 ? 'has-missed' : 'all-good';
      var chips = row.missedLogs.map(function (ml) {
        return '<button type="button" class="missed-chip" data-action="open-log" data-id="' + esc(ml.id) + '">' + esc(ml.title) + '</button>';
      }).join('');
      return (
        '<div class="read-audit-row ' + cls + '">' +
          '<div class="read-audit-top">' +
            '<div class="user-row-info">' +
              '<span class="user-avatar" style="background:' + esc(u.color) + '">' + esc(u.avatar) + '</span>' +
              '<div>' +
                '<div style="font-weight:800;color:var(--navy);">' + esc(u.name) + ' <span style="font-weight:500;font-size:12.5px;color:var(--muted);">• ' + esc(u.role) + '</span></div>' +
                '<div style="font-size:12.5px;font-weight:600;color:' + (row.missedCount > 0 ? 'var(--critical)' : 'var(--resolved)') + ';" class="tabular">' +
                  (row.missedCount > 0
                    ? ('⚠ Missed ' + row.missedCount + ' of ' + row.totalCount + ' recent posts (' + row.pct + '% read)')
                    : ('✓ Caught up! Read all ' + row.totalCount + ' recent posts')) +
                '</div>' +
              '</div>' +
            '</div>' +
            (row.missedCount > 0
              ? '<button type="button" class="btn btn-sm btn-turtle" data-action="send-to-grudge" data-user-id="' + esc(u.id) + '">🐢 Add to Grudge Book</button>'
              : '<span class="badge badge-status-resolved">Turtle Approved ✓</span>') +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill' + (row.missedCount > 0 ? ' warn' : '') + '" style="width:' + row.pct + '%"></div></div>' +
          (row.missedCount > 0 ? '<div class="missed-chips">' + chips + '</div>' : '') +
        '</div>'
      );
    }).join('');

    return (
      '<section class="tanna-section">' +
        '<div class="section-head">' +
          '<div><h2>☕ Morning Portfolio Snapshot</h2><p class="section-sub">All your hotels side-by-side at a glance.</p></div>' +
        '</div>' +
        '<div class="card-grid-3">' + cards + '</div>' +
      '</section>' +
      '<section class="tanna-section">' +
        '<div class="section-head">' +
          '<div>' +
            '<h2>👀 Who Hasn\'t Read the Daily Shift Feed?</h2>' +
            '<p class="section-sub">Checking the last 48 hours + all pinned alerts (' + audit.totalPosts + ' posts). Click any missed title to view it, or send someone straight to the Grudge Book.</p>' +
          '</div>' +
          '<select id="audit-property-filter" class="select" style="width:auto;min-width:170px;" aria-label="Filter read check by property">' + auditPropOpts + '</select>' +
        '</div>' +
        '<div class="audit-list">' + auditRowsHtml + '</div>' +
      '</section>'
    );
  }

  function renderGrudgeCard(g) {
    var target = S().getUserById(g.targetUserId);
    var prop = S().getPropertyById(g.propertyId);
    var lvl = D().grudgeLevels[g.level] || D().grudgeLevels.side_eye;
    var gst = D().grudgeStatuses[g.status] || D().grudgeStatuses.active;
    var commentsCount = g.comments ? g.comments.length : 0;

    var rxHtml = '';
    Object.keys(g.reactions || {}).forEach(function (emoji) {
      var list = g.reactions[emoji];
      if (!list || !list.length) return;
      rxHtml += '<button type="button" class="reaction-pill active" data-action="toggle-grudge-reaction" data-id="' + esc(g.id) + '" data-emoji="' + esc(emoji) + '">' + esc(emoji) + ' ' + list.length + '</button>';
    });

    return (
      '<article class="grudge-card level-' + esc(g.level) + (g.status === 'forgiven' ? ' is-forgiven' : '') + '" data-action="open-grudge" data-id="' + esc(g.id) + '">' +
        '<div class="log-card-top">' +
          '<div class="badge-row">' +
            '<span class="badge badge-grudge-' + esc(g.level) + '">' + esc(lvl.icon) + ' ' + esc(lvl.label) + '</span>' +
            '<span class="badge badge-gstatus-' + esc(g.status) + '">' + esc(gst.label) + '</span>' +
            (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') +
          '</div>' +
          '<span class="log-card-time">' + esc(formatDateTime(g.createdAt)) + '</span>' +
        '</div>' +
        '<h3 class="log-title">' + esc(g.title) + '</h3>' +
        '<p class="log-body">' + esc(g.body) + '</p>' +
        '<div class="log-card-footer">' +
          '<div class="footer-left">' +
            '<span class="author-pill">' +
              '<span class="tiny-avatar" style="background:' + esc(target ? target.color : '#64748B') + '">' + esc(target ? target.avatar : '?') + '</span>' +
              'About: <strong>' + esc(target ? target.name : 'Staff') + '</strong>' +
            '</span>' +
            rxHtml +
          '</div>' +
          '<div class="footer-right">' +
            '<span class="meta-stat tabular">💬 ' + commentsCount + ' notes</span>' +
            '<span class="btn btn-sm">Open →</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderTannaGrudgeBook() {
    var st = S().get();
    var gf = st.grudgeFilters;
    var list = S().getFilteredGrudges();
    var userOpts = '<option value="all"' + (gf.targetUserId === 'all' ? ' selected' : '') + '>All Staff</option>';
    st.users.forEach(function (u) {
      userOpts += '<option value="' + esc(u.id) + '"' + (gf.targetUserId === u.id ? ' selected' : '') + '>' + esc(u.name) + '</option>';
    });

    return (
      '<section class="tanna-section">' +
        '<div class="section-head">' +
          '<div>' +
            '<h2>🐢 Tanna\'s Grudge Book</h2>' +
            '<p class="section-sub">Private owner-only log for tracking who skipped the shift feed, handoff misses, and when they earn forgiveness.</p>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn" data-action="open-grudge-templates">📝 Grudge Templates (' + st.grudgeTemplates.length + ')</button>' +
            '<button type="button" class="btn btn-turtle" data-action="open-new-grudge">+ Add to Grudge Book</button>' +
          '</div>' +
        '</div>' +
        '<div class="toolbar-simple" style="margin-bottom:16px;">' +
          '<div class="search-wrap">' +
            '<span class="search-icon">🔍</span>' +
            '<input id="grudge-search" type="search" class="input search-input" placeholder="Search grudges…" value="' + esc(gf.search) + '" />' +
          '</div>' +
          '<select id="grudge-user-filter" class="select" style="width:auto;min-width:150px;" aria-label="Filter by staff">' + userOpts + '</select>' +
          '<select id="grudge-status-filter" class="select" style="width:auto;min-width:150px;" aria-label="Filter by grudge status">' +
            '<option value="all"' + (gf.status === 'all' ? ' selected' : '') + '>All Statuses</option>' +
            '<option value="active"' + (gf.status === 'active' ? ' selected' : '') + '>Active Grudge</option>' +
            '<option value="thin_ice"' + (gf.status === 'thin_ice' ? ' selected' : '') + '>On Thin Ice</option>' +
            '<option value="forgiven"' + (gf.status === 'forgiven' ? ' selected' : '') + '>Forgiven ✓</option>' +
          '</select>' +
        '</div>' +
        (list.length
          ? '<div class="feed-list">' + list.map(renderGrudgeCard).join('') + '</div>'
          : '<div class="empty-state"><div class="empty-icon">🐢</div><div class="empty-title">The turtles are peaceful today!</div><div class="empty-sub">No grudge entries match your filter. Add one manually anytime.</div><button type="button" class="btn btn-turtle" data-action="open-new-grudge">+ Add to Grudge Book</button></div>') +
      '</section>'
    );
  }

  function renderTannaManage() {
    var st = S().get();
    return (
      '<section class="tanna-section">' +
        '<div class="section-head">' +
          '<div><h2>⚙️ Owner Controls & Data Backups</h2><p class="section-sub">Manage your staff accounts, properties, Google Sheets backup exports, and domain security plan.</p></div>' +
        '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;">' +
          '<button type="button" class="btn btn-turtle" data-action="open-add-user">+ Create Staff Login</button>' +
          '<button type="button" class="btn" data-action="open-add-property">+ Add New Hotel / Business</button>' +
          '<button type="button" class="btn btn-dark" data-action="export-csv">📊 Export Logs to Google Sheets (.csv)</button>' +
          '<button type="button" class="btn" data-action="switch-tab" data-tab="manage">Edit / Remove Team & Hotels →</button>' +
        '</div>' +
        '<div class="arch-grid">' +
          '<div class="arch-card">' +
            '<h4>📊 Google Sheets Sync</h4>' +
            '<p>When live, every note and daily read-receipt audit can automatically copy into your Google Sheet. Try the <strong>Export .csv</strong> button above right now to preview it.</p>' +
          '</div>' +
          '<div class="arch-card">' +
            '<h4>💾 UniFi Drive Backups</h4>' +
            '<p>Heavy camera clips, damage photos, and nightly encrypted backups can save straight onto your hotel\'s UniFi Drive so you physically own every file.</p>' +
          '</div>' +
          '<div class="arch-card">' +
            '<h4>🔒 Hosted on Your Domain</h4>' +
            '<p>Live app runs on your own private subdomain (e.g., <em>desk.yourhotel.com</em>) with HTTPS, mandatory per-person logins, and Owner-only lock on Tanna\'s Hub.</p>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="tanna-section">' +
        '<div class="section-head"><div><h2>Quick Stats</h2></div></div>' +
        '<p style="color:var(--text-secondary);font-size:14.5px;">Managing <strong>' + st.properties.length + '</strong> businesses • <strong>' + st.users.length + '</strong> staff accounts • <strong>' + st.logs.length + '</strong> shift logs • <strong>' + st.grudges.length + '</strong> grudge entries • <strong>' + st.grudgeTemplates.length + '</strong> custom grudge templates.</p>' +
      '</section>'
    );
  }

  /* ===== Reminders, Rooms & Manage Views ===== */
  function renderUpcomingView() {
    var list = S().getUpcomingReminders();
    return (
      '<div class="section-card">' +
        '<div class="section-head">' +
          '<div><h2>📅 Upcoming Reminders</h2><p class="section-sub">Future-dated wake-up notes for check-ins, VIP baskets, groups, and vendor visits.</p></div>' +
          '<button class="btn btn-primary" type="button" data-action="open-new-reminder">+ Schedule Reminder</button>' +
        '</div>' +
        (list.length
          ? '<div class="feed-list">' + list.map(renderLogCard).join('') + '</div>'
          : '<div class="empty-state"><div class="empty-icon">📅</div><div class="empty-title">No scheduled reminders</div><div class="empty-sub">Schedule a note for a future date so the next shift sees it right on time.</div></div>') +
      '</div>'
    );
  }

  function renderRoomsView() {
    var st = S().get();
    var summary = S().getRoomSummary();
    if (!summary.length) {
      return '<div class="section-card"><div class="empty-state"><div class="empty-icon">🚪</div><div class="empty-title">No room-tagged notes yet</div><div class="empty-sub">Add a Room # when posting to build an automatic history per room.</div></div></div>';
    }
    var selectedKey = st.selectedRoomKey || summary[0].roomKey;
    var selectedGroup = summary.filter(function (g) { return g.roomKey === selectedKey; })[0] || summary[0];

    var cardsHtml = summary.map(function (g) {
      var isSel = g.roomKey === selectedGroup.roomKey ? ' selected' : '';
      var propTag = st.activePropertyId === 'all'
        ? '<span class="badge badge-prop" style="background:' + esc(g.propertyColor) + '">' + esc(g.propertyName) + '</span>'
        : '';
      return (
        '<button type="button" class="room-card' + isSel + '" data-action="select-room" data-room-key="' + esc(g.roomKey) + '">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<span class="room-card-title">🚪 ' + esc(g.room) + '</span>' +
            propTag +
          '</div>' +
          '<div class="room-card-meta tabular">' +
            '<span>' + g.count + (g.count === 1 ? ' note' : ' notes') + '</span><span>•</span><span>' + g.openCount + ' open</span>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="section-card">' +
        '<div class="section-head"><div><h2>🚪 Room & Area History</h2><p class="section-sub">Rooms stay separate per hotel even in Portfolio view.</p></div></div>' +
        '<div class="card-grid-3">' + cardsHtml + '</div>' +
      '</div>' +
      '<div class="section-card">' +
        '<div class="section-head">' +
          '<div><h2>History: ' + esc(selectedGroup.room) + ' (' + esc(selectedGroup.propertyName) + ')</h2><p class="section-sub">' + selectedGroup.count + ' total entries</p></div>' +
          '<button class="btn btn-sm btn-primary" type="button" data-action="open-new-log-room" data-room="' + esc(selectedGroup.room) + '" data-prop="' + esc(selectedGroup.propertyId) + '">+ Log for ' + esc(selectedGroup.room) + '</button>' +
        '</div>' +
        '<div class="feed-list">' + selectedGroup.logs.map(renderLogCard).join('') + '</div>' +
      '</div>'
    );
  }

  function renderManageView() {
    var st = S().get();
    var propsHtml = st.properties.map(function (p) {
      var pLogs = st.logs.filter(function (l) { return l.propertyId === p.id && !l.archived; });
      var activeCls = st.activePropertyId === p.id ? ' active' : '';
      return (
        '<div class="prop-card' + activeCls + '">' +
          '<div class="prop-head">' +
            '<span class="prop-swatch" style="background:' + esc(p.color) + '">' + esc(p.short) + '</span>' +
            '<div><div style="font-weight:800;font-size:15px;color:var(--navy);">' + esc(p.name) + '</div><div style="font-size:12px;color:var(--muted);">' + esc(p.subtitle) + '</div></div>' +
          '</div>' +
          '<div class="prop-stats tabular"><span>' + pLogs.length + ' notes</span><span>•</span><span>' + (p.contacts ? p.contacts.length : 0) + ' contacts</span></div>' +
          '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:auto;">' +
            '<button class="btn btn-sm' + (st.activePropertyId === p.id ? ' btn-dark' : '') + '" type="button" data-action="jump-property" data-id="' + esc(p.id) + '">Open</button>' +
            '<button class="btn btn-sm" type="button" data-action="open-edit-property" data-id="' + esc(p.id) + '">Edit</button>' +
            '<button class="btn btn-sm btn-danger" type="button" data-action="delete-property" data-id="' + esc(p.id) + '">Remove</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var usersHtml = st.users.map(function (u) {
      var isMe = u.id === st.activeUserId;
      return (
        '<div class="user-row">' +
          '<div class="user-row-info">' +
            '<span class="user-avatar" style="background:' + esc(u.color) + '">' + esc(u.avatar) + '</span>' +
            '<div>' +
              '<div style="font-weight:700;color:var(--navy);">' + (u.isOwner ? '🐢 ' : '') + esc(u.name) + (isMe ? ' <span class="version-pill" style="margin-left:5px;">Active</span>' : '') + '</div>' +
              '<div style="font-size:12.5px;color:var(--muted);">' + esc(u.role) + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">' +
            '<span class="pin-tag">PIN: ' + esc(u.pin) + '</span>' +
            (!isMe ? '<button class="btn btn-sm btn-primary" type="button" data-action="switch-user-direct" data-id="' + esc(u.id) + '">Switch</button>' : '') +
            '<button class="btn btn-sm" type="button" data-action="open-edit-user" data-id="' + esc(u.id) + '">Edit</button>' +
            (!isMe ? '<button class="btn btn-sm btn-danger" type="button" data-action="delete-user" data-id="' + esc(u.id) + '">Remove</button>' : '') +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="section-card">' +
        '<div class="section-head">' +
          '<div><h2>🏨 Businesses & Properties</h2><p class="section-sub">Add, rename, or remove hotels anytime.</p></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button class="btn" type="button" data-action="export-csv">📊 Export Google Sheets (.csv)</button>' +
            '<button class="btn btn-primary" type="button" data-action="open-add-property">+ Add Business</button>' +
          '</div>' +
        '</div>' +
        '<div class="card-grid-3">' + propsHtml + '</div>' +
      '</div>' +
      '<div class="section-card">' +
        '<div class="section-head">' +
          '<div><h2>👥 Staff Accounts & Unique PINs</h2><p class="section-sub">Everyone gets their own account and unique 4-digit PIN (duplicates are blocked automatically).</p></div>' +
          '<button class="btn btn-primary" type="button" data-action="open-add-user">+ Add Staff Member</button>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:9px;">' + usersHtml + '</div>' +
      '</div>' +
      '<div class="section-card" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
        '<div><h3 style="font-size:15.5px;font-weight:800;">Demo Storage Info</h3><p style="font-size:13px;color:var(--muted);">v2 saves locally in <code>deskbook_v2</code> — completely separate from your saved v1 demo.</p></div>' +
        '<button class="btn btn-danger btn-sm" type="button" data-action="reset-demo">Reset v2 Demo Data</button>' +
      '</div>'
    );
  }

  function renderApp() {
    var st = S().get();
    var body = '';
    if (st.activeTab === 'upcoming') body = renderUpcomingView();
    else if (st.activeTab === 'rooms') body = renderRoomsView();
    else if (st.activeTab === 'manage') body = renderManageView();
    else if (st.activeTab === 'tanna') body = renderTannaView();
    else body = renderFeedView();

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
    var isRead = log.readBy && log.readBy.indexOf(st.activeUserId) !== -1;

    var statusOpts = Object.keys(D().statuses).map(function (k) {
      return '<option value="' + k + '"' + (log.status === k ? ' selected' : '') + '>' + esc(D().statuses[k].label) + '</option>';
    }).join('');

    var tagsHtml = (log.tags && log.tags.length)
      ? '<div class="tag-row" style="margin-top:0;margin-bottom:14px;">' + log.tags.map(function (t) {
          return '<button type="button" class="tag-chip" data-action="filter-tag-close" data-tag="' + esc(t) + '">#' + esc(t) + '</button>';
        }).join('') + '</div>'
      : '';

    var photosHtml = (log.attachments && log.attachments.length)
      ? '<div class="detail-block"><div class="detail-block-title"><span>📎 Photos (Tap to Zoom)</span></div><div class="photo-grid">' +
          log.attachments.map(function (att) {
            return '<button type="button" class="photo-card" data-action="open-lightbox" data-src="' + esc(att.dataUrl) + '" data-cap="' + esc(att.name) + '"><img src="' + esc(att.dataUrl) + '" alt="' + esc(att.name) + '" /><div class="photo-card-cap">' + esc(att.name) + '</div></button>';
          }).join('') + '</div></div>'
      : '';

    var reactionsHtml = D().reactions.map(function (r) {
      var list = (log.reactions && log.reactions[r.emoji]) ? log.reactions[r.emoji] : [];
      var active = list.indexOf(st.activeUserId) !== -1 ? ' active' : '';
      return '<button type="button" class="reaction-pill' + active + '" data-action="toggle-reaction" data-id="' + esc(log.id) + '" data-emoji="' + esc(r.emoji) + '">' + esc(r.emoji) + ' ' + esc(r.label) + (list.length ? ' <strong>' + list.length + '</strong>' : '') + '</button>';
    }).join('');

    var mentionChips = st.users.map(function (u) {
      return '<button type="button" class="suggest-chip" data-action="insert-mention" data-target="comment-text" data-name="' + esc(u.name) + '">@' + esc(u.name) + '</button>';
    }).join('');

    var seenHtml = st.users.map(function (u) {
      var seen = log.readBy && log.readBy.indexOf(u.id) !== -1;
      return '<span class="seen-pill' + (seen ? ' read' : '') + '">' + (seen ? '✓ ' : '○ ') + esc(u.name) + '</span>';
    }).join('');

    var comments = log.comments || [];
    var threadHtml = comments.length
      ? '<div class="thread-list">' + comments.map(function (c) {
          if (c.system) return '<div class="thread-item is-system">' + esc(c.text) + ' • ' + esc(formatDateTime(c.createdAt)) + '</div>';
          var cu = S().getUserById(c.authorId);
          return (
            '<div class="thread-item">' +
              '<div class="thread-item-head"><span class="author-pill"><span class="tiny-avatar" style="background:' + esc(cu ? cu.color : '#64748B') + '">' + esc(cu ? cu.avatar : '?') + '</span><strong>' + esc(cu ? cu.name : 'Staff') + '</strong></span><span style="color:var(--muted);">' + esc(formatDateTime(c.createdAt)) + '</span></div>' +
              '<div class="thread-item-text">' + esc(c.text) + '</div>' +
            '</div>'
          );
        }).join('') + '</div>'
      : '<p style="font-size:13.5px;color:var(--muted);margin-bottom:12px;">No follow-up notes yet.</p>';

    var historyHtml = (log.editHistory && log.editHistory.length)
      ? '<details class="audit-details"><summary>🕘 Before / After Edit History (' + log.editHistory.length + ')</summary><div style="margin-top:6px;">' +
          log.editHistory.map(function (h) {
            return (
              '<div class="audit-item"><strong>' + esc(h.editedBy) + '</strong> • ' + esc(formatDateTime(h.editedAt)) + ' — ' + esc(h.note) +
                (h.beforeBody ? '<div class="audit-snapshot"><strong>Previous version:</strong>\n' + esc(h.beforeTitle || '') + '\n' + esc(h.beforeBody) + '</div>' : '') +
              '</div>'
            );
          }).join('') + '</div></details>'
      : '';

    var archiveBtn = S().isManager()
      ? '<button type="button" class="btn btn-sm" data-action="toggle-archive" data-id="' + esc(log.id) + '">' + (log.archived ? '↩ Restore' : '🗄 Archive') + '</button>'
      : '';

    return (
      '<div class="overlay" data-action="close-overlay">' +
        '<aside class="drawer" role="dialog" aria-modal="true">' +
          '<div class="drawer-header">' +
            '<div>' +
              '<div class="badge-row" style="margin-bottom:8px;">' +
                (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') +
                '<span class="badge badge-sev-' + esc(log.severity) + '">' + esc(sev.icon) + ' ' + esc(sev.label) + '</span>' +
                (log.room ? '<span class="badge badge-room">🚪 ' + esc(log.room) + '</span>' : '') +
              '</div>' +
              '<h2 style="font-size:20px;line-height:1.25;">' + esc(log.title) + '</h2>' +
              '<div style="font-size:12.5px;color:var(--muted);margin-top:5px;">By <strong>' + esc(author ? author.name : 'Unknown') + '</strong> • ' + esc(formatDateTime(log.createdAt)) + ' • ' + esc(log.shift) + '</div>' +
            '</div>' +
            '<button class="btn btn-icon btn-ghost" data-action="close-drawer" type="button" aria-label="Close">✕</button>' +
          '</div>' +
          '<div class="drawer-body">' +
            '<div class="drawer-actions-bar">' +
              '<select id="drawer-status-select" class="select" style="width:auto;font-weight:700;" data-id="' + esc(log.id) + '">' + statusOpts + '</select>' +
              '<button type="button" class="btn btn-sm" data-action="toggle-pin" data-id="' + esc(log.id) + '">' + (log.pinned ? '📌 Unpin' : '📌 Pin') + '</button>' +
              '<button type="button" class="btn btn-sm" data-action="open-edit-log" data-id="' + esc(log.id) + '">✏️ Edit</button>' +
              '<button type="button" class="btn btn-sm" data-action="copy-sms" data-id="' + esc(log.id) + '">📋 Copy Text</button>' +
              '<button type="button" class="btn btn-sm btn-dark" data-action="export-report" data-id="' + esc(log.id) + '">🖨 Print PDF</button>' +
              archiveBtn +
            '</div>' +
            tagsHtml +
            '<div class="detail-body-text">' + esc(log.body) + '</div>' +
            photosHtml +
            '<div class="detail-block"><div class="detail-block-title"><span>Reactions</span></div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + reactionsHtml + '</div></div>' +
            '<div class="detail-block">' +
              '<div class="detail-block-title"><span>Follow-Up Context Thread</span></div>' +
              threadHtml +
              '<form id="comment-form" data-id="' + esc(log.id) + '" class="reply-box">' +
                '<div class="form-label-row" style="margin-bottom:6px;"><span class="form-label">Add an update</span><button type="button" class="mic-btn" data-action="voice-dictate" data-target="comment-text">🎙️ Speak</button></div>' +
                '<textarea id="comment-text" class="textarea" style="min-height:80px;" placeholder="Add follow-up context…" required></textarea>' +
                '<div class="helper-chip-row"><span class="helper-chip-label">Ping:</span>' + mentionChips + '</div>' +
                '<div class="reply-actions">' +
                  '<span style="font-size:12px;color:var(--muted);">As <strong>' + esc(S().getActiveUser().name) + '</strong></span>' +
                  '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
                    (log.status !== 'resolved' ? '<button type="submit" class="btn btn-sm" data-resolve="true">Post & Mark Resolved</button>' : '') +
                    '<button type="submit" class="btn btn-sm btn-primary">Post Update</button>' +
                  '</div>' +
                '</div>' +
              '</form>' +
            '</div>' +
            '<div class="detail-block">' +
              '<div class="detail-block-title"><span>Read Receipts (' + (log.readBy ? log.readBy.length : 0) + '/' + st.users.length + ')</span><button type="button" class="read-toggle-btn' + (isRead ? ' is-read' : '') + '" data-action="toggle-read" data-id="' + esc(log.id) + '">' + (isRead ? '✓ You saw this' : 'Mark as Read') + '</button></div>' +
              '<div class="seen-grid">' + seenHtml + '</div>' +
            '</div>' +
            historyHtml +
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
    var statusOpts = Object.keys(D().grudgeStatuses).map(function (k) {
      return '<option value="' + k + '"' + (g.status === k ? ' selected' : '') + '>' + esc(D().grudgeStatuses[k].label) + '</option>';
    }).join('');

    var rxHtml = D().grudgeReactions.map(function (r) {
      var list = (g.reactions && g.reactions[r.emoji]) ? g.reactions[r.emoji] : [];
      var active = list.indexOf(S().get().activeUserId) !== -1 ? ' active' : '';
      return '<button type="button" class="reaction-pill' + active + '" data-action="toggle-grudge-reaction" data-id="' + esc(g.id) + '" data-emoji="' + esc(r.emoji) + '">' + esc(r.emoji) + ' ' + esc(r.label) + (list.length ? ' <strong>' + list.length + '</strong>' : '') + '</button>';
    }).join('');

    var threadHtml = (g.comments && g.comments.length)
      ? '<div class="thread-list">' + g.comments.map(function (c) {
          var cu = S().getUserById(c.authorId);
          return '<div class="thread-item"><div class="thread-item-head"><strong>' + esc(cu ? cu.name : 'Owner') + '</strong><span style="color:var(--muted);">' + esc(formatDateTime(c.createdAt)) + '</span></div><div class="thread-item-text">' + esc(c.text) + '</div></div>';
        }).join('') + '</div>'
      : '<p style="font-size:13.5px;color:var(--muted);margin-bottom:12px;">No follow-up notes yet.</p>';

    return (
      '<div class="overlay" data-action="close-overlay">' +
        '<aside class="drawer drawer-turtle" role="dialog" aria-modal="true">' +
          '<div class="drawer-header">' +
            '<div>' +
              '<div class="badge-row" style="margin-bottom:8px;">' +
                '<span class="badge badge-grudge-' + esc(g.level) + '">' + esc(lvl.icon) + ' ' + esc(lvl.label) + '</span>' +
                (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') +
              '</div>' +
              '<h2 style="font-size:20px;">' + esc(g.title) + '</h2>' +
              '<div style="font-size:12.5px;color:var(--muted);margin-top:4px;">About: <strong>' + esc(target ? target.name : 'Staff') + '</strong> • ' + esc(formatDateTime(g.createdAt)) + '</div>' +
            '</div>' +
            '<button class="btn btn-icon btn-ghost" data-action="close-drawer" type="button">✕</button>' +
          '</div>' +
          '<div class="drawer-body">' +
            '<div class="drawer-actions-bar">' +
              '<select id="grudge-status-select" class="select" style="width:auto;font-weight:700;" data-id="' + esc(g.id) + '">' + statusOpts + '</select>' +
              '<button type="button" class="btn btn-sm" data-action="open-edit-grudge" data-id="' + esc(g.id) + '">✏️ Edit</button>' +
              '<button type="button" class="btn btn-sm btn-danger" data-action="delete-grudge" data-id="' + esc(g.id) + '">Delete</button>' +
            '</div>' +
            '<div class="detail-body-text">' + esc(g.body) + '</div>' +
            '<div class="detail-block"><div class="detail-block-title"><span>Turtle Stamps</span></div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + rxHtml + '</div></div>' +
            '<div class="detail-block">' +
              '<div class="detail-block-title"><span>Follow-Up Notes</span></div>' +
              threadHtml +
              '<form id="grudge-comment-form" data-id="' + esc(g.id) + '" class="reply-box">' +
                '<textarea id="grudge-comment-text" class="textarea" style="min-height:76px;" placeholder="Add follow-up note or forgiveness update…" required></textarea>' +
                '<div class="reply-actions"><span></span><button type="submit" class="btn btn-sm btn-turtle">Add Note</button></div>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>'
    );
  }

  function renderContactsDrawer() {
    var st = S().get();
    var prop = st.activePropertyId === 'all' ? st.properties[0] : (S().getPropertyById(st.activePropertyId) || st.properties[0]);
    var contacts = prop.contacts || [];
    var rows = contacts.length
      ? contacts.map(function (c) {
          return (
            '<div class="contact-row">' +
              '<div><div style="font-weight:700;color:var(--navy);">' + esc(c.label) + '</div><div style="font-size:12px;color:var(--muted);">' + esc(c.role) + '</div></div>' +
              '<div style="display:flex;align-items:center;gap:9px;">' +
                '<a class="contact-phone" href="tel:' + esc(c.phone.replace(/[^0-9+]/g, '')) + '">' + esc(c.phone) + '</a>' +
                '<button type="button" class="btn btn-sm btn-ghost" data-action="delete-contact" data-prop-id="' + esc(prop.id) + '" data-id="' + esc(c.id) + '" title="Remove contact">✕</button>' +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<p style="color:var(--muted);font-size:13.5px;margin-bottom:14px;">No contacts saved yet for this hotel.</p>';

    return (
      '<div class="overlay" data-action="close-overlay">' +
        '<aside class="drawer" role="dialog" aria-modal="true">' +
          '<div class="drawer-header">' +
            '<div><h2>📞 Quick Contacts — ' + esc(prop.name) + '</h2><div style="font-size:12.5px;color:var(--muted);margin-top:3px;">One-tap numbers instead of sticky notes on the monitor.</div></div>' +
            '<button class="btn btn-icon btn-ghost" data-action="close-drawer" type="button">✕</button>' +
          '</div>' +
          '<div class="drawer-body">' +
            rows +
            '<form id="add-contact-form" data-prop-id="' + esc(prop.id) + '" class="reply-box" style="margin-top:16px;">' +
              '<h4 style="font-size:14px;font-weight:800;margin-bottom:10px;">+ Add Contact for ' + esc(prop.name) + '</h4>' +
              '<div class="form-grid">' +
                '<input id="ct-label" class="input" type="text" required placeholder="Name (e.g., Plumber)" />' +
                '<input id="ct-phone" class="input" type="text" required placeholder="(208) 555-0199" />' +
              '</div>' +
              '<input id="ct-role" class="input" type="text" placeholder="Short note (e.g., 24/7 Emergency)" style="margin-bottom:10px;" />' +
              '<button type="submit" class="btn btn-sm btn-primary">Save Contact</button>' +
            '</form>' +
          '</div>' +
        '</aside>' +
      '</div>'
    );
  }

  /* ===== Modals ===== */
  function renderLogFormModal(opts) {
    var st = S().get();
    var isEdit = !!(opts && opts.editLog);
    var draft = (!isEdit && opts && opts.initialData) ? opts.initialData : (isEdit ? opts.editLog : (st.draft || {}));
    var attachments = Array.isArray(opts && opts.attachments) ? opts.attachments : (Array.isArray(draft.attachments) ? draft.attachments : []);
    var propId = draft.propertyId || (st.activePropertyId === 'all' ? st.properties[0].id : st.activePropertyId);
    var propOpts = st.properties.map(function (p) { return '<option value="' + esc(p.id) + '"' + (propId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    var catOpts = D().categories.map(function (c) { return '<option value="' + esc(c) + '"' + ((draft.category || 'Shift Handoff') === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
    var sevVal = draft.severity || 'fyi';
    var statusVal = draft.status || 'open';
    var tagsVal = Array.isArray(draft.tags) ? draft.tags.join(', ') : (draft.tags || '');

    var templatesHtml = !isEdit
      ? '<div class="form-field"><span class="form-label">1-Click Templates</span><div class="template-row">' +
          D().templates.map(function (t) { return '<button type="button" class="template-btn" data-action="apply-template" data-template="' + esc(t.id) + '">' + esc(t.label) + '</button>'; }).join('') +
        '</div></div>'
      : '';

    var tagSuggestHtml = D().suggestedTags.map(function (t) {
      return '<button type="button" class="suggest-chip" data-action="add-suggested-tag" data-tag="' + esc(t) + '">#' + esc(t) + '</button>';
    }).join('');

    var mentionChips = st.users.map(function (u) {
      return '<button type="button" class="suggest-chip" data-action="insert-mention" data-target="lf-body" data-name="' + esc(u.name) + '">@' + esc(u.name) + '</button>';
    }).join('');

    var previewHtml = attachments.map(function (att, idx) {
      return '<div class="upload-chip"><img src="' + esc(att.dataUrl) + '" alt="' + esc(att.name) + '" /><button type="button" class="upload-remove" data-action="remove-attachment" data-idx="' + idx + '">✕</button></div>';
    }).join('');

    return (
      '<div class="overlay modal-overlay" data-action="close-overlay">' +
        '<div class="modal" role="dialog" aria-modal="true">' +
          '<div class="modal-header"><h3>' + (isEdit ? '✏️ Edit Shift Note' : '📝 Write Shift Note') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div>' +
          '<form id="log-form" data-edit-id="' + esc(isEdit ? opts.editLog.id : '') + '" style="display:flex;flex-direction:column;min-height:0;flex:1;">' +
            '<div class="modal-body">' +
              templatesHtml +
              '<div class="form-grid">' +
                '<div class="form-field"><label class="form-label" for="lf-property">Property</label><select id="lf-property" class="select">' + propOpts + '</select></div>' +
                '<div class="form-field"><label class="form-label" for="lf-severity">Severity</label><select id="lf-severity" class="select">' +
                  '<option value="fyi"' + (sevVal === 'fyi' ? ' selected' : '') + '>🔵 FYI / Info</option>' +
                  '<option value="followup"' + (sevVal === 'followup' ? ' selected' : '') + '>🟡 Follow-Up</option>' +
                  '<option value="urgent"' + (sevVal === 'urgent' ? ' selected' : '') + '>🟠 Urgent</option>' +
                  '<option value="critical"' + (sevVal === 'critical' ? ' selected' : '') + '>🚨 Critical</option>' +
                '</select></div>' +
              '</div>' +
              '<div class="form-field"><label class="form-label" for="lf-title">Short Headline *</label><input id="lf-title" class="input" type="text" required placeholder="What happened?" value="' + esc(draft.title || '') + '" /></div>' +
              '<div class="form-grid">' +
                '<div class="form-field"><label class="form-label" for="lf-category">Category</label><select id="lf-category" class="select">' + catOpts + '</select></div>' +
                '<div class="form-field"><label class="form-label" for="lf-room">Room # or Area</label><input id="lf-room" class="input" type="text" placeholder="e.g., 204, Lobby" value="' + esc(draft.room || '') + '" /></div>' +
              '</div>' +
              '<div class="form-grid">' +
                '<div class="form-field"><label class="form-label" for="lf-status">Status</label><select id="lf-status" class="select">' +
                  '<option value="open"' + (statusVal === 'open' ? ' selected' : '') + '>Open</option>' +
                  '<option value="in_progress"' + (statusVal === 'in_progress' ? ' selected' : '') + '>In Progress</option>' +
                  '<option value="resolved"' + (statusVal === 'resolved' ? ' selected' : '') + '>Resolved</option>' +
                '</select></div>' +
                '<div class="form-field"><label class="form-label" for="lf-reminder">Future Reminder Date</label><input id="lf-reminder" class="input" type="date" value="' + esc(draft.reminderDate || '') + '" /></div>' +
              '</div>' +
              '<div class="form-field">' +
                '<label class="form-label" for="lf-tags">Tags (tap below to add fast)</label>' +
                '<input id="lf-tags" class="input" type="text" placeholder="parking-lot, maintenance…" value="' + esc(tagsVal) + '" />' +
                '<div class="helper-chip-row">' + tagSuggestHtml + '</div>' +
              '</div>' +
              '<div class="form-field">' +
                '<div class="form-label-row"><label class="form-label" for="lf-body">Full Details *</label><button type="button" class="mic-btn" data-action="voice-dictate" data-target="lf-body">🎙️ Speak Note</button></div>' +
                '<textarea id="lf-body" class="textarea" required placeholder="Type or tap Speak Note…">' + esc(draft.body || '') + '</textarea>' +
                '<div class="helper-chip-row"><span class="helper-chip-label">Ping:</span>' + mentionChips + '</div>' +
              '</div>' +
              '<div class="form-field"><label class="form-label" for="lf-photo">Attach Photo</label><input id="lf-photo" type="file" accept="image/*" class="input" /><div id="lf-upload-previews" class="upload-preview-list">' + previewHtml + '</div></div>' +
              '<label class="checkbox-row"><input id="lf-pinned" type="checkbox"' + (draft.pinned ? ' checked' : '') + ' /><span>📌 Pin to top of the Shift Feed</span></label>' +
            '</div>' +
            '<div class="modal-footer">' +
              '<span id="draft-status" class="draft-indicator">' + (isEdit ? 'Saves previous version to Edit History' : (st.draft ? '✓ Draft saved' : '')) + '</span>' +
              '<div style="display:flex;gap:8px;">' +
                (!isEdit ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-draft">Clear</button>' : '') +
                '<button type="button" class="btn" data-action="close-modal">Cancel</button>' +
                '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Post Note') + '</button>' +
              '</div>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>'
    );
  }

  function renderGrudgeFormModal(opts) {
    var st = S().get();
    var isEdit = !!(opts && opts.editGrudge);
    var data = isEdit ? opts.editGrudge : ((opts && opts.initialData) || {});
    var userOpts = st.users.map(function (u) { return '<option value="' + esc(u.id) + '"' + (data.targetUserId === u.id ? ' selected' : '') + '>' + esc(u.name) + ' (' + esc(u.role) + ')</option>'; }).join('');
    var propOpts = st.properties.map(function (p) { return '<option value="' + esc(p.id) + '"' + ((data.propertyId || st.properties[0].id) === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    var tplHtml = !isEdit
      ? '<div class="form-field"><span class="form-label">Tanna\'s Grudge Templates</span><div class="template-row">' +
          st.grudgeTemplates.map(function (t) { return '<button type="button" class="template-btn turtle-tpl" data-action="apply-grudge-template" data-id="' + esc(t.id) + '">🐢 ' + esc(t.label) + '</button>'; }).join('') +
          '<button type="button" class="suggest-chip" data-action="open-grudge-templates">+ Manage Templates</button>' +
        '</div></div>'
      : '';

    return (
      '<div class="overlay modal-overlay" data-action="close-overlay">' +
        '<div class="modal modal-turtle" role="dialog" aria-modal="true">' +
          '<div class="modal-header"><h3>🐢 ' + (isEdit ? 'Edit Grudge Entry' : 'Add to Tanna\'s Grudge Book') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div>' +
          '<form id="grudge-form" data-edit-id="' + esc(isEdit ? opts.editGrudge.id : '') + '" style="display:flex;flex-direction:column;min-height:0;flex:1;">' +
            '<div class="modal-body">' +
              tplHtml +
              '<div class="form-grid">' +
                '<div class="form-field"><label class="form-label" for="gf-target">Who Is Going In The Book?</label><select id="gf-target" class="select">' + userOpts + '</select></div>' +
                '<div class="form-field"><label class="form-label" for="gf-prop">Property</label><select id="gf-prop" class="select">' + propOpts + '</select></div>' +
              '</div>' +
              '<div class="form-grid">' +
                '<div class="form-field"><label class="form-label" for="gf-level">Grudge Level</label><select id="gf-level" class="select">' +
                  '<option value="side_eye"' + ((data.level || 'side_eye') === 'side_eye' ? ' selected' : '') + '>🐢 Mild Side-Eye</option>' +
                  '<option value="skipped_book"' + (data.level === 'skipped_book' ? ' selected' : '') + '>🔥 Skipped the Shift Feed</option>' +
                  '<option value="repeat"' + (data.level === 'repeat' ? ' selected' : '') + '>🌋 Repeat Offender</option>' +
                '</select></div>' +
                '<div class="form-field"><label class="form-label" for="gf-status">Status</label><select id="gf-status" class="select">' +
                  '<option value="active"' + ((data.status || 'active') === 'active' ? ' selected' : '') + '>Active Grudge</option>' +
                  '<option value="thin_ice"' + (data.status === 'thin_ice' ? ' selected' : '') + '>On Thin Ice</option>' +
                  '<option value="forgiven"' + (data.status === 'forgiven' ? ' selected' : '') + '>Forgiven ✓</option>' +
                '</select></div>' +
              '</div>' +
              '<div class="form-field"><label class="form-label" for="gf-title">Headline *</label><input id="gf-title" class="input" type="text" required value="' + esc(data.title || '') + '" placeholder="e.g., Skipped the shift feed again…" /></div>' +
              '<div class="form-field"><label class="form-label" for="gf-body">Details *</label><textarea id="gf-body" class="textarea" required placeholder="Notes for Tanna…">' + esc(data.body || '') + '</textarea></div>' +
            '</div>' +
            '<div class="modal-footer">' +
              '<span style="font-size:12px;color:var(--turtle-dark);font-weight:600;">🔒 Owner-only private book</span>' +
              '<div style="display:flex;gap:8px;"><button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-turtle">' + (isEdit ? 'Save Grudge' : 'Stamp Into Book 🐢') + '</button></div>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>'
    );
  }

  function renderGrudgeTemplatesModal() {
    var st = S().get();
    var rows = st.grudgeTemplates.map(function (t) {
      var lvl = D().grudgeLevels[t.level] || D().grudgeLevels.side_eye;
      return (
        '<div class="user-row">' +
          '<div><div style="font-weight:700;color:var(--navy);">' + esc(lvl.icon) + ' ' + esc(t.label) + '</div><div style="font-size:12px;color:var(--muted);">' + esc(t.defaultTitle) + '</div></div>' +
          '<button type="button" class="btn btn-sm btn-danger" data-action="delete-grudge-template" data-id="' + esc(t.id) + '">Delete</button>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="overlay modal-overlay" data-action="close-overlay">' +
        '<div class="modal modal-turtle" role="dialog" aria-modal="true">' +
          '<div class="modal-header"><h3>📝 Tanna\'s Grudge Templates</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div>' +
          '<div class="modal-body">' +
            '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">' + rows + '</div>' +
            '<form id="grudge-template-form" class="reply-box">' +
              '<h4 style="font-size:14.5px;font-weight:800;margin-bottom:10px;">+ Create New Reusable Template</h4>' +
              '<div class="form-grid">' +
                '<input id="gt-label" class="input" type="text" required placeholder="Button name (e.g., Forgot Coffee)" />' +
                '<select id="gt-level" class="select">' +
                  '<option value="side_eye">🐢 Mild Side-Eye</option>' +
                  '<option value="skipped_book">🔥 Skipped the Shift Feed</option>' +
                  '<option value="repeat">🌋 Repeat Offender</option>' +
                '</select>' +
              '</div>' +
              '<input id="gt-title" class="input" type="text" placeholder="Default headline…" style="margin-bottom:9px;" />' +
              '<textarea id="gt-body" class="textarea" style="min-height:86px;margin-bottom:10px;" placeholder="Prompt fields for Tanna to fill out…"></textarea>' +
              '<button type="submit" class="btn btn-sm btn-turtle">Save Template</button>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderBriefingModal(logIds, index) {
    var total = logIds.length;
    var currentId = logIds[index];
    var log = S().getLogById(currentId);
    if (!log) {
      return (
        '<div class="overlay modal-overlay" data-action="close-overlay">' +
          '<div class="modal modal-sm" role="dialog" aria-modal="true">' +
            '<div class="modal-body" style="text-align:center;padding:34px 24px;">' +
              '<div style="font-size:44px;margin-bottom:10px;">🎉</div>' +
              '<h3 style="font-size:21px;margin-bottom:6px;">You\'re all caught up!</h3>' +
              '<p style="color:var(--muted);margin-bottom:18px;">Every recent shift note is marked as read. Have a great shift!</p>' +
              '<button type="button" class="btn btn-primary btn-lg" data-action="close-modal">Back to Feed</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }
    var sev = D().severities[log.severity] || D().severities.fyi;
    var prop = S().getPropertyById(log.propertyId);
    var author = S().getUserById(log.authorId);

    return (
      '<div class="overlay modal-overlay" data-action="close-overlay">' +
        '<div class="modal" role="dialog" aria-modal="true">' +
          '<div class="modal-header">' +
            '<div><span style="font-size:12px;font-weight:800;color:var(--emerald-dark);text-transform:uppercase;">Start-of-Shift Briefing • ' + (index + 1) + ' of ' + total + '</span><h3>' + esc(sev.icon) + ' ' + esc(log.title) + '</h3></div>' +
            '<button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button>' +
          '</div>' +
          '<div class="modal-body">' +
            '<div class="badge-row" style="margin-bottom:12px;">' +
              (prop ? '<span class="badge badge-prop" style="background:' + esc(prop.color) + '">' + esc(prop.name) + '</span>' : '') +
              (log.room ? '<span class="badge badge-room">🚪 ' + esc(log.room) + '</span>' : '') +
              '<span class="badge badge-cat">By ' + esc(author ? author.name : 'Staff') + ' • ' + esc(formatDateTime(log.createdAt)) + '</span>' +
            '</div>' +
            '<div class="detail-body-text">' + esc(log.body) + '</div>' +
          '</div>' +
          '<div class="modal-footer">' +
            '<button type="button" class="btn btn-sm" data-action="briefing-open-full" data-id="' + esc(log.id) + '">Open Full Thread</button>' +
            '<button type="button" class="btn btn-primary btn-lg" data-action="briefing-next" data-id="' + esc(log.id) + '">✓ Got It — ' + (index + 1 < total ? 'Next →' : 'Finish') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSwitchUserModal(pinError) {
    var st = S().get();
    var userCards = st.users.map(function (u) {
      var isMe = u.id === st.activeUserId;
      return (
        '<button type="button" class="user-pick-card' + (isMe ? ' current' : '') + '" data-action="switch-user-direct" data-id="' + esc(u.id) + '">' +
          '<span class="user-row-info"><span class="user-avatar" style="background:' + esc(u.color) + '">' + esc(u.avatar) + '</span><span><span style="display:block;font-weight:700;color:var(--navy);">' + (u.isOwner ? '🐢 ' : '') + esc(u.name) + (isMe ? ' (Active)' : '') + '</span><span style="display:block;font-size:12px;color:var(--muted);">' + esc(u.role) + (u.isOwner ? ' • Unlocks Turtle Hub' : '') + '</span></span></span>' +
          '<span class="pin-tag">' + esc(u.pin) + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="overlay modal-overlay" data-action="close-overlay">' +
        '<div class="modal modal-sm" role="dialog" aria-modal="true">' +
          '<div class="modal-header"><h3>🔁 Switch Account / PIN</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div>' +
          '<div class="modal-body">' +
            '<div class="pin-box">' +
              '<div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;">Enter 4-Digit PIN</div>' +
              '<form id="pin-form">' +
                '<input id="pin-input" class="pin-input" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" />' +
                '<div class="pin-error" id="pin-error">' + esc(pinError || '') + '</div>' +
                '<div class="pin-keypad">' +
                  ['1','2','3','4','5','6','7','8','9','C','0','OK'].map(function (k) {
                    var act = k === 'OK' ? 'pin-submit' : (k === 'C' ? 'pin-clear' : 'pin-digit');
                    return '<button type="button" class="pin-key" data-action="' + act + '" data-digit="' + k + '">' + k + '</button>';
                  }).join('') +
                '</div>' +
              '</form>' +
            '</div>' +
            '<div class="user-pick-list">' + userCards + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPropertyFormModal(editProp) {
    var colors = ['#0F766E', '#2563EB', '#7C3AED', '#DB2777', '#D97706', '#059669', '#DC2626', '#0F172A'];
    var labels = ['Teal', 'Blue', 'Purple', 'Pink', 'Amber', 'Emerald', 'Red', 'Slate'];
    return (
      '<div class="overlay modal-overlay" data-action="close-overlay">' +
        '<div class="modal modal-sm" role="dialog" aria-modal="true">' +
          '<div class="modal-header"><h3>🏨 ' + (editProp ? 'Edit Property' : 'Add New Business / Hotel') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div>' +
          '<form id="property-form" data-edit-id="' + esc(editProp ? editProp.id : '') + '">' +
            '<div class="modal-body">' +
              '<div class="form-field"><label class="form-label" for="ap-name">Business Name *</label><input id="ap-name" class="input" type="text" required value="' + esc(editProp ? editProp.name : '') + '" placeholder="e.g., Clearwater Lodge" /></div>' +
              '<div class="form-field"><label class="form-label" for="ap-sub">Location / Label</label><input id="ap-sub" class="input" type="text" value="' + esc(editProp ? editProp.subtitle : '') + '" placeholder="e.g., Kamiah, ID • 28 Rooms" /></div>' +
              '<div class="form-field"><label class="form-label" for="ap-color">Badge Color</label><select id="ap-color" class="select">' +
                colors.map(function (c, i) { return '<option value="' + c + '"' + ((editProp && editProp.color === c) ? ' selected' : '') + '>' + labels[i] + '</option>'; }).join('') +
              '</select></div>' +
            '</div>' +
            '<div class="modal-footer"><span></span><div style="display:flex;gap:8px;"><button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + (editProp ? 'Save' : 'Add Business') + '</button></div></div>' +
          '</form>' +
        '</div>' +
      '</div>'
    );
  }

  function renderUserFormModal(editUser, errMsg) {
    var roles = ['Front Desk', 'Front Desk (Day)', 'Front Desk (Evening)', 'Night Audit', 'Maintenance', 'Housekeeping', 'Manager', 'Owner'];
    return (
      '<div class="overlay modal-overlay" data-action="close-overlay">' +
        '<div class="modal modal-sm" role="dialog" aria-modal="true">' +
          '<div class="modal-header"><h3>👤 ' + (editUser ? 'Edit Staff Member' : 'Create Staff Account') + '</h3><button class="btn btn-icon btn-ghost" data-action="close-modal" type="button">✕</button></div>' +
          '<form id="user-form" data-edit-id="' + esc(editUser ? editUser.id : '') + '">' +
            '<div class="modal-body">' +
              '<div class="form-field"><label class="form-label" for="au-name">Name *</label><input id="au-name" class="input" type="text" required value="' + esc(editUser ? editUser.name : '') + '" placeholder="e.g., Jordan K." /></div>' +
              '<div class="form-grid">' +
                '<div class="form-field"><label class="form-label" for="au-role">Role</label><select id="au-role" class="select">' +
                  roles.map(function (r) { return '<option value="' + esc(r) + '"' + ((editUser && editUser.role === r) ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') +
                '</select></div>' +
                '<div class="form-field"><label class="form-label" for="au-pin">Unique 4-Digit PIN *</label><input id="au-pin" class="input" type="text" inputmode="numeric" maxlength="4" required value="' + esc(editUser ? editUser.pin : '') + '" placeholder="e.g., 4444" /></div>' +
              '</div>' +
              '<div id="user-form-error" class="pin-error">' + esc(errMsg || '') + '</div>' +
            '</div>' +
            '<div class="modal-footer"><span></span><div style="display:flex;gap:8px;"><button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + (editUser ? 'Save Changes' : 'Create Account') + '</button></div></div>' +
          '</form>' +
        '</div>' +
      '</div>'
    );
  }

  function renderLightbox(src, cap) {
    return (
      '<div class="lightbox-overlay" data-action="close-lightbox">' +
        '<img class="lightbox-img" src="' + esc(src) + '" alt="' + esc(cap) + '" />' +
        '<div class="lightbox-cap">' + esc(cap) + '</div>' +
        '<button type="button" class="btn btn-sm" data-action="close-lightbox">Close Zoom ✕</button>' +
      '</div>'
    );
  }

  function renderPrintReport(logId) {
    var log = S().getLogById(logId);
    if (!log) return '';
    var prop = S().getPropertyById(log.propertyId);
    var author = S().getUserById(log.authorId);
    var sev = D().severities[log.severity] || D().severities.fyi;
    var status = D().statuses[log.status] || D().statuses.open;
    var st = S().get();
    var seenNames = (log.readBy || []).map(function (uid) { var u = S().getUserById(uid); return u ? u.name : uid; }).join(', ');
    var commentsHtml = (log.comments && log.comments.length)
      ? log.comments.map(function (c) { var cu = S().getUserById(c.authorId); return '<div style="border-left:3px solid #CBD5E1;padding:6px 12px;margin-bottom:10px;"><div style="font-size:12px;color:#475569;"><strong>' + esc(cu ? cu.name : 'Staff') + '</strong> • ' + esc(new Date(c.createdAt).toLocaleString()) + '</div><div style="white-space:pre-line;font-size:13.5px;">' + esc(c.text) + '</div></div>'; }).join('')
      : '<p style="color:#64748B;">No follow-up notes.</p>';
    var photosHtml = (log.attachments && log.attachments.length)
      ? '<h2>Attached Photos</h2><div style="display:flex;flex-wrap:wrap;gap:12px;">' + log.attachments.map(function (a) { return '<div style="width:280px;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;"><img src="' + esc(a.dataUrl) + '" style="width:100%;display:block;"/></div>'; }).join('') + '</div>'
      : '';
    return '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + esc(log.title) + '</title><style>body{font-family:Inter,-apple-system,Segoe UI,sans-serif;color:#0F172A;max-width:780px;margin:28px auto;padding:0 24px;line-height:1.5;}h1{font-size:22px;margin:0 0 6px;}h2{font-size:13px;text-transform:uppercase;color:#475569;margin:20px 0 8px;border-bottom:1px solid #E2E8F0;padding-bottom:4px;}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px;font-size:12.5px;}.box{border:1px solid #CBD5E1;border-radius:8px;padding:14px;white-space:pre-line;}@media print{.no-print{display:none;}}</style></head><body>' +
      '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #0F172A;padding-bottom:12px;margin-bottom:16px;"><div><h1>' + esc(log.title) + '</h1><div>' + esc(prop ? prop.name : 'Hotel') + ' • ID: ' + esc(log.id) + '</div></div><button class="no-print" onclick="window.print()" style="padding:8px 14px;background:#0F172A;color:#fff;border:none;border-radius:6px;cursor:pointer;">Print / Save PDF</button></div>' +
      '<div class="grid"><div><strong>Severity:</strong><br>' + esc(sev.label) + '</div><div><strong>Status:</strong><br>' + esc(status.label) + '</div><div><strong>Room:</strong><br>' + esc(log.room || 'N/A') + '</div><div><strong>Logged By:</strong><br>' + esc(author ? author.name : 'Staff') + '</div><div><strong>Date:</strong><br>' + esc(new Date(log.createdAt).toLocaleString()) + '</div><div><strong>Category:</strong><br>' + esc(log.category) + '</div></div>' +
      '<h2>Original Notes</h2><div class="box">' + esc(log.body) + '</div>' + photosHtml + '<h2>Follow-Up Notes</h2>' + commentsHtml + '<h2>Read Receipts</h2><p>' + esc(seenNames) + ' (' + (log.readBy ? log.readBy.length : 0) + '/' + st.users.length + ')</p></body></html>';
  }

  window.DeskBookV2Views = {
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
