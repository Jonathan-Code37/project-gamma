# net-04 · שכבת האפליקציה

פרק 4 בספר (עמ׳ 92–135): עולים לשכבה העליונה, השכבה שבה התוכנות עצמן מדברות. הפרק עוסק בשלושה פרוטוקולים: **HTTP** (גלישה), **DNS** (תרגום שמות לכתובות IP) ו-**SMTP** (שליחת מייל). העבודה העיקרית בפרק היא **שרת HTTP שאתם כותבים בעצמכם**, צעד אחרי צעד, עד שהוא מגיש את אתר הבדיקה של הספר.

**סדר העבודה המומלץ:** שאלות 1–6 הן הבסיס של HTTP. שאלות 7, 8, 9, 12 ו-13 בונות את השרת, וכל אחת משתמשת בקובץ של השאלה הקודמת, אז שמרו את כולם באותה תיקייה. אחר כך לקוח (14), Cache ו-Cookies (15–16), DNS (17–21) ו-SMTP (22–23).

#### בקשת HTTP

```http
GET /index.html HTTP/1.1
Host: 127.0.0.1:8080
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) ...
Accept-Language: he,en;q=0.9

```

**שורת הבקשה:** שיטה (`GET`), המשאב המבוקש (`/index.html`) וגרסת הפרוטוקול, מופרדים ברווח בודד. אחריה באים **Headers**, אחד בכל שורה בצורה `Name: value`, ובסוף **שורה ריקה**. כל שורה מסתיימת ב-`\r\n`, אז סוף ה-Headers נראה בבתים כך: `\r\n\r\n`. בבקשת GET אין גוף.

#### תשובת HTTP

```http
HTTP/1.0 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 13

<h1>home</h1>
```

**שורת התגובה:** גרסה, קוד מצב וטקסט קצר. אחריה Headers, שורה ריקה, ואז **הגוף (Body)**: התוכן עצמו. ‏`Content-Length` אומר כמה **בתים** יש בגוף, וכך הצד השני יודע איפה ההודעה נגמרת.

| קוד | משמעות | מתי |
|---|---|---|
| `200 OK` | הכל תקין | הנה המשאב |
| `302 Found` | עבר זמנית | חייב לבוא עם `Location: /new.html`, ואז הדפדפן מבקש את הכתובת החדשה לבד |
| `304 Not Modified` | לא השתנה | תשובה לבקשה מותנית (Cache, שאלה 15). בלי גוף |
| `400 Bad Request` | הבקשה לא תקינה | למשל שורת בקשה שבורה או פרמטר חסר |
| `403 Forbidden` | אסור | המשאב קיים, אבל לא בשבילך |
| `404 Not Found` | לא נמצא | אין משאב כזה |
| `500 Internal Server Error` | השרת נכשל | באג או תקלה **בצד השרת** |

הכלל: 2xx הצלחה, 3xx "לך למקום אחר", 4xx טעות של הלקוח, 5xx טעות של השרת. (בספר כתוב `302 Moved Temporarily`, השם הישן מ-HTTP/1.0. זה אותו קוד.)

| Header | בבקשה / בתשובה | מה הוא אומר |
|---|---|---|
| `Host` | בקשה | לאיזה אתר הבקשה. בשרת אחד יכולים לשבת הרבה אתרים (שאלה 19) |
| `User-Agent` | בקשה | איזו תוכנה שולחת: דפדפן, curl, הסקריפט שלך |
| `Content-Type` | שניהם | סוג התוכן בגוף: `text/html`, ‏`image/jpeg` ועוד |
| `Content-Length` | שניהם | אורך הגוף בבתים |
| `Location` | תשובה | לאן לעבור (עם 3xx) |
| `Last-Modified` / `If-Modified-Since` | תשובה / בקשה | מנגנון ה-Cache (שאלה 15) |
| `Set-Cookie` / `Cookie` | תשובה / בקשה | מנגנון ה-Cookies (שאלה 16) |

#### מבנה של URL

`http://www.site.com:8080/docs/a.html?q=tel+aviv&n=1`

| חלק | בדוגמה | הערה |
|---|---|---|
| סכמה (scheme) | `http` | הפרוטוקול |
| שרת (host) | `www.site.com` | עובר ב-DNS לכתובת IP, ונשלח גם ב-Header ‏`Host` |
| פורט | `8080` | אם לא כתוב: 80 ל-`http`, ‏443 ל-`https` |
| נתיב (path) | `/docs/a.html` | זה מה שמופיע בשורת הבקשה |
| פרמטרים (query) | `q=tel+aviv&n=1` | אחרי `?`, זוגות `name=value` מופרדים ב-`&` |

השרת מתרגם נתיב לקובץ לפי **תיקיית השורש** (root directory) שלו. אם השורש הוא `C:\webroot`, הבקשה `GET /docs/a.html` מחפשת את `C:\webroot\docs\a.html`.

#### HTTPS והסנפות

כמעט כל האתרים היום עובדים ב-HTTPS, ושם התוכן מוצפן: ב-Wireshark רואים רק TLS. דפדפנים חדשים גם **מנסים קודם HTTPS** כשכותבים `http://`. בדקנו את זה בהסנפה: Edge פתח חיבור לפורט 443 לפני ה-HTTP. לכן לתרגילי ההסנפה בפרק:

- **השרת שלכם על `127.0.0.1`** תמיד עובד ב-HTTP רגיל. מסניפים אותו על ממשק ה-loopback (ראו פרק 3).
- **`curl.exe`**, שמגיע עם Windows, שולח בדיוק את מה שמבקשים ממנו: `curl.exe -v http://info.cern.ch/` מראה את הבקשה (שורות `>`) ואת התשובה (שורות `<`). ב-PowerShell כותבים `curl.exe` עם הסיומת, כי `curl` לבד הוא שם אחר לפקודה `Invoke-WebRequest`.

#### DNS

DNS מתרגם שם כמו `www.google.com` לכתובת IP. השמות בנויים בהיררכיה מימין לשמאל: השורש (`.`), אחריו `com`, אחריו `google`, ובסוף השרת `www`. השם המלא הוא בעצם `www.google.com.`, עם נקודה בסוף. כל אזור (Zone) מנוהל בנפרד: השרתים של `google.com` מכירים רק את השמות שתחתיהם.

| סוג רשומה | מה היא נותנת |
|---|---|
| `A` | כתובת IPv4 של השם |
| `AAAA` | כתובת IPv6 |
| `CNAME` | "השם הזה הוא בעצם שם אחר" (כינוי) |
| `NS` | איזה שרת DNS אחראי על האזור |
| `PTR` | הכיוון ההפוך: מכתובת IP לשם |
| `MX` | שרת הדואר של הדומיין |

| פקודה | מה היא עושה |
|---|---|
| `nslookup www.google.com` | שואלת את שרת ה-DNS שלך (A וגם AAAA) |
| `nslookup -type=NS google.com` | סוג רשומה מסוים |
| `nslookup 8.8.8.8` | שאילתת PTR: מה השם של הכתובת |
| `nslookup www.google.com 8.8.8.8` | שואלת שרת DNS מסוים במקום שלך |

> בספר, בדוגמאות קוד של Base64 (עמ׳ 133) ובתרגיל 4.18, יש קוד של Python 2 ושל Internet Explorer. בפרק הזה הכל ב-Python 3, והתרגיל של שרת ה-DNS (שאלה 21) נבדק ב-`nslookup` בלי לשנות שום הגדרה במחשב.

## net-04.q01 · mcq · 1
מה אומר קוד התגובה `404` ב-HTTP?

- [ ] השרת קרס
- [x] המשאב שביקשת לא נמצא
- [ ] צריך להתחבר כדי לגשת למשאב
- [ ] הבקשה הופנתה לכתובת אחרת

### הסבר
קודים שמתחילים ב-4 אומרים "טעות של הלקוח": ביקשת משהו שלא קיים או שאסור לך. `404 Not Found` הוא הנפוץ שבהם. קריסה של השרת היא `500` (קודי 5xx הם שגיאות של השרת), צורך להתחבר הוא `401` או `403`, והפניה לכתובת אחרת היא `301` או `302`.

## net-04.q02 · code · 2
כתוב פונקציה `parse_request_line(line)` שמקבלת את השורה הראשונה של בקשת HTTP, ומחזירה tuple של `(method, path, params)`. ‏`params` הוא מילון של פרמטרי ה-GET.

### קוד התחלה
```python title=parse_request.py
def parse_request_line(line):
    """'GET /calc?a=3&b=4 HTTP/1.1' -> ('GET', '/calc', {'a': '3', 'b': '4'})"""
    # TODO
    pass


print(parse_request_line("GET /calc?a=3&b=4 HTTP/1.1"))
print(parse_request_line("GET /index.html HTTP/1.1"))
```

### רמז
השורה בנויה משלושה חלקים שמופרדים ברווח. הפרמטרים נמצאים אחרי `?`, ביניהם יש `&`, ובכל אחד יש `=`.

### פתרון
```python title=parse_request.py
def parse_request_line(line):
    method, target, version = line.split(" ")
    if "?" in target:
        path, query = target.split("?", 1)
    else:
        path, query = target, ""

    params = {}
    for pair in query.split("&"):
        if "=" in pair:
            key, value = pair.split("=", 1)
            params[key] = value
    return method, path, params


print(parse_request_line("GET /calc?a=3&b=4 HTTP/1.1"))
print(parse_request_line("GET /index.html HTTP/1.1"))
```

### פלט צפוי
```text
('GET', '/calc', {'a': '3', 'b': '4'})
('GET', '/index.html', {})
```

### הסבר
`split("?", 1)` עם המספר 1 מפצל רק בפעם הראשונה, אז `?` נוסף בתוך הערך לא ישבור את הקוד. שרת אמיתי צריך גם לפענח קידוד URL: רווח מגיע כ-`%20` או כ-`+` (שאלה 11). בפייתון יש לזה `urllib.parse.unquote_plus`, ובשאלה 12 נשתמש בה.

## net-04.q03 · theory · 2
מה ההבדל בין GET ל-POST? ולמה לא שולחים סיסמה בפרמטרים של GET?

### פתרון
- **GET** שולח את הפרמטרים בתוך הכתובת (`/login?user=dan&pass=1234`). הבקשה אמורה רק **לקרוא** מידע.
- **POST** שולח את הנתונים בגוף הבקשה (Body), אחרי ה-Headers. משתמשים בו כדי **לשלוח** מידע לשרת: טפסים, העלאות.

סיסמה בתוך הכתובת נחשפת בהרבה מקומות: בהיסטוריית הדפדפן, בלוגים של השרת ושל כל Proxy בדרך, בכותרת `Referer` שנשלחת לאתרים אחרים, ובצילומי מסך.

### הסבר
מלכודת נפוצה: POST **לא** מצפין כלום. בלי HTTPS גם גוף ה-POST עובר גלוי ברשת, ורואים אותו ב-Wireshark. ההבדל הוא איפה המידע נשמר ונחשף **מחוץ** לרשת. את ההגנה ברשת עצמה נותן TLS, וזה הנושא של חלק ב׳.

## net-04.q04 · mcq · 1
שרת קורא בקשת HTTP מה-Socket. איך הוא יודע שה-Headers נגמרו?

- [ ] כשמגיעה השורה `Content-Length`
- [x] כשמגיעה שורה ריקה: הבתים `\r\n\r\n`
- [ ] כשהלקוח סוגר את החיבור
- [ ] כשמגיע `\n` בפעם הראשונה

### הסבר
כל שורה מסתיימת ב-`\r\n`, ואחרי ה-Header האחרון באה שורה ריקה. לכן הרצף `\r\n\r\n` מסמן את סוף ה-Headers. זה הדבר שהשרת מחפש בלולאת ה-`recv` (שאלה 9).

`Content-Length` הוא Header רגיל, הוא יכול להופיע בכל מקום ברשימה, ואחריו עוד יש Headers. הוא אומר כמה בתים יש **בגוף**, אחרי השורה הריקה.

הלקוח **לא** סוגר את החיבור אחרי הבקשה: הוא מחכה לתשובה באותו חיבור. שרת שמחכה לסגירה ייתקע.

`\n` ראשון מגיע כבר בסוף שורת הבקשה, הרבה לפני סוף ה-Headers.

## net-04.q05 · theory · 2
**תרגיל מעשי** (תרגילים 4.1 ו-4.2 בספר). פתחו Wireshark עם המסנן `http` והסניפו על ממשק הרשת הרגיל. בחלון cmd הריצו:

```shell
curl.exe -v http://info.cern.ch/hypertext/WWW/TheProject.html
curl.exe -v http://info.cern.ch/blabla.txt
```

1. מה שורת הבקשה ומה שורת התגובה בכל אחת משתי הבקשות?
2. מה ה-`Content-Type` בכל תשובה? מה מפתיע בתשובה השנייה?
3. מצאו ב-Wireshark את ה-Header ‏`Host`. למה הוא נחוץ, אם כבר התחברנו לכתובת ה-IP של השרת?
4. נסו לפתוח את הכתובת הראשונה בדפדפן במקום ב-curl. אם ב-Wireshark לא מופיעה אף שורת HTTP, מה קרה?

### רמז
ב-curl, שורות שמתחילות ב-`>` הן מה שנשלח, ושורות שמתחילות ב-`<` הן מה שהתקבל. ב-Wireshark: קליק ימני על פקטת ה-HTTP ← Follow ← TCP Stream מציג את כל השיחה כטקסט.

