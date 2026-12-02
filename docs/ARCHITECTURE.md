# Project Gamma: ארכיטקטורה

מסמך למי שמשנה את הקוד: מה יושב איפה, למה, ומה אסור לשבור.

## עקרונות

1. **אתר סטטי, בלי כלי בנייה.** `index.html` ומודולי ES רגילים. מה שבריפו זה מה שרץ, גם מקומית וגם ב-GitHub Pages.
2. **התוכן בריפו, ההתקדמות ב-Supabase.** שאלות ופתרונות הם קבצי Markdown (גרסאות ב-git, עריכה ב-VS Code). במסד יושבת רק ההתקדמות האישית.
3. **ההגנה היא RLS, לא JavaScript.** כל מה שבדפדפן ציבורי. המסד מחליט מי רואה מה.
4. **בלי `innerHTML`.** כל ה-DOM נבנה עם `createElement` ו-`textContent`, כך שתוכן לא יכול להזריק HTML, וה-CSP מחזיק בלי `unsafe-inline`.

## זרימה

```
index.html
  └─ js/main.js            boot log → initStore() → startRouter()
       ├─ js/state.js      store + actions (recordAnswer, setFlag, …) + אירועים
       │    └─ js/data/backend.js → supabase-backend.js | local-backend.js
       ├─ js/router.js     #/… → views/*.js  (מסכים מוגנים מפנים לתפריט אם לא מחוברים)
       └─ js/ui/shell.js   חלון טרמינל: title bar, top bar, view, console
```

- **שני backends עם אותו ממשק.** ‏`supabase-backend.js` כשיש מפתחות ב-`js/config.js`, ו-`local-backend.js` (localStorage) כשאין. ה-backend המקומי מחקה את כללי הפונקציות של ה-SQL, ולכן הממשק מתנהג אותו דבר בשני המצבים. ב-localhost, ‏`?local=1` מכריח מצב מקומי.
- **אירועי store:** `auth`, ‏`data`, ‏`progress`, ‏`activity`, ‏`profile`, ‏`recovery`. מסך שנרשם לאירועים מחזיר `destroy()`, והנתב קורא לה במעבר מסך.
- **קריאות מ-Supabase:** `select` ישיר מהטבלאות (RLS מחזיר רק שורות של המשתמש). **כתיבות:** רק דרך RPC.

## תוכן

- `content/catalog.js` הוא מקור האמת לקורסים ולפרקים: מזהים, כותרות, עמודים בספר, שבועות בתוכנית ונושאים.
- `content/<course>/<chapter>.md` הוא קובץ פרק עם שאלות. הפורמט מתואר ב-[CONTENT-GUIDE.md](CONTENT-GUIDE.md).
- `js/content/parse.js` הוא מפרש טהור, בלי DOM. **אותו קוד** רץ בדפדפן וב-`tools/check.mjs`, אז מה שהבודק מאשר הוא בדיוק מה שהאתר מציג.
- `js/ui/richtext.js` הוא תת-קבוצה קטנה של Markdown (פסקאות, רשימות, טבלאות, הערות, קוד), שנבנית ישר ל-DOM.
- פרק בלי קובץ פשוט מוצג בלי שאלות. אין 404 שמפיל את האתר.

## מסד הנתונים (`supabase/schema.sql`)

| טבלה | מה יש בה | מפתח |
|---|---|---|
| `profiles` | שם משתמש, שם תצוגה, תאריך התחלת תוכנית | `id` = ‏`auth.users.id` |
| `allowed_emails` | מי מורשה להירשם | `email` |
| `chapter_progress` | `in_progress` / `completed` + זמנים (אין שורה = לא התחיל) | `(user_id, chapter_id)` |
| `question_progress` | ניסיונות, נכון/שגוי, תוצאה אחרונה, מסומנת לחזרה | `(user_id, question_id)` |
| `activity_events` | יומן אירועים (append-only) | `id` |
| `activity_days` (view) | פעילות לפי יום בשעון ישראל, לרצף ולמפת החום | |

**פונקציות כתיבה (SECURITY DEFINER, ‏`search_path = ''`, תמיד `auth.uid()`):**
`record_answer` · `set_flag` · `set_chapter_status` · `update_profile` · `reset_my_progress`

**טריגרים על `auth.users`:**
- `enforce_signup_allowlist` (before insert) דוחה מייל שלא ב-`allowed_emails`.
- `on_auth_user_created` (after insert) יוצר פרופיל. שם משתמש תפוס או לא תקין **לא** מפיל את ההרשמה: הוא מתחלף ב-`user_xxxxxxxx`. אחרת ההודעה הייתה זהה ל"מייל חסום", והמשתמש לא היה יודע מה הבעיה.

## מודל אבטחה

