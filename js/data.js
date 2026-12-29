/* DeskBook v2.1 — Seed Data (4 Severities, Hotel-Isolated Staff, Binder-Ready Dates) */
(function () {
  function isoHoursAgo(hoursAgo) {
    var d = new Date(Date.now() - hoursAgo * 3600 * 1000);
    return d.toISOString();
  }

  function isoOffset(daysAgo, hour, minute) {
    var d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute || 0, 0, 0);
    return d.toISOString();
  }

  function dateOnlyOffset(daysFromNow) {
    var d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  var securitySnapSvg =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
        '<rect width="640" height="360" fill="#1E293B"/>' +
        '<rect x="0" y="210" width="640" height="150" fill="#334155"/>' +
        '<line x1="0" y1="210" x2="640" y2="210" stroke="#64748B" stroke-width="2"/>' +
        '<line x1="140" y1="210" x2="40" y2="360" stroke="#FACC15" stroke-width="6" stroke-dasharray="18 10"/>' +
        '<line x1="360" y1="210" x2="360" y2="360" stroke="#FACC15" stroke-width="6"/>' +
        '<line x1="530" y1="210" x2="610" y2="360" stroke="#FACC15" stroke-width="6"/>' +
        '<rect x="85" y="185" width="190" height="72" rx="14" fill="#94A3B8"/>' +
        '<rect x="115" y="155" width="120" height="38" rx="10" fill="#CBD5E1"/>' +
        '<circle cx="132" cy="260" r="20" fill="#0F172A"/>' +
        '<circle cx="234" cy="260" r="20" fill="#0F172A"/>' +
        '<rect x="385" y="180" width="175" height="78" rx="10" fill="#475569"/>' +
        '<rect x="400" y="148" width="98" height="38" rx="8" fill="#64748B"/>' +
        '<circle cx="424" cy="260" r="20" fill="#0F172A"/>' +
        '<circle cx="525" cy="260" r="20" fill="#0F172A"/>' +
        '<circle cx="315" cy="222" r="24" fill="none" stroke="#EF4444" stroke-width="4" stroke-dasharray="7 5"/>' +
        '<rect x="18" y="18" width="305" height="34" rx="6" fill="#0F172A" fill-opacity="0.85"/>' +
        '<text x="30" y="40" fill="#F8FAFC" font-family="monospace" font-size="14" font-weight="bold">CAM-04 SOUTH LOT • PLATE 7K-XM412</text>' +
        '<rect x="480" y="18" width="142" height="34" rx="6" fill="#DC2626"/>' +
        '<text x="497" y="40" fill="#FFFFFF" font-family="monospace" font-size="13" font-weight="bold">REC ● DEMO SNAP</text>' +
        '<text x="20" y="340" fill="#E2E8F0" font-family="sans-serif" font-size="13">Tap anywhere outside to close zoom • Replace with real CCTV/phone photos when live</text>' +
      '</svg>'
    );

  window.DeskBookV21Data = {
    properties: [
      {
        id: 'prop_bw',
        name: 'Best Western',
        short: 'BW',
        subtitle: 'Main Flagship • 68 Rooms',
        color: '#2563EB',
        contacts: [
          { id: 'ct_1', label: 'Non-Emergency Police', role: 'Dispatch', phone: '(208) 555-0140' },
          { id: 'ct_2', label: 'Valley HVAC & Plumbing', role: '24/7 Maintenance', phone: '(208) 555-0182' },
          { id: 'ct_3', label: 'Northstar Locksmith', role: 'Key & Door Help', phone: '(208) 555-0166' },
          { id: 'ct_4', label: 'cousin (Admin)', role: 'On-Call Admin', phone: '(208) 555-0191' },
          { id: 'ct_5', label: 'Aunt Tanna', role: 'Owner', phone: '(208) 555-0100' }
        ]
      },
      {
        id: 'prop_helgeson',
        name: 'The Helgeson',
        short: 'TH',
        subtitle: 'Historic Boutique • 34 Rooms',
        color: '#7C3AED',
        contacts: [
          { id: 'ct_6', label: 'Non-Emergency Police', role: 'Dispatch', phone: '(208) 555-0140' },
          { id: 'ct_7', label: 'Valley Heating (Boiler)', role: 'Priority Vendor', phone: '(208) 555-0182' },
          { id: 'ct_8', label: 'cousin (Admin)', role: 'On-Call Admin', phone: '(208) 555-0191' },
          { id: 'ct_9', label: 'Aunt Tanna', role: 'Owner', phone: '(208) 555-0100' }
        ]
      },
      {
        id: 'prop_kamiah',
        name: 'Kamiah Hotel',
        short: 'KH',
        subtitle: 'Kamiah, ID • 28 Rooms',
        color: '#059669',
        contacts: [
          { id: 'ct_10', label: 'Kamiah City Dispatch', role: 'Non-Emergency', phone: '(208) 555-0124' },
          { id: 'ct_11', label: 'Clearwater Plumbing', role: 'Maintenance', phone: '(208) 555-0177' },
          { id: 'ct_12', label: 'cousin (Admin)', role: 'On-Call Admin', phone: '(208) 555-0191' },
          { id: 'ct_13', label: 'Aunt Tanna', role: 'Owner', phone: '(208) 555-0100' }
        ]
      }
    ],

    users: [
      {
        id: 'u_tanna',
        name: 'Aunt Tanna',
        role: 'Owner',
        isOwner: true,
        isAdmin: true,
        pin: '0000',
        avatar: 'AT',
        color: '#0D9488',
        propertyId: 'all',
        online: true
      },
      {
        id: 'u_cousin',
        name: 'cousin',
        role: 'Admin',
        isOwner: false,
        isAdmin: true,
        pin: '1234',
        avatar: 'C',
        color: '#10B981',
        propertyId: 'all',
        online: true
      },
      {
        id: 'u_sarah',
        name: 'Sarah M.',
        role: 'Front Desk (Day)',
        isOwner: false,
        isAdmin: false,
        pin: '1111',
        avatar: 'SM',
        color: '#2563EB',
        propertyId: 'prop_bw',
        online: true
      },
      {
        id: 'u_marcus',
        name: 'Marcus T.',
        role: 'Front Desk (Evening)',
        isOwner: false,
        isAdmin: false,
        pin: '2222',
        avatar: 'MT',
        color: '#D97706',
        propertyId: 'prop_bw',
        online: false
      },
      {
        id: 'u_elena',
        name: 'Elena R.',
        role: 'Night Audit',
        isOwner: false,
        isAdmin: false,
        pin: '3333',
        avatar: 'ER',
        color: '#7C3AED',
        propertyId: 'prop_bw',
        online: false
      },
      {
        id: 'u_diane',
        name: 'Diane K.',
        role: 'Front Desk',
        isOwner: false,
        isAdmin: false,
        pin: '4444',
        avatar: 'DK',
        color: '#9333EA',
        propertyId: 'prop_helgeson',
        online: false
      },
      {
        id: 'u_trevor',
        name: 'Trevor B.',
        role: 'Front Desk',
        isOwner: false,
        isAdmin: false,
        pin: '5555',
        avatar: 'TB',
        color: '#059669',
        propertyId: 'prop_kamiah',
        online: false
      }
    ],

    /* Exact 4 severity levels requested for v2.1 */
    severities: {
      critical:  { key: 'critical',  label: 'Critical',  short: 'Critical',  icon: '🚨', rank: 4 },
      per_tanna: { key: 'per_tanna', label: 'Per Tanna', short: 'Per Tanna', icon: '🐢', rank: 3 },
      followup:  { key: 'followup',  label: 'Follow-Up', short: 'Follow-Up', icon: '🟡', rank: 2 },
      fyi:       { key: 'fyi',       label: 'FYI',       short: 'FYI',       icon: '🔵', rank: 1 }
    },

    statuses: {
      open:        { key: 'open', label: 'Open' },
      in_progress: { key: 'in_progress', label: 'In Progress' },
      resolved:    { key: 'resolved', label: 'Resolved' }
    },

    categories: [
      'Security / Police',
      'Guest Issue',
      'Maintenance',
      'Billing / Folio',
      'VIP / Special Request',
      'Lost & Found',
      'Housekeeping',
      'Shift Handoff',
      'Team Shoutout'
    ],

    reactions: [
      { emoji: '👀', label: 'Looking into it' },
      { emoji: '👍', label: 'Got it' },
      { emoji: '✅', label: 'Handled' },
      { emoji: '🙌', label: 'Great save' },
      { emoji: '🚨', label: 'Escalated' }
    ],

    suggestedTags: [
      'parking-lot',
      'police-report',
      'maintenance',
      'ooo-room',
      'vip',
      'per-tanna',
      'late-checkout',
      'lost-and-found',
      'billing',
      'kudos'
    ],

    templates: [
      { id: 'blank', label: 'Blank Note', category: 'Shift Handoff', severity: 'fyi', title: '', body: '' },
      {
        id: 'per_tanna',
        label: '🐢 Per Tanna',
        category: 'Shift Handoff',
        severity: 'per_tanna',
        title: 'Per Tanna: ',
        body: 'Instruction / rule from Tanna: \nWho this applies to: \nEffective until: \nQuestions? Contact Aunt Tanna or cousin.'
      },
      {
        id: 'security',
        label: '🚨 Security / Police',
        category: 'Security / Police',
        severity: 'critical',
        title: 'Security / Police Incident — ',
        body: 'Who was involved: \nWhat happened: \nVehicle make/model/color: \nLicense plate #: \nCameras checked & timestamp: \nPolice agency / Officer / Case #: \nGuest notified?: '
      },
      {
        id: 'maintenance',
        label: '🔧 Maintenance',
        category: 'Maintenance',
        severity: 'followup',
        title: 'Maintenance Issue — ',
        body: 'Room / Area: \nIssue description: \nGuest moved to new room?: \nTemporary fix done: \nVendor / Maintenance notified?: '
      },
      {
        id: 'guest',
        label: '💬 Guest Issue',
        category: 'Guest Issue',
        severity: 'followup',
        title: 'Guest Issue — ',
        body: 'Guest name & room #: \nConcern raised: \nWhat was promised/comped: \nFollow-up needed by next shift: '
      },
      {
        id: 'lostfound',
        label: '🧳 Lost & Found',
        category: 'Lost & Found',
        severity: 'fyi',
        title: 'Lost & Found — ',
        body: 'Item description: \nWhere found & by whom: \nStored in: \nPossible guest / room #: \nContact attempted?: '
      },
      {
        id: 'shoutout',
        label: '🌟 Team Shoutout',
        category: 'Team Shoutout',
        severity: 'fyi',
        title: 'Shoutout to ',
        body: 'Who crushed it today: \nWhat they did to save the day: \nWhy it mattered: '
      }
    ],

    /* Aunt Tanna's Grudge Book metadata */
    grudgeLevels: {
      side_eye:     { key: 'side_eye',     label: 'Mild Side-Eye',          icon: '🐢' },
      skipped_book: { key: 'skipped_book', label: 'Skipped the Shift Feed', icon: '🔥' },
      repeat:       { key: 'repeat',       label: 'Repeat Offender',        icon: '🌋' }
    },

    grudgeStatuses: {
      active:   { key: 'active',   label: 'Active Grudge' },
      thin_ice: { key: 'thin_ice', label: 'On Thin Ice' },
      forgiven: { key: 'forgiven', label: 'Forgiven ✓' }
    },

    grudgeReactions: [
      { emoji: '🐢', label: 'Turtle stamp' },
      { emoji: '😤', label: 'Really?!' },
      { emoji: '👀', label: 'Watching' },
      { emoji: '✅', label: 'Lesson learned' }
    ],

    grudgeTemplates: [
      {
        id: 'gt_skipped',
        label: 'Skipped the Shift Feed',
        level: 'skipped_book',
        defaultTitle: 'Did not read the shift feed before clock-in',
        defaultBody: 'Shift worked: \nPosts missed: \nWhat got overlooked because of it: \nFriendly reminder given?: \nWhat earns forgiveness (besides bringing snacks): '
      },
      {
        id: 'gt_forgot_log',
        label: 'Forgot to Log an Incident',
        level: 'side_eye',
        defaultTitle: 'Forgot to log a guest/hotel note',
        defaultBody: 'What happened on their shift: \nHow Tanna or the next shift found out instead: \nReminder for next time: '
      },
      {
        id: 'gt_repeat',
        label: 'Repeat Handoff Miss',
        level: 'repeat',
        defaultTitle: 'Repeat miss — shift handoff skipped again',
        defaultBody: 'Previous reminder date: \nWhat was missed this time: \nNext step / 1-on-1 talk needed: '
      }
    ],

    grudges: [
      {
        id: 'gr_1',
        targetUserId: 'u_marcus',
        propertyId: 'prop_bw',
        title: 'Missed the Room 214 AC note before answering guest call',
        body: 'Post was sitting right at the top of the page! Please open every note in Catch Me Up at start of shift so we don\'t double-book OOO rooms.\n\nFriendly reminder given. Moving off thin ice after 3 straight clean shift reads.',
        level: 'skipped_book',
        status: 'thin_ice',
        authorId: 'u_tanna',
        createdAt: isoHoursAgo(4),
        reactions: { '🐢': ['u_tanna'] },
        comments: [
          {
            id: 'gc_1',
            authorId: 'u_tanna',
            createdAt: isoHoursAgo(3),
            text: 'Talked to cousin—he\'s showing everyone the new Book tab tomorrow.'
          }
        ]
      },
      {
        id: 'gr_2',
        targetUserId: 'u_elena',
        propertyId: 'prop_bw',
        title: 'Hasn\'t opened the Hit & Run post yet',
        body: 'Adding a mild turtle side-eye until the Hit & Run alert gets opened. Even on Night Audit we need eyes on police reports!',
        level: 'side_eye',
        status: 'active',
        authorId: 'u_tanna',
        createdAt: isoHoursAgo(8),
        reactions: { '🐢': ['u_tanna'] },
        comments: []
      }
    ],

    /* Seed logs carefully dated to showcase:
       - Per Tanna: ALWAYS stays in Catch-Up (even 9 days old!)
       - Critical: stays in Catch-Up for 7 days (3d = IN, 10d = FALLS OFF)
       - Follow-Up & FYI: stays in Catch-Up for 24 hours only */
    logs: [
      {
        id: 'log_1001',
        propertyId: 'prop_bw',
        title: 'Parking Lot Hit & Run — South Entrance (Plate 7K-XM412)',
        body:
          'A silver mid-size SUV (believed Honda CR-V or similar) clipped the rear driver-side bumper of our guest\'s parked dark blue Ford F-150 while backing out near the south entrance.\n\n' +
          '• License Plate captured: 7K-XM412 (Idaho)\n' +
          '• Affected Guest: David Miller, Room 204\n' +
          '• Security Camera: CAM-04, timestamp 13:40–13:46\n' +
          '• Witness: Front desk saw the SUV turn left onto Main St heading north.\n\n' +
          'Copied clip onto the front-desk USB drive (labeled "CAM04 Hit & Run"). Keep pinned until police wrap up. @cousin @Aunt Tanna',
        severity: 'critical',
        status: 'in_progress',
        category: 'Security / Police',
        tags: ['hit-and-run', 'parking-lot', 'police-report'],
        room: '204',
        shift: 'Morning (7–3)',
        authorId: 'u_sarah',
        createdAt: isoHoursAgo(5),
        pinned: true,
        archived: false,
        reminderDate: '',
        attachments: [{ name: 'CAM-04_SouthLot_1342.svg', dataUrl: securitySnapSvg }],
        reactions: { '👀': ['u_cousin', 'u_tanna'], '🙌': ['u_cousin', 'u_marcus'], '🚨': ['u_tanna'] },
        readBy: ['u_sarah', 'u_marcus', 'u_cousin'],
        comments: [
          {
            id: 'c_1001_1',
            authorId: 'u_marcus',
            createdAt: isoHoursAgo(3),
            shift: 'Evening (3–11)',
            text: 'Officer Jenkins stopped by while Sarah was off shift. I opened this note and gave him plate # 7K-XM412, witness notes, and camera timestamp. Police Case #26-4419.'
          },
          {
            id: 'c_1001_2',
            authorId: 'u_cousin',
            createdAt: isoHoursAgo(2),
            shift: 'Evening (3–11)',
            text: 'Awesome handoff Marcus & Sarah! Guest in 204 appreciates how fast we had the plate ready.'
          }
        ],
        editHistory: [
          {
            editedAt: isoHoursAgo(4.5),
            editedBy: 'Sarah M.',
            note: 'Updated details (added USB clip label & guest room #204)',
            beforeTitle: 'Parking Lot Hit & Run — South Entrance',
            beforeBody: 'Silver SUV clipped parked blue F-150 near south entrance. Plate 7K-XM412. Guest notified.'
          }
        ]
      },
      {
        id: 'log_1002',
        propertyId: 'prop_bw',
        title: 'Room 214 AC Unit Rattling Loudly — Guest Moved to 218',
        body:
          'Guest checked in and reported a loud metallic rattle every time the PTAC fan kicks on. Moved guest to Room 218 (same King layout) and comped parking tonight.\n\n' +
          'Room 214 is marked OOO in the PMS until maintenance inspects the blower fan tomorrow morning. Do NOT re-sell tonight.',
        severity: 'followup',
        status: 'open',
        category: 'Maintenance',
        tags: ['ooo-room', 'maintenance'],
        room: '214',
        shift: 'Evening (3–11)',
        authorId: 'u_marcus',
        createdAt: isoHoursAgo(2),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '👀': ['u_cousin'] },
        readBy: ['u_marcus', 'u_sarah'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_1004',
        propertyId: 'prop_bw',
        title: 'Lost & Found: Blue iPad Found in Breakfast Area',
        body:
          'Housekeeping found a blue iPad (clear case, locked screen) left on the corner booth near the waffle maker after breakfast.\n\n' +
          'Tagged as L&F #148 and locked inside the front desk safe. Ask caller for lock-screen wallpaper or serial digits before releasing.',
        severity: 'fyi',
        status: 'open',
        category: 'Lost & Found',
        tags: ['lost-and-found'],
        room: 'Lobby',
        shift: 'Morning (7–3)',
        authorId: 'u_sarah',
        createdAt: isoHoursAgo(11),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '👍': ['u_cousin'] },
        readBy: ['u_sarah', 'u_cousin', 'u_tanna'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_1006',
        propertyId: 'prop_bw',
        title: 'Front Entrance Automatic Door Sensor Glitching',
        body:
          'The south sliding door occasionally stalls half-open when windy. Use the wall switch to reset if it sticks. Tech is scheduled this week — leave this in mind during evening cold snaps.',
        severity: 'critical',
        status: 'open',
        category: 'Maintenance',
        tags: ['maintenance'],
        room: 'Lobby',
        shift: 'Evening (3–11)',
        authorId: 'u_cousin',
        createdAt: isoOffset(3, 16, 15),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: {},
        readBy: ['u_cousin', 'u_sarah', 'u_tanna'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_1003',
        propertyId: 'prop_bw',
        title: 'Johnson Wedding Block (12 Rooms) — Welcome Bags Ready',
        body:
          '12 rooms checking in under the Johnson-Reed wedding block. Welcome bags are stacked in the back office labeled "J/R". Please hand one bag per reservation at check-in and confirm 2:00 PM shuttle time.',
        severity: 'followup',
        status: 'open',
        category: 'VIP / Special Request',
        tags: ['vip'],
        room: '301-312',
        shift: 'Morning (7–3)',
        authorId: 'u_cousin',
        createdAt: isoOffset(2, 10, 20),
        pinned: false,
        archived: false,
        reminderDate: dateOnlyOffset(2),
        attachments: [],
        reactions: { '👍': ['u_sarah', 'u_marcus'] },
        readBy: ['u_cousin', 'u_sarah', 'u_tanna'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_1005',
        propertyId: 'prop_bw',
        title: 'Night Audit Batch Balanced & Keycard Encoder Restarted',
        body:
          'Batch settled cleanly with zero variances. The left keycard encoder froze once during a late check-in—power cycling it from the back strip fixed it immediately.',
        severity: 'fyi',
        status: 'resolved',
        category: 'Shift Handoff',
        tags: [],
        room: 'Front Desk',
        shift: 'Night Audit (11–7)',
        authorId: 'u_elena',
        createdAt: isoOffset(3, 3, 15),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '✅': ['u_cousin', 'u_sarah', 'u_tanna'] },
        readBy: ['u_elena', 'u_cousin', 'u_sarah', 'u_marcus', 'u_tanna'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_1007',
        propertyId: 'prop_bw',
        title: 'Per Tanna: Always Verify Photo ID on Cash/Debit Extensions',
        body:
          'Standing rule from Aunt Tanna: Anytime a guest extends their stay with cash or a debit card, re-verify photo ID and take a fresh incidental authorization before issuing new keys. No exceptions.',
        severity: 'per_tanna',
        status: 'open',
        category: 'Billing / Folio',
        tags: ['per-tanna', 'billing'],
        room: 'Front Desk',
        shift: 'Morning (7–3)',
        authorId: 'u_tanna',
        createdAt: isoOffset(9, 10, 0),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '🐢': ['u_tanna', 'u_cousin'] },
        readBy: ['u_tanna', 'u_cousin', 'u_sarah'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_1008',
        propertyId: 'prop_bw',
        title: 'Old Fire Panel False Alarm — Cleared by Tech (Over 7 Days Ago)',
        body:
          'Zone 2 smoke detector triggered due to drywall dust during hallway touch-up. Fire dept inspected and cleared the building. Posted over 7 days ago, so it automatically falls off Catch-Up while staying right here in The Book for records.',
        severity: 'critical',
        status: 'resolved',
        category: 'Security / Police',
        tags: ['maintenance'],
        room: '2nd Floor',
        shift: 'Evening (3–11)',
        authorId: 'u_sarah',
        createdAt: isoOffset(10, 19, 30),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '✅': ['u_cousin', 'u_tanna'] },
        readBy: ['u_sarah', 'u_cousin'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_2001',
        propertyId: 'prop_helgeson',
        title: 'Boiler Room Pressure Gauge Fluctuating Slightly',
        body:
          'During morning rounds the main hot water boiler gauge was bouncing between 14 and 19 PSI (normally steady around 15). Hot water in guest rooms still feels normal.\n\n' +
          'Called Valley Heating — technician scheduled to inspect tomorrow between 9–11 AM. Front desk: check gauge once per shift and log if it climbs past 22 PSI.',
        severity: 'critical',
        status: 'in_progress',
        category: 'Maintenance',
        tags: ['maintenance'],
        room: 'Mechanical',
        shift: 'Morning (7–3)',
        authorId: 'u_cousin',
        createdAt: isoHoursAgo(6),
        pinned: true,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '👀': ['u_tanna'] },
        readBy: ['u_cousin', 'u_tanna'],
        comments: [
          {
            id: 'c_2001_1',
            authorId: 'u_tanna',
            createdAt: isoHoursAgo(4),
            shift: 'Morning (7–3)',
            text: 'Thanks for calling Valley Heating right away. Please have them send the invoice straight to my email.'
          }
        ],
        editHistory: []
      },
      {
        id: 'log_2003',
        propertyId: 'prop_helgeson',
        title: 'Per Tanna: Historic Lobby Fireplace Safety Rule',
        body:
          'Standing rule from Aunt Tanna: Please keep the fireplace glass screen latched at all times and shut it down at 9:30 PM sharp before Night Audit starts.',
        severity: 'per_tanna',
        status: 'open',
        category: 'Shift Handoff',
        tags: ['per-tanna'],
        room: 'Lobby',
        shift: 'Morning (7–3)',
        authorId: 'u_tanna',
        createdAt: isoOffset(6, 11, 0),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '🐢': ['u_tanna'] },
        readBy: ['u_tanna', 'u_cousin'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_2002',
        propertyId: 'prop_helgeson',
        title: 'Repeat VIP Guest Anniversary Basket — Room 302',
        body:
          'The Hendersons are returning for their 20th anniversary. Complimentary sparkling cider and handwritten card placed in Room 302 prior to 3:00 PM check-in.',
        severity: 'followup',
        status: 'open',
        category: 'VIP / Special Request',
        tags: ['vip'],
        room: '302',
        shift: 'Evening (3–11)',
        authorId: 'u_tanna',
        createdAt: isoOffset(2, 15, 0),
        pinned: false,
        archived: false,
        reminderDate: dateOnlyOffset(3),
        attachments: [],
        reactions: { '🙌': ['u_cousin'] },
        readBy: ['u_tanna', 'u_cousin', 'u_diane'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_3001',
        propertyId: 'prop_kamiah',
        title: 'River Fishing Guide Group — Early 5:30 AM Coffee & Grab-n-Go',
        body:
          '4 rooms with Clearwater fishing guides requested hot coffee and grab-and-go bags out by 5:30 AM sharp before launching boats.',
        severity: 'fyi',
        status: 'open',
        category: 'VIP / Special Request',
        tags: ['vip'],
        room: '108',
        shift: 'Evening (3–11)',
        authorId: 'u_cousin',
        createdAt: isoHoursAgo(4),
        pinned: false,
        archived: false,
        reminderDate: dateOnlyOffset(1),
        attachments: [],
        reactions: { '👍': ['u_tanna'] },
        readBy: ['u_cousin', 'u_trevor'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_3002',
        propertyId: 'prop_kamiah',
        title: 'Card Declined on 2-Night Stay Extension — Room 108',
        body:
          'Guest in Room 108 asked to extend through Friday, but the card on file declined. Left a polite voicemail and slipped a courtesy note under the door asking them to stop by the desk before noon.',
        severity: 'followup',
        status: 'open',
        category: 'Billing / Folio',
        tags: ['billing'],
        room: '108',
        shift: 'Night Audit (11–7)',
        authorId: 'u_trevor',
        createdAt: isoHoursAgo(10),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '👀': ['u_cousin', 'u_tanna'] },
        readBy: ['u_trevor'],
        comments: [],
        editHistory: []
      },
      {
        id: 'log_3003',
        propertyId: 'prop_kamiah',
        title: 'Per Tanna: Lock Boat Trailer Side Gate at 10 PM Sharp',
        body:
          'Standing rule from Aunt Tanna: Double-check the side padlock on the boat trailer parking lot at 10:00 PM every night. Let guests know they can grab the key from the desk for early 4 AM launches.',
        severity: 'per_tanna',
        status: 'open',
        category: 'Security / Police',
        tags: ['per-tanna', 'parking-lot'],
        room: 'Parking Lot',
        shift: 'Evening (3–11)',
        authorId: 'u_tanna',
        createdAt: isoOffset(4, 15, 0),
        pinned: false,
        archived: false,
        reminderDate: '',
        attachments: [],
        reactions: { '🐢': ['u_tanna'] },
        readBy: ['u_tanna', 'u_cousin'],
        comments: [],
        editHistory: []
      }
    ]
  };
})();