### פתרון
1. בקשה ראשונה: `GET /hypertext/WWW/TheProject.html HTTP/1.1`, תגובה: `HTTP/1.1 200 OK`. בקשה שנייה: `GET /blabla.txt HTTP/1.1`, תגובה: `HTTP/1.1 404 Not Found`.
2. בראשונה `Content-Type: text/html`: הדף הוא HTML. בשנייה `text/html; charset=iso-8859-1`, למרות שביקשנו קובץ `.txt`. ה-Content-Type מתאר את **מה שנשלח בפועל**, לא את מה שביקשנו: השרת לא מצא את הקובץ, ושלח במקומו דף שגיאה קטן ב-HTML. (בדקנו את שתי הבקשות בדצמבר 2026. בדף הראשון יש גם `Last-Modified: Thu, 03 Dec 1992`: זה אחד מדפי האינטרנט הראשונים בעולם.)
3. בכתובת IP אחת יכולים לשבת הרבה אתרים. ‏`Host` אומר לשרת לאיזה מהם הבקשה. ב-HTTP/1.1 הוא חובה.
4. הדפדפן ניסה קודם HTTPS, והתעבורה הייתה מוצפנת (TLS לפורט 443), אז המסנן `http` לא תפס אותה. curl לא עושה את זה: הוא שולח בדיוק את מה שכתבתם.

### הסבר
בספר מופיעה תגובה עם `text/plain`. השרת של CERN החליף מאז הגדרות, ובדיוק בגלל זה כדאי לבדוק בעצמכם ולא לסמוך על צילום מסך. שימו לב גם ל-`Content-Length: 2217` בתשובה הראשונה, ובדקו ב-Wireshark שהגוף באמת באורך הזה.

## net-04.q06 · mcq · 1
תיקיית השורש של שרת היא `C:\site`. מגיעה הבקשה `GET /imgs/cats/tom.jpg?size=small HTTP/1.1`. איזה קובץ השרת צריך לשלוח?

- [x] `C:\site\imgs\cats\tom.jpg`
- [ ] `C:\site\imgs\cats\tom.jpg?size=small`
- [ ] `C:\imgs\cats\tom.jpg`
- [ ] `C:\site\tom.jpg`

### הסבר
את הנתיב מחברים לתיקיית השורש, ואת הפרמטרים (כל מה שאחרי `?`) מורידים לפני שמחפשים את הקובץ. הם קלט לשרת, לא חלק משם הקובץ.

עם `?size=small` לא יימצא שום קובץ, וזו טעות קלאסית בשרת הראשון שכותבים.

`C:\imgs\...` מתעלם מתיקיית השורש. זה מסוכן: אם השרת מחפש מהשורש של הכונן, כל קובץ במחשב חשוף.

`C:\site\tom.jpg` מתעלם מהתיקיות שבנתיב. ה-URL שומר על המבנה של התיקיות, רק עם `/` במקום `\`.

## net-04.q07 · code · 2
התחלת השרת. כתוב `build_response(status, body=b"", content_type=None, headers=None)` שמחזירה תשובת HTTP שלמה, כ-bytes:

1. שורת תגובה בגרסה `HTTP/1.0`, עם הטקסט מתוך `REASONS`.
2. תמיד `Content-Length`, ואם יש, גם `Content-Type`, ואחריהם ה-Headers מהמילון `headers`.
3. שורה ריקה, ואחריה הגוף. ‏`body` יכול להגיע כ-`str` (ואז מקודדים ב-UTF-8) או כ-`bytes`.

### קוד התחלה
```python title=http_response.py
REASONS = {200: "OK", 302: "Found", 400: "Bad Request", 403: "Forbidden",
           404: "Not Found", 500: "Internal Server Error"}


def build_response(status, body=b"", content_type=None, headers=None):
    # TODO
    pass


if __name__ == "__main__":
    print(build_response(200, "hello", "text/plain; charset=utf-8"))
    print(build_response(200, "café ☕", "text/plain; charset=utf-8"))
    print(build_response(404))
    print(build_response(302, headers={"Location": "/page2.html"}))
    print(len("café ☕"), len("café ☕".encode("utf-8")))
```

### רמז
בנה רשימה של שורות, חבר אותן עם `"\r\n".join(...)`, הוסף `"\r\n\r\n"` בסוף, וקודד. את הגוף מחברים **אחרי** הקידוד, כי הוא כבר bytes.

### רמז
`Content-Length` הוא מספר **הבתים**. חשב אותו אחרי שהגוף הפך ל-bytes, לא לפני.

### פתרון
```python title=http_response.py
REASONS = {200: "OK", 302: "Found", 400: "Bad Request", 403: "Forbidden",
           404: "Not Found", 500: "Internal Server Error"}


def build_response(status, body=b"", content_type=None, headers=None):
    if isinstance(body, str):
        body = body.encode("utf-8")
    lines = [f"HTTP/1.0 {status} {REASONS[status]}",
             f"Content-Length: {len(body)}"]
    if content_type:
        lines.append(f"Content-Type: {content_type}")
    for name, value in (headers or {}).items():
        lines.append(f"{name}: {value}")
    head = "\r\n".join(lines) + "\r\n\r\n"
    return head.encode("ascii") + body


if __name__ == "__main__":
    print(build_response(200, "hello", "text/plain; charset=utf-8"))
    print(build_response(200, "café ☕", "text/plain; charset=utf-8"))
    print(build_response(404))
    print(build_response(302, headers={"Location": "/page2.html"}))
    print(len("café ☕"), len("café ☕".encode("utf-8")))
```

### פלט צפוי
```text
b'HTTP/1.0 200 OK\r\nContent-Length: 5\r\nContent-Type: text/plain; charset=utf-8\r\n\r\nhello'
b'HTTP/1.0 200 OK\r\nContent-Length: 9\r\nContent-Type: text/plain; charset=utf-8\r\n\r\ncaf\xc3\xa9 \xe2\x98\x95'
b'HTTP/1.0 404 Not Found\r\nContent-Length: 0\r\n\r\n'
b'HTTP/1.0 302 Found\r\nContent-Length: 0\r\nLocation: /page2.html\r\n\r\n'
6 9
```

### הסבר
**המלכודת של האורך.** ל-`"café ☕"` יש 6 תווים, אבל 9 בתים: `é` תופס 2 בתים ב-UTF-8, ו-☕ תופס 3. עם `len` על המחרוזת, הדפדפן יקבל `Content-Length: 6`, יקרא 6 בתים, ויחתוך את הסוף. גם בעברית: כל אות היא 2 בתים.

**למה `charset=utf-8`.** בלי זה הדפדפן מנחש את הקידוד, ועברית יוצאת ג׳יבריש.

**למה `HTTP/1.0`.** ב-1.0, אחרי כל תשובה החיבור נסגר, וזה מה שהשרת שלנו עושה. ב-1.1 ברירת המחדל היא להשאיר את החיבור פתוח לבקשה הבאה, ואז הדפדפן יחכה לעוד תשובות באותו חיבור.

**302 בלי `Location`** לא שווה כלום: הדפדפן לא יודע לאן לעבור.

## net-04.q08 · code · 3
**הלב של השרת** (תרגיל 4.4 בספר, שלבים 3–10). כתוב `handle_request(raw, root)`: מקבלת את הבתים של בקשה ואת תיקיית השורש, ומחזירה את התשובה (בעזרת `build_response` משאלה 7). בלי Sockets: פונקציה רגילה, שקל לבדוק.

1. שורת בקשה שבורה (לא שלושה חלקים, או נתיב שלא מתחיל ב-`/`, או גרסה שלא מתחילה ב-`HTTP/`): ‏400.
2. כל שיטה חוץ מ-GET: ‏500, כמו בספר.
3. מורידים את הפרמטרים (`?...`) ומפענחים קידוד URL (`%20` ← רווח). ‏`/` הופך ל-`/index.html`.
4. נתיב שב-`MOVED`: ‏302 עם `Location`. נתיב שב-`FORBIDDEN`: ‏403.
5. **אסור לצאת מתיקיית השורש.** בקשה כמו `/../passwords.txt` מקבלת 403.
6. קובץ שלא קיים: ‏404. קובץ שקיים: ‏200, עם `Content-Type` לפי הסיומת (מתוך `CONTENT_TYPES`).

### קוד התחלה
```python title=http_logic.py
import os
from urllib.parse import unquote
from http_response import build_response

CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".css": "text/css",
    ".js": "text/javascript; charset=utf-8",
    ".jpg": "image/jpeg",
    ".gif": "image/gif",
    ".png": "image/png",
    ".ico": "image/x-icon",
}
FORBIDDEN = {"/secret.txt"}
MOVED = {"/page1.html": "/page2.html"}


def parse_request_line(raw):
    """b'GET /a.html HTTP/1.1\\r\\n...' -> ('GET', '/a.html'), or None if it is not a request line."""
    # TODO
    pass


def handle_request(raw, root):
    # TODO
    pass


if __name__ == "__main__":
    import tempfile

    def show(raw):
        response = handle_request(raw, ROOT)
        head, _, body = response.partition(b"\r\n\r\n")
        status, *headers = head.decode().split("\r\n")
        first = raw.split(b"\r\n")[0].decode()
        extra = " | ".join(h for h in headers if not h.startswith("Content-Length"))
        print(f"{first:34} -> {status[9:]:25} {len(body):>3} bytes  {extra}".rstrip())

    with tempfile.TemporaryDirectory() as tmp:
        ROOT = os.path.join(tmp, "webroot")
        os.makedirs(os.path.join(ROOT, "css"))
        files = {"index.html": b"<h1>home</h1>", "css/style.css": b"h1 {color: red}",
                 "page2.html": b"<p>moved here</p>", "secret.txt": b"top secret",
                 "my notes.txt": b"spaces in the name", "photo.jpg": b"\xff\xd8\xff\xe0" + b"0" * 96}
        for name, data in files.items():
            with open(os.path.join(ROOT, name), "wb") as f:
                f.write(data)
        with open(os.path.join(tmp, "passwords.txt"), "wb") as f:
            f.write(b"outside the root")

        show(b"GET / HTTP/1.1\r\nHost: x\r\n\r\n")
        show(b"GET /css/style.css HTTP/1.1\r\n\r\n")
        show(b"GET /photo.jpg?size=big HTTP/1.1\r\n\r\n")
        show(b"GET /my%20notes.txt HTTP/1.1\r\n\r\n")
        show(b"GET /nothing.html HTTP/1.1\r\n\r\n")
        show(b"GET /secret.txt HTTP/1.1\r\n\r\n")
        show(b"GET /page1.html HTTP/1.1\r\n\r\n")
        show(b"GET /../passwords.txt HTTP/1.1\r\n\r\n")
        show(b"GET /%2e%2e/passwords.txt HTTP/1.1\r\n\r\n")
        show(b"GET /C:/Windows/win.ini HTTP/1.1\r\n\r\n")
        show(b"POST /index.html HTTP/1.1\r\n\r\n")
        show(b"hello server\r\n\r\n")
```

### רמז
סדר הבדיקות חשוב: קודם שורת הבקשה, אחר כך השיטה, אחר כך הנתיב (הורדת `?` ופענוח), ורק בסוף הדיסק. ‏`target.split("?", 1)[0]` נותן את הנתיב בלי הפרמטרים.

### רמז
`os.path.join(root, path.lstrip("/"))` מחבר את הנתיב לשורש. אחרי זה `os.path.abspath` "מקפל" את ה-`..`. אם התוצאה לא מתחילה ב-`root + os.sep`, הבקשה ניסתה לצאת מהשורש.

### רמז
את הקובץ פותחים ב-`"rb"`: תמונה היא לא טקסט, ו-`build_response` מקבלת bytes כמו שהם.

### פתרון
```python title=http_logic.py
import os
from urllib.parse import unquote
from http_response import build_response

CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".css": "text/css",
    ".js": "text/javascript; charset=utf-8",
    ".jpg": "image/jpeg",
    ".gif": "image/gif",
    ".png": "image/png",
    ".ico": "image/x-icon",
}
FORBIDDEN = {"/secret.txt"}
MOVED = {"/page1.html": "/page2.html"}


def parse_request_line(raw):
    """b'GET /a.html HTTP/1.1\\r\\n...' -> ('GET', '/a.html'), or None if it is not a request line."""
    first = raw.split(b"\r\n", 1)[0].decode("ascii", errors="replace")
    parts = first.split(" ")
    if len(parts) != 3 or not parts[1].startswith("/") or not parts[2].startswith("HTTP/"):
        return None
    return parts[0], parts[1]


def handle_request(raw, root):
    request = parse_request_line(raw)
    if request is None:
        return build_response(400, "400 Bad Request")
    method, target = request
    if method != "GET":
        return build_response(500, "500 only GET is supported")

    path = unquote(target.split("?", 1)[0])
    if path == "/":
        path = "/index.html"
    if path in MOVED:
        return build_response(302, headers={"Location": MOVED[path]})
    if path in FORBIDDEN:
        return build_response(403, "403 Forbidden")

    root = os.path.abspath(root)
    full = os.path.abspath(os.path.join(root, path.lstrip("/")))
    if not full.startswith(root + os.sep):
        return build_response(403, "403 Forbidden")
    if not os.path.isfile(full):
        return build_response(404, "404 Not Found")

    with open(full, "rb") as f:
        body = f.read()
    ext = os.path.splitext(full)[1].lower()
    return build_response(200, body, CONTENT_TYPES.get(ext, "application/octet-stream"))


