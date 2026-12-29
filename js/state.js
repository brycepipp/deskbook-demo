/* DeskBook v2.1 — State Manager (localStorage: deskbook_v2_1 — v1 & v2.0 untouched) */
(function () {
  var STORAGE_KEY = 'deskbook_v2_1';
  var DAY_MS = 86400000;
  var HOUR_MS = 3600000;

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function toYmd(dateObj) {
    var d = dateObj || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function todayYmd() { return toYmd(new Date()); }

  function defaultFilters() {
    return {
      search: '',
      severity: 'all', // all | high (critical+per_tanna) | critical | per_tanna | followup | fyi
      status: 'all',   // all | active (open+in_progress) | open | in_progress | resolved | archived
      category: 'all',
      datePreset: 'all',
      customDate: '',
      tag: '',
      roomKey: '',
      sortBy: 'newest',
      unreadOnly: false,
      pinnedOnly: false
    };
  }

  function defaultGrudgeFilters() {
    return { search: '', status: 'all', targetUserId: 'all' };
  }

  function buildDefaults() {
    var d = window.DeskBookV21Data;
    return {
      theme: 'light',
      activePropertyId: 'prop_bw',
      activeUserId: 'u_tanna',
      activeTab: 'book',          // Default first tab: The Book (simple binder view!)
      selectedBookKey: 'today',   // 'important' | 'YYYY-MM-DD'
      tannaSubTab: 'snapshot',
      auditPropertyId: 'all',
      moreFiltersOpen: false,
      selectedRoomKey: '',
      filters: defaultFilters(),
      grudgeFilters: defaultGrudgeFilters(),
      properties: clone(d.properties),
      users: clone(d.users),
      logs: clone(d.logs),
      grudges: clone(d.grudges),
      grudgeTemplates: clone(d.grudgeTemplates),
      draft: null
    };
  }

  function enforceUserScope(st) {
    var au = null;
    for (var i = 0; i < st.users.length; i++) {
      if (st.users[i].id === st.activeUserId) { au = st.users[i]; break; }
    }
    if (!au && st.users.length) {
      au = st.users[0];
      st.activeUserId = au.id;
    }
    if (!au) return;
    var isPriv = !!(au.isOwner || au.isAdmin);
    if (!isPriv) {
      st.activePropertyId = au.propertyId || (st.properties[0] ? st.properties[0].id : 'prop_bw');
      if (st.activeTab === 'tanna' || st.activeTab === 'manage') st.activeTab = 'book';
      if (st.filters && st.filters.status === 'archived') st.filters.status = 'all';
    } else if (!au.isOwner && st.activeTab === 'tanna') {
      st.activeTab = 'book';
    }
  }

  function load() {
    var defs = buildDefaults();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        defs.selectedBookKey = todayYmd();
        return defs;
      }
      var parsed = JSON.parse(raw);
      var merged = Object.assign(defs, parsed, {
        filters: Object.assign(defaultFilters(), parsed.filters || {}),
        grudgeFilters: Object.assign(defaultGrudgeFilters(), parsed.grudgeFilters || {})
      });
      enforceUserScope(merged);
      return merged;
    } catch (e) {
      defs.selectedBookKey = todayYmd();
      return defs;
    }
  }

  var state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getCurrentShift(dateObj) {
    var h = (dateObj || new Date()).getHours();
    if (h >= 7 && h < 15) return 'Morning (7–3)';
    if (h >= 15 && h < 23) return 'Evening (3–11)';
    return 'Night Audit (11–7)';
  }

  function getPropertyById(id) {
    for (var i = 0; i < state.properties.length; i++) {
      if (state.properties[i].id === id) return state.properties[i];
    }
    return null;
  }

  function getUserById(id) {
    for (var i = 0; i < state.users.length; i++) {
      if (state.users[i].id === id) return state.users[i];
    }
    return state.users[0] || null;
  }

  function getActiveUser() { return getUserById(state.activeUserId); }
  function isOwner() { var u = getActiveUser(); return !!(u && u.isOwner); }
  function isAdminOrOwner() { var u = getActiveUser(); return !!(u && (u.isOwner || u.isAdmin)); }
  function canSeeAllProperties() { return isAdminOrOwner(); }
  function canSeeReadReceipts() { return isAdminOrOwner(); }

  function getEffectivePropertyId(overridePropId) {
    var me = getActiveUser();
    if (!canSeeAllProperties()) {
      return (me && me.propertyId && me.propertyId !== 'all') ? me.propertyId : (state.properties[0] ? state.properties[0].id : 'prop_bw');
    }
    return overridePropId !== undefined ? overridePropId : state.activePropertyId;
  }

  function getLogById(id) {
    for (var i = 0; i < state.logs.length; i++) {
      if (state.logs[i].id === id) return state.logs[i];
    }
    return null;
  }

  function getGrudgeById(id) {
    for (var i = 0; i < state.grudges.length; i++) {
      if (state.grudges[i].id === id) return state.grudges[i];
    }
    return null;
  }

  function getGrudgeTemplateById(id) {
    for (var i = 0; i < state.grudgeTemplates.length; i++) {
      if (state.grudgeTemplates[i].id === id) return state.grudgeTemplates[i];
    }
    return null;
  }

  function normalizeTags(raw) {
    if (!raw) return [];
    var arr = Array.isArray(raw) ? raw : String(raw).split(',');
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var t = String(arr[i]).trim().replace(/^#+/, '').toLowerCase().replace(/\s+/g, '-');
      if (t && !seen[t]) { seen[t] = true; out.push(t); }
    }
    return out;
  }

  function makeShortName(name) {
    var parts = String(name || 'B').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || 'B').slice(0, 2).toUpperCase();
  }

  function isSameLocalDay(iso, targetDate) {
    var d = new Date(iso);
    return d.getFullYear() === targetDate.getFullYear() && d.getMonth() === targetDate.getMonth() && d.getDate() === targetDate.getDate();
  }

  /* ===== Smart Catch-Up Rule (NO Vacation Mode!) =====
     - Per Tanna: ALWAYS in Catch-Up for anyone who hasn't opened it — even if unpinned or archived/removed, no matter how long!
     - Critical: in Catch-Up for 7 days (falls off after 7 days)
     - Follow-Up & FYI: in Catch-Up for last 24 hours only */
  function isEligibleForCatchUp(log) {
    if (!log) return false;
    if (log.severity === 'per_tanna') return true;
    if (log.archived) return false;
    var ageMs = Date.now() - new Date(log.createdAt).getTime();
    if (log.severity === 'critical') return ageMs <= 7 * DAY_MS;
    return ageMs <= 24 * HOUR_MS;
  }

  function isUnreadForCatchUp(log, userId) {
    var uid = userId || state.activeUserId;
    if (!isEligibleForCatchUp(log)) return false;
    return !log.readBy || log.readBy.indexOf(uid) === -1;
  }

  function getScopedLogs(includeArchived, overridePropId) {
    var pid = getEffectivePropertyId(overridePropId);
    return state.logs.filter(function (l) {
      if (!includeArchived && l.archived) return false;
      if (pid !== 'all' && l.propertyId !== pid) return false;
      return true;
    });
  }

  function getLastActivityMs(log) {
    var ts = new Date(log.createdAt).getTime();
    if (log.comments && log.comments.length) {
      for (var i = 0; i < log.comments.length; i++) {
        var ct = new Date(log.comments[i].createdAt).getTime();
        if (ct > ts) ts = ct;
      }
    }
    return ts;
  }

  function getRoomKeyForLog(log) {
    return log.propertyId + '::' + String(log.room || '').trim().toLowerCase();
  }

  function getFilteredLogs() {
    var f = state.filters;
    var q = String(f.search || '').trim().toLowerCase();
    var sevMeta = window.DeskBookV21Data.severities;
    var now = new Date();
    var yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    var sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    var showArchived = f.status === 'archived' && isAdminOrOwner();
    var pid = getEffectivePropertyId();

    var pool = state.logs.filter(function (l) {
      if (pid !== 'all' && l.propertyId !== pid) return false;
      if (showArchived) return !!l.archived;
      if (f.unreadOnly) return isUnreadForCatchUp(l, state.activeUserId);
      return !l.archived;
    });

    var list = pool.filter(function (log) {
      if (f.severity === 'high') {
        if (log.severity !== 'critical' && log.severity !== 'per_tanna') return false;
      } else if (f.severity !== 'all' && log.severity !== f.severity) {
        return false;
      }

      if (f.status === 'active') {
        if (log.status === 'resolved') return false;
      } else if (f.status !== 'all' && f.status !== 'archived' && log.status !== f.status) {
        return false;
      }

      if (f.category !== 'all' && log.category !== f.category) return false;
      if (f.tag && (!log.tags || log.tags.indexOf(f.tag) === -1)) return false;
      if (f.roomKey && getRoomKeyForLog(log) !== f.roomKey) return false;
      if (f.unreadOnly && !isUnreadForCatchUp(log, state.activeUserId)) return false;
      if (f.pinnedOnly && !log.pinned) return false;

      if (f.datePreset === 'today' && !isSameLocalDay(log.createdAt, now)) return false;
      if (f.datePreset === 'yesterday' && !isSameLocalDay(log.createdAt, yesterday)) return false;
      if (f.datePreset === '7d' && new Date(log.createdAt) < sevenDaysAgo) return false;
      if (f.datePreset === 'custom' && f.customDate) {
        var parts = f.customDate.split('-');
        if (parts.length === 3) {
          var target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
          if (!isSameLocalDay(log.createdAt, target)) return false;
        }
      }

      if (q) {
        var author = getUserById(log.authorId);
        var prop = getPropertyById(log.propertyId);
        var haystack = [log.title, log.body, log.category, log.room, log.shift, (log.tags || []).join(' '), author ? author.name : '', prop ? prop.name : ''];
        if (log.comments && log.comments.length) {
          for (var i = 0; i < log.comments.length; i++) haystack.push(log.comments[i].text);
        }
        if (haystack.join(' ').toLowerCase().indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (f.sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (f.sortBy === 'severity') {
        var ra = sevMeta[a.severity] ? sevMeta[a.severity].rank : 0;
        var rb = sevMeta[b.severity] ? sevMeta[b.severity].rank : 0;
        if (rb !== ra) return rb - ra;
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (f.sortBy === 'active') return getLastActivityMs(b) - getLastActivityMs(a);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return list;
  }

  function getCatchUpLogs(overridePropId) {
    var uid = state.activeUserId;
    var sevMeta = window.DeskBookV21Data.severities;
    return getScopedLogs(true, overridePropId)
      .filter(function (l) { return isUnreadForCatchUp(l, uid); })
      .sort(function (a, b) {
        var ra = sevMeta[a.severity] ? sevMeta[a.severity].rank : 0;
        var rb = sevMeta[b.severity] ? sevMeta[b.severity].rank : 0;
        if (rb !== ra) return rb - ra;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }

  function getUnreadCount() { return getCatchUpLogs().length; }

  function getMentionsForActiveUser() {
    var me = getActiveUser();
    if (!me) return [];
    var needle = '@' + me.name.toLowerCase();
    var firstWord = '@' + me.name.toLowerCase().split(/\s+/)[0];
    return getScopedLogs(false).filter(function (l) {
      if (l.readBy && l.readBy.indexOf(me.id) !== -1) return false;
      var text = (l.title + ' ' + l.body + ' ' + (l.comments || []).map(function (c) { return c.text; }).join(' ')).toLowerCase();
      return text.indexOf(needle) !== -1 || (firstWord.length > 3 && text.indexOf(firstWord) !== -1);
    });
  }

  function getKPIs(overridePropId) {
    var allScoped = getScopedLogs(true, overridePropId);
    var uid = state.activeUserId;
    var unread = 0, active = 0, highActive = 0, pinned = 0, resolvedToday = 0;
    var now = new Date();
    for (var i = 0; i < allScoped.length; i++) {
      var l = allScoped[i];
      if (isUnreadForCatchUp(l, uid)) unread++;
      if (l.archived) continue;
      if (l.status !== 'resolved') active++;
      if ((l.severity === 'critical' || l.severity === 'per_tanna') && l.status !== 'resolved') highActive++;
      if (l.pinned) pinned++;
      if (l.status === 'resolved' && isSameLocalDay(l.createdAt, now)) resolvedToday++;
    }
    var visibleCount = allScoped.filter(function (l) { return !l.archived; }).length;
    return { unread: unread, active: active, highActive: highActive, pinned: pinned, resolvedToday: resolvedToday, total: visibleCount };
  }

  /* ===== Binder Book Days Index ===== */
  function formatBookDateLabel(ymd) {
    var today = todayYmd();
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var yest = toYmd(y);
    var parts = ymd.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var shortStr = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    var fullStr = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    if (ymd === today) return { short: 'Today • ' + shortStr, full: 'Today — ' + fullStr };
    if (ymd === yest) return { short: 'Yesterday • ' + shortStr, full: 'Yesterday — ' + fullStr };
    return { short: shortStr, full: fullStr };
  }

  function getBookData() {
    var scoped = getScopedLogs(false);
    var uid = state.activeUserId;
    var importantLogs = scoped
      .filter(function (l) { return l.severity === 'critical' || l.severity === 'per_tanna'; })
      .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    var importantUnread = importantLogs.filter(function (l) { return isUnreadForCatchUp(l, uid); }).length;

    var byDate = {};
    for (var i = 0; i < scoped.length; i++) {
      var l = scoped[i];
      var key = toYmd(new Date(l.createdAt));
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push(l);
    }

    var keys = Object.keys(byDate).sort(function (a, b) { return b.localeCompare(a); });
    var days = keys.map(function (k) {
      var logs = byDate[k].sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
      var lbl = formatBookDateLabel(k);
      var unread = logs.filter(function (l) { return isUnreadForCatchUp(l, uid); }).length;
      return { key: k, shortLabel: lbl.short, fullLabel: lbl.full, logs: logs, unreadCount: unread };
    });

    return { importantLogs: importantLogs, importantUnread: importantUnread, days: days };
  }

  function getUpcomingReminders() {
    return getScopedLogs(false)
      .filter(function (l) { return !!l.reminderDate; })
      .sort(function (a, b) { return a.reminderDate.localeCompare(b.reminderDate); });
  }

  function getRoomSummary() {
    var scoped = getScopedLogs(false);
    var map = {};
    for (var i = 0; i < scoped.length; i++) {
      var l = scoped[i];
      var r = String(l.room || '').trim();
      if (!r) continue;
      var key = getRoomKeyForLog(l);
      var prop = getPropertyById(l.propertyId);
      if (!map[key]) {
        map[key] = {
          roomKey: key, room: r, propertyId: l.propertyId,
          propertyName: prop ? prop.name : 'Hotel',
          propertyColor: prop ? prop.color : '#64748B',
          count: 0, openCount: 0, logs: []
        };
      }
      map[key].count++;
      if (l.status !== 'resolved') map[key].openCount++;
      map[key].logs.push(l);
    }
    var arr = Object.keys(map).map(function (k) {
      map[k].logs.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
      return map[k];
    });
    arr.sort(function (a, b) {
      if (b.openCount !== a.openCount) return b.openCount - a.openCount;
      if (a.propertyName !== b.propertyName) return a.propertyName.localeCompare(b.propertyName);
      return a.room.localeCompare(b.room, undefined, { numeric: true });
    });
    return arr;
  }

  /* Staff eligible to see/read a given hotel's log (used for Read Receipts & Tanna's Read Check) */
  function getUsersForProperty(propId) {
    return state.users.filter(function (u) {
      return u.isOwner || u.isAdmin || u.propertyId === 'all' || u.propertyId === propId;
    });
  }

  /* Aunt Tanna's Accountability Board — applies exact Catch-Up rules & strict per-hotel scoping */
  function getDailyReadAccountability(propFilter) {
    var rows = [];
    state.users.forEach(function (u) {
      if (propFilter !== 'all' && !(u.isOwner || u.isAdmin || u.propertyId === propFilter)) return;
      var userLogs = state.logs.filter(function (l) {
        if (!isEligibleForCatchUp(l)) return false;
        if (u.isOwner || u.isAdmin || u.propertyId === 'all') {
          return propFilter === 'all' || l.propertyId === propFilter;
        }
        return l.propertyId === u.propertyId;
      });
      var missed = [];
      var readCount = 0;
      for (var i = 0; i < userLogs.length; i++) {
        if (userLogs[i].readBy && userLogs[i].readBy.indexOf(u.id) !== -1) readCount++;
        else missed.push(userLogs[i]);
      }
      var pct = userLogs.length ? Math.round((readCount / userLogs.length) * 100) : 100;
      rows.push({
        user: u,
        totalCount: userLogs.length,
        readCount: readCount,
        missedCount: missed.length,
        missedLogs: missed,
        pct: pct
      });
    });
    rows.sort(function (a, b) {
      if (b.missedCount !== a.missedCount) return b.missedCount - a.missedCount;
      return a.user.name.localeCompare(b.user.name);
    });
    return { rows: rows };
  }

  /* ===== Log Mutations ===== */
  function createLog(data) {
    var now = new Date();
    var propId = canSeeAllProperties() ? data.propertyId : getEffectivePropertyId();
    if (!propId || propId === 'all') propId = state.properties[0] ? state.properties[0].id : 'prop_bw';
    var entry = {
      id: 'log_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      propertyId: propId,
      title: String(data.title || '').trim(),
      body: String(data.body || '').trim(),
      severity: data.severity || 'fyi',
      status: data.status || 'open',
      category: data.category || 'Shift Handoff',
      tags: normalizeTags(data.tags),
      room: String(data.room || '').trim(),
      shift: getCurrentShift(now),
      authorId: state.activeUserId,
      createdAt: now.toISOString(),
      pinned: (data.severity === 'per_tanna') ? true : !!data.pinned,
      archived: false,
      reminderDate: String(data.reminderDate || '').trim(),
      attachments: Array.isArray(data.attachments) ? data.attachments : [],
      reactions: {},
      readBy: [state.activeUserId],
      comments: [],
      editHistory: []
    };
    state.logs.unshift(entry);
    state.draft = null;
    state.selectedBookKey = toYmd(now);
    return { entry: entry, saved: save() };
  }

  function updateLog(logId, updates) {
    var log = getLogById(logId);
    if (!log) return { entry: null, saved: false };
    var editor = getActiveUser();
    var changed = [];
    if (updates.title !== undefined && updates.title !== log.title) changed.push('title');
    if (updates.body !== undefined && updates.body !== log.body) changed.push('details');
    if (updates.severity !== undefined && updates.severity !== log.severity) changed.push('severity');
    if (updates.status !== undefined && updates.status !== log.status) changed.push('status');
    if (updates.category !== undefined && updates.category !== log.category) changed.push('category');
    if (updates.room !== undefined && updates.room !== log.room) changed.push('room #');
    if (updates.reminderDate !== undefined && updates.reminderDate !== log.reminderDate) changed.push('reminder date');

    if (!log.editHistory) log.editHistory = [];
    log.editHistory.unshift({
      editedAt: new Date().toISOString(),
      editedBy: editor ? editor.name : 'Unknown',
      note: changed.length ? ('Updated ' + changed.join(', ')) : 'Edited entry details',
      beforeTitle: log.title,
      beforeBody: log.body
    });

    if (canSeeAllProperties() && updates.propertyId && updates.propertyId !== 'all') log.propertyId = updates.propertyId;
    if (updates.title !== undefined) log.title = String(updates.title).trim();
    if (updates.body !== undefined) log.body = String(updates.body).trim();
    if (updates.severity !== undefined) log.severity = updates.severity;
    if (updates.status !== undefined) log.status = updates.status;
    if (updates.category !== undefined) log.category = updates.category;
    if (updates.tags !== undefined) log.tags = normalizeTags(updates.tags);
    if (updates.room !== undefined) log.room = String(updates.room).trim();
    if (updates.pinned !== undefined) {
      if (log.severity === 'per_tanna' && !isAdminOrOwner()) log.pinned = true;
      else log.pinned = !!updates.pinned;
    }
    if (log.severity === 'per_tanna' && updates.severity === 'per_tanna' && !isAdminOrOwner()) log.pinned = true;
    if (updates.severity === 'per_tanna' && updates.pinned === undefined) log.pinned = true;
    if (updates.reminderDate !== undefined) log.reminderDate = String(updates.reminderDate || '').trim();
    if (updates.attachments !== undefined) log.attachments = updates.attachments;
    return { entry: log, saved: save() };
  }

  function archiveLog(logId, archived) {
    if (!isAdminOrOwner()) return null;
    var log = getLogById(logId);
    if (!log) return null;
    log.archived = !!archived;
    if (archived) log.pinned = false;
    var u = getActiveUser();
    if (!log.comments) log.comments = [];
    log.comments.push({
      id: 'c_sys_' + Date.now(), authorId: state.activeUserId, createdAt: new Date().toISOString(),
      shift: getCurrentShift(), system: true,
      text: (u ? u.name : 'Admin') + (archived ? ' archived this post.' : ' restored this post from archive.')
    });
    save();
    return log;
  }

  function togglePin(logId) {
    var log = getLogById(logId);
    if (!log) return { ok: false, log: null, error: 'Note not found.' };
    if (log.severity === 'per_tanna' && log.pinned && !isAdminOrOwner()) {
      return { ok: false, log: log, error: 'Only Aunt Tanna or Admin can unpin a Per Tanna note.' };
    }
    log.pinned = !log.pinned;
    if (!log.comments) log.comments = [];
    var u = getActiveUser();
    log.comments.push({
      id: 'c_sys_' + Date.now(), authorId: state.activeUserId, createdAt: new Date().toISOString(),
      shift: getCurrentShift(), system: true,
      text: (u ? u.name : 'User') + (log.pinned ? ' pinned this entry.' : (' unpinned this entry.' + (log.severity === 'per_tanna' ? ' Staff who have not opened it yet will still see it in Catch Me Up.' : '')))
    });
    save();
    return { ok: true, log: log };
  }

  function setLogStatus(logId, newStatus) {
    var log = getLogById(logId);
    if (!log || log.status === newStatus) return log;
    var oldLabel = (window.DeskBookV21Data.statuses[log.status] || {}).label || log.status;
    var newLabel = (window.DeskBookV21Data.statuses[newStatus] || {}).label || newStatus;
    log.status = newStatus;
    if (!log.comments) log.comments = [];
    var u = getActiveUser();
    log.comments.push({
      id: 'c_sys_' + Date.now(), authorId: state.activeUserId, createdAt: new Date().toISOString(),
      shift: getCurrentShift(), system: true,
      text: (u ? u.name : 'User') + ' changed status from ' + oldLabel + ' to ' + newLabel + '.'
    });
    save();
    return log;
  }

  function addComment(logId, text, optionalStatus) {
    var log = getLogById(logId);
    var clean = String(text || '').trim();
    if (!log || !clean) return null;
    if (!log.comments) log.comments = [];
    log.comments.push({
      id: 'c_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      authorId: state.activeUserId, createdAt: new Date().toISOString(),
      shift: getCurrentShift(), text: clean
    });
    if (!log.readBy) log.readBy = [];
    if (log.readBy.indexOf(state.activeUserId) === -1) log.readBy.push(state.activeUserId);
    if (optionalStatus && optionalStatus !== log.status) {
      var newLabel = (window.DeskBookV21Data.statuses[optionalStatus] || {}).label || optionalStatus;
      log.status = optionalStatus;
      var u = getActiveUser();
      log.comments.push({
        id: 'c_sys_' + (Date.now() + 1), authorId: state.activeUserId, createdAt: new Date().toISOString(),
        shift: getCurrentShift(), system: true,
        text: (u ? u.name : 'User') + ' marked this entry as ' + newLabel + '.'
      });
    }
    save();
    return log;
  }

  function toggleReaction(logId, emoji) {
    var log = getLogById(logId);
    if (!log) return null;
    if (!log.reactions) log.reactions = {};
    if (!log.reactions[emoji]) log.reactions[emoji] = [];
    var idx = log.reactions[emoji].indexOf(state.activeUserId);
    if (idx === -1) log.reactions[emoji].push(state.activeUserId);
    else {
      log.reactions[emoji].splice(idx, 1);
      if (log.reactions[emoji].length === 0) delete log.reactions[emoji];
    }
    save();
    return log;
  }

  /* Auto-read only: opening a note automatically marks it as read */
  function markAsRead(logId) {
    var log = getLogById(logId);
    if (!log) return null;
    if (!log.readBy) log.readBy = [];
    if (log.readBy.indexOf(state.activeUserId) === -1) {
      log.readBy.push(state.activeUserId);
      save();
    }
    return log;
  }

  /* ===== Properties & Contacts CRUD ===== */
  function addProperty(data) {
    if (!isAdminOrOwner()) return null;
    var name = String(data.name || '').trim();
    if (!name) return null;
    var prop = { id: 'prop_' + Date.now(), name: name, short: makeShortName(name), subtitle: String(data.subtitle || 'Hotel / Business Property').trim(), color: data.color || '#0F766E', contacts: [] };
    state.properties.push(prop);
    state.activePropertyId = prop.id;
    save();
    return prop;
  }

  function updateProperty(id, data) {
    if (!isAdminOrOwner()) return null;
    var prop = getPropertyById(id);
    if (!prop) return null;
    if (data.name !== undefined && String(data.name).trim()) { prop.name = String(data.name).trim(); prop.short = makeShortName(prop.name); }
    if (data.subtitle !== undefined) prop.subtitle = String(data.subtitle).trim();
    if (data.color !== undefined) prop.color = data.color;
    save();
    return prop;
  }

  function deleteProperty(id) {
    if (!isAdminOrOwner()) return { ok: false, error: 'Not authorized.' };
    if (state.properties.length <= 1) return { ok: false, error: 'You must keep at least one property.' };
    state.properties = state.properties.filter(function (p) { return p.id !== id; });
    if (state.activePropertyId === id) state.activePropertyId = state.properties[0].id;
    save();
    return { ok: true };
  }

  function addContact(propId, data) {
    var prop = getPropertyById(propId);
    if (!prop) return null;
    if (!prop.contacts) prop.contacts = [];
    var ct = { id: 'ct_' + Date.now(), label: String(data.label || '').trim(), role: String(data.role || '').trim(), phone: String(data.phone || '').trim() };
    if (!ct.label || !ct.phone) return null;
    prop.contacts.push(ct);
    save();
    return ct;
  }

  function deleteContact(propId, contactId) {
    var prop = getPropertyById(propId);
    if (!prop || !prop.contacts) return false;
    prop.contacts = prop.contacts.filter(function (c) { return c.id !== contactId; });
    save();
    return true;
  }

  /* ===== Users CRUD (with hotel assignment & duplicate PIN block) ===== */
  function findPinOwner(pin, excludeUserId) {
    var clean = String(pin || '').trim();
    for (var i = 0; i < state.users.length; i++) {
      if (state.users[i].id === excludeUserId) continue;
      if (state.users[i].pin === clean) return state.users[i];
    }
    return null;
  }

  function addUser(data) {
    if (!isAdminOrOwner()) return { ok: false, error: 'Only Owner or Admin can add staff.' };
    var name = String(data.name || '').trim();
    if (!name) return { ok: false, error: 'Please enter a staff name.' };
    var pin = String(data.pin || '').replace(/\D/g, '').slice(0, 4);
    if (pin.length < 4) return { ok: false, error: 'Please enter a 4-digit PIN.' };
    var conflict = findPinOwner(pin, null);
    if (conflict) return { ok: false, error: 'PIN ' + pin + ' is already used by ' + conflict.name + '.' };

    var role = String(data.role || 'Front Desk').trim();
    var isOw = role === 'Owner';
    var isAd = isOw || role === 'Admin';
    var propId = isAd ? 'all' : (data.propertyId || state.properties[0].id);
    var user = { id: 'u_' + Date.now(), name: name, role: role, isOwner: isOw, isAdmin: isAd, pin: pin, avatar: makeShortName(name), color: data.color || '#0EA5E9', propertyId: propId, online: true };
    state.users.push(user);
    save();
    return { ok: true, user: user };
  }

  function updateUser(id, data) {
    if (!isAdminOrOwner()) return { ok: false, error: 'Only Owner or Admin can edit staff.' };
    var user = getUserById(id);
    if (!user) return { ok: false, error: 'User not found.' };
    var name = String(data.name || '').trim();
    if (!name) return { ok: false, error: 'Name cannot be blank.' };
    var pin = String(data.pin || '').replace(/\D/g, '').slice(0, 4);
    if (pin.length < 4) return { ok: false, error: 'PIN must be 4 digits.' };
    var conflict = findPinOwner(pin, id);
    if (conflict) return { ok: false, error: 'PIN ' + pin + ' is already used by ' + conflict.name + '.' };

    var role = String(data.role || user.role).trim();
    if (user.isOwner && role !== 'Owner') {
      var ownerCount = state.users.filter(function (u) { return u.isOwner; }).length;
      if (ownerCount <= 1) return { ok: false, error: 'At least one Owner account is required.' };
    }
    var isOw = role === 'Owner';
    var isAd = isOw || role === 'Admin';
    user.name = name;
    user.avatar = makeShortName(name);
    user.role = role;
    user.isOwner = isOw;
    user.isAdmin = isAd;
    user.propertyId = isAd ? 'all' : (data.propertyId || state.properties[0].id);
    user.pin = pin;
    enforceUserScope(state);
    save();
    return { ok: true, user: user };
  }

  function deleteUser(id) {
    if (!isAdminOrOwner()) return { ok: false, error: 'Not authorized.' };
    if (id === state.activeUserId) return { ok: false, error: 'Switch to another account before removing this one.' };
    var user = getUserById(id);
    if (!user) return { ok: false, error: 'User not found.' };
    if (user.isOwner && state.users.filter(function (u) { return u.isOwner; }).length <= 1) {
      return { ok: false, error: 'Cannot remove the only Owner account.' };
    }
    state.users = state.users.filter(function (u) { return u.id !== id; });
    save();
    return { ok: true };
  }

  function setUser(id) {
    var u = getUserById(id);
    if (!u) return false;
    state.activeUserId = id;
    u.online = true;
    state.filters = defaultFilters();
    state.selectedRoomKey = '';
    enforceUserScope(state);
    var book = getBookData();
    if (book.days.length) state.selectedBookKey = book.days[0].key;
    else state.selectedBookKey = 'important';
    save();
    return true;
  }

  /* ===== Grudge Book CRUD (Owner only) ===== */
  function getFilteredGrudges() {
    var gf = state.grudgeFilters;
    var q = String(gf.search || '').trim().toLowerCase();
    return state.grudges.filter(function (g) {
      if (gf.status !== 'all' && g.status !== gf.status) return false;
      if (gf.targetUserId !== 'all' && g.targetUserId !== gf.targetUserId) return false;
      if (q) {
        var tu = getUserById(g.targetUserId);
        var p = getPropertyById(g.propertyId);
        if ([g.title, g.body, tu ? tu.name : '', p ? p.name : ''].join(' ').toLowerCase().indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  function createGrudge(data) {
    var g = {
      id: 'gr_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      targetUserId: data.targetUserId || state.users[0].id,
      propertyId: data.propertyId || state.properties[0].id,
      title: String(data.title || '').trim(),
      body: String(data.body || '').trim(),
      level: data.level || 'side_eye',
      status: data.status || 'active',
      authorId: state.activeUserId,
      createdAt: new Date().toISOString(),
      reactions: { '🐢': [state.activeUserId] },
      comments: []
    };
    state.grudges.unshift(g);
    save();
    return g;
  }

  function updateGrudge(id, data) {
    var g = getGrudgeById(id);
    if (!g) return null;
    if (data.targetUserId !== undefined) g.targetUserId = data.targetUserId;
    if (data.propertyId !== undefined) g.propertyId = data.propertyId;
    if (data.title !== undefined) g.title = String(data.title).trim();
    if (data.body !== undefined) g.body = String(data.body).trim();
    if (data.level !== undefined) g.level = data.level;
    if (data.status !== undefined) g.status = data.status;
    save();
    return g;
  }

  function deleteGrudge(id) { state.grudges = state.grudges.filter(function (g) { return g.id !== id; }); save(); }
  function setGrudgeStatus(id, status) { var g = getGrudgeById(id); if (!g) return null; g.status = status; save(); return g; }

  function toggleGrudgeReaction(id, emoji) {
    var g = getGrudgeById(id);
    if (!g) return null;
    if (!g.reactions) g.reactions = {};
    if (!g.reactions[emoji]) g.reactions[emoji] = [];
    var idx = g.reactions[emoji].indexOf(state.activeUserId);
    if (idx === -1) g.reactions[emoji].push(state.activeUserId);
    else { g.reactions[emoji].splice(idx, 1); if (!g.reactions[emoji].length) delete g.reactions[emoji]; }
    save();
    return g;
  }

  function addGrudgeComment(id, text) {
    var g = getGrudgeById(id);
    var clean = String(text || '').trim();
    if (!g || !clean) return null;
    if (!g.comments) g.comments = [];
    g.comments.push({ id: 'gc_' + Date.now(), authorId: state.activeUserId, createdAt: new Date().toISOString(), text: clean });
    save();
    return g;
  }

  function createGrudgeTemplate(data) {
    var tpl = { id: 'gt_' + Date.now(), label: String(data.label || '').trim(), level: data.level || 'side_eye', defaultTitle: String(data.defaultTitle || '').trim(), defaultBody: String(data.defaultBody || '').trim() };
    if (!tpl.label) return null;
    state.grudgeTemplates.push(tpl);
    save();
    return tpl;
  }

  function deleteGrudgeTemplate(id) { state.grudgeTemplates = state.grudgeTemplates.filter(function (t) { return t.id !== id; }); save(); }

  /* ===== Google Sheets CSV Export ===== */
  function csvCell(val) { return '"' + String(val == null ? '' : val).replace(/"/g, '""') + '"'; }

  function buildLogsCsv() {
    var headers = ['Log ID', 'Property', 'Date/Time', 'Shift', 'Author', 'Severity', 'Status', 'Category', 'Room / Area', 'Tags', 'Title', 'Details', 'Read By', 'Updates Count', 'Archived'];
    var rows = [headers.map(csvCell).join(',')];
    state.logs.forEach(function (l) {
      var prop = getPropertyById(l.propertyId);
      var author = getUserById(l.authorId);
      var readNames = (l.readBy || []).map(function (uid) { var u = getUserById(uid); return u ? u.name : uid; }).join('; ');
      rows.push([
        l.id, prop ? prop.name : l.propertyId, new Date(l.createdAt).toLocaleString(), l.shift,
        author ? author.name : l.authorId, l.severity, l.status, l.category, l.room || '',
        (l.tags || []).join(', '), l.title, l.body, readNames,
        (l.comments || []).filter(function (c) { return !c.system; }).length, l.archived ? 'Yes' : 'No'
      ].map(csvCell).join(','));
    });
    return rows.join('\r\n');
  }

  window.DeskBookV21State = {
    get: function () { return state; },
    save: save,
    todayYmd: todayYmd,
    reset: function () {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      state = buildDefaults();
      state.selectedBookKey = todayYmd();
      save();
      return state;
    },
    defaultFilters: defaultFilters,
    resetFilters: function () { state.filters = defaultFilters(); save(); },
    setTheme: function (theme) { state.theme = theme === 'dark' ? 'dark' : 'light'; save(); },
    setProperty: function (id) {
      if (!canSeeAllProperties()) return;
      state.activePropertyId = id;
      state.selectedRoomKey = '';
      var book = getBookData();
      state.selectedBookKey = book.days.length ? book.days[0].key : 'important';
      save();
    },
    setTab: function (tab) {
      if (tab === 'tanna' && !isOwner()) return;
      if (tab === 'manage' && !isAdminOrOwner()) return;
      state.activeTab = tab;
      save();
    },
    setBookKey: function (k) { state.selectedBookKey = k; save(); },
    setTannaSubTab: function (sub) { state.tannaSubTab = sub; save(); },
    saveDraft: function (draftObj) { state.draft = draftObj; return save(); },
    clearDraft: function () { state.draft = null; save(); },
    getCurrentShift: getCurrentShift,
    getPropertyById: getPropertyById,
    getUserById: getUserById,
    getActiveUser: getActiveUser,
    isOwner: isOwner,
    isAdminOrOwner: isAdminOrOwner,
    canSeeAllProperties: canSeeAllProperties,
    canSeeReadReceipts: canSeeReadReceipts,
    getEffectivePropertyId: getEffectivePropertyId,
    getUsersForProperty: getUsersForProperty,
    getLogById: getLogById,
    getGrudgeById: getGrudgeById,
    getGrudgeTemplateById: getGrudgeTemplateById,
    getRoomKeyForLog: getRoomKeyForLog,
    isEligibleForCatchUp: isEligibleForCatchUp,
    isUnreadForCatchUp: isUnreadForCatchUp,
    getScopedLogs: getScopedLogs,
    getFilteredLogs: getFilteredLogs,
    getCatchUpLogs: getCatchUpLogs,
    getUnreadCount: getUnreadCount,
    getMentionsForActiveUser: getMentionsForActiveUser,
    getKPIs: getKPIs,
    getBookData: getBookData,
    getUpcomingReminders: getUpcomingReminders,
    getRoomSummary: getRoomSummary,
    getDailyReadAccountability: getDailyReadAccountability,
    createLog: createLog,
    updateLog: updateLog,
    archiveLog: archiveLog,
    togglePin: togglePin,
    setLogStatus: setLogStatus,
    addComment: addComment,
    toggleReaction: toggleReaction,
    markAsRead: markAsRead,
    addProperty: addProperty,
    updateProperty: updateProperty,
    deleteProperty: deleteProperty,
    addContact: addContact,
    deleteContact: deleteContact,
    addUser: addUser,
    updateUser: updateUser,
    deleteUser: deleteUser,
    setUser: setUser,
    findUserByPin: function (pin) { return findPinOwner(pin, null); },
    getFilteredGrudges: getFilteredGrudges,
    createGrudge: createGrudge,
    updateGrudge: updateGrudge,
    deleteGrudge: deleteGrudge,
    setGrudgeStatus: setGrudgeStatus,
    toggleGrudgeReaction: toggleGrudgeReaction,
    addGrudgeComment: addGrudgeComment,
    createGrudgeTemplate: createGrudgeTemplate,
    deleteGrudgeTemplate: deleteGrudgeTemplate,
    buildLogsCsv: buildLogsCsv
  };
})();
