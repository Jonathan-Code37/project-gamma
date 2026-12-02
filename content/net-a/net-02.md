# net-02 · תכנות ב-Sockets

פרק 2 בספר (עמ׳ 38–60): כותבים לקוח ושרת ב-Python עם המודול `socket`, ובסוף בונים פרוטוקול קטן משלכם. בפרק הזה עובדים עם TCP: חיבור קבוע בין שני צדדים, שדרכו עובר זרם של בתים.

סדר הקריאות בשני הצדדים:

| לקוח | שרת |
|---|---|
| `socket.socket()` | `socket.socket()` |
| | `bind(("0.0.0.0", 8820))`: תופס פורט |
| | `listen()`: מתחיל לקבל חיבורים |
| `connect(("127.0.0.1", 8820))` | `accept()`: מחזיר socket חדש ללקוח, ואת הכתובת שלו |
| `send` / `recv` | `send` / `recv` על ה-socket החדש |
| `close()` | `close()` לשניהם |

שלושה כללים שחוזרים בכל התרגילים:

1. **רק bytes.** שולחים `text.encode()` ומקבלים `data.decode()`.
2. **`recv` מחכה.** היא נחסמת עד שמגיע משהו. אם היא מחזירה `b''`, הצד השני סגר את החיבור.
3. **TCP הוא זרם ולא הודעות.** מה ששלחו בשתי קריאות יכול להגיע בקריאה אחת, ולהפך. לכן צריך פרוטוקול (שאלות 8–10).

> אל תקרא לקובץ שלך `socket.py`: הוא יסתיר את המודול האמיתי של Python.

## net-02.q01 · mcq · 1
מה מזהה Socket בצד אחד של חיבור?

- [ ] כתובת IP בלבד
- [ ] מספר פורט בלבד
- [x] צמד של כתובת IP ומספר פורט
- [ ] כתובת MAC

### הסבר
כתובת IP מזהה **מחשב**, ופורט (מספר בין 0 ל-65535) מזהה **תוכנה** בתוך המחשב. כמו כתובת של בניין ומספר דירה. על אותו מחשב רצות הרבה תוכנות, ולכן IP לבד לא מספיק. אותו פורט קיים בכל מחשב, ולכן גם פורט לבד לא מספיק. כתובת MAC שייכת לשכבה נמוכה יותר ולא משתתפת בכתובת של Socket.

## net-02.q02 · code · 2
השלם שרת echo ב-TCP: הוא מקבל לקוח אחד, מחזיר לו כל הודעה שקיבל, ונסגר כשהלקוח שולח `quit` או מתנתק.

### קוד התחלה
```python title=echo_server.py
import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind(("0.0.0.0", 8820))
server.listen()
print("waiting for a client...")
# TODO: accept a client, then loop: recv -> send back, until "quit"
```

### רמז
`accept()` מחזירה **שני** דברים: socket חדש ללקוח, והכתובת שלו.

### רמז
כשהלקוח סוגר את החיבור, `recv` מחזירה `b''` (bytes ריק).

### פתרון
```python title=echo_server.py
import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind(("0.0.0.0", 8820))
server.listen()
print("waiting for a client...")

client, address = server.accept()
print("client connected:", address)
while True:
    data = client.recv(1024)
    if not data:              # the client closed the connection
        break
    if data.decode() == "quit":
        break
    client.send(data)         # echo it back

client.close()
server.close()
```

### הסבר
- `accept()` נחסמת עד שלקוח מתחבר, ומחזירה socket **חדש** שמיועד רק ללקוח הזה. ה-socket המקורי נשאר "בהאזנה".
- הנתונים ב-sockets הם `bytes`. כדי להשוות למחרוזת צריך `decode()`.
- **מלכודת:** TCP הוא זרם ולא "הודעות". ברשת מקומית ובהודעות קצרות זה עובד, אבל `recv(1024)` יכול להחזיר חצי הודעה או שתי הודעות מחוברות. בשאלות 8–10 בונים פרוטוקול עם שדה אורך שפותר את זה.

כדי לבדוק את השרת צריך לקוח: זו השאלה הבאה.