if __name__ == "__main__":
    import tempfile

    def show(raw):
        response = handle_request(raw, ROOT)
        head, _, body = response.partition(b"\r\n\r\n")
        status, *headers = head.decode().split("\r\n")
        first = raw.split(b"\r\n")[0].decode()
        extra = " | ".join(h for h in headers if not h.startswith("Content-Length"))
        print(f"{first:34} -> {status[9:]:25} {len(body):>3} bytes  {extra}".rstrip())

    with tempfile.TemporaryDirectory() as tmp:
        ROOT = os.path.join(tmp, "webroot")
        os.makedirs(os.path.join(ROOT, "css"))
        files = {"index.html": b"<h1>home</h1>", "css/style.css": b"h1 {color: red}",
                 "page2.html": b"<p>moved here</p>", "secret.txt": b"top secret",
                 "my notes.txt": b"spaces in the name", "photo.jpg": b"\xff\xd8\xff\xe0" + b"0" * 96}
        for name, data in files.items():
            with open(os.path.join(ROOT, name), "wb") as f:
                f.write(data)
        with open(os.path.join(tmp, "passwords.txt"), "wb") as f:
            f.write(b"outside the root")

        show(b"GET / HTTP/1.1\r\nHost: x\r\n\r\n")
        show(b"GET /css/style.css HTTP/1.1\r\n\r\n")
        show(b"GET /photo.jpg?size=big HTTP/1.1\r\n\r\n")
        show(b"GET /my%20notes.txt HTTP/1.1\r\n\r\n")
        show(b"GET /nothing.html HTTP/1.1\r\n\r\n")
        show(b"GET /secret.txt HTTP/1.1\r\n\r\n")
        show(b"GET /page1.html HTTP/1.1\r\n\r\n")
        show(b"GET /../passwords.txt HTTP/1.1\r\n\r\n")
        show(b"GET /%2e%2e/passwords.txt HTTP/1.1\r\n\r\n")
        show(b"GET /C:/Windows/win.ini HTTP/1.1\r\n\r\n")
        show(b"POST /index.html HTTP/1.1\r\n\r\n")
        show(b"hello server\r\n\r\n")
```

### פלט צפוי
```text
GET / HTTP/1.1                     -> 200 OK                     13 bytes  Content-Type: text/html; charset=utf-8
GET /css/style.css HTTP/1.1        -> 200 OK                     15 bytes  Content-Type: text/css
GET /photo.jpg?size=big HTTP/1.1   -> 200 OK                    100 bytes  Content-Type: image/jpeg
GET /my%20notes.txt HTTP/1.1       -> 200 OK                     18 bytes  Content-Type: text/plain; charset=utf-8
GET /nothing.html HTTP/1.1         -> 404 Not Found              13 bytes
GET /secret.txt HTTP/1.1           -> 403 Forbidden              13 bytes
GET /page1.html HTTP/1.1           -> 302 Found                   0 bytes  Location: /page2.html
GET /../passwords.txt HTTP/1.1     -> 403 Forbidden              13 bytes
GET /%2e%2e/passwords.txt HTTP/1.1 -> 403 Forbidden              13 bytes
GET /C:/Windows/win.ini HTTP/1.1   -> 403 Forbidden              13 bytes
POST /index.html HTTP/1.1          -> 500 Internal Server Error  25 bytes
hello server                       -> 400 Bad Request            15 bytes
```

### הסבר
**Path Traversal.** שלוש הבקשות של 403 בסוף הן התקפה אמיתית ונפוצה: לצאת מתיקיית השורש ולקרוא קבצים אחרים במחשב. ‏`%2e%2e` הוא `..` מקודד, ולכן בודקים **אחרי** הפענוח. ‏`/C:/Windows/win.ini` הוא מלכודת של Windows: כש-`os.path.join` מקבל נתיב עם אות כונן, הוא **זורק** את השורש ומחזיר את הנתיב השני כמו שהוא. דפדפן אף פעם לא ישלח `..` (הוא מקפל אותו לפני השליחה), אבל תוקף לא משתמש בדפדפן: הוא שולח בתים ישר ל-Socket, בדיוק כמו בשאלה הזו.

**למה `startswith(root + os.sep)` ולא רק `startswith(root)`.** אם השורש הוא `C:\site`, הנתיב `C:\site2\x.txt` מתחיל ב-`C:\site` אבל נמצא מחוץ לו.

**400 מול 500.** הספר מבקש 500 לכל בקשה שהשרת לא מבין. בפועל, 500 אומר "השרת נכשל", ובקשה שבורה היא אשמת הלקוח, כלומר 400. שמרנו 500 לשיטה שהשרת לא תומך בה, כמו בספר. בשרתים אמיתיים זה 405 או 501.

**`application/octet-stream`.** זה ה-Content-Type של "סתם בתים": הדפדפן יציע להוריד את הקובץ במקום להציג אותו.

## net-04.q09 · code · 3
עכשיו עוטפים את `handle_request` בשרת אמיתי (תרגיל 4.4, שלבים 1–2, והטיפ על `SOCKET_TIMEOUT`):

1. `serve(root, host, port)`: מאזין, ובלולאה אינסופית מקבל לקוח, עונה לו, וסוגר את החיבור.
2. `recv_request(client)`: קוראת עד שמגיע `\r\n\r\n` (או עד שהלקוח סוגר).
3. לכל לקוח יש `SOCKET_TIMEOUT` שניות. לקוח שלא שולח כלום לא תוקע את השרת: מדפיסים `client sent nothing, moving on` ועוברים לבא.
4. לקוח שנעלם באמצע לא מפיל את השרת.

`test_server.py` מריץ את השרת שלך ב-Thread ושולח לו ארבעה לקוחות: רגיל, אחד ששולח את הבקשה בשלושה חלקים, אחד שמתחבר ונעלם, ואחד ששותק. אחרי שהבדיקה עוברת, הורידו את [אתר הבדיקה של הספר](https://data.cyber.org.il/networks/webroot.zip), חלצו אותו, שימו את הנתיב ב-`ROOT`, הריצו את `http_server.py` ופתחו בדפדפן `http://127.0.0.1:8080/`.

### קוד התחלה
```python title=http_server.py
import socket
from http_logic import handle_request

ROOT = r"C:\webroot"
HOST = "0.0.0.0"
PORT = 8080
SOCKET_TIMEOUT = 2


def recv_request(client):
    """Read until the empty line that ends the headers (or until the client closes)."""
    # TODO
    pass


def handle_client(client, root):
    # TODO: timeout, read, answer; never let one client crash the server
    pass


def serve(root=ROOT, host=HOST, port=PORT):
    # TODO
    pass


if __name__ == "__main__":
    serve()
```

```python title=test_server.py
import os
import socket
import tempfile
import threading
import time
import http_server

PORT = 8091


def connect():
    for _ in range(50):
        try:
            return socket.create_connection(("127.0.0.1", PORT))
        except ConnectionRefusedError:
            time.sleep(0.1)
    raise RuntimeError("the server is not listening")


def ask(*parts):
    with connect() as s:
        for part in parts:
            s.sendall(part)
            time.sleep(0.2)
        data = b""
        while chunk := s.recv(4096):
            data += chunk
    return data.split(b"\r\n", 1)[0].decode()


tmp = tempfile.mkdtemp()
with open(os.path.join(tmp, "index.html"), "wb") as f:
    f.write(b"<h1>it works</h1>")
threading.Thread(target=http_server.serve, args=(tmp, "127.0.0.1", PORT), daemon=True).start()

print("1:", ask(b"GET / HTTP/1.1\r\nHost: test\r\n\r\n"))
print("2:", ask(b"GET /index.html HT", b"TP/1.1\r\nHost: te", b"st\r\n\r\n"))
with connect():
    pass
print("3:", ask(b"GET /nope.html HTTP/1.1\r\n\r\n"))
silent = connect()
print("4:", ask(b"GET / HTTP/1.1\r\n\r\n"))
silent.close()
print("done")
```

### רמז
`client.settimeout(SOCKET_TIMEOUT)` גורם ל-`recv` לזרוק `socket.timeout` אם לא הגיע כלום בזמן הזה. תופסים את זה ב-`try` סביב הקריאה והשליחה.

### רמז
`with client:` אחרי `accept` סוגר את החיבור בסוף הבלוק, גם אם הייתה שגיאה. סגירה היא מה שאומר לדפדפן "זה כל הקובץ" (בנוסף ל-`Content-Length`).

### רמז
אם הבדיקה נתקעת אחרי `3:`, השרת שלך מחכה לנצח ללקוח השותק: חסר timeout.

### פתרון
```python title=http_server.py
import socket
from http_logic import handle_request

ROOT = r"C:\webroot"
HOST = "0.0.0.0"
PORT = 8080
SOCKET_TIMEOUT = 2


def recv_request(client):
    """Read until the empty line that ends the headers (or until the client closes)."""
    data = b""
    while b"\r\n\r\n" not in data:
        chunk = client.recv(1024)
        if not chunk:
            break
        data += chunk
    return data


def handle_client(client, root):
    client.settimeout(SOCKET_TIMEOUT)
    try:
        raw = recv_request(client)
        if raw:
            client.sendall(handle_request(raw, root))
    except socket.timeout:
        print("client sent nothing, moving on")
    except ConnectionError as e:
        print("client went away:", e)


def serve(root=ROOT, host=HOST, port=PORT):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server:
        server.bind((host, port))
        server.listen()
        print(f"serving on http://127.0.0.1:{port}/")
        while True:
            client, address = server.accept()
            with client:
                handle_client(client, root)


if __name__ == "__main__":
    serve()
```

### פלט צפוי
```text
serving on http://127.0.0.1:8091/
1: HTTP/1.0 200 OK
2: HTTP/1.0 200 OK
3: HTTP/1.0 404 Not Found
client sent nothing, moving on
4: HTTP/1.0 200 OK
done
```

### הסבר
**הלקוח השותק הוא לא תרגיל תיאורטי.** כשהרצנו את השרת הזה מול Edge, הדפדפן פתח מדי פעם חיבורים ולא שלח בהם כלום: הוא מכין חיבור מראש, למקרה שתצטרך אותו. השרת שלנו מטפל בלקוח אחד בכל פעם, אז בלי timeout חיבור כזה תוקע את כל האתר.

**`0.0.0.0` מול `127.0.0.1`.** עם `0.0.0.0` השרת מקבל חיבורים מכל ממשק, כולל מהטלפון שלך באותה רשת (גלוש מהטלפון ל-`http://<ה-IP של המחשב>:8080/`, את ה-IP מוצאים ב-`ipconfig`). בפעם הראשונה Windows ישאל אם לאפשר ל-Python גישה ברשת. הבדיקה מאזינה רק ל-`127.0.0.1`, אז היא לא מקפיצה את השאלה.

**פורט 8080 ולא 80.** הספר משתמש ב-80, וזה עובד ב-Windows כל עוד אף תוכנה אחרת לא תפסה אותו. אם אתה מקבל `WinError 10048`, תחליף פורט.

**מה נשאר פשוט מדי.** אם הבקשה גדולה מ-`\r\n\r\n` (POST עם גוף), השרת קורא רק את ה-Headers. בשאלה 13 נקרא גם את הגוף.

## net-04.q10 · theory · 2
**תרגיל מעשי: לראות את השרת שלך עובד** (עמ׳ 103–107 בספר). הריצו את השרת משאלה 9 עם אתר הבדיקה של הספר, פתחו Wireshark על ממשק ה-loopback עם המסנן `tcp.port == 8080`, ופתחו בדפדפן `http://127.0.0.1:8080/`. אחר כך פתחו גם `F12` ← Network ורעננו.

1. כמה בקשות GET הדפדפן שלח בשביל העמוד הראשי? למה כל כך הרבה, אם ביקשת כתובת אחת?
2. כמה חיבורי TCP נפתחו? למה?
3. פתחו בדפדפן קובץ CSS ישירות: `http://127.0.0.1:8080/css/doremon.css`. בשרת תראו בקשה שלא ביקשתם. מה היא, ולמה היא לא הופיעה כשפתחתם את העמוד הראשי?
4. איפה ב-`F12` רואים את ה-Headers שהשרת שלכם שלח?

### רמז
ב-Wireshark: ‏Statistics ← Conversations ← לשונית TCP מראה כל חיבור בשורה נפרדת.

### פתרון
1. **שבע בקשות** (כך יצא בבדיקה שלנו עם Edge): `/`, ואחריה כל קובץ שה-HTML מפנה אליו: `css/doremon.css`, ‏`imgs/abstract.jpg`, שלושה קובצי `js`, והאייקון `imgs/favicon.ico`. הדפדפן קורא את ה-HTML, ועל כל `<link>`, ‏`<script>` ו-`<img>` הוא שולח בקשה נפרדת.
2. **חיבור לכל בקשה**, שבעה חיבורים. השרת שלנו עונה ב-HTTP/1.0 וסוגר את החיבור אחרי כל תשובה, אז הדפדפן חייב לפתוח חיבור חדש לכל קובץ. בכל חיבור רואים את לחיצת היד (SYN, ‏SYN-ACK, ‏ACK), את הבקשה, את התשובה ואת הסגירה (FIN).
3. **`GET /favicon.ico`**, והשרת עונה 404. דפדפן תמיד מחפש אייקון ללשונית. אם בדף יש `<link rel="icon" ...>`, כמו בעמוד הראשי של הספר (שמפנה ל-`imgs/favicon.ico`), הוא מבקש את מה שכתוב שם. אם אין (קובץ CSS הוא לא HTML), הוא מנסה את ברירת המחדל, `/favicon.ico` בשורש.
4. ב-Network לוחצים על שם הקובץ ← לשונית Headers ← **Response Headers**. שם מופיעים בדיוק `Content-Length` ו-`Content-Type` שהשרת שלך שלח, ואם שכחת אחד מהם, תראה את זה כאן.

### הסבר
שרתים אמיתיים עונים ב-HTTP/1.1 ומשאירים את החיבור פתוח (keep-alive), כדי לחסוך את לחיצת היד בכל קובץ. בהסנפה של השרת שלנו רואים כמה זה עולה: על כל קובץ קטן עוברות בערך עשר פקטות, ורובן רק פותחות וסוגרות את החיבור.