- `anon`: אין לו שום הרשאה על שום טבלה.
- `authenticated`: ‏`SELECT` בלבד, ו-RLS מגביל לשורות שלו. כתיבה רק דרך הפונקציות.
- `allowed_emails`: יש RLS ואין מדיניות ואין הרשאות, אז אין אליה גישה דרך ה-API.
- כל טבלה עם RLS מקבלת גם `grant`/`revoke` מפורש. RLS בלי grant נותן "permission denied", ו-grant בלי RLS נותן דליפה.
- **CSP** ב-`<meta>` (‏GitHub Pages לא שולח headers): ‏`script-src 'self'`, ‏`style-src 'self'`, ו-`connect-src` נעול לאתר ול-Supabase. שינויי סגנון מקוד נעשים רק דרך CSSOM (`el.style.setProperty`), שה-CSP מתיר.
- **Trusted Types** (‏`require-trusted-types-for 'script'; trusted-types 'none'`): הדפדפן עצמו זורק שגיאה על `innerHTML`, ‏`insertAdjacentHTML`, ‏`eval` וכדומה. גם אם שינוי עתידי ישכח את הכלל "בלי innerHTML", זה לא יעבוד במקום להיות פרצה.
- `frame-ancestors` לא עובד ב-meta, ולכן `main.js` מסרב לרוץ בתוך iframe.
- **אובייקטים עתידיים נעולים:** ‏`alter default privileges` מבטל את ה-EXECUTE האוטומטי ל-PUBLIC ואת ההרשאות האוטומטיות של Supabase ל-`anon`/`authenticated`. פונקציה או טבלה חדשה לא נגישות מהדפדפן עד שנותנים להן הרשאה במפורש.
- **מגבלה יומית:** ‏`private.enforce_daily_quota` עוצר אחרי 1500 פעולות ב-24 שעות למשתמש (קוד `54000`), כדי שסקריפט לא ימלא את 500MB של התוכנית החינמית. הסכמה `private` לא חשופה ב-API.
- **סיסמאות:** לפחות 8 תווים עם אותיות וספרות, נאכף ב-Supabase Auth ונבדק גם בדפדפן (`passwordProblem` ב-`errors.js`).
- `tools/check.mjs` נכשל אם יש ב-`js/config.js` מפתח `service_role`/`secret`, אם ה-CSP לא כולל את כתובת ה-Supabase מ-`config.js` או את Trusted Types, ואם יש בקוד `innerHTML` וחבריו.

## הגדרות שנקבעו

- **יום = יום בשעון ישראל** (`Asia/Jerusalem`), גם ב-view וגם בצד הלקוח (`js/util/dates.js`). שבוע מתחיל ביום ראשון.
- **שאלה "נפתרה"** כשהתשובה **האחרונה** נכונה, ו"טעות פתוחה" כשהאחרונה שגויה. הסטטוס משקף מה יודעים עכשיו.
- **אחוז התקדמות** = פרקים שהושלמו מתוך כל הפרקים, בלי פרקי עזר (מילון, פקודות).
- **קצב:** שבועות מאז `plan_start` מול סכום השבועות של הפרקים שהושלמו, לכל מסלול (רשתות, אסמבלי).
- **שאלה אמריקאית שגויה** אומרת רק "לא נכון". לא מסמנת את התשובה הנכונה ולא פותחת הסבר, אלא אם המשתמש לוחץ על "הצג".

## XP, דרגות ומשימות (`js/data/xp.js`)

אין טבלה חדשה ואין מה לזייף: ה-XP **מחושב מחדש** בכל פעם מהנתונים שכבר נשמרים (התקדמות בשאלות ובפרקים + ימי פעילות). איפוס התקדמות מאפס גם את ה-XP.

| מקור | XP |
|---|---|
| שאלה שנפתרה בפעם הראשונה | אמריקאית 10, תיאורטית 15, תרגיל קוד 20 (סוג לא ידוע: 15). טעות מאוחרת לא מורידה. |
| פרק שהושלם | 50 (פרקי עזר: 0) |
| יום תרגול (תשובה או פרק שהושלם, בשעון ישראל) | 10 |
| משימה שבועית שהושלמה | 4 ימי תרגול: 50 · ‏15 תשובות נכונות: 40 · דיוק 70%+ על 10 תשובות ומעלה: 30 |

- המשימות נמדדות לכל שבוע (ראשון עד שבת) בנפרד, כך ששבועות קודמים נספרים באותה דרך.
- **10 דרגות:** ביט (0), בייט (150), פקטה (400), סוקט (900), נתב (1600), חומת אש (2500), שרת (3600), מנהל רשת (5000), ארכיטקט (6800), גאמא (9000). כל התוכנית שווה בערך 11,600 XP, כך שמגיעים לגאמא בערך ב-80% ממנה.
- `js/ui/xp-feed.js` משווה את ה-XP לפני ואחרי כל שינוי וכותב ליומן "‎+10 XP · שאלה נפתרה" והודעת עליית דרגה. טעינה מלאה או החלפת משתמש קובעים נקודת התחלה בשקט.
- סוג השאלה מגיע מהתוכן, ולכן `loadUserData` טוען את כל הפרקים במקביל להתקדמות (`store.content`).

## קבצים

| נתיב | תפקיד |
|---|---|
| `js/config.js` | כתובת ומפתח ציבורי של Supabase, גרסה, אזור זמן |
| `js/state.js` | store, טעינה, פעולות, אירועים |
| `js/data/stats.js` | חישובים טהורים: רצף, שבוע, קצב, התקדמות, "המשך מאיפה שעצרת" |
| `js/data/xp.js` | XP, דרגות ומשימות שבועיות (חישוב טהור) |
| `js/ui/xp-feed.js` + `xp-widgets.js` | הודעות XP ביומן; פס מקוטע, דרגה, רשימת משימות |
| `js/data/errors.js` | תרגום שגיאות לעברית |
| `js/ui/console.js` + `commands.js` | שורת הפקודה והיומן |
| `js/ui/question.js` | כרטיס שאלה (mcq / theory / code) |
| `js/ui/pixel.js` | כותרת הפיקסלים והדמות GAMMA-BOT (SVG) |
| `js/ui/code.js` | בלוק קוד: מספרי שורות, הדגשה, כפתור העתקה |
| `tools/check.mjs` | בדיקות לפני push (רץ גם ב-CI) |
| `tools/serve.mjs` | שרת פיתוח ב-localhost:8081 |