## net-02.q03 · theory · 2
למה לשרת יש שני sockets (אחד מ-`socket()` ואחד שחוזר מ-`accept()`), ולקוח מסתפק באחד?

### פתרון
ה-socket הראשון של השרת הוא **socket מאזין**: הוא לא מעביר נתונים בכלל, רק מקבל בקשות חיבור חדשות. כל קריאה ל-`accept()` יוצרת socket **מחובר** חדש, שמייצג חיבור אחד עם לקוח אחד. הלקוח לא צריך להאזין לאף אחד: הוא יוצר socket אחד ומתחבר איתו (`connect`) ישירות לשרת.

### הסבר
ההפרדה הזו היא מה שמאפשר לשרת לשרת כמה לקוחות: ה-socket המאזין ממשיך לקבל חיבורים, ולכל לקוח יש socket משלו. סגירה של socket של לקוח מסיימת רק את השיחה איתו. סגירה של ה-socket המאזין אומרת שהשרת לא מקבל יותר אף אחד. בפרק 12 משתמשים בדיוק בזה עם `select`.

## net-02.q04 · code · 1
כתוב לקוח לשרת ה-echo מהשאלה הקודמת. הלקוח מבקש מהמשתמש הודעה, שולח אותה, ומדפיס את מה שחזר, שוב ושוב. כשהמשתמש כותב `quit`, הלקוח שולח אותה ונסגר.

### קוד התחלה
```python title=echo_client.py
import socket

client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
client.connect(("127.0.0.1", 8820))
# TODO: loop: input -> send -> recv -> print, until the user types quit
client.close()
```

### רמז
השרת **לא עונה** על `quit`, הוא פשוט נסגר. מה יקרה אם הלקוח יחכה לתשובה גם אחרי `quit`?

### רמז
מה קורה אם המשתמש לוחץ Enter בלי לכתוב כלום? נסה, ותראה שהלקוח נתקע.

### פתרון
```python title=echo_client.py
import socket

client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
client.connect(("127.0.0.1", 8820))

while True:
    text = input("message (quit to stop): ")
    if not text:
        continue                  # sending b"" sends nothing, so no reply would come
    client.send(text.encode())
    if text == "quit":
        break                     # the server closes without answering "quit"
    reply = client.recv(1024)
    if not reply:
        print("the server closed the connection")
        break
    print("server:", reply.decode())

client.close()
```

### פלט צפוי
מריצים קודם את השרת, ורק אחריו את הלקוח:
```text
message (quit to stop): hello
server: hello
message (quit to stop): how are you?
server: how are you?
message (quit to stop): quit
```
גם הודעות בעברית חוזרות כמו שהן.

### הסבר
- **הודעה ריקה:** `send(b"")` לא שולח שום דבר ברשת, ולכן השרת לא יקבל כלום ולא יענה, וה-`recv` של הלקוח יחכה לנצח. לכן מדלגים עליה.
- **`quit`:** אם הלקוח היה מחכה לתשובה, הוא היה מקבל `b''` כי השרת סגר. הבדיקה `if not reply` מטפלת גם במקרה שהשרת נפל באמצע.
- **עברית עובדת**, כי `encode()` ו-`decode()` משתמשים ב-UTF-8 כברירת מחדל בשני הצדדים. שים לב: "שלום" הוא 4 תווים, אבל 8 בתים. זה יהיה חשוב בשאלה 10.
- אם הלקוח נכשל עם `ConnectionRefusedError`, השרת לא רץ (או שהוא על פורט אחר).

## net-02.q05 · mcq · 1
הלקוח סגר את החיבור בצורה מסודרת (קרא ל-`close()`). מה תחזיר קריאה ל-`recv(1024)` בצד השרת?

- [ ] `None`
- [x] `b''` (bytes ריק)
- [ ] היא תחכה לנצח
- [ ] היא תזרוק `ConnectionError`

### הסבר
`b''` הוא הסימן המוסכם ל"הצד השני סיים לשלוח". זו הסיבה שבודקים `if not data: break`.

