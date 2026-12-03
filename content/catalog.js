/**
 * Project Gamma: course catalog. The single source of truth for courses and chapters.
 *
 * RULES
 * - Chapter ids are permanent. Progress in the database is keyed by them
 *   ("net-03", "net-03.q01"). Never renumber or reuse an id.
 * - The networks courses follow the table of contents of the book exactly
 *   ("רשתות מחשבים", גרסה 4.0, אפריל 2026, המרכז לחינוך סייבר). Chapter numbers
 *   are the book's own numbers, so "net-07" is chapter 7 in the book.
 *   One exception: net-00 (Python for C# programmers) is ours, not the book's;
 *   it has no `pages` and says so through `source`.
 * - `pages` are the book's printed page numbers (they match the PDF pages).
 * - `weeks` are planning estimates by page count (not from the book):
 *   networks 4 h/week (2 + 21 + 9 weeks, the 2 are net-00), assembly 1 h/week (30 weeks).
 * - Copyright: only chapter titles and section names come from the book.
 *   Never paste the book's text, exercises or figures into this repo (it is public).
 *
 * This file is plain data, imported both by the site and by tools/check.mjs.
 */

export const TRACKS = {
  net: { id: 'net', title: 'רשתות', hoursPerWeek: 4, courses: ['net-a', 'net-b'] },
  asm: { id: 'asm', title: 'אסמבלי', hoursPerWeek: 1, courses: ['asm'] },
};

/** Labels for chapters the book itself marks as optional or reference. */
export const TAGS = {
  enrichment: 'העשרה',
  extension: 'הרחבה',
  reference: 'חומר עזר',
};

export const BOOK = {
  title: 'רשתות מחשבים',
  edition: 'גרסה 4.0, אפריל 2026',
  publisher: 'המרכז לחינוך סייבר',
};