אם רואים ב-Wireshark חיבור שנפתח ונסגר בלי שום בקשה, זה החיבור המוכן-מראש של הדפדפן משאלה 9.

## net-04.q11 · mcq · 2
בדף יש טופס חיפוש (`<form action="/search">`), ובו כתבת `tel aviv & more`. איזו שורת בקשה הדפדפן שולח לשרת?

- [x] `GET /search?q=tel+aviv+%26+more HTTP/1.1`
- [ ] `GET /search?q=tel aviv & more HTTP/1.1`
- [ ] `GET /search?q=tel%20aviv%20&%20more HTTP/1.1`
- [ ] `POST /search HTTP/1.1`, והטקסט עובר בגוף הבקשה

### הסבר
בדקנו את זה ב-Edge מול השרת מהפרק. בטופס, רווח הופך ל-`+`, ותווים מיוחדים מקודדים כ-`%` ושתי ספרות הקס: ‏`&` הוא `%26`.

רווח אמיתי בשורה אסור: הוא היה שובר את השורה לחלקים, והשרת היה רואה "שיטה, נתיב, גרסה" לא נכונים.

`&` בלי קידוד היה מתפרש כ**הפרדה** בין פרמטרים. השרת היה מקבל `q=tel aviv` ופרמטר בשם `more`. כאן בדיוק הסיבה שמקדדים.

טופס בלי `method="post"` שולח GET. זו ברירת המחדל.

שים לב להבדל קטן: כשמקלידים URL עם רווח **בשורת הכתובת**, הדפדפן שולח `%20` ולא `+`. גם את זה בדקנו. ‏`unquote_plus` של Python מפענחת את שתי הצורות.

## net-04.q12 · code · 2
**תשובות "תכנותיות"** (תרגילים 4.5, 4.6 ו-4.9 בספר). השרת לא רק מגיש קבצים: על כתובות מסוימות הוא **מחשב** תשובה. כתוב:

1. `parse_query(query)`: ‏`"a=3&b=tel+aviv"` ← `{"a": "3", "b": "tel aviv"}`, כולל פענוח.
2. `calculate_next`: ‏`/calculate-next?num=4` מחזיר `5`.
3. `calculate_area`: שטח **משולש**: ‏`/calculate-area?height=3&width=4` מחזיר `6.0`. גודל שלילי זורק `ValueError`.
4. `dynamic_response(target)`: אם הנתיב ב-`ROUTES`, מחזירה תשובה (200, או 400 עם הסבר כשפרמטר חסר או לא מספר). אחרת `None`, כדי שהשרת ימשיך לחפש קובץ.

### קוד התחלה
```python title=calc_routes.py
from urllib.parse import unquote_plus
from http_response import build_response

TEXT = "text/plain; charset=utf-8"


def parse_query(query):
    """'a=3&b=tel+aviv' -> {'a': '3', 'b': 'tel aviv'}"""
    # TODO
    pass


def calculate_next(params):
    # TODO
    pass


def calculate_area(params):
    # TODO
    pass


ROUTES = {
    "/calculate-next": calculate_next,
    "/calculate-area": calculate_area,
}


def dynamic_response(target):
    """A response for a route, or None when the target is not a route (serve a file)."""
    # TODO
    pass


if __name__ == "__main__":
    print(parse_query("q=tel+aviv+%26+more&lang=he"))
    for target in ["/calculate-next?num=4", "/calculate-next?num=16",
                   "/calculate-next?num=10000", "/calculate-next?num=-200",
                   "/calculate-next?num=abc", "/calculate-next",
                   "/calculate-area?height=3&width=4", "/calculate-area?width=5&height=2.5",
                   "/calculate-area?height=3", "/calculate-area?height=-3&width=4",
                   "/index.html"]:
        response = dynamic_response(target)
        if response is None:
            print(f"{target:36} -> not a route")
            continue
        head, _, body = response.partition(b"\r\n\r\n")
        status = head.split(b"\r\n")[0].decode()[9:]
        print(f"{target:36} -> {status:15} {body.decode()}")
```

### רמז
`ROUTES` הוא מילון של **פונקציות**: ‏`ROUTES.get(path)` מחזיר את הפונקציה (או `None`), וקוראים לה עם המילון של הפרמטרים. ככה מוסיפים כתובת חדשה בשורה אחת.

### רמז
פרמטר חסר זורק `KeyError` כשכותבים `params["num"]`, ומספר לא תקין זורק `ValueError` מתוך `int()` או `float()`. תופסים את שניהם **פעם אחת** ב-`dynamic_response`, לא בכל פונקציה.

### פתרון
```python title=calc_routes.py
from urllib.parse import unquote_plus
from http_response import build_response

TEXT = "text/plain; charset=utf-8"


def parse_query(query):
    """'a=3&b=tel+aviv' -> {'a': '3', 'b': 'tel aviv'}"""
    params = {}
    for pair in query.split("&"):
        if pair:
            key, _, value = pair.partition("=")
            params[unquote_plus(key)] = unquote_plus(value)
    return params


def calculate_next(params):
    return str(int(params["num"]) + 1)


def calculate_area(params):
    height = float(params["height"])
    width = float(params["width"])
    if height < 0 or width < 0:
        raise ValueError("sizes must not be negative")
    return str(height * width / 2)


ROUTES = {
    "/calculate-next": calculate_next,
    "/calculate-area": calculate_area,
}


def dynamic_response(target):
    """A response for a route, or None when the target is not a route (serve a file)."""
    path, _, query = target.partition("?")
    func = ROUTES.get(path)
    if func is None:
        return None
    try:
        body = func(parse_query(query))
    except KeyError as e:
        return build_response(400, f"missing parameter {e}", TEXT)
    except ValueError as e:
        return build_response(400, f"bad value: {e}", TEXT)
    return build_response(200, body, TEXT)


if __name__ == "__main__":
    print(parse_query("q=tel+aviv+%26+more&lang=he"))
    for target in ["/calculate-next?num=4", "/calculate-next?num=16",
                   "/calculate-next?num=10000", "/calculate-next?num=-200",
                   "/calculate-next?num=abc", "/calculate-next",
                   "/calculate-area?height=3&width=4", "/calculate-area?width=5&height=2.5",
                   "/calculate-area?height=3", "/calculate-area?height=-3&width=4",
                   "/index.html"]:
        response = dynamic_response(target)
        if response is None:
            print(f"{target:36} -> not a route")
            continue
        head, _, body = response.partition(b"\r\n\r\n")
        status = head.split(b"\r\n")[0].decode()[9:]
        print(f"{target:36} -> {status:15} {body.decode()}")
```

כדי לחבר את זה לשרת, מוסיפים ב-`handle_request` (שאלה 8), מיד אחרי הבדיקה שהשיטה היא GET:

```python
    dynamic = dynamic_response(target)
    if dynamic is not None:
        return dynamic
```

### פלט צפוי
```text
{'q': 'tel aviv & more', 'lang': 'he'}
/calculate-next?num=4                -> 200 OK          5
/calculate-next?num=16               -> 200 OK          17
/calculate-next?num=10000            -> 200 OK          10001
/calculate-next?num=-200             -> 200 OK          -199
/calculate-next?num=abc              -> 400 Bad Request bad value: invalid literal for int() with base 10: 'abc'
/calculate-next                      -> 400 Bad Request missing parameter 'num'
/calculate-area?height=3&width=4     -> 200 OK          6.0
/calculate-area?width=5&height=2.5   -> 200 OK          6.25
/calculate-area?height=3             -> 400 Bad Request missing parameter 'width'
/calculate-area?height=-3&width=4    -> 400 Bad Request bad value: sizes must not be negative
/index.html                          -> not a route
```

### הסבר
**בדקנו את זה מול אתר הבדיקה של הספר.** הלשוניות "calculate-next" ו-"calculate-area" שם שולחות בדיוק את הבקשות האלה (עם jQuery), ומציגות "Result Should Be 17 / Result Is 17". שימו לב שהן שולחות `0` כשהשדה ריק.

**הסדר של הפרמטרים לא משנה.** ‏`width=5&height=2.5` עובד כמו `height=2.5&width=5`, כי ניגשים אליהם לפי שם. זה היתרון של מילון על פני "הפרמטר הראשון, הפרמטר השני".

**השרת לא סומך על הלקוח.** הדף של הספר בודק את הקלט ב-JavaScript, אבל כל אחד יכול לשלוח `num=abc` ישירות, למשל עם curl. בלי ה-`try`, הבקשה הזו הייתה מפילה את ה-Thread של הלקוח, ואצלנו (שרת של לקוח אחד) את כל השרת.

## net-04.q13 · code · 3
**בקשות POST** (תרגילים 4.10 ו-4.11, באתר הבדיקה של הספר). הלקוח מעלה קובץ, והשרת שומר אותו ומגיש אותו אחר כך.

1. `read_request(sock)`: קוראת Headers עד `\r\n\r\n`, ואז **בדיוק** `Content-Length` בתים של גוף, גם אם הם מגיעים בכמה חלקים. חיבור שנסגר באמצע זורק `ConnectionError`.
2. `get_header(head, name)`: ערך של Header, בלי תלות באותיות גדולות וקטנות.
3. `handle_upload(head, body, target, upload_dir)`: שומרת את הקובץ ב-`upload_dir`. שם הקובץ מגיע מ-`?file-name=` כשהגוף הוא הקובץ עצמו, או מתוך הגוף כשה-`Content-Type` הוא `multipart/form-data` (ראו רמז 3). שם עם תיקיות (`../../evil.txt`) נשמר רק בשם הסופי שלו.
4. `handle_image(target, upload_dir)`: ‏`/image?image-name=pic.jpg` מחזירה את הקובץ, או 404.

### קוד התחלה
```python title=http_post.py
import mimetypes
import os
import re
from calc_routes import parse_query
from http_response import build_response

TEXT = "text/plain; charset=utf-8"


def read_request(sock):
    """Read one whole request: the headers, then exactly Content-Length bytes of body."""
    # TODO: return (head as str, body as bytes)
    pass


def get_header(head, name):
    # TODO
    pass


def first_file(content_type, body):
    """multipart/form-data -> (file name, file bytes) of the first part."""
    # TODO
    pass


def handle_upload(head, body, target, upload_dir):
    # TODO
    pass


def handle_image(target, upload_dir):
    # TODO
    pass


if __name__ == "__main__":
    import socket
    import tempfile
    import threading
    import time

    def receive(*parts):
        """Send the parts through a socket pair, with pauses, and read them as a server would."""
        server_side, client_side = socket.socketpair()

        def send():
            for part in parts:
                client_side.sendall(part)
                time.sleep(0.1)
            client_side.close()

        threading.Thread(target=send).start()
        with server_side:
            return read_request(server_side)

    def status(response):
        head, _, body = response.partition(b"\r\n\r\n")
        first_line = head.split(b"\r\n")[0].decode()
        return f"{first_line[9:]}: {body[:40]}"

    upload_dir = os.path.join(tempfile.mkdtemp(), "uploads")

    head, body = receive(b"POST /upload?file-name=a.txt HTTP/1.1\r\nContent-Le",
                         b"ngth: 10\r\n\r\n0123", b"456789")
    print(head.split("\r\n")[0], body)
    print(status(handle_upload(head, body, "/upload?file-name=a.txt", upload_dir)))

    form = (b"------WebKitFormBoundaryX1\r\n"
            b'Content-Disposition: form-data; name="file"; filename="pic.jpg"\r\n'
            b"Content-Type: image/jpeg\r\n\r\n"
            b"\xff\xd8\xff\r\n\x00\x01\r\n"
            b"------WebKitFormBoundaryX1--\r\n")
    head, body = receive(b"POST /upload HTTP/1.1\r\n"
                         b"Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryX1\r\n"
                         b"Content-Length: " + str(len(form)).encode() + b"\r\n\r\n", form)
    print(status(handle_upload(head, body, "/upload", upload_dir)))

    print(status(handle_upload("POST / HTTP/1.1", b"x", "/upload?file-name=../../evil.txt", upload_dir)))
    print(sorted(os.listdir(upload_dir)))
    print(status(handle_image("/image?image-name=pic.jpg", upload_dir)))
    print(status(handle_image("/image?image-name=nope.jpg", upload_dir)))

    try:
        receive(b"POST /upload?file-name=b.txt HTTP/1.1\r\nContent-Length: 100\r\n\r\n", b"only 20 bytes here..")
    except ConnectionError as e:
        print("error:", e)
```

### רמז
ב-`read_request`: הקריאה הראשונה עשויה להביא את ה-Headers **ועוד חלק מהגוף**. אחרי `data.partition(b"\r\n\r\n")`, מה שאחרי השורה הריקה הוא כבר תחילת הגוף. הלולאה השנייה ממשיכה לקרוא עד ש-`len(body)` מגיע ל-`Content-Length`.

### רמז
את ה-Headers מפענחים ב-`"iso-8859-1"` ולא ב-UTF-8: זה קידוד שבו כל בית הוא תו אחד, אז הוא אף פעם לא נכשל. את הגוף **לא מפענחים בכלל**: זו תמונה.

### רמז
`multipart/form-data` נראה כך: ב-`Content-Type` יש `boundary=XYZ`, והגוף מחולק בשורות `--XYZ`. בכל חלק יש Headers משלו (שם הקובץ נמצא ב-`filename="..."`), שורה ריקה, התוכן, ו-`\r\n` לפני הגבול הבא. ‏`body.split(b"--" + boundary)[1]` הוא החלק הראשון.