- `None`: ‏`recv` לא מחזירה `None` אף פעם. היא מחזירה bytes, וכשאין מה להחזיר זה bytes ריק.
- "תחכה לנצח": זה קורה כשהחיבור **פתוח** ופשוט לא נשלח כלום. אחרי סגירה מסודרת היא חוזרת מיד.
- `ConnectionError`: לא בסגירה מסודרת. אבל ב-Windows, אם הצד השני נסגר בכוח (למשל עצרת את התוכנית שלו באמצע, או שהוא סגר כשנשארו אצלו נתונים שלא קרא), הרבה פעמים מקבלים `ConnectionResetError` ‏(WinError 10054). שרת יציב מטפל בשני המקרים.

## net-02.q06 · theory · 2
השרת שלך עושה `bind(("127.0.0.1", 8820))`, והכל עובד כשהלקוח רץ על אותו מחשב. חבר מנסה להתחבר מהמחשב שלו, באותה רשת ביתית, ומקבל שגיאה.

1. מה ההבדל בין `bind` ל-`"127.0.0.1"` לבין `bind` ל-`"0.0.0.0"`?
2. לאיזו כתובת צריך הלקוח של החבר להתחבר?
3. מה עוד יכול לחסום את החיבור?

### פתרון
1. `127.0.0.1` היא כתובת **פנימית** של המחשב (loopback). מידע שנשלח אליה לא יוצא לרשת בכלל, ולכן שרת שקשור אליה מקבל חיבורים רק מאותו מחשב. ‏`0.0.0.0` אומרת "כל הכתובות של המחשב הזה": גם loopback וגם כרטיס הרשת, ולכן מחשבים אחרים יכולים להתחבר.
2. לכתובת של המחשב של השרת **ברשת הביתית**: מריצים `ipconfig` במחשב של השרת ולוקחים את `IPv4 Address` (למשל `192.168.1.23`). לא `127.0.0.1` (אצל החבר זה המחשב שלו עצמו) ולא `0.0.0.0` (זו לא כתובת שמתחברים אליה).
3. **חומת האש של Windows** במחשב של השרת. בהרצה הראשונה של שרת Windows שואל אם לאפשר גישה, וצריך לאשר לרשתות פרטיות. גם אנטי-וירוס יכול לחסום. ושני המחשבים צריכים להיות על אותה רשת (אותו Wi-Fi).

### הסבר
סדר בדיקה טוב: קודם `ping` מהמחשב של החבר לכתובת של השרת, כדי לבדוק שהם רואים זה את זה. אבל זכור מפרק 1: אם `ping` לא עונה, זה לא אומר בהכרח שאין חיבור. חומת האש של Windows חוסמת `ping` כברירת מחדל ברשתות מסוימות.

**מלכודת:** לשנות בלקוח את הכתובת ל-`0.0.0.0`. ‏`0.0.0.0` היא כתובת ל-`bind` בלבד, בצד השרת.

## net-02.q07 · mcq · 2
מה המשמעות של המספר ב-`server.listen(5)`?

- [ ] השרת ישרת לכל היותר 5 לקוחות לאורך כל הזמן שהוא רץ
- [x] כמה חיבורים יכולים לחכות בתור עד שהשרת יקרא ל-`accept()`
- [ ] כמה שניות `listen` מחכה לחיבור לפני שהיא מוותרת
- [ ] הגודל המקסימלי, בבתים, של הודעה אחת

### הסבר
מערכת ההפעלה מקבלת חיבורים חדשים גם כשהתוכנית עסוקה, ושומרת אותם בתור. כל `accept()` מוציאה חיבור אחד מהתור. המספר הוא גודל התור הזה (backlog). בלי מספר, Python בוחרת ערך סביר.

- "5 לקוחות בסך הכל": אין הגבלה כזו. כל עוד קוראים ל-`accept()`, אפשר לקבל כמה לקוחות שרוצים, אחד אחרי השני.
- "שניות": ‏`listen` לא מחכה בכלל, היא חוזרת מיד. מי שמחכה הוא `accept()`, ואין לו זמן קצוב אלא אם מגדירים `settimeout`.
- "גודל הודעה": את זה קובע הפרמטר של `recv`, וגם הוא רק מקסימום לקריאה אחת.

## net-02.q08 · theory · 2
לקוח מריץ `sock.send(b"hello")` ומיד אחריה `sock.send(b"world")`. השרת מריץ פעם אחת `data = client.recv(1024)`. מה יכול להיות ב-`data`? למה?

