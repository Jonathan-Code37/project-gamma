# Project Gamma

פורטל תרגול אישי ל**רשתות מחשבים** (לפי הספר "רשתות מחשבים", גרסה 4.0, של המרכז לחינוך סייבר) ול**אסמבלי x86/x64** (MASM). לי ולכמה חברים: לכל משתמש יש פורטל משלו עם התקדמות, טעויות, שאלות לחזרה ורצף ימים.

- 3 קורסים: רשתות א׳ (פרק 0 של Python שלנו, ואז פרקים 1–14 של הספר), רשתות ב׳ (15–23), אסמבלי (יחידות 0–13). כ-32 שבועות.
- בכל פרק: שאלות אמריקאיות, שאלות תיאורטיות ותרגילי קוד. הפתרון וההסבר נפתחים רק כשמבקשים.
- בלי עוזר AI ובלי עלויות API: הכל כתוב מראש.
- עיצוב של טרמינל, עברית מימין לשמאל, וקוד תמיד משמאל לימין.

---

## הרצה מקומית

צריך Node.js 20 ומעלה.

```powershell
node tools/serve.mjs
```

ואז לפתוח את http://localhost:8081.

כל עוד `js/config.js` ריק, האתר רץ ב**מצב הדגמה**: נכנסים עם שם משתמש בלבד, וההתקדמות נשמרת רק בדפדפן. בשורת הפקודה של האתר, `demo seed` ממלא היסטוריה לדוגמה כדי לראות את הדאשבורד מלא.

לפני כל דחיפה ל-GitHub:

```powershell
node tools/check.mjs
```

הבודק עובר על הקטלוג, על כל קובץ שאלות (עם אותו מפרש שהאתר משתמש בו), על תחביר ה-JS, על BOM ועל מפתחות סודיים. ‏GitHub Actions מריץ אותו על כל push.

---

## חיבור ל-Supabase (פעם אחת)

השמות בלוח הבקרה של Supabase משתנים מדי פעם. אם משהו לא תואם בדיוק, חפש את השם הקרוב.