### פתרון
```python title=http_post.py
import mimetypes
import os
import re
from calc_routes import parse_query
from http_response import build_response

TEXT = "text/plain; charset=utf-8"


def read_request(sock):
    """Read one whole request: the headers, then exactly Content-Length bytes of body."""
    data = b""
    while b"\r\n\r\n" not in data:
        chunk = sock.recv(1024)
        if not chunk:
            raise ConnectionError("closed before the end of the headers")
        data += chunk
    head, _, body = data.partition(b"\r\n\r\n")
    head = head.decode("iso-8859-1")
    length = int(get_header(head, "Content-Length") or 0)
    while len(body) < length:
        chunk = sock.recv(min(4096, length - len(body)))
        if not chunk:
            raise ConnectionError(f"closed after {len(body)} of {length} body bytes")
        body += chunk
    return head, body


def get_header(head, name):
    for line in head.split("\r\n")[1:]:
        key, _, value = line.partition(":")
        if key.strip().lower() == name.lower():
            return value.strip()
    return None


def first_file(content_type, body):
    """multipart/form-data -> (file name, file bytes) of the first part."""
    boundary = content_type.split("boundary=", 1)[1].strip('"').encode()
    part = body.split(b"--" + boundary)[1]
    part_head, _, data = part.partition(b"\r\n\r\n")
    name = re.search(rb'filename="([^"]*)"', part_head).group(1).decode()
    return name, data[:-2]


def handle_upload(head, body, target, upload_dir):
    content_type = get_header(head, "Content-Type") or ""
    if content_type.startswith("multipart/form-data"):
        name, data = first_file(content_type, body)
    else:
        name, data = parse_query(target.partition("?")[2]).get("file-name", ""), body
    name = os.path.basename(name.replace("\\", "/"))
    if not name:
        return build_response(400, "no file name", TEXT)
    os.makedirs(upload_dir, exist_ok=True)
    with open(os.path.join(upload_dir, name), "wb") as f:
        f.write(data)
    return build_response(200, f"saved {name} ({len(data)} bytes)", TEXT)


def handle_image(target, upload_dir):
    name = os.path.basename(parse_query(target.partition("?")[2]).get("image-name", ""))
    path = os.path.join(upload_dir, name)
    if not name or not os.path.isfile(path):
        return build_response(404, "no such image", TEXT)
    with open(path, "rb") as f:
        data = f.read()
    return build_response(200, data, mimetypes.guess_type(name)[0] or "application/octet-stream")


if __name__ == "__main__":
    import socket
    import tempfile
    import threading
    import time

    def receive(*parts):
        """Send the parts through a socket pair, with pauses, and read them as a server would."""
        server_side, client_side = socket.socketpair()

        def send():
            for part in parts:
                client_side.sendall(part)
                time.sleep(0.1)
            client_side.close()

        threading.Thread(target=send).start()
        with server_side:
            return read_request(server_side)

    def status(response):
        head, _, body = response.partition(b"\r\n\r\n")
        first_line = head.split(b"\r\n")[0].decode()
        return f"{first_line[9:]}: {body[:40]}"

    upload_dir = os.path.join(tempfile.mkdtemp(), "uploads")

    head, body = receive(b"POST /upload?file-name=a.txt HTTP/1.1\r\nContent-Le",
                         b"ngth: 10\r\n\r\n0123", b"456789")
    print(head.split("\r\n")[0], body)
    print(status(handle_upload(head, body, "/upload?file-name=a.txt", upload_dir)))

    form = (b"------WebKitFormBoundaryX1\r\n"
            b'Content-Disposition: form-data; name="file"; filename="pic.jpg"\r\n'
            b"Content-Type: image/jpeg\r\n\r\n"
            b"\xff\xd8\xff\r\n\x00\x01\r\n"
            b"------WebKitFormBoundaryX1--\r\n")
    head, body = receive(b"POST /upload HTTP/1.1\r\n"
                         b"Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryX1\r\n"
                         b"Content-Length: " + str(len(form)).encode() + b"\r\n\r\n", form)
    print(status(handle_upload(head, body, "/upload", upload_dir)))

    print(status(handle_upload("POST / HTTP/1.1", b"x", "/upload?file-name=../../evil.txt", upload_dir)))
    print(sorted(os.listdir(upload_dir)))
    print(status(handle_image("/image?image-name=pic.jpg", upload_dir)))
    print(status(handle_image("/image?image-name=nope.jpg", upload_dir)))

    try:
        receive(b"POST /upload?file-name=b.txt HTTP/1.1\r\nContent-Length: 100\r\n\r\n", b"only 20 bytes here..")
    except ConnectionError as e:
        print("error:", e)
```

ובשרת, במקום `recv_request` ו-`handle_request` לבד, `handle_client` עושה:

```python
        head, body = read_request(client)
        method, target = head.split(" ")[:2]
        if method == "POST" and target.startswith("/upload"):
            response = handle_upload(head, body, target, UPLOAD_DIR)
        elif target.startswith("/image"):
            response = handle_image(target, UPLOAD_DIR)
        else:
            response = handle_request((head + "\r\n\r\n").encode("iso-8859-1"), root)
        client.sendall(response)
```

### פלט צפוי
```text
POST /upload?file-name=a.txt HTTP/1.1 b'0123456789'
200 OK: b'saved a.txt (10 bytes)'
200 OK: b'saved pic.jpg (7 bytes)'
200 OK: b'saved evil.txt (1 bytes)'
['a.txt', 'evil.txt', 'pic.jpg']
200 OK: b'\xff\xd8\xff\r\n\x00\x01'
404 Not Found: b'no such image'
error: closed after 20 of 100 body bytes
```

### הסבר
**מה הספר לא אומר.** בספר כתוב שהגוף של ה-POST הוא הקובץ עצמו, ושם הקובץ מגיע ב-`?file-name=`. בגרסה הנוכחית של אתר הבדיקה (`webroot.zip`), הדף שולח את הקובץ כ-`multipart/form-data`, בלי `file-name` בכתובת. הרצנו את הדף ב-Edge מול השרת הזה, וזה מה שהגיע:

```text
POST /upload HTTP/1.1
Content-Type: multipart/form-data; boundary=----WebKitFormBoundarytsmhgkrPH91BqYV5

------WebKitFormBoundarytsmhgkrPH91BqYV5
Content-Disposition: form-data; name="file"; filename="my pic.jpg"
Content-Type: image/jpeg

(the bytes of the file)
------WebKitFormBoundarytsmhgkrPH91BqYV5--
```

לכן הפתרון תומך בשתי הצורות. התמונה שהעלינו חזרה מ-`/image` זהה בית בבית, כולל בתים של `\r\n` שהיו בתוך הקובץ. בגלל הבתים האלה חותכים רק את ה-`\r\n` **האחרון** של החלק, ולא כל `\r\n`.

**למה לולאה על הגוף.** תמונה של 1MB מגיעה בעשרות `recv`. מי שקורא פעם אחת ושומר, שומר חצי תמונה. בבדיקה הראשונה גם ה-Headers נחתכו באמצע (`Content-Le` / `ngth`): ‏TCP הוא זרם, לא הודעות.

**`basename` על שם הקובץ.** בלי זה, `../../evil.txt` היה נכתב **מחוץ** לתיקיית ההעלאות. זו אותה התקפה כמו בשאלה 8, הפעם בכתיבה, שזה עוד יותר מסוכן.

## net-04.q14 · code · 2
**לקוח HTTP** (צד הלקוח, עמ׳ 113–116). כתוב `http_get(host, path="/", port=80)` עם Socket רגיל, בלי ספריות HTTP:

1. שולחת `GET` ב-`HTTP/1.0` עם `Host`.
2. קוראת **עד שהשרת סוגר** את החיבור.
3. מחזירה `(code, headers, body)`: הקוד כ-`int`, ה-Headers כמילון עם שמות באותיות קטנות, והגוף כ-bytes.

`test_client.py` מריץ שרת קטן ששולח את התשובה בשלושה חלקים, בכוונה.

### קוד התחלה
```python title=http_client.py
import socket


def http_get(host, path="/", port=80):
    """Send a GET request and return (status code, headers dict, body bytes)."""
    # TODO
    pass


if __name__ == "__main__":
    code, headers, body = http_get("info.cern.ch", "/hypertext/WWW/TheProject.html")
    print(code, headers.get("content-type"), headers.get("content-length"), len(body))
    print(body[:60])
```

```python title=test_client.py
import socket
import threading
import time
from http_client import http_get

PORT = 8097
PIECES = [b"HTTP/1.0 200 OK\r\nContent-Type: text/pl", b"ain\r\nContent-Length: 26\r\nX-Note: split on purpose\r\n\r\nabcdefghij",
          b"klmnopqrstuvwxyz"]


def tiny_server(ready):
    with socket.socket() as server:
        server.bind(("127.0.0.1", PORT))
        server.listen()
        ready.set()
        for pieces in (PIECES, [b"HTTP/1.0 404 Not Found\r\nContent-Length: 0\r\n\r\n"]):
            client, _ = server.accept()
            with client:
                request = client.recv(4096)
                print("server got:", request.split(b"\r\n")[:2])
                for piece in pieces:
                    client.sendall(piece)
                    time.sleep(0.2)


ready = threading.Event()
threading.Thread(target=tiny_server, args=(ready,), daemon=True).start()
ready.wait()
code, headers, body = http_get("127.0.0.1", "/abc.txt", PORT)
print(code, headers)
print(body)
code, headers, body = http_get("127.0.0.1", "/missing", PORT)
print(code, headers, body)
```

### רמז
`socket.create_connection((host, port), timeout=10)` עושה את ה-`connect` ומקבל גם שם (לא רק IP): הוא שואל DNS בשבילך.

### רמז
אחרי שקראת הכל: `data.partition(b"\r\n\r\n")` מפריד בין ה-Headers לגוף. השורה הראשונה של ה-Headers היא שורת התגובה, והקוד הוא המילה השנייה בה.

### פתרון
```python title=http_client.py
import socket


def http_get(host, path="/", port=80):
    """Send a GET request and return (status code, headers dict, body bytes)."""
    request = f"GET {path} HTTP/1.0\r\nHost: {host}\r\nUser-Agent: gamma-client\r\n\r\n"
    with socket.create_connection((host, port), timeout=10) as sock:
        sock.sendall(request.encode("ascii"))
        data = b""
        while True:
            chunk = sock.recv(4096)
            if not chunk:
                break
            data += chunk
    head, _, body = data.partition(b"\r\n\r\n")
    status_line, *lines = head.decode("iso-8859-1").split("\r\n")
    code = int(status_line.split(" ")[1])
    headers = {}
    for line in lines:
        name, _, value = line.partition(":")
        headers[name.strip().lower()] = value.strip()
    return code, headers, body


if __name__ == "__main__":
    code, headers, body = http_get("info.cern.ch", "/hypertext/WWW/TheProject.html")
    print(code, headers.get("content-type"), headers.get("content-length"), len(body))
    print(body[:60])
```

### פלט צפוי
```text
server got: [b'GET /abc.txt HTTP/1.0', b'Host: 127.0.0.1']
200 {'content-type': 'text/plain', 'content-length': '26', 'x-note': 'split on purpose'}
b'abcdefghijklmnopqrstuvwxyz'
server got: [b'GET /missing HTTP/1.0', b'Host: 127.0.0.1']
404 {'content-length': '0'} b''
```

### הסבר
הפלט הוא של `test_client.py`. כשמריצים את `http_client.py` עצמו, הוא פונה לשרת האמיתי של CERN. אצלנו יצא `200 text/html 2217 2217`, ואחריו תחילת דף ה-HTML.

**למה `HTTP/1.0`.** בבקשה של 1.0 השרת סוגר את החיבור אחרי התשובה, ו"עד שהשרת סוגר" הוא סימן סיום פשוט. ב-1.1 שרת רשאי להשאיר את החיבור פתוח, ואז הלולאה של `recv` תחכה לנצח. לקוח של 1.1 חייב לקרוא בדיוק `Content-Length` בתים, כמו השרת בשאלה 13.

**שמות Headers באותיות קטנות.** ‏HTTP לא מבדיל בין `Content-Type` ל-`content-type`, ושרתים כותבים את זה בכל מיני צורות. אחרי `lower()` אפשר לחפש בלי לנחש.

**מה חסר כאן כדי להיות דפדפן.** לקוח הזה לא עוקב אחרי 302 (צריך לקרוא את `Location` ולבקש שוב), ולא מדבר HTTPS. בשביל HTTPS עוטפים את ה-Socket ב-`ssl`, וזה כבר חלק ב׳.

## net-04.q15 · theory · 2
**Cache** (עמ׳ 117–118, תרגיל 4.12).

1. מה הבעיה שה-Cache פותר?
2. בבקשה הראשונה לדף, השרת שלח `Last-Modified: Thu, 03 Dec 1992 08:37:20 GMT`. מה הדפדפן שולח כשהוא רוצה את הדף שוב, ומה השרת עונה אם הדף לא השתנה?
3. מה ההבדל בין `F5` ל-`Ctrl+F5`, במה שרואים בהסנפה?