### פתרון
כל אחת מהאפשרויות האלה, ועוד:

- `b"helloworld"`: שתי הקריאות הגיעו יחד. ברשת מקומית זה המצב הנפוץ.
- `b"hello"`: רק הראשונה הגיעה עד עכשיו. ‏`world` תגיע ב-`recv` הבא.
- `b"hel"`: רק חלק. זה נדיר בהודעות קצרות, אבל קורה בהודעות גדולות ובאינטרנט.

הסיבה: TCP מעביר **זרם של בתים** ולא שומר גבולות בין קריאות `send`. הוא רק מבטיח שהבתים יגיעו כולם ובסדר הנכון. ‏`recv(1024)` מחזירה את מה שכבר הגיע, עד 1024 בתים, בלי לדעת איפה "הודעה" נגמרת.

אפשר לראות את זה בלי שרת בכלל:
```python title=stream_demo.py
import socket

a, b = socket.socketpair()      # two connected sockets, no server needed
a.send(b"hello")
a.send(b"world")
print(b.recv(1024))
a.close()
b.close()
```
אצלי זה הדפיס `b'helloworld'`.

### הסבר
**מלכודת:** "זה עבד לי בבדיקה, אז זה נכון". בבדיקה על אותו מחשב הכל מגיע מהר ויחד, ולכן הבאג לא נראה. הוא מופיע כשהרשת איטית או כשההודעות גדולות.

הפתרון הוא **פרוטוקול**: הסכם בין הצדדים איך לדעת איפה הודעה נגמרת. שתי הדרכים הנפוצות הן שדה אורך בתחילת ההודעה, או תו מפריד בסופה. זה הנושא של השאלות הבאות.

## net-02.q09 · theory · 2
חבר הציע פרוטוקול: כל הודעה נשלחת כאורך שלה (בספרות) ואחריו ההודעה עצמה. למשל `5hello`. הצד המקבל קורא קודם את האורך, ואז את ההודעה.

1. הראה הודעה שבה הצד המקבל לא יכול לדעת איפה המספר נגמר.
2. הצע שני תיקונים, ואמור מה החיסרון של כל אחד.

### פתרון
**1. איפה זה נשבר.** אם המקבל קורא ספרה אחת, ההודעה `hello world!` (12 תווים) נשלחת כ-`12hello world!`, והוא קורא `1` ואז תו אחד בלבד. אם הוא קורא "ספרות עד שמגיע תו שאינו ספרה", ההודעה `7up` (3 תווים) נשלחת כ-`37up`, והוא קורא את המספר **37**. בשני המקרים הוא לא יודע איפה האורך נגמר והתוכן מתחיל.

**2. שני תיקונים:**

- **רוחב קבוע עם אפסים מובילים:** האורך תמיד 4 ספרות, `0012hello world!`. המקבל קורא בדיוק 4 בתים. **חיסרון:** יש מקסימום (9999 בתים ב-4 ספרות), וכל הודעה קצרה משלמת 4 בתים.
- **תו מפריד אחרי האורך:** `12|hello world!`. המקבל קורא עד ה-`|` הראשון. התו `|` יכול להופיע גם בתוך ההודעה, כי אחרי שיודעים את האורך כבר לא מחפשים אותו. **חיסרון:** צריך לקרוא את האורך בית אחרי בית, וצריך לטפל בשולח שלא שם מפריד בכלל.

### הסבר
ב-Python, ‏`str(12).zfill(4)` נותן `"0012"`. בשאלה הבאה כותבים פרוטוקול עם רוחב קבוע של 4 ספרות.

**מלכודת:** "אז שולחים מפריד בסוף ההודעה, בלי אורך בכלל". זה עובד רק אם ההודעה לא יכולה להכיל את המפריד. עם `\n` כמפריד, הודעה של כמה שורות כבר שוברת את זה.

## net-02.q10 · code · 3
כתוב את הקובץ `protocol.py` לפרוטוקול עם שדה אורך של 4 ספרות. שלוש פונקציות:

- `build_message(text)` מחזירה bytes מוכנים לשליחה: האורך (4 ספרות) ואחריו ההודעה.
- `recv_exact(sock, size)` מחזירה **בדיוק** `size` בתים, גם אם הם מגיעים בכמה חלקים.
- `recv_message(sock)` קוראת הודעה אחת שלמה ומחזירה אותה כמחרוזת.

הקובץ ישמש גם בשאלות 11 ו-12.

### קוד התחלה
```python title=protocol.py
import socket

LENGTH_DIGITS = 4


def build_message(text):
    # TODO: length field (4 digits) + the message, as bytes
    pass


def recv_exact(sock, size):
    # TODO: call recv until exactly size bytes arrived
    pass


def recv_message(sock):
    # TODO: read the length field, then exactly that many bytes
    pass


if __name__ == "__main__":
    a, b = socket.socketpair()      # two connected sockets, for testing
    shalom = "\u05e9\u05dc\u05d5\u05dd"    # 4 Hebrew letters, 8 bytes in UTF-8
    for text in ["hi", shalom, "", "x" * 9999]:
        a.sendall(build_message(text))
        got = recv_message(b)
        verdict = "ok" if got == text else "BAD"
        print(f"{len(text)} chars, {len(text.encode())} bytes -> {verdict}")
    a.close()
    b.close()
```

### רמז
`recv(n)` מחזירה **עד** `n` בתים, לא בדיוק `n`. לכן `recv_exact` צריכה לולאה.

### רמז
הבדיקה של `shalom` ("שלום" בעברית) נכשלת? בדוק מה אתה סופר: תווים או בתים.

### פתרון
```python title=protocol.py
import socket

LENGTH_DIGITS = 4


def build_message(text):
    data = text.encode()                        # count BYTES, not characters
    if len(data) >= 10 ** LENGTH_DIGITS:
        raise ValueError("message too long for the length field")
    return str(len(data)).zfill(LENGTH_DIGITS).encode() + data


def recv_exact(sock, size):
    """Call recv until exactly size bytes arrived."""
    data = b""
    while len(data) < size:
        chunk = sock.recv(size - len(data))
        if not chunk:
            raise ConnectionError("the other side closed the connection")
        data += chunk
    return data


def recv_message(sock):
    header = recv_exact(sock, LENGTH_DIGITS)
    if not header.isdigit():
        raise ValueError(f"bad length field: {header!r}")
    data = recv_exact(sock, int(header))
    return data.decode(errors="replace")        # bad UTF-8 becomes U+FFFD, no crash


if __name__ == "__main__":
    a, b = socket.socketpair()      # two connected sockets, for testing
    shalom = "\u05e9\u05dc\u05d5\u05dd"    # 4 Hebrew letters, 8 bytes in UTF-8
    for text in ["hi", shalom, "", "x" * 9999]:
        a.sendall(build_message(text))
        got = recv_message(b)
        verdict = "ok" if got == text else "BAD"
        print(f"{len(text)} chars, {len(text.encode())} bytes -> {verdict}")
    a.close()
    b.close()
```

### פלט צפוי
```text
2 chars, 2 bytes -> ok
4 chars, 8 bytes -> ok
0 chars, 0 bytes -> ok
9999 chars, 9999 bytes -> ok
```

### הסבר
- **בתים ולא תווים:** אם סופרים `len(text)`, "שלום" נשלחת עם אורך `0004` אבל היא 8 בתים. המקבל קורא 4 בתים (חצי מילה), וארבעת הבתים שנשארו נקראים כ"שדה האורך" של ההודעה הבאה. כל ההמשך יוצא משובש.
- **`recv_exact`:** זה הלב של הפרוטוקול. מבקשים רק את מה שחסר (`size - len(data)`), כדי לא לקרוא בטעות בתים של ההודעה הבאה.
- **`sendall` ולא `send`:** ‏`send` יכולה לשלוח רק חלק מהבתים ולהחזיר כמה נשלחו. ‏`sendall` ממשיכה עד שהכל נשלח.
- **`ValueError` ו-`ConnectionError`:** הפונקציות לא מחליטות מה לעשות בשגיאה, הן רק מודיעות עליה. מי שקורא להן (השרת בשאלה הבאה) מחליט.
- **`socketpair()`** יוצרת שני sockets מחוברים זה לזה, וכך אפשר לבדוק פרוטוקול בלי להריץ שרת ולקוח.