export const COURSES = [
  {
    id: 'net-a',
    track: 'net',
    code: 'NET-A',
    title: 'רשתות מחשבים: חלק א׳',
    short: 'רשתות א׳',
    subtitle: 'איך עובד האינטרנט: סוקטים, HTTP, ‏Wireshark, ‏TCP/IP, ‏ARP ו-NAT',
    source: 'הספר, פרקים 1–14',
    chapters: [
      {
        id: 'net-00', num: 0, title: 'Python למי שמכיר C#', weeks: 2,
        source: 'לא מהספר: פרק הכנה של Project Gamma',
        sections: [
          'התקנה והרצה', 'C# מול Python', 'הזחה', 'מחרוזות וחיתוך', 'רשימות, מילונים ו-tuple',
          'פונקציות', 'שגיאות (Exceptions)', 'מודולים', 'bytes מול str', 'קבצים',
        ],
      },
      {
        id: 'net-01', num: 1, title: 'תחילת מסע: איך עובד האינטרנט?', pages: [23, 37], weeks: 1,
        sections: ['WWW – World Wide Web', 'כתובות IP', 'GeoIP', 'ענן האינטרנט', 'DNS', 'סיכום'],
      },
      {
        id: 'net-02', num: 2, title: 'תכנות ב-Sockets', pages: [38, 60], weeks: 2,
        sections: ['שרת–לקוח', 'אז מה זה בעצם Socket?', 'כתובות של Socket', 'סיכום תכנות ב-Sockets'],
      },
      {
        id: 'net-03', num: 3, title: 'Wireshark ומודל חמש השכבות', pages: [61, 91], weeks: 2,
        sections: [
          'מודל חמש השכבות: למה מחלקים לשכבות', 'פרוטוקול: הגדרה', 'כיצד בנויה פקטה (Packet)?',
          'פירוט חמש השכבות: פיזית, קו, רשת, תעבורה, אפליקציה', 'מודל השכבות ו-Sockets',
          'למה המידע מחולק לפקטות?', 'Wireshark: הסנפה, שמירה ופתיחה של קבצים', 'מסננים (Filters): סוגים ודוגמאות',
          'ניתוח מודל השכבות ב-Wireshark', 'Follow TCP/UDP Stream', 'סטטיסטיקות',
        ],
      },
      {
        id: 'net-04', num: 4, title: 'שכבת האפליקציה', pages: [92, 135], weeks: 3,
        sections: [
          'HTTP: בקשה ותגובה, שורת הבקשה ושורת התגובה', 'Headers ומבנה פורמלי של בקשה ותשובה',
          'תכנות שרת HTTP בפייתון: הגשת קבצים לבקשת GET', 'כלי דיבוג: breakpoints, כרום, Wireshark',
          'תשובה "תכנותית" ופרמטרים של GET', 'בקשות POST ותכנות צד לקוח (הרחבה)',
          'נושאים מתקדמים: Cache ו-Cookies', 'DNS: היררכיית שמות ואתרים על שרתי אחסון',
          'מחקר פרוטוקול: SMTP',
        ],
      },
      {
        id: 'net-05', num: 5, title: 'Scapy', pages: [136, 155], weeks: 1.5,
        sections: [
          'מבוא ל-Scapy והרצה', 'הסנפה וסינון חבילות', 'יצירת חבילות ושכבות', 'Resolving',
          'שליחת פקטות', 'Scapy מתוך קובץ סקריפט', 'תרגיל מתקדם',
        ],
      },
      {
        id: 'net-06', num: 6, title: 'שכבת התעבורה', pages: [156, 216], weeks: 3,
        sections: [
          'תפקיד השכבה: ריבוב אפליקציות ופורטים', 'העברה אמינה של מידע',
          'פרוטוקולים מבוססי קישור ולא מבוססי קישור', 'מקרי מבחן: קבצים גדולים, DNS, שיתוף תמונות, Skype',
          'UDP: ה-Header, שדה האורך ו-Checksum', 'Socket של UDP ו-UDP ב-Scapy',
          'TCP: Sequence ו-Acknowledgement Numbers', 'הקמת קישור: SYN, ‏SYN+ACK, ‏ACK',
          'העברת מידע על גבי קישור ושיפורים נוספים', 'נספח: TCP Header',
        ],
      },
      {
        id: 'net-07', num: 7, title: 'שכבת הרשת', pages: [217, 281], weeks: 3,
        sections: [
          'תפקיד השכבה ואתגריה', 'מסלולים ברשת ותכנון ניתוב', 'פרוטוקול IP וכתובות IP',
          'מזהה רשת ומזהה ישות', 'כתובות מיוחדות', 'כתובות פרטיות ו-NAT', 'נתב וטבלת ניתוב',
          'ICMP: איך Ping ו-Traceroute עובדים', 'DHCP', 'נספחים: IP Header ו-IPv6',
        ],
      },
      {
        id: 'net-08', num: 8, title: 'שכבת הקו', pages: [282, 321], weeks: 2,
        sections: [
          'תפקיד השכבה ואיפה היא ממומשת', 'Ethernet: כתובות MAC ו-Broadcast', 'מבנה מסגרת Ethernet',
          'ARP ומטמון ARP', 'שליחת מסגרות בשכבה שנייה עם Scapy', 'Hub ו-Switch: איך Switch פועל',
          'נספח: התנגשויות ומניעתן', 'נספח: כתובות Ethernet של קבוצות',
        ],
      },
      {
        id: 'net-09', num: 9, title: 'רכיבי רשת', pages: [322, 325], weeks: 0.5,
        sections: ['Hub (רכזת)', 'Switch (מתג)', 'Router (נתב)', 'טבלת סיכום'],
      },
      {
        id: 'net-10', num: 10, title: 'השכבה הפיזית', pages: [326, 352], weeks: 0.5, tag: 'enrichment',
        sections: [
          'עמודי התווך של התקשורת', 'העברת מידע באוויר וגלים נושאי מידע', 'כבלי נחושת',
          'הרשת בבית: טלפון, מודם ו-ADSL', 'אנלוגי, דיגיטלי ומה שביניהם', 'הרשת המשרדית וספק התקשורת',
          'נספח: הרשת האלחוטית',
        ],
      },
      {
        id: 'net-11', num: 11, title: 'איך הכל מתחבר, ואיך עובד האינטרנט?', pages: [353, 374], weeks: 1,
        sections: [
          'מה קורה כשגולשים לאתר', 'השגת כתובת IP ופרטי רשת (DHCP)', 'שרת ה-DNS ואיך פונים אליו',
          'תקשורת עם הנתב ותפקיד ה-Switch', 'הכתובות בחבילה, תחנה אחרי תחנה: MAC ו-IP',
          'פורטים והרמת קישור', 'בקשת ותשובת HTTP', 'מה קורה מאחורי NAT',
        ],
      },
      {
        id: 'net-12', num: 12, title: 'תכנות Sockets מתקדם: ריבוי משתמשים', pages: [375, 397], weeks: 1.5, tag: 'extension',
        sections: ['שירות לכמה לקוחות במקביל', 'הפתרון: select', 'תיאור הפרוטוקול', 'צד הלקוח', 'צד השרת'],
      },
      {
        id: 'net-13', num: 13, title: 'מילון מושגים', pages: [398, 406], weeks: 0, tag: 'reference',
        sections: ['מושגים לפי פרקים: 1–8 ו-10'],
      },
      {
        id: 'net-14', num: 14, title: 'פקודות וכלים', pages: [407, 409], weeks: 0, tag: 'reference',
        sections: ['רשימת הפקודות והכלים'],
      },
    ],
  },

  {
    id: 'net-b',
    track: 'net',
    code: 'NET-B',
    title: 'רשתות מחשבים: חלק ב׳',
    short: 'רשתות ב׳',
    subtitle: 'תקשורת מאובטחת: הצפנה, RSA, סרטיפיקטים, ‏TLS ו-QUIC',
    source: 'הספר, פרקים 15–23',
    chapters: [
      {
        id: 'net-15', num: 15, title: 'מבוא לסוקטים מאובטחים (Secure Sockets)', pages: [414, 422], weeks: 0.5,
        sections: ['למה צריך סוקטים מאובטחים', 'היסטוריה: מ-SSL ל-TLS'],
      },
      {
        id: 'net-16', num: 16, title: 'הצפנות סימטריות', pages: [423, 439], weeks: 1,
        sections: [
          'מהי הצפנה?', 'צופן הזזה וצופן קיסר', 'צופן ויז׳נר', 'האניגמה',
          'הצפנות בלוק (Block Ciphers)', 'מצבי הפעלה: ECB, ‏CBC, ‏CTR',
        ],
      },
      {
        id: 'net-17', num: 17, title: 'החלפת מפתחות סימטריים', pages: [440, 452], weeks: 1,
        sections: [
          'Diffie-Hellman', 'RSA: בעיית הפירוק לראשוניים', 'יצירת זוג מפתחות', 'הצפנה ופענוח',
          'RSA להחלפת מפתחות',
        ],
      },
      {
        id: 'net-18', num: 18, title: 'Integrity ו-Authentication', pages: [453, 468], weeks: 1,
        sections: ['פונקציות Hash', 'HMAC', 'חתימה דיגיטלית', 'איך הכל מתחבר (בינתיים)'],
      },
      {
        id: 'net-19', num: 19, title: 'סרטיפיקטים', pages: [469, 510], weeks: 1.5,
        sections: [
          'Certificate ו-Certificate Authority', 'חתימה על Root Certificate', 'CSR: Certificate Signing Request',
          'Certificate Verification', 'סוגי סרטיפיקטים ו-Certificate Chain', 'Basic Constraints',
          'ביטול סרטיפיקטים: CRL, ‏OCSP, ‏OCSP Stapling', 'Certificate Transparency ו-SCT',
        ],
      },
      {
        id: 'net-20', num: 20, title: 'TLS 1.2', pages: [511, 542], weeks: 1.5,
        sections: [
          'TLS Records', 'מטרות ה-Handshake', 'Handshake בגרסת DH: מ-Client Hello ועד Finished',
          'פענוח תקשורת מוצפנת', 'Handshake בגרסת RSA', 'שלבי יצירת מפתחות', 'שדה ה-SNI', 'RTT',
          'Session Resumption ו-Session Ticket',
        ],
      },
      {
        id: 'net-21', num: 21, title: 'TLS 1.3', pages: [543, 562], weeks: 1,
        sections: [
          'מוטיבציות לגרסה 1.3', 'שינויים ב-Cipher Suites', 'AEAD', 'TLS 1.3 Handshake',
          'Extensions ו-Encrypted Extensions', 'Certificate ו-Certificate Verify', 'Session Resumption',
        ],
      },
      {
        id: 'net-22', num: 22, title: 'DNS ו-HTTP מעל TLS', pages: [563, 582], weeks: 0.5,
        sections: [
          'HTTP/2: ‏Stream ID, ‏PING, ‏Packed Header, ‏Server Push', 'DNS over HTTPS',
          'הסנפה של DNS רגיל ושל DNS מעל HTTP', 'DoH עם Base64',
        ],
      },
      {
        id: 'net-23', num: 23, title: 'QUIC', pages: [583, 619], weeks: 1,
        sections: [
          'HTTP/2: מקומות לשיפור', 'Head Of Line Blocking', 'TCP Ossification', 'הורדת כמות ה-RTT',
          'Connection Migration', 'עקרונות QUIC: ‏Header ו-Frames', 'TCP ACK מול QUIC ACK',
          'Handshake והמעבר למוצפן', 'Connection, ‏Stream, ‏Packet, ‏Frame', 'הצפנת Headers ו-0-RTT',
          'DNS over QUIC והשוואת DoT, ‏DoH, ‏DoQ', 'מה צופן העתיד?',
        ],
      },
    ],
  },

  {
    id: 'asm',
    track: 'asm',
    code: 'ASM',
    title: 'אסמבלי x86/x64',
    short: 'אסמבלי',
    subtitle: 'MASM ב-Windows: מאוגרים ודגלים, דרך המחסנית, ועד x64 ו-disassembly',
    source: 'סילבוס של Project Gamma (לימוד עצמי)',
    chapters: [
      {
        id: 'asm-00', num: 0, title: 'הקדמה וסביבת עבודה', weeks: 1,
        sections: ['מה זה אסמבלי ולמה ללמוד אותו', 'התקנת MASM דרך Visual Studio', 'עריכה ב-VS Code', 'הדיבאגר: אוגרים וזיכרון'],
      },
      {
        id: 'asm-01', num: 1, title: 'ייצוג מידע', weeks: 2,
        sections: ['בינארי והקסדצימלי', 'ביטים, בתים, WORD ו-DWORD', 'מספרים שליליים: משלים ל-2', 'Little-endian'],
      },
      {
        id: 'asm-02', num: 2, title: 'ארכיטקטורת x86', weeks: 2,
        sections: ['מעבד, זיכרון ואפיק', 'אוגרים כלליים: EAX, ‏EBX, ‏ECX, ‏EDX…', 'ESP, ‏EBP ו-EIP', 'אוגר הדגלים'],
      },
      {
        id: 'asm-03', num: 3, title: 'התוכנית הראשונה', weeks: 2,
        sections: ['מבנה קובץ MASM', 'סגמנטים: ‎.data ו-‎.code', 'הוראת MOV', 'הגדרת משתנים: BYTE, ‏WORD, ‏DWORD'],
      },
      {
        id: 'asm-04', num: 4, title: 'אריתמטיקה ודגלים', weeks: 2,
        sections: ['ADD, ‏SUB, ‏INC, ‏DEC, ‏NEG', 'דגלים: ZF, ‏CF, ‏SF, ‏OF', 'גלישה (Overflow) מול נשא (Carry)'],
      },
      {
        id: 'asm-05', num: 5, title: 'גישה לזיכרון', weeks: 2,
        sections: ['מצבי מיעון', 'מערכים ואינדקסים', 'OFFSET, ‏PTR ו-LEA', 'TYPE, ‏LENGTHOF, ‏SIZEOF'],
      },
      {
        id: 'asm-06', num: 6, title: 'קפיצות, תנאים ולולאות', weeks: 3,
        sections: ['CMP ו-TEST', 'JMP וקפיצות מותנות (Jcc)', 'תנאים עם/בלי סימן', 'לולאות ו-LOOP', 'if/else ו-while באסמבלי'],
      },
      {
        id: 'asm-07', num: 7, title: 'פעולות על סיביות', weeks: 2,
        sections: ['AND, ‏OR, ‏XOR, ‏NOT', 'מסכות (masks)', 'הזזות: SHL, ‏SHR, ‏SAR', 'סיבובים: ROL, ‏ROR'],
      },
      {
        id: 'asm-08', num: 8, title: 'המחסנית ופרוצדורות', weeks: 3,
        sections: ['PUSH ו-POP', 'CALL ו-RET', 'מסגרת מחסנית (Stack Frame) עם EBP', 'פרמטרים ומשתנים מקומיים', 'מוסכמות קריאה: cdecl ו-stdcall'],
      },
      {
        id: 'asm-09', num: 9, title: 'קלט ופלט', weeks: 2,
        sections: ['קריאה ל-Windows API: ‏GetStdHandle, ‏WriteConsole', 'קריאה לפונקציות C: ‏printf', 'קלט מהמשתמש'],
      },
      {
        id: 'asm-10', num: 10, title: 'כפל, חילוק ומספרים גדולים', weeks: 2,
        sections: ['MUL ו-IMUL', 'DIV ו-IDIV', 'CDQ והרחבת סימן', 'חשבון ב-64 ביט על מעבד 32 ביט'],
      },
      {
        id: 'asm-11', num: 11, title: 'מחרוזות', weeks: 2,
        sections: ['MOVS, ‏STOS, ‏LODS', 'SCAS ו-CMPS', 'קידומת REP ודגל הכיוון'],
      },
      {
        id: 'asm-12', num: 12, title: 'מעבר ל-x64', weeks: 3,
        sections: ['אוגרים של 64 ביט: RAX…R15', 'ml64 ותוכנית x64 ראשונה', 'מוסכמת הקריאה של Windows x64', 'Shadow space ויישור מחסנית'],
      },
      {
        id: 'asm-13', num: 13, title: 'אסמבלי בעולם האמיתי', weeks: 2,
        sections: ['קריאת disassembly של קוד C', 'דיבאג ברמת ההוראות', 'מבוא ל-reverse engineering'],
      },
    ],
  },
];