### פתרון
1. משאבים שלא משתנים (לוגו, CSS, תמונות) עוברים ברשת שוב ושוב. זה מבזבז רוחב פס ושל השרת, ומאט את הטעינה.
2. הדפדפן שולח **בקשה מותנית**: אותו GET, עם `If-Modified-Since: Thu, 03 Dec 1992 08:37:20 GMT` (ולפעמים גם `If-None-Match` עם ה-`ETag` שקיבל). אם הדף לא השתנה, השרת עונה `304 Not Modified` **בלי גוף**, והדפדפן מציג את העותק שלו. בדקנו מול info.cern.ch: עם התאריך הזה חזר 304 עם 0 בתים, ועם תאריך ישן יותר חזר 200 עם כל 2217 הבתים.
3. בדקנו ב-Edge מול שרת שמחזיר `Last-Modified`. ב-**`F5`** הדפדפן שלח בקשות מותנות (`If-Modified-Since`) על הדף ועל התמונה, וקיבל 304 על שתיהן: בהסנפה רואים בקשות ותשובות, אבל התשובות קטנות. ב-**`Ctrl+F5`** הוא שלח `Cache-Control: no-cache` **בלי** `If-Modified-Since`, וקיבל 200 עם כל התוכן.

### הסבר
**304 הוא עדיין תשובה.** מי שסופר ב-Wireshark רק "כמה פקטות HTTP" יופתע שאחרי `F5` המספר כמעט לא ירד. מה שירד זה **הגודל**: במקום כל הקובץ, רק Headers.

**לפעמים אין בקשה בכלל.** אם השרת שלח `Cache-Control: max-age=3600`, הדפדפן יכול להשתמש בעותק שעה שלמה בלי לשאול. אז בהסנפה לא תראו כלום, וב-`F12` ← Network כתוב ליד הקובץ `(memory cache)` או `(disk cache)`.

## net-04.q16 · theory · 2
**Cookies** (עמ׳ 119–121). HTTP הוא פרוטוקול **חסר מצב** (stateless): כל בקשה עומדת בפני עצמה. ובכל זאת חנות אינטרנט זוכרת מה יש לך בעגלה.

1. מה השרת שולח כדי "לסמן" לקוח, ומה הדפדפן שולח בכל בקשה אחר כך? (כתוב את שמות ה-Headers.)
2. איפה נשמרת העגלה עצמה, ולמה לא ב-Cookie?
3. השרת נותן ללקוחות מזהים לפי הסדר: 24600, ‏24601, ‏24602. מה הבעיה, ואיך מתקנים?

### פתרון
1. בתשובה הראשונה השרת שולח `Set-Cookie: session=24601`. הדפדפן שומר את זה, ומאותו רגע מצרף לכל בקשה לאותו אתר `Cookie: session=24601`. כך כל בקשה, גם אם היא "חסרת מצב", אומרת לשרת מי שלח אותה.
2. העגלה נשמרת **בשרת**, במילון או במסד נתונים שבו המפתח הוא מזהה ה-Session. ב-Cookie שומרים רק את המזהה. כל מה שנמצא ב-Cookie נמצא אצל הלקוח, והלקוח יכול לשנות אותו: אם המחיר היה ב-Cookie, הלקוח היה משנה אותו ל-1 ש״ח.
3. מי שקיבל `24601` יכול לשלוח `Cookie: session=24600` ולהיכנס לעגלה (או לחשבון) של מישהו אחר. מזהה Session חייב להיות **אקראי וארוך מספיק** כדי שאי אפשר יהיה לנחש אותו. ב-Python: `secrets.token_urlsafe(32)`, לא `random` ולא מונה.

### הסבר
ה-Cookie הוא מפתח. מי שמחזיק בו נחשב לך בעיני השרת, בלי סיסמה. לכן גניבת Cookie (למשל ב-HTTP לא מוצפן, או דרך JavaScript באתר שנפרץ) שווה לגניבת החשבון. שרתים מוסיפים ל-`Set-Cookie` את `HttpOnly` (‏JavaScript לא יכול לקרוא אותו) ואת `Secure` (נשלח רק ב-HTTPS). ל-Cookie יש גם תוקף (`Max-Age` או `Expires`): אחריו הדפדפן מוחק אותו, והשרת יוצר Session חדש.

## net-04.q17 · mcq · 1
בשם `mail.cyber.org.il`, איזה אזור (Zone) נמצא **ישירות מעל** `cyber`?

- [ ] `il`
- [x] `org` (כלומר `org.il`)
- [ ] `mail`
- [ ] השורש (`.`)

### הסבר
קוראים מימין לשמאל: השורש (`.`), אחריו `il`, אחריו `org` (שזה `org.il`), אחריו `cyber` (שזה `cyber.org.il`), ובסוף `mail`. האזור שמעל `cyber` הוא `org.il`, והשרתים שלו הם אלה שיודעים מי אחראי על `cyber.org.il`.

`il` נמצא שתי רמות מעל. הוא יודע רק מי אחראי על `org.il`.

`mail` נמצא **מתחת** ל-`cyber`: זה השם הספציפי בתוך הדומיין.

השורש נמצא בראש כל העץ, שלוש רמות מעל `cyber`. הוא יודע רק מי אחראי על `il`.

## net-04.q18 · theory · 2
**תרגיל מעשי: DNS בהסנפה** (תרגילים 4.14–4.16). פתחו Wireshark עם המסנן `dns` על ממשק הרשת הרגיל, והריצו ב-cmd:

```shell
nslookup www.google.com
nslookup 8.8.8.8
```

1. כמה שאילתות שלח `nslookup www.google.com`? מה סוג (Type) כל אחת?
2. מצאו את ה-Transaction ID של שאילתת ה-A ושל התשובה שלה. למה הוא שם?
3. בתשובה: כמה רשומות A חזרו? מה ה-TTL, ומה הוא אומר?
4. מה הייתה השאילתה של `nslookup 8.8.8.8`, ומה התשובה?
5. מה ההבדל בשדה ה-Flags בין שאילתה לתשובה?

### רמז
אם יש הרבה רעש מתוכנות אחרות, צמצמו: `dns.qry.name contains "google"`.

### פתרון
כך זה יצא אצלנו (המספרים אצלכם יכולים להיות שונים):

1. **שלוש.** קודם `PTR` על הכתובת של שרת ה-DNS שלך (משהו כמו `5.2.57.213.in-addr.arpa`): ‏`nslookup` רוצה להציג את **השם** של השרת שהוא שואל. אחר כך `A` על `www.google.com`, ואז `AAAA` (כתובות IPv6).
2. ל-PTR היה ID ‏`0x0001`, ל-A ‏`0x0002` ול-AAAA ‏`0x0003`, ולכל תשובה אותו ID כמו לשאלה שלה. DNS עובר ב-UDP, אין חיבור, ושאילתות יכולות לחזור בסדר אחר. ה-ID הוא הדרך היחידה לדעת איזו תשובה שייכת לאיזו שאלה. (‏`nslookup` סופר 1, 2, 3. מערכת ההפעלה עצמה בוחרת ID אקראי, ותראו אותם בהסנפה מתוכנות אחרות.)
3. אצלנו חזרו **8** רשומות A, כולן עם TTL של 292 שניות: כמה זמן מותר לשמור את התשובה ב-Cache לפני ששואלים שוב. כמה כתובות מאפשרות לחלק עומס בין שרתים, ולעבור לאחר אם אחד נופל.
4. שאילתת `PTR` על `8.8.8.8.in-addr.arpa`. הכתובת נכתבת **הפוך**, כי בשמות DNS החלק הכללי בא מימין. התשובה: `dns.google`.
5. בשאילתה `0x0100` (רק "בקשה רקורסיבית": תמצא לי את התשובה עד הסוף). בתשובה `0x8180`: הביט העליון אומר "זו תשובה", ועוד ביט אומר שהשרת תומך ברקורסיה. ארבעת הביטים האחרונים הם קוד השגיאה, 0 = בסדר.

### הסבר
שימו לב ש-`nslookup` מדפיס `Non-authoritative answer`. השרת שענה הוא שרת ה-DNS של ספק האינטרנט, שזוכר תשובות ב-Cache. הוא לא השרת **האחראי** על `google.com`. את השרתים האחראים מקבלים ב-`nslookup -type=NS google.com`: ‏`ns1.google.com` עד `ns4.google.com`.

## net-04.q19 · mcq · 2
מצאת ב-`nslookup` את כתובת ה-IP של אתר שמאוחסן ב-GitHub Pages, וכתבת אותה בדפדפן במקום השם. קיבלת דף שגיאה של GitHub: "Site not found". למה?

- [x] על אותה כתובת IP יושבים הרבה אתרים, והשרת בוחר אתר לפי ה-Header ‏`Host`, שעכשיו מכיל את ה-IP
- [ ] כתובת IP לא יכולה לשמש לגלישה, רק שם
- [ ] התשובה של `nslookup` כבר לא בתוקף (TTL)
- [ ] GitHub חוסם גלישה מכתובות IP מטעמי אבטחה

### הסבר
בדקנו את זה עם curl מול אחת הכתובות של GitHub Pages: בלי `Host` של אתר אמיתי חזר `404` עם הכותרת "Site not found", ועם `Host: pages.github.com` השרת זיהה את האתר (והפנה ל-HTTPS). זה **אחסון משותף** (Shared Hosting): הדפדפן שולח ב-`Host` את מה שכתבת בשורת הכתובת, ושרת אחד מגיש אלפי אתרים לפיו.

גלישה לכתובת IP עובדת מצוין כשבשרת יש אתר אחד, או אתר ברירת מחדל. בשאלה 9 גלשת ל-`127.0.0.1` בלי שום בעיה.

TTL קובע כמה זמן לשמור את התשובה ב-Cache. כתובת "פגה" עדיין עונה, ולכן זו לא הסיבה ל-"Site not found".

והחסימה: השרת **ענה**, עם דף שגיאה מסודר. הוא פשוט לא ידע איזה אתר אתה רוצה.

## net-04.q20 · code · 3
**DNS בבתים.** ‏DNS הוא פרוטוקול **בינארי**, לא טקסט כמו HTTP. כתוב את הכלים שצריך כדי לדבר אותו:

1. `encode_name(name)`: ‏`"www.wikipedia.org"` ← `\x03www\x09wikipedia\x03org\x00` (כל חלק מתחיל בבית של האורך שלו, ובסוף אפס).
2. `build_query(name, query_id, qtype=1)`: ‏Header של 12 בתים (ID, ‏Flags ‏`0x0100`, שאלה אחת, אפס בשאר המונים), השם, ובסוף Type ו-Class (‏`IN` = 1).
3. `read_name(msg, pos)`: קוראת שם שמתחיל ב-`pos`. מחזירה את השם ואת המיקום **אחריו**. שים לב לדחיסה (רמז 2).
4. `parse_response(msg)`: מחזירה `(query_id, flags, answers)`. כל תשובה היא `(name, type, ttl, value)`, כשהערך של A הוא כתובת כמו `"185.15.59.224"`, ושל CNAME הוא שם.

`RESPONSE` בבדיקה הוא תשובה אמיתית ש-`8.8.8.8` החזיר לשאילתה הזו בדיוק.

### קוד התחלה
```python title=dns_tools.py
import struct

TYPES = {1: "A", 2: "NS", 5: "CNAME", 12: "PTR", 15: "MX", 28: "AAAA"}


def encode_name(name):
    """'www.example.com' -> b'\\x03www\\x07example\\x03com\\x00'"""
    # TODO
    pass


def build_query(name, query_id, qtype=1):
    # TODO: struct.pack(">HHHHHH", ...) + encode_name(...) + struct.pack(">HH", ...)
    pass


def read_name(msg, pos):
    """Read a name that starts at pos. Returns (name, the position right after it)."""
    # TODO
    pass


def parse_response(msg):
    # TODO
    pass


if __name__ == "__main__":
    print(encode_name("www.wikipedia.org"))
    print(build_query("www.wikipedia.org", 0x1234).hex(" "))

    # A real answer from 8.8.8.8 to exactly that query (captured, so the output never changes).
    RESPONSE = bytes.fromhex(
        "123481800001000200000000037777770977696b697065646961036f72670000010001"
        "c00c0005000100004b6200110464796e610977696b696d65646961c01a"
        "c02f00010001000000390004b90f3be0")
    query_id, flags, answers = parse_response(RESPONSE)
    print(hex(query_id), hex(flags), len(answers), "answers")
    for answer in answers:
        print(answer)
```

### רמז
`struct.pack(">HHHHHH", ...)` אורז שישה מספרים של 2 בתים, בסדר "הבית הגדול קודם" (`>`), שהוא הסדר ברשת. ‏`struct.unpack(">HHIH", msg[pos:pos + 10])` קורא את Type, ‏Class, ‏TTL (4 בתים) ואורך המידע של רשומה.

### רמז
**דחיסה.** כדי לא לחזור על אותו שם, תשובה יכולה לכתוב במקום שם (או במקום הסוף שלו) **מצביע** של 2 בתים: שני הביטים העליונים דלוקים (`0xC0`), ו-14 הביטים האחרים הם המיקום בהודעה שבו השם ממשיך. ‏`c0 0c` מצביע למיקום 12: השם שבשאלה. כשקופצים, המיקום "אחרי השם" הוא אחרי שני בתי המצביע, לא אחרי מה שקראת בקפיצה.

### רמז
לפני התשובות יש בתשובה **עותק של השאלה**. מדלגים עליו: שם, ועוד 4 בתים של Type ו-Class.