## net-02.q11 · code · 3
בנה **שרת פקודות** מעל `protocol.py`. השרת מקבל לקוח אחד ועונה על הפקודות האלה:

| בקשה | תשובה |
|---|---|
| `ECHO hi there` | `hi there` |
| `UPPER hi` | `HI` |
| `WORDS a b c` | `3` (מספר המילים) |
| `ADD 2 40` | `42` |
| `BYE` | `bye`, ואז השרת סוגר את החיבור |

שם הפקודה לא תלוי באותיות גדולות או קטנות (`add 2 40` עובד). **השרת אסור שיקרוס**, מה שלא יישלח אליו: פקודה לא מוכרת, `ADD` בלי שני מספרים שלמים, הודעה ריקה, לקוח שנעלם באמצע, או שדה אורך שבור.

### קוד התחלה
```python title=command_server.py
import socket
from protocol import build_message, recv_message   # from question 10

PORT = 8821


def handle_command(text):
    """Return (reply, keep_going)."""
    # TODO: ECHO, UPPER, WORDS, ADD, BYE, and an error reply for anything else
    return "ERR not implemented", True


def serve():
    server = socket.socket()
    server.bind(("0.0.0.0", PORT))
    server.listen()
    print("command server on port", PORT)
    client, address = server.accept()
    print("client connected:", address)
    keep_going = True
    while keep_going:
        request = recv_message(client)   # TODO: the client vanished? sent garbage?
        reply, keep_going = handle_command(request)
        print(f"{request!r} -> {reply!r}")
        client.sendall(build_message(reply))
    client.close()
    server.close()


if __name__ == "__main__":
    serve()
```

לקוח לבדיקה (מוכן, לא צריך לשנות):
```python title=command_client.py
import socket
from protocol import build_message, recv_message

sock = socket.socket()
sock.connect(("127.0.0.1", 8821))
while True:
    request = input("> ")
    sock.sendall(build_message(request))
    try:
        reply = recv_message(sock)
    except ConnectionError:
        print("the server closed the connection")
        break
    print(reply)
    if reply == "bye":
        break
sock.close()
```

### רמז
בדוק את `handle_command` לבד, בלי רשת בכלל: `print(handle_command("add 2 40"))`. ככה מוצאים באגים בלוגיקה בלי להריץ שני חלונות.

### רמז
`text.split(maxsplit=1)` מחלקת לשם הפקודה ולכל השאר. ‏`int("x")` זורקת `ValueError`.

### רמז
אחרי שדה אורך שבור, השרת כבר לא יודע איפה ההודעה הבאה מתחילה. האם כדאי להמשיך לקרוא?

### פתרון
```python title=command_server.py
import socket
from protocol import build_message, recv_message   # from question 10

PORT = 8821


def handle_command(text):
    """Return (reply, keep_going). Never raises, whatever the client sent."""
    parts = text.split(maxsplit=1)
    if not parts:
        return "ERR empty command", True
    command = parts[0].upper()
    argument = parts[1] if len(parts) > 1 else ""

    if command == "ECHO":
        return argument, True
    if command == "UPPER":
        return argument.upper(), True
    if command == "WORDS":
        return str(len(argument.split())), True
    if command == "ADD":
        numbers = argument.split()
        if len(numbers) == 2:
            try:
                return str(int(numbers[0]) + int(numbers[1])), True
            except ValueError:
                pass
        return "ERR ADD needs two whole numbers", True
    if command == "BYE":
        return "bye", False
    return f"ERR unknown command {command}", True


def drop_pending(sock):
    """Read and throw away whatever already arrived, without blocking."""
    sock.settimeout(0.2)
    try:
        while sock.recv(4096):
            pass
    except socket.timeout:
        pass


def serve():
    server = socket.socket()
    server.bind(("0.0.0.0", PORT))
    server.listen()
    print("command server on port", PORT)
    client, address = server.accept()
    print("client connected:", address)
    keep_going = True
    while keep_going:
        try:
            request = recv_message(client)
        except ConnectionError:
            print("the client left without BYE")
            break
        except ValueError:
            # broken length field: we no longer know where the next message starts
            client.sendall(build_message("ERR wrong protocol"))
            drop_pending(client)
            print("wrong protocol, closing")
            break
        reply, keep_going = handle_command(request)
        print(f"{request!r} -> {reply!r}")
        client.sendall(build_message(reply))
    client.close()
    server.close()


if __name__ == "__main__":
    serve()
```