1. **פרויקט חדש** ב-[supabase.com](https://supabase.com) (חינם). אזור: **Central EU (Frankfurt)**, הכי קרוב לישראל.
2. **SQL Editor → New query**: הדבק את כל `supabase/schema.sql` ולחץ Run. הקובץ בטוח להרצה חוזרת.
3. **מי מורשה להירשם:** באותו SQL Editor הרץ (עם המיילים האמיתיים, באותיות קטנות):
   ```sql
   insert into public.allowed_emails (email, note) values
     ('you@example.com', 'owner'),
     ('friend@example.com', 'friend')
   on conflict (email) do nothing;
   ```
   אל תכתוב מיילים אמיתיים בתוך `schema.sql`: הריפו ציבורי.

   **להרחיק מישהו:** `delete from public.allowed_emails where email = '...';`. זה תופס מיד, גם אם הוא מחובר באותו רגע: הוא לא רואה כלום וכל שמירה נכשלת. הנתונים שלו נשארים מוסתרים, ואם תחזיר את המייל לרשימה הכל חוזר. כדי למחוק אותו לצמיתות, מחק גם את המשתמש ב-Authentication → Users.

   **פאנל ניהול (`#/admin`):** אחרי שנרשמת לאתר, הרץ פעם אחת (עם המייל שלך):
   ```sql
   insert into private.admins (user_id)
     select id from auth.users where lower(email) = 'you@example.com'
   on conflict (user_id) do nothing;
   ```
   מעכשיו יש לך בתפריט "ניהול": רשימת כל המשתמשים, פעילות אחרונה, הרחקה, החזרה והזמנת מיילים חדשים. מי שלא ב-`private.admins` לא רואה את המסך, וכל פעולה נבדקת שוב בשרת.
4. **Authentication → Providers → Email:**
   - כבה את **Confirm email**. שירות המייל המובנה של Supabase שולח רק לחברי הצוות של הפרויקט, ולכן חברים לא יקבלו מייל אישור. ההגנה על ההרשמה היא רשימת המורשים.
   - קבע אורך סיסמה מינימלי של 8, וב-**Password Requirements** בחר **Letters and digits** (האתר בודק את אותו כלל לפני השליחה).
5. **Authentication → URL Configuration:**
   - Site URL: `https://jonathan-code37.github.io/project-gamma/`
   - Redirect URLs: `http://localhost:8081/**` וגם `https://jonathan-code37.github.io/project-gamma/**`
6. **Project Settings → API Keys:** העתק את ה-**Project URL** ואת המפתח הציבורי (**anon** / **publishable**) לתוך `js/config.js`.
   **לעולם לא** את ה-`service_role` / `secret`: הוא עוקף את כל ההגנות. ‏`tools/check.mjs` עוצר אם הוא מופיע שם.
7. ב-`index.html`, בתוך ה-CSP, ב-`connect-src` צריכה להופיע הכתובת המדויקת של הפרויקט (למשל `https://abcdxyz.supabase.co`), אותה כתובת כמו ב-`js/config.js`. אם מחליפים פרויקט, מחליפים בשני המקומות.
8. בדיקה: הירשם מהאתר עם מייל מהרשימה. מייל שלא ברשימה יקבל "המייל הזה לא ברשימת המורשים".

**החשבון שלך ב-Supabase וב-GitHub** הוא המפתח הראשי: מי שנכנס אליו עוקף את כל ההגנות. הפעל בשניהם אימות דו-שלבי (MFA).

**איפוס סיסמה** עובד דרך מייל. בלי שרת מייל משלך (Custom SMTP), Supabase שולח רק לחברי הצוות של הפרויקט. אם חבר שוכח סיסמה, אפשר לאפס לו ידנית ב-Authentication → Users.

> **שים לב:** פרויקט חינמי שאף אחד לא נכנס אליו כשבוע מושהה. מחזירים אותו בלחיצה בלוח הבקרה, והנתונים נשמרים.

---

## פרסום ב-GitHub Pages

1. ריפו ציבורי בשם `project-gamma`, עם כל הקבצים האלה בשורש.
2. **Settings → Pages → Build and deployment → Deploy from a branch** → `main` / `(root)`.
3. אחרי דקה-שתיים האתר עולה ב-`https://jonathan-code37.github.io/project-gamma/`.

הקובץ `.nojekyll` חשוב: בלעדיו GitHub ימיר את קבצי השאלות (`.md`) ל-HTML והאתר לא ימצא אותם.

---

## הוספת תוכן

כל פרק הוא קובץ אחד: `content/<course>/<chapter>.md`. הפורמט המלא נמצא ב-[docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md). בקיצור:

````markdown
## net-03.q04 · code · 2
נוסח השאלה…

### קוד התחלה
```python
...
```

### פתרון
...

### הסבר
...
````

מזהה של שאלה (`net-03.q04`) הוא קבוע: ההתקדמות של כולם שמורה לפיו. לא ממספרים מחדש.

---

## מבנה

```
index.html            נקודת הכניסה (CSP בתוך meta)
css/                  tokens · base · components · screens · arcade (שכבת העיצוב, נטענת אחרונה)
js/                   main · router · state · config
  data/               supabase-backend · local-backend · stats · errors
  content/            parse (משותף לדפדפן ול-Node) · loader · catalog-index
  ui/                 shell · console · commands · pixel · question · richtext · code · widgets · dialogs
  views/              home · dashboard · courses · chapter · review · settings · admin
content/              catalog.js + net-a/ net-b/ asm/
supabase/schema.sql   טבלאות, RLS, פונקציות, טריגרים
tools/                check.mjs · serve.mjs
docs/                 ARCHITECTURE.md · CONTENT-GUIDE.md
vendor/               supabase-js 2.120.0 · גופני IBM Plex · Press Start 2P
```

הסבר מלא על הארכיטקטורה והאבטחה: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## רישיונות

- הקוד והשאלות: של Project Gamma.
- `vendor/supabase.js`: ‏MIT (ראה `vendor/supabase-js.LICENSE.txt`).
- גופני IBM Plex: ‏SIL Open Font License 1.1 (ראה `vendor/fonts/OFL-IBM-Plex.txt`).
- גופן Press Start 2P ‏(5.3.0, ‏@fontsource): ‏SIL Open Font License 1.1 (ראה `vendor/fonts/OFL-Press-Start-2P.txt`).
- הספר "רשתות מחשבים" שייך למרכז לחינוך סייבר. **הוא לא נמצא בריפו**, ונלקחו ממנו רק שמות פרקים ונושאים.