### פתרון
```python title=dns_tools.py
import struct

TYPES = {1: "A", 2: "NS", 5: "CNAME", 12: "PTR", 15: "MX", 28: "AAAA"}


def encode_name(name):
    """'www.example.com' -> b'\\x03www\\x07example\\x03com\\x00'"""
    out = b""
    for label in name.rstrip(".").split("."):
        out += bytes([len(label)]) + label.encode("ascii")
    return out + b"\x00"


def build_query(name, query_id, qtype=1):
    header = struct.pack(">HHHHHH", query_id, 0x0100, 1, 0, 0, 0)
    return header + encode_name(name) + struct.pack(">HH", qtype, 1)


def read_name(msg, pos):
    """Read a name that starts at pos. Returns (name, the position right after it)."""
    labels = []
    after = None
    while True:
        length = msg[pos]
        if length == 0:
            pos += 1
            break
        if length >= 0xC0:
            if after is None:
                after = pos + 2
            pos = struct.unpack(">H", msg[pos:pos + 2])[0] & 0x3FFF
            continue
        labels.append(msg[pos + 1:pos + 1 + length].decode("ascii"))
        pos += 1 + length
    return ".".join(labels), (after if after is not None else pos)


def parse_response(msg):
    query_id, flags, qdcount, ancount, _, _ = struct.unpack(">HHHHHH", msg[:12])
    pos = 12
    for _ in range(qdcount):
        _, pos = read_name(msg, pos)
        pos += 4
    answers = []
    for _ in range(ancount):
        name, pos = read_name(msg, pos)
        rtype, _, ttl, rdlength = struct.unpack(">HHIH", msg[pos:pos + 10])
        pos += 10
        if rtype == 1:
            value = ".".join(str(b) for b in msg[pos:pos + rdlength])
        elif rtype in (2, 5, 12):
            value = read_name(msg, pos)[0]
        else:
            value = msg[pos:pos + rdlength].hex()
        pos += rdlength
        answers.append((name, TYPES.get(rtype, rtype), ttl, value))
    return query_id, flags, answers


if __name__ == "__main__":
    print(encode_name("www.wikipedia.org"))
    print(build_query("www.wikipedia.org", 0x1234).hex(" "))

    # A real answer from 8.8.8.8 to exactly that query (captured, so the output never changes).
    RESPONSE = bytes.fromhex(
        "123481800001000200000000037777770977696b697065646961036f72670000010001"
        "c00c0005000100004b6200110464796e610977696b696d65646961c01a"
        "c02f00010001000000390004b90f3be0")
    query_id, flags, answers = parse_response(RESPONSE)
    print(hex(query_id), hex(flags), len(answers), "answers")
    for answer in answers:
        print(answer)
```

### פלט צפוי
```text
b'\x03www\twikipedia\x03org\x00'
12 34 01 00 00 01 00 00 00 00 00 00 03 77 77 77 09 77 69 6b 69 70 65 64 69 61 03 6f 72 67 00 00 01 00 01
0x1234 0x8180 2 answers
('www.wikipedia.org', 'CNAME', 19298, 'dyna.wikimedia.org')
('dyna.wikimedia.org', 'A', 57, '185.15.59.224')
```

### הסבר
**ה-`\t` בשורה הראשונה הוא לא באג.** האורך של `wikipedia` הוא 9, והבית 9 הוא במקרה התו Tab, אז Python מציג אותו כ-`\t`. בשורת ההקס רואים שזה פשוט `09`.

**הדחיסה בפעולה.** ב-CNAME, הערך `dyna.wikimedia.org` כתוב כ-`dyna`, ‏`wikimedia`, ואז `c0 1a`: מצביע למיקום 26, שם מופיע `org` של השאלה. והתשובה השנייה מתחילה ב-`c0 2f`: מצביע אל `dyna.wikimedia.org` שבתוך התשובה הראשונה. מי שלא מטפל במצביעים יקרא `0xc0` כאורך 192 ויתרסק.

**לנסות על אמת.** ב-UDP זה שלוש שורות: `sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)`, ‏`sock.sendto(build_query("www.github.com", 7), ("8.8.8.8", 53))`, ו-`parse_response(sock.recvfrom(512)[0])`. ככה בדיוק הקלטנו את `RESPONSE`. ה-TTL והכתובות ישתנו מפעם לפעם.

## net-04.q21 · code · 3
**שרת DNS משלך** (במקום תרגיל 4.18 של הספר). שרת UDP שעונה מתוך טבלה:

1. `make_answer(query)`: שם מתוך `RECORDS` עם Type ‏A: תשובה עם רשומה אחת (Flags ‏`0x8580`, ‏TTL 60, השם כמצביע `0xC00C`). שם מהטבלה עם Type אחר (למשל AAAA): תשובה תקינה **בלי** רשומות. שם שלא בטבלה: ‏NXDOMAIN (Flags ‏`0x8583`). אותיות גדולות וקטנות לא משנות.
2. `serve(host, port)`: לולאה של `recvfrom`, ‏`make_answer` ו-`sendto`. חבילה שבורה לא מפילה את השרת (מדפיסים הודעה ולא עונים).

אחרי שהבדיקה עוברת, הריצו את `dns_server.py` (על פורט 53) ובחלון אחר:

```shell
nslookup www.google.co.il 127.0.0.1
nslookup www.ynet.co.il 127.0.0.1
```

### קוד התחלה
```python title=dns_server.py
import socket
import struct
from dns_tools import read_name

RECORDS = {
    "www.google.co.il": "127.0.0.1",
    "printer.home": "192.168.1.50",
}
TTL = 60
PORT = 53


def make_answer(query):
    # TODO: id, name, type from the query; the question part is query[12:pos + 4]
    pass


def serve(host="127.0.0.1", port=PORT):
    # TODO
    pass


if __name__ == "__main__":
    serve()
```

```python title=test_dns_server.py
import socket
import threading
import time
from dns_tools import build_query, parse_response
import dns_server

PORT = 5300  # the test uses its own port, so it also works while your server runs on 53
threading.Thread(target=dns_server.serve, kwargs={"port": PORT}, daemon=True).start()
time.sleep(0.3)

client = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
client.settimeout(1)


def ask(packet):
    client.sendto(packet, ("127.0.0.1", PORT))
    try:
        response, _ = client.recvfrom(512)
    except socket.timeout:
        return "no answer"
    query_id, flags, answers = parse_response(response)
    return f"id={query_id} rcode={flags & 0xF} answers={answers}"


print(ask(build_query("www.google.co.il", 1)))
print(ask(build_query("WWW.Google.CO.IL", 2)))
print(ask(build_query("printer.home", 3)))
print(ask(build_query("www.google.co.il", 4, qtype=28)))
print(ask(build_query("www.ynet.co.il", 5)))
print(ask(b"hello"))
print(ask(build_query("printer.home", 6)))
```

### רמז
התשובה מתחילה כמו השאלה: אותו ID, ואותו קטע שאלה (`query[12:pos + 4]`) מועתק כמו שהוא. מה שמשתנה: ה-Flags, מונה התשובות, ורשומת התשובה שמתווספת בסוף.

### רמז
רשומת A: ‏`struct.pack(">HHHIH", 0xC00C, 1, 1, TTL, 4)` ואחריה ארבעת הבתים של הכתובת: `bytes(int(x) for x in "192.168.1.50".split("."))`.

### רמז
ב-Windows, ‏`recvfrom` של UDP יכול לזרוק `ConnectionResetError` אם תשובה קודמת שלך הגיעה לפורט שכבר נסגר. זה לא אומר כלום על החבילה הבאה: תופסים וממשיכים.

### פתרון
```python title=dns_server.py
import socket
import struct
from dns_tools import read_name

RECORDS = {
    "www.google.co.il": "127.0.0.1",
    "printer.home": "192.168.1.50",
}
TTL = 60
PORT = 53


def make_answer(query):
    query_id = struct.unpack(">H", query[:2])[0]
    name, pos = read_name(query, 12)
    qtype = struct.unpack(">H", query[pos:pos + 2])[0]
    question = query[12:pos + 4]
    name = name.lower()

    if name not in RECORDS:
        return struct.pack(">HHHHHH", query_id, 0x8583, 1, 0, 0, 0) + question
    if qtype != 1:
        return struct.pack(">HHHHHH", query_id, 0x8580, 1, 0, 0, 0) + question
    ip = bytes(int(part) for part in RECORDS[name].split("."))
    answer = struct.pack(">HHHIH", 0xC00C, 1, 1, TTL, 4) + ip
    return struct.pack(">HHHHHH", query_id, 0x8580, 1, 1, 0, 0) + question + answer


def serve(host="127.0.0.1", port=PORT):
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.bind((host, port))
        print(f"DNS server on {host}:{port}")
        while True:
            try:
                query, client = sock.recvfrom(512)
            except ConnectionResetError:
                continue
            try:
                response = make_answer(query)
            except (IndexError, struct.error, UnicodeDecodeError):
                print("ignored a packet that is not a DNS query")
                continue
            sock.sendto(response, client)


if __name__ == "__main__":
    serve()
```

### פלט צפוי
```text
DNS server on 127.0.0.1:5300
id=1 rcode=0 answers=[('www.google.co.il', 'A', 60, '127.0.0.1')]
id=2 rcode=0 answers=[('WWW.Google.CO.IL', 'A', 60, '127.0.0.1')]
id=3 rcode=0 answers=[('printer.home', 'A', 60, '192.168.1.50')]
id=4 rcode=0 answers=[]
id=5 rcode=3 answers=[]
ignored a packet that is not a DNS query
no answer
id=6 rcode=0 answers=[('printer.home', 'A', 60, '192.168.1.50')]
```

### הסבר
**מה `nslookup` הראה אצלנו:**

```text
Server:  UnKnown
Address:  127.0.0.1

Name:    www.google.co.il
Address:  127.0.0.1
```

ול-`www.ynet.co.il`: ‏`Non-existent domain`. ה-`UnKnown` הוא בגלל שאילתת ה-PTR ש-`nslookup` שולח קודם (שאלה 18): השרת שלנו לא מכיר את השם של `127.0.0.1` ועונה NXDOMAIN. ואין `Non-authoritative answer`, כי הדלקנו בתשובה את ביט ה-AA (‏`0x0400`, "אני אחראי על השם הזה"): ‏`0x8580` = ‏`0x8180` + ‏`0x0400`.

**למה פורט 53 ולא פורט אחר.** ל-`nslookup` יש אפשרות `-port=`, אבל ב-Windows היא לא עובדת: ראינו בהסנפה שהשאילתות יצאו לפורט 53 בכל מקרה. פורט 53 ב-Windows לא דורש הרשאות מנהל.

**מה הספר עושה אחרת, ולמה ויתרנו.** בתרגיל 4.18 קובץ `bat` מחליף את שרת ה-DNS של כל המחשב ל-`127.0.0.1`, כדי שהדפדפן ישאל את השרת שלך. זה דורש מנהל, ואם שוכחים להחזיר, האינטרנט במחשב "נשבר". ‏`nslookup` עם שרת מפורש בודק את אותו קוד בלי לגעת בהגדרות. וגם אם תחליף, Google עובד רק ב-HTTPS, אז הדפדפן לא יציג את דף ה-HTTP שלך.

**זו התקפה אמיתית.** מי ששולט בתשובות ה-DNS שלך שולט בכתובת שהדפדפן שלך פונה אליה (DNS Spoofing). זו אחת הסיבות ש-HTTPS בודק תעודה: גם אם ה-DNS שיקר, השרת המזויף לא יכול להוכיח שהוא `google.co.il`.