### פלט צפוי
בחלון של השרת, אחרי שהלקוח שלח את הבקשות האלה (הפורט של הלקוח ישתנה):
```text
command server on port 8821
client connected: ('127.0.0.1', 51234)
'ECHO hi there' -> 'hi there'
'add 2 40' -> '42'
'ADD 2' -> 'ERR ADD needs two whole numbers'
'ADD 2 x' -> 'ERR ADD needs two whole numbers'
'WORDS  a  b c ' -> '3'
'PING' -> 'ERR unknown command PING'
'' -> 'ERR empty command'
'BYE' -> 'bye'
```

### הסבר
- **הפרדה בין לוגיקה לרשת:** `handle_command` לא יודעת שיש sockets. היא מקבלת מחרוזת ומחזירה מחרוזת, ולכן קל לבדוק אותה, וקשה לה להפיל את השרת.
- **`split()` בלי פרמטר** מתעלמת מרווחים כפולים ומרווחים בקצוות. לכן `WORDS  a  b c ` נותן 3 ולא 6.
- **שדה אורך שבור → סוגרים.** אחרי שהאורך לא תקין, אין דרך לדעת איפה ההודעה הבאה מתחילה. כל ניחוש (למשל "לזרוק 1024 בתים ולהמשיך") יכול לבלוע הודעה תקינה, או לחכות לנצח לבתים שלא יגיעו. עדיף לענות שגיאה ולסגור, והלקוח יתחבר מחדש.
- **למה `drop_pending` לפני הסגירה:** ב-Windows, סגירה של socket שנשארו בו בתים שלא נקראו שולחת לצד השני "איפוס" (RST). אז הלקוח מקבל `ConnectionResetError` ולא את הודעת השגיאה. קריאה של מה שכבר הגיע, עם זמן קצוב קצר, מונעת את זה.
- **`ConnectionError`** תופסת גם את `ConnectionResetError`, כלומר גם לקוח שנסגר בכוח.

## net-02.q12 · code · 3
בנה העברת קבצים מעל `protocol.py`. הלקוח שולח שם של קובץ. אם הקובץ קיים בתיקייה `shared` של השרת, השרת עונה `OK <size>` ואחר כך שולח את תוכן הקובץ (בתים כמו שהם). אחרת הוא עונה `ERR no such file`. הלקוח שומר את הקובץ בשם `downloaded_<name>`.

הקובץ יכול להיות גדול (תמונה, מגה-בתים), ואסור שהשרת ישלח משהו שנמצא **מחוץ** לתיקייה `shared`.

### קוד התחלה
```python title=file_server.py
import os
import socket
from protocol import build_message, recv_message

SHARED = "shared"          # the only folder this server may send from


def send_file(sock, request):
    # TODO: answer "OK <size>" + the file's bytes, or "ERR no such file"
    pass


server = socket.socket()
server.bind(("0.0.0.0", 8822))
server.listen()
print("file server on port 8822, folder:", os.path.abspath(SHARED))
client, address = server.accept()
send_file(client, recv_message(client))
client.close()
server.close()
```

### רמז
הגודל לא נכנס בשדה האורך של 4 ספרות (קובץ של 3 מגה הוא 7 ספרות), אבל הוא כן נכנס **בתוך** הודעת הסטטוס: `OK 3000000`. אחרי ההודעה הזו הלקוח יודע בדיוק כמה בתים לקרוא.

### רמז
פותחים את הקובץ ב-`"rb"` ושומרים ב-`"wb"`. בלי `encode` ובלי `decode`: תמונה היא לא טקסט.

### רמז
מה יקרה אם הלקוח יבקש `..\secret.txt`? נסה `os.path.basename`.