## net-04.q22 · theory · 3
**מחקר פרוטוקול: SMTP** (עמ׳ 132–133). הורידו את ההסנפות של הספר, [smtp1.pcap](https://data.cyber.org.il/networks/c04/smtp1.pcap) ו-[smtp2.pcap](https://data.cyber.org.il/networks/c04/smtp2.pcap), ופתחו אותן ב-Wireshark עם המסנן `smtp`. כמו בספר, **בלי לחפש באינטרנט**: רק מה שרואים בהסנפה.

1. מה כתובת ה-IP של המחשב ששולח את המייל? באיזה פורט השרת מאזין?
2. כתבו את רשימת הפקודות של הלקוח לפי הסדר, ומה כל אחת עושה. מה מבנה התשובות של השרת?
3. מה שונה בין המייל ב-`smtp1` למייל ב-`smtp2`, ומה נשאר זהה?
4. אחת הפקודות מכילה מחרוזת ב-Base64. פענחו אותה ב-Python. מה גיליתם, ומה זה אומר על אבטחה?

### רמז
Follow ← TCP Stream על פקטת SMTP מציג את כל השיחה. הלקוח באדום, השרת בכחול.

### רמז
ב-Python 3: ‏`import base64`, ואז `base64.b64decode("...")`. התוצאה היא bytes. (הקוד בספר, ‏`.decode('base64')`, הוא של Python 2 ולא עובד היום.)

### פתרון
**1. כתובת ופורט.** המחשב השולח הוא `192.168.42.32`. השרת מאזין בפורט **25**, הפורט הקלאסי של SMTP.

**2. השיחה, לפי הסדר:**

| פקודה | מה היא עושה | תשובה טובה |
|---|---|---|
| (התחברות) | השרת פותח בברכה | `220` |
| `EHLO` | הלקוח מציג את עצמו ומבקש את רשימת היכולות של השרת | `250`, בכמה שורות |
| `AUTH PLAIN <base64>` | התחברות עם שם משתמש וסיסמה | `235` |
| `MAIL FROM:<...>` | מי השולח | `250` |
| `RCPT TO:<...>` | למי. פקודה נפרדת לכל נמען | `250` |
| `DATA` | "מכאן מתחיל המייל עצמו" | `354` |
| (תוכן המייל) | Headers כמו `Subject`, שורה ריקה, הגוף, ובסוף שורה שיש בה רק `.` | `250` |
| `QUIT` | סיום | `221` |

כל תשובה של השרת מתחילה בקוד של שלוש ספרות, כמו ב-HTTP: ‏2xx הצלחה, ‏3xx "המשך" (כמו `354`: שלח את התוכן), ‏5xx שגיאה. תשובה של כמה שורות כתובה עם `-` אחרי הקוד בכל שורה חוץ מהאחרונה: `250-...` ואז `250 ...`.

**3. מה שונה ומה זהה.** **שונה:** הנמענים (ב-`smtp2` יש שתי פקודות `RCPT TO`), הנושא (`Get Ready!` מול `Let's have party!`), התוכן, וב-`smtp1` יש גם תמונה מצורפת (`Content-Type: image/jpeg` בתוך ה-DATA). **זהה:** השרת, השולח, וההתחברות: אותה מחרוזת `AUTH PLAIN` בדיוק.
**4. Base64.** אחרי פענוח מתקבל `\x00` + כתובת המייל + `\x00` + **הסיסמה**, בטקסט גלוי. ‏Base64 הוא **קידוד, לא הצפנה**: הוא הופך בתים לתווים שאפשר לשלוח בפרוטוקול טקסט, וכל אחד יכול להפוך אותו בחזרה בשורה אחת. מי שהסניף את הרשת הזו קיבל את החשבון.

### הסבר
בגלל סעיף 4, היום SMTP כמעט לא רץ גלוי. בתשובה ל-`EHLO` בהסנפה כבר מופיעה היכולת `STARTTLS`: פקודה שהופכת את החיבור למוצפן **לפני** ה-`AUTH`. הלקוח בהסנפה לא השתמש בה. שרתי דואר היום דורשים הצפנה (בדרך כלל בפורט 587 או 465), וספקי אינטרנט ביתיים חוסמים יציאה לפורט 25. לכן בשאלה 23 כותבים לקוח מול שרת תרגול מקומי, ולא מול שרת דואר אמיתי.

## net-04.q23 · code · 3
**לקוח SMTP** (החלק השני של המחקר). כתוב `send_mail(host, port, user, password, sender, recipients, subject, body)` שמנהל את כל השיחה משאלה 22 מול `fake_smtp.py`, שרת תרגול שמדפיס כל מה שעובר:

1. `read_reply(f)`: קוראת תשובה אחת, גם של כמה שורות, ומחזירה `(code, text)`.
2. `command(sock, f, line, expected)`: שולחת שורה (אם יש), קוראת תשובה, וזורקת `SMTPError` אם הקוד הוא לא הצפוי.
3. ההתחברות ב-`AUTH PLAIN`, כמו בהסנפה של הספר.
4. **שורה בגוף שמתחילה בנקודה** מקבלת נקודה נוספת לפניה (כדי שלא תיראה כמו סוף המייל). השרת מוריד אותה בצד שלו.

### קוד התחלה
```python title=smtp_client.py
import base64
import socket


class SMTPError(Exception):
    pass


def read_reply(f):
    """One reply, maybe several lines ('250-...' continues, '250 ...' ends). -> (code, text)"""
    # TODO
    pass


def command(sock, f, line, expected):
    # TODO
    pass


def send_mail(host, port, user, password, sender, recipients, subject, body):
    with socket.create_connection((host, port), timeout=10) as sock:
        f = sock.makefile("rb")
        # TODO: 220, EHLO, AUTH PLAIN, MAIL FROM, RCPT TO (each), DATA, the message, QUIT
```

```python title=fake_smtp.py
"""A tiny practice SMTP server: one client at a time, prints the whole conversation."""
import base64
import socket

USERS = {"dana@example.com": "pa55word"}


def session(client):
    f = client.makefile("rb")

    def reply(text):
        print("S:", text)
        client.sendall(text.encode() + b"\r\n")

    reply("220 mail.example.com Gamma practice SMTP")
    state = "start"
    while True:
        line = f.readline().decode()
        if not line:
            return
        line = line.rstrip("\r\n")
        print("C:", line)
        verb = line.split(" ", 1)[0].upper()
        if verb == "EHLO":
            reply("250-mail.example.com hello")
            reply("250-SIZE 1000000")
            reply("250 AUTH PLAIN")
            state = "hello"
        elif verb == "AUTH" and state == "hello":
            _, user, password = base64.b64decode(line.split(" ")[2]).decode().split("\0")
            if USERS.get(user) == password:
                reply("235 2.7.0 authenticated")
                state = "auth"
            else:
                reply("535 5.7.8 bad user name or password")
        elif verb == "MAIL" and state == "auth":
            reply("250 2.1.0 sender ok")
            state = "mail"
        elif verb == "RCPT" and state in ("mail", "rcpt"):
            reply("250 2.1.5 recipient ok")
            state = "rcpt"
        elif verb == "DATA" and state == "rcpt":
            reply("354 end the message with <CRLF>.<CRLF>")
            message = []
            while (data_line := f.readline().decode().rstrip("\r\n")) != ".":
                message.append(data_line[1:] if data_line.startswith(".") else data_line)
            print("--- message ---")
            print("\n".join(message))
            print("---------------")
            reply("250 2.6.0 message accepted")
            state = "auth"
        elif verb == "QUIT":
            reply("221 2.0.0 bye")
            return
        else:
            reply("503 5.5.1 bad sequence of commands")


def serve(port=2525, sessions=None):
    with socket.socket() as server:
        server.bind(("127.0.0.1", port))
        server.listen()
        while sessions is None or sessions > 0:
            client, _ = server.accept()
            with client:
                session(client)
            if sessions is not None:
                sessions -= 1
```

```python title=test_smtp.py
import threading
import time
import fake_smtp
from smtp_client import SMTPError, send_mail

threading.Thread(target=fake_smtp.serve, kwargs={"port": 2525}, daemon=True).start()
time.sleep(0.3)

body = "Hi Yoni,\nthe meeting moved to 16:00.\n.this line starts with a dot\nBye"
send_mail("127.0.0.1", 2525, "dana@example.com", "pa55word", "dana@example.com",
          ["yoni@example.com", "noa@example.com"], "Meeting", body)
print("== sent")
try:
    send_mail("127.0.0.1", 2525, "dana@example.com", "wrong", "dana@example.com",
              ["yoni@example.com"], "Again", "x")
except SMTPError as e:
    print("== error:", e)
```

### רמז
`sock.makefile("rb")` עוטף את ה-Socket באובייקט שיש לו `readline()`: הוא קורא מה-Socket עד `\n` ושומר את השאר לקריאה הבאה. זו בדיוק הלולאה שכתבת בשאלה 9, רק לשורה אחת. בכתיבה ממשיכים להשתמש ב-`sock.sendall`.

### רמז
בתשובה של כמה שורות, התו הרביעי בכל שורה הוא `-`, ובשורה האחרונה הוא רווח: ‏`line[3:4] != "-"` אומר שהתשובה נגמרה. מי שקורא רק שורה אחת אחרי `EHLO` יקרא את שאר השורות בתור התשובה ל-`AUTH`, וכל השיחה תזוז בצעד.

### רמז
`AUTH PLAIN`: מקודדים ב-Base64 את המחרוזת `"\0" + user + "\0" + password`. ‏`base64.b64encode(...)` מקבלת bytes ומחזירה bytes, אז `.encode()` לפני ו-`.decode()` אחרי.

### פתרון
```python title=smtp_client.py
import base64
import socket


class SMTPError(Exception):
    pass


def read_reply(f):
    """One reply, maybe several lines ('250-...' continues, '250 ...' ends). -> (code, text)"""
    lines = []
    while True:
        line = f.readline().decode()
        if not line:
            raise SMTPError("the server closed the connection")
        lines.append(line[4:].rstrip("\r\n"))
        if line[3:4] != "-":
            return int(line[:3]), "\n".join(lines)


def command(sock, f, line, expected):
    if line is not None:
        sock.sendall(line.encode() + b"\r\n")
    code, text = read_reply(f)
    if code != expected:
        raise SMTPError(f"{line!r} -> {code} {text}")
    return text


def send_mail(host, port, user, password, sender, recipients, subject, body):
    with socket.create_connection((host, port), timeout=10) as sock:
        f = sock.makefile("rb")
        command(sock, f, None, 220)
        command(sock, f, "EHLO gamma-client", 250)
        token = base64.b64encode(f"\0{user}\0{password}".encode()).decode()
        command(sock, f, f"AUTH PLAIN {token}", 235)
        command(sock, f, f"MAIL FROM:<{sender}>", 250)
        for recipient in recipients:
            command(sock, f, f"RCPT TO:<{recipient}>", 250)
        command(sock, f, "DATA", 354)
        lines = [f"From: {sender}", f"To: {', '.join(recipients)}", f"Subject: {subject}", ""]
        lines += body.split("\n")
        lines = ["." + line if line.startswith(".") else line for line in lines]
        sock.sendall(("\r\n".join(lines) + "\r\n.\r\n").encode())
        command(sock, f, None, 250)
        command(sock, f, "QUIT", 221)
```

### פלט צפוי
```text
S: 220 mail.example.com Gamma practice SMTP
C: EHLO gamma-client
S: 250-mail.example.com hello
S: 250-SIZE 1000000
S: 250 AUTH PLAIN
C: AUTH PLAIN AGRhbmFAZXhhbXBsZS5jb20AcGE1NXdvcmQ=
S: 235 2.7.0 authenticated
C: MAIL FROM:<dana@example.com>
S: 250 2.1.0 sender ok
C: RCPT TO:<yoni@example.com>
S: 250 2.1.5 recipient ok
C: RCPT TO:<noa@example.com>
S: 250 2.1.5 recipient ok
C: DATA
S: 354 end the message with <CRLF>.<CRLF>
--- message ---
From: dana@example.com
To: yoni@example.com, noa@example.com
Subject: Meeting

Hi Yoni,
the meeting moved to 16:00.
.this line starts with a dot
Bye
---------------
S: 250 2.6.0 message accepted
C: QUIT
S: 221 2.0.0 bye
== sent
S: 220 mail.example.com Gamma practice SMTP
C: EHLO gamma-client
S: 250-mail.example.com hello
S: 250-SIZE 1000000
S: 250 AUTH PLAIN
C: AUTH PLAIN AGRhbmFAZXhhbXBsZS5jb20Ad3Jvbmc=
S: 535 5.7.8 bad user name or password
== error: 'AUTH PLAIN AGRhbmFAZXhhbXBsZS5jb20Ad3Jvbmc=' -> 535 5.7.8 bad user name or password
```

### הסבר
**הנקודה.** המייל נגמר בשורה שיש בה רק `.`. אם בגוף יש שורה שמתחילה בנקודה, ובמיוחד שורה שהיא **רק** נקודה, השרת יחשוב שהמייל נגמר באמצע, והמשך הגוף יתפרש כפקודות. לכן הלקוח מכפיל נקודה בתחילת שורה, והשרת מוריד אחת. אותו רעיון כמו `\"` בתוך מחרוזת: מסמנים שהתו המיוחד הוא חלק מהתוכן.

**`From:` מול `MAIL FROM`.** ‏`MAIL FROM` ו-`RCPT TO` הם ה"מעטפה": לאן השרת מעביר את המייל. ‏`From:` ו-`To:` בתוך ה-DATA הם רק מה שמוצג לקורא, והשרת לא בודק אותם. בגלל זה אפשר לזייף מייל "מאת" מישהו אחר, ובגלל זה המציאו מנגנונים כמו SPF ו-DKIM.

**הסיסמה בפלט.** תסתכלו על שורת ה-`AUTH`: כל מי שרואה את התעבורה יכול לפענח אותה, כמו בשאלה 22. בתרגול מקומי זה בסדר. מול שרת אמיתי, ספריית `smtplib` של Python עושה את כל השיחה הזו, וגם `starttls()`.

## שאלות נפוצות

### השרת שלי עובד, אבל הדפדפן מציג את הדף בלי עיצוב ובלי תמונות
השרת מחזיר `Content-Type` לא נכון (או בכלל לא) לקבצי CSS ותמונות, או שהוא מחפש אותם בנתיב הלא נכון. פתח `F12` ← Network: כל שורה אדומה היא קובץ שנכשל, ובלשונית Headers שלה רואים מה השרת החזיר.

### בדפדפן כתוב ERR_CONNECTION_REFUSED
השרת לא רץ, או שהוא מאזין לפורט אחר. בדוק שהחלון של השרת פתוח ושהפורט בכתובת (`:8080`) זהה ל-`PORT` בקוד.

### הדפדפן מסתובב ולא נטען, והשרת נתקע
השרת מחכה ל-`recv` שלא יגיע: חסר timeout (שאלה 9), או שהשרת מחכה שהלקוח יסגור את החיבור לפני שהוא עונה. הדפדפן לא סוגר: הוא מחכה לתשובה.

### שיניתי את הקובץ באתר, ובדפדפן עדיין רואים את הישן
Cache (שאלה 15). ‏`Ctrl+F5` מבקש הכל מחדש. בזמן פיתוח אפשר גם לסמן ב-`F12` ← Network את **Disable cache**, וזה עובד כל עוד חלון ה-F12 פתוח.

### ב-PowerShell, ‏`curl -v` נותן שגיאה מוזרה
ב-Windows PowerShell, ‏`curl` הוא שם אחר לפקודה `Invoke-WebRequest`, שלא מכירה את `-v`. כתוב `curl.exe` עם הסיומת, או הרץ ב-cmd.

### `nslookup` עונה `Server: UnKnown`
זה לא שגיאה. ‏`nslookup` מנסה להציג את **השם** של שרת ה-DNS (בשאילתת PTR), ואם לשרת אין שם כזה, הוא כותב UnKnown. התשובה עצמה מופיעה מתחת.

### `OSError: [WinError 10013]` כשהשרת מנסה לפתוח פורט
תוכנה אחרת כבר תפסה את הפורט, או ש-Windows שמר אותו לעצמו (זה קורה עם Hyper-V ו-WSL, גם בפורטים כמו 8080). תחליף פורט, למשל 8000 או 8888. אם זה פורט 53, ייתכן שרץ אצלך שירות DNS אחר (למשל של Docker).