### פתרון
```python title=file_server.py
import os
import socket
from protocol import build_message, recv_message

SHARED = "shared"          # the only folder this server may send from
CHUNK = 64 * 1024


def send_file(sock, request):
    name = os.path.basename(request)            # "..\\secret.txt" -> "secret.txt"
    path = os.path.join(SHARED, name)
    if not name or not os.path.isfile(path):
        sock.sendall(build_message("ERR no such file"))
        return
    size = os.path.getsize(path)
    sock.sendall(build_message(f"OK {size}"))
    with open(path, "rb") as f:                 # bytes as they are, no encode
        while True:
            chunk = f.read(CHUNK)
            if not chunk:
                break
            sock.sendall(chunk)


server = socket.socket()
server.bind(("0.0.0.0", 8822))
server.listen()
print("file server on port 8822, folder:", os.path.abspath(SHARED))
client, address = server.accept()
send_file(client, recv_message(client))
client.close()
server.close()
```

```python title=file_client.py
import socket
from protocol import build_message, recv_message

name = input("file name: ")
sock = socket.socket()
sock.connect(("127.0.0.1", 8822))
sock.sendall(build_message(name))

status = recv_message(sock)
if not status.startswith("OK "):
    print("server:", status)
else:
    size = int(status.split()[1])
    received = 0
    with open("downloaded_" + name, "wb") as f:
        while received < size:
            chunk = sock.recv(min(64 * 1024, size - received))
            if not chunk:
                raise ConnectionError("connection closed in the middle of the file")
            f.write(chunk)
            received += len(chunk)
    print(f"saved downloaded_{name} ({received} bytes)")
sock.close()
```

### פלט צפוי
```text
file name: photo.jpg
saved downloaded_photo.jpg (3000000 bytes)
```
ובקשה לקובץ מחוץ לתיקייה:
```text
file name: ..\secret.txt
server: ERR no such file
```

### הסבר
- **קוראים בחתיכות:** השרת לא טוען את כל הקובץ לזיכרון, והלקוח מבקש כל פעם רק את מה שחסר (`size - received`). כך אפשר להעביר גם קבצים גדולים מאוד.
- **הלקוח סופר בתים** עד שהגיע בדיוק `size`. זה אותו רעיון כמו `recv_exact`, רק שכל חתיכה נכתבת מיד לקובץ.
- **אבטחה (path traversal):** בלי `basename`, הבקשה `..\..\Users\you\Desktop\passwords.txt` הייתה יוצאת מהתיקייה ושולחת כל קובץ במחשב. **לעולם לא** מחברים קלט של לקוח לנתיב בלי לנקות אותו.
- **נתיבים ב-Windows:** ב-Python, ‏`"C:\new\test.txt"` הוא לא מה שנראה: `\n` הוא שורה חדשה ו-`\t` הוא טאב. כותבים `r"C:\new\test.txt"` או `"C:\\new\\test.txt"`.

לבדיקה: צור תיקייה `shared` ליד השרת, שים בה תמונה, הרץ את השרת ואחריו את הלקוח. השווה את הגודל של שני הקבצים.

## שאלות נפוצות

### קיבלתי OSError: Address already in use (או WinError 10048). מה זה?
התוכנית הקודמת עדיין מחזיקה את הפורט, או שהחיבור הקודם עוד בסגירה. ודא שהשרת הקודם נסגר (גם ב-VS Code, בכל הטרמינלים), חכה כמה שניות, או נסה פורט אחר (וזכור לשנות אותו גם בלקוח).

### קיבלתי ConnectionResetError: [WinError 10054]. מה עשיתי לא נכון?
הצד השני נסגר בכוח: עצרת אותו באמצע, הוא קרס, או שהוא סגר כשנשארו אצלו בתים שלא קרא. זה לא באג ב-Python. שרת טוב תופס `ConnectionError` וממשיך (או נסגר בצורה מסודרת).

### AttributeError: module 'socket' has no attribute 'socket'
כנראה קראת לקובץ שלך `socket.py`, ו-Python מייבא אותו במקום המודול האמיתי. שנה את השם של הקובץ ומחק את התיקייה `__pycache__` שלידו.

### החבר שלי לא מצליח להתחבר לשרת שלי
עבור לפי שאלה 6: השרת עושה `bind` ל-`0.0.0.0`, הלקוח מתחבר לכתובת מ-`ipconfig` של השרת, חומת האש מאשרת, ושני המחשבים על אותה רשת.
