# net-06 · שכבת התעבורה

פרק 6 בספר (עמ׳ 156–216). עד עכשיו שלחנו מידע מתוכנה לתוכנה ולא שאלנו איך זה קורה. **שכבת התעבורה**, השכבה הרביעית, מעבירה מידע **מתהליך במחשב אחד לתהליך במחשב אחר**. היא לא יודעת איך הרשת בנויה: מבחינתה יש "ענן" שפקטות נכנסות אליו בצד אחד ויוצאות בצד השני. את הדרך בתוך הענן מוצאת שכבת הרשת, בפרק הבא.

#### שני התפקידים של השכבה

| תפקיד | מה זה | איפה הוא קיים |
|---|---|---|
| ריבוב (Multiplexing) | כמה תוכנות על אותה כתובת IP, וכל אחת מקבלת רק את המידע שלה | תמיד, בכל פרוטוקול של השכבה |
| העברה אמינה | המידע מגיע כולו, בלי שגיאות ובסדר הנכון | רק בחלק מהפרוטוקולים: ב-TCP כן, ב-UDP לא |

#### פורטים

כתובת IP מזהה את המחשב, ו**פורט** (מספר בין 0 ל-65535) מזהה את התוכנה שבתוכו. כמו כתובת של בניין ומספר של דירה.

- **פורטים מוכרים (Well-known), מ-0 עד 1023:** הארגון IANA הקצה אותם לשירותים. ‏53 ל-DNS, ‏80 ל-HTTP, ‏443 ל-HTTPS, ‏25 ל-SMTP.
- **פורטים מוסכמים:** כשכותבים שרת, בוחרים לו פורט, והלקוח צריך לדעת אותו מראש. בתרגילים שלנו זה 8820 ו-8821.
- **פורט המקור של הלקוח:** מערכת ההפעלה בוחרת אותו לבד: פורט פנוי וזמני (שאלה 2).

**פורט פתוח** = יש תוכנה שמאזינה עליו ומוכנה לקבל חיבור. ב-Windows רואים אותם עם `netstat -an` (שאלה 3).

#### UDP מול TCP

| תכונה | UDP | TCP |
|---|---|---|
| סוג | לא מבוסס קישור, כמו מכתב בדואר | מבוסס קישור, כמו שיחת טלפון |
| לפני שליחה | כלום, פשוט שולחים | Three-Way Handshake |
| הגעה וסדר | לא מובטחים | מובטחים: מספרים סידוריים, ACK ושליחה חוזרת |
| גודל ה-Header | ‏8 בתים | ‏20 בתים לפחות |
| ב-Python | `SOCK_DGRAM`, ‏`sendto`, ‏`recvfrom` | `SOCK_STREAM` (ברירת המחדל), ‏`connect`, ‏`send`, ‏`recv` |
| מתאים ל | שאלה ותשובה קצרות (DNS), קול ווידאו חיים, משחקים | קבצים, דפי אינטרנט, מיילים, צ'אט |

#### ה-Header של UDP

ארבעה שדות, 2 בתים כל אחד: **Source Port**, ‏**Destination Port**, ‏**Length** (אורך ה-Header **ועוד** המידע), ו-**Checksum**, בדיקה שהחבילה לא השתבשה בדרך. ב-IPv4 מותר לשלוח Checksum של 0, שפירושו "בלי בדיקה".

#### TCP: מספר לכל בית

- **Sequence Number:** המספר של הבית הראשון בסגמנט. ‏TCP ממספר **בתים**, לא חבילות. כל צד ממספר את הבתים שהוא שולח, כך שיש שני רצפים נפרדים, אחד לכל כיוון.
- **Acknowledgement Number:** מספר הבית **הבא** שהצד מצפה לקבל. ‏ACK אחד יכול לאשר כמה סגמנטים בבת אחת.
- **SYN ו-FIN "צורכים" מספר אחד**, למרות שאין בהם מידע. ‏ACK בלי מידע לא צורך כלום.
- **ISN (Initial Sequence Number):** כל צד בוחר באקראי את המספר הראשון שלו (שאלה 15).

לחיצת היד: הלקוח שולח `SYN` עם `seq=x`. השרת עונה `SYN+ACK` עם `seq=y, ack=x+1`. הלקוח עונה `ACK` עם `seq=x+1, ack=y+1`, ומעכשיו אפשר לשלוח מידע.

#### מה בדקנו בעצמנו

כל הקוד בפרק רץ אצלנו על Windows 11 עם Scapy 2.8, בלי הרשאות מנהל.

- **Scapy עובד גם מול `127.0.0.1`.** הוא שולח ומקבל TCP ו-UDP דרך ה-loopback, ולכן את סורק הפורטים ואת "המסר הסודי" אפשר לבדוק על מחשב אחד. הספר מבקש שני מחשבים.
- **שרת UDP בלולאה קורס ב-Windows** כשלקוח נעלם לפני שהתשובה הגיעה אליו. הספר לא נתקל בזה, כי השרת שלו עונה פעם אחת ונסגר (שאלה 9).
- **לחיצת יד ב-Scapy נראית אחרת מבספר.** בספר מערכת ההפעלה שולחת RST. אצלנו מול Google לא יצא RST בכלל, ומול `127.0.0.1` הוא יצא (שאלה 20).
- **במקום השרת המוכן של הספר** (`udp_server.pyc`) כותבים את השרת בעצמנו (שאלות 9–10).

## net-06.q01 · mcq · 1
לשכבת התעבורה יש שני תפקידים: ריבוב אפליקציות והעברה אמינה של מידע. מה נכון?

- [ ] שני התפקידים קיימים בכל פרוטוקול של שכבת התעבורה
- [x] ריבוב (בעזרת פורטים) קיים בכל פרוטוקול של השכבה, והעברה אמינה רק בחלק מהם
- [ ] העברה אמינה קיימת תמיד, וריבוב קיים רק ב-TCP
- [ ] את שני התפקידים עושה שכבת הרשת, ושכבת התעבורה רק מעבירה את המידע הלאה

### הסבר
גם UDP, שלא מבטיח כלום, נושא פורט מקור ופורט יעד. בלעדיהם מערכת ההפעלה לא תדע לאיזו תוכנה למסור את החבילה. אמינות היא תוספת שיש לה מחיר: Handshake, ‏ACK ושליחה חוזרת. לכן היא קיימת רק ב-TCP. ושכבת הרשת לא יודעת על פורטים בכלל: היא מעבירה ממחשב למחשב, ושכבת התעבורה מתוכנה לתוכנה.

## net-06.q02 · mcq · 1
הרצת שרת TCP על פורט 8820, חיברת אליו לקוח, ו-`netstat -an` הראה את השורה:

```text
TCP    127.0.0.1:8820         127.0.0.1:61513        ESTABLISHED
```

מי בחר את המספר 61513?

- [ ] השרת, כשקיבל את החיבור ב-`accept`
- [ ] הארגון IANA, שהקצה את הפורט הזה ללקוחות של Python
- [x] מערכת ההפעלה של הלקוח: היא נתנה לו פורט פנוי וזמני כשהוא קרא ל-`connect`
- [ ] ‏Python תמיד משתמש באותו פורט מקור

### הסבר
הלקוח לא קרא ל-`bind`, אז ב-`connect` מערכת ההפעלה בחרה בשבילו פורט פנוי מטווח הפורטים הזמניים. ב-Windows זה 49152–65535 (בודקים עם `netsh int ipv4 show dynamicport tcp`). בהרצה הבאה יהיה מספר אחר.

לשרת צריך פורט קבוע וידוע, כי הלקוח צריך לדעת לאן לפנות. ללקוח לא צריך פורט קבוע: השרת יודע לאן לענות, כי פורט המקור כתוב בחבילה שהגיעה אליו.

## net-06.q03 · theory · 1
**netstat על השרת שלך.** הרץ שרת TCP שמאזין על פורט 8820 (למשל השרת הראשון מפרק 2). בטרמינל נוסף הרץ:

```shell
netstat -n | findstr 8820
netstat -an | findstr 8820
```

אחר כך חבר לשרת לקוח שלא נסגר (שים בסוף שלו `input()`), והרץ שוב את `netstat -an | findstr 8820`.

1. מה הדפיסה כל אחת משתי הפקודות הראשונות? למה יש הבדל?
2. כמה שורות יש אחרי שהלקוח התחבר, ולמה?
3. מה אומר `0.0.0.0:0` בשורה של השרת?

‏`findstr` משאיר רק שורות שמכילות את הטקסט, כמו מסנן ב-Wireshark. הוא עובד גם ב-cmd וגם ב-PowerShell.

### פתרון
**1.** ‏`netstat -n` לא הדפיס כלום. ‏`netstat -an` הדפיס:

```text
  TCP    0.0.0.0:8820           0.0.0.0:0              LISTENING
```

בלי `-a`, ‏netstat מציג רק חיבורים קיימים. שרת שמחכה ללקוח עוד לא בחיבור, הוא במצב `LISTENING`, ולכן צריך `-a` (all) כדי לראות אותו. ‏`-n` מציג מספרים במקום לנסות לתרגם אותם לשמות, וזה גם הרבה יותר מהיר.

**2.** שלוש שורות:

```text
  TCP    0.0.0.0:8820           0.0.0.0:0              LISTENING
  TCP    127.0.0.1:8820         127.0.0.1:61513        ESTABLISHED
  TCP    127.0.0.1:61513        127.0.0.1:8820         ESTABLISHED
```

השרת עדיין מאזין ללקוחות חדשים (השורה הראשונה). החיבור עצמו מופיע **פעמיים**, כי שני הקצוות שלו נמצאים על אותו מחשב: פעם מהצד של השרת (מקומי 8820, מרוחק 61513) ופעם מהצד של הלקוח (מקומי 61513, מרוחק 8820). מול שרת במחשב אחר הייתה מופיעה רק השורה של הלקוח.

**3.** ‏`0.0.0.0` בכתובת המקומית אומר שהשרת מאזין על **כל** כתובות ה-IP של המחשב, כי הוא עשה `bind(("0.0.0.0", 8820))`. ‏`0.0.0.0:0` בכתובת המרוחקת אומר שעוד אין צד שני.

### הסבר
את השורות האלה קיבלנו בהרצה שלנו. פורט הלקוח (61513) יהיה אצלך אחר, ראה שאלה 2. אם מוסיפים `-o`, ‏netstat מוסיף בסוף כל שורה את מספר התהליך (PID). ב-Task Manager, בלשונית Details, רואים איזו תוכנה זו.

## net-06.q04 · theory · 2
לכל אפליקציה: האם היית בוחר TCP או UDP? נמק במשפט אחד.

1. משחק רשת ששולח את המיקום של השחקן 30 פעמים בשנייה
2. העלאה של קובץ עבודה לאתר של בית הספר
3. אפליקציית צ'אט עם הודעות טקסט
4. שאלה לשרת שעון: "מה השעה עכשיו?" (הפרוטוקול NTP)
5. שיחת וידאו

### פתרון
1. **UDP.** מיקום שהגיע באיחור כבר לא שווה כלום, כי עוד 33 אלפיות שנייה יגיע מיקום חדש. לחכות לשליחה חוזרת רק יוסיף לאג.
2. **TCP.** קובץ שחסר בו חלק, או שחלקיו התערבבו, הוא קובץ הרוס. כמה אלפיות שנייה של תקורה לא משנות לאף אחד.
3. **TCP.** הודעה שנעלמה, או שתי הודעות שהגיעו הפוך, הן באג שהמשתמש רואה. עיכוב קטן לא מורגש בצ'אט.
4. **UDP.** שאלה אחת ותשובה אחת, כמו ב-DNS. אם לא הגיעה תשובה, פשוט שואלים שוב. ‏NTP באמת עובד מעל UDP, בפורט 123.
5. **UDP.** כמו בקול: עדיף שיקפוץ פריים אחד מאשר שכל השיחה תיתקע עד שהוא יישלח שוב.

### הסבר
השאלה שמכריעה: **האם מידע שהגיע באיחור עדיין שווה משהו?** אם כן, צריך את כל המידע ובסדר, וזה TCP. אם לא, עדיף להמשיך הלאה, וזה UDP.

במציאות הגבול פחות חד. הרבה אפליקציות בונות אמינות משלהן מעל UDP, רק במקומות שבהם הן צריכות אותה. הדוגמה הגדולה היא **QUIC**, הפרוטוקול שעליו רץ HTTP/3: הוא עובד מעל UDP בפורט 443, ומממש בעצמו אישורים ושליחה חוזרת. ‏Chrome משתמש בו מול YouTube ושאר האתרים של Google, אלא אם מכבים אותו.

## net-06.q05 · mcq · 1
מה מהבאים נכון לגבי UDP?

- [ ] הוא מבטיח שהחבילות יגיעו בסדר הנכון
- [ ] כל תקשורת בו מתחילה ב-Three-Way Handshake
- [x] הוא לא מבטיח הגעה, ולכן הוא פשוט ומהיר ומתאים למשל ל-DNS ולשיחות קול
- [ ] אין לו Header בכלל

### הסבר
UDP מוסיף לחבילה רק את המינימום: פורט מקור, פורט יעד, אורך ו-Checksum, כלומר 8 בתים של Header. אין בו Handshake, אין אישורי קבלה, אין סדר ואין שליחה חוזרת. בשיחת קול עדיף לאבד מילה מאשר לחכות לה. ב-DNS שאילתה אחת קטנה פשוט נשלחת שוב אם לא הגיעה תשובה.

## net-06.q06 · mcq · 2
ב-Wireshark בחרת שאילתת DNS על `www.google.com`. כשלוחצים על שורת ה-DNS, ‏Wireshark מראה ששכבת ה-DNS תופסת 32 בתים. מה הערך בשדה **Length** של שכבת ה-UDP?

- [ ] 32
- [x] 40
- [ ] 60
- [ ] 8

### הסבר
שדה ה-Length של UDP סופר את ה-Header **ועוד** המידע: ‏8 + 32 = 40. בדקנו את זה גם ב-Scapy: בנינו את השאילתה הזו, ו-`IP(bytes(packet))[UDP].len` החזיר 40.

‏8 הוא רק ה-Header. ‏60 הוא אורך הפקטה כולה, עם ה-Header של IP (‏20 + 8 + 32), וזה הערך שכתוב בשדה האורך של שכבת ה-IP.

## net-06.q07 · code · 2
**ספרת ביקורת.** ‏Checksum הוא חישוב קטן על המידע שנשלח יחד איתו, כדי שהצד השני יוכל לגלות שגיאות. הספר מדגים חיבור של כל הספרות. פה נשווה אותו לספרת הביקורת של תעודת זהות ישראלית:

1. מכפילים את הספרות לסירוגין ב-1 וב-2. הספרה הראשונה מוכפלת ב-1, השנייה ב-2, וכן הלאה.
2. אם מכפלה יצאה דו-ספרתית, מחברים את שתי הספרות שלה: 14 נהיה 1 + 4 = 5.
3. מחברים הכל. מספר תעודה (9 ספרות) תקין אם הסכום מתחלק ב-10.

כתוב `weighted_sum(digits)`, ‏`check_digit(first8)` שמחזירה את הספרה התשיעית, ו-`is_valid_id(id9)`.

### קוד התחלה
```python title=id_check.py
def digit_sum(digits):
    """The simplest checksum: add up all the digits."""
    return sum(int(d) for d in digits)


def weighted_sum(digits):
    # TODO: weights 1,2,1,2,...; a two-digit product counts as the sum of its digits
    pass


def check_digit(first8):
    # TODO: the digit that makes weighted_sum of all 9 digits divisible by 10
    pass


def is_valid_id(id9):
    # TODO
    pass


if __name__ == "__main__":
    base = "12345678"
    full = base + str(check_digit(base))
    print("full id:", full, is_valid_id(full))

    typo = "1234567" + "9" + full[-1]   # one digit typed wrong
    swap = "12345687" + full[-1]        # two neighbours swapped
    for name, value in [("typo", typo), ("swap", swap)]:
        print(f"{name}: {value} valid={is_valid_id(value)} "
              f"digit_sum {digit_sum(full[:8])} -> {digit_sum(value[:8])}")
```

### רמז
מכפלה של ספרה ב-2 היא לכל היותר 18. לחבר את שתי הספרות של מספר בין 10 ל-18 זה כמו להחסיר ממנו 9.

### רמז
הספרה התשיעית מוכפלת ב-1. אם הסכום של 8 הספרות הראשונות הוא `s`, צריך להוסיף את מה שחסר עד לעשרת הבאה: `(10 - s % 10) % 10`. ה-`% 10` החיצוני מטפל במקרה ש-`s` כבר מתחלק ב-10.

### פתרון
```python title=id_check.py
def digit_sum(digits):
    """The simplest checksum: add up all the digits."""
    return sum(int(d) for d in digits)


def weighted_sum(digits):
    """Israeli ID style: weights 1,2,1,2,...; a two-digit product counts as the sum of its digits."""
    total = 0
    for i, d in enumerate(digits):
        x = int(d) * (1 if i % 2 == 0 else 2)
        if x > 9:
            x -= 9  # 14 -> 1 + 4 = 5, which is the same as 14 - 9
        total += x
    return total


def check_digit(first8):
    return (10 - weighted_sum(first8) % 10) % 10


def is_valid_id(id9):
    return len(id9) == 9 and id9.isdigit() and weighted_sum(id9) % 10 == 0


if __name__ == "__main__":
    base = "12345678"
    full = base + str(check_digit(base))
    print("full id:", full, is_valid_id(full))

    typo = "1234567" + "9" + full[-1]   # one digit typed wrong
    swap = "12345687" + full[-1]        # two neighbours swapped
    for name, value in [("typo", typo), ("swap", swap)]:
        print(f"{name}: {value} valid={is_valid_id(value)} "
              f"digit_sum {digit_sum(full[:8])} -> {digit_sum(value[:8])}")
```

### פלט צפוי
```text
full id: 123456782 True
typo: 123456792 valid=False digit_sum 36 -> 37
swap: 123456872 valid=False digit_sum 36 -> 36
```

### הסבר
- **טעות בספרה אחת** נתפסת בשתי השיטות. אצלנו סכום הספרות השתנה מ-36 ל-37.
- **החלפה של שתי ספרות שכנות** לא משנה את סכום הספרות (36 ו-36), כי חיבור לא תלוי בסדר. השיטה של הספר לא תופסת אותה. בספרת הביקורת כל מקום מקבל משקל אחר, ולכן החלפה משנה את הסכום. היא נתפסת כמעט תמיד: היוצא מהכלל היחיד הוא החלפה של 0 ו-9.

**למה זה קשור ל-UDP.** גם ה-Checksum של UDP הוא סכום, של מספרים בני 16 ביט (שאלה 8). לכן גם הוא לא מגלה ששני זוגות בתים החליפו מקום. ‏Checksum טוב בתפיסה של רעש אקראי. הוא לא מגן מפני מי שמשנה את המידע בכוונה, כי את ה-Checksum פשוט מחשבים מחדש.

## net-06.q08 · code · 3
**Checksum של UDP, ביד.** הספר לא מסביר איך מחשבים את ה-Checksum של UDP. הנה האלגוריתם:

1. בונים **Pseudo Header**: כתובת IP של המקור (4 בתים), כתובת IP של היעד (4), בית 0, הבית 17 (מספר הפרוטוקול של UDP) ואורך ה-UDP (2). הוא לא נשלח. הוא נכנס רק לחישוב, כדי שחבילה שהגיעה לכתובת הלא נכונה תיכשל בבדיקה.
2. מוסיפים אחריו את ה-Header של UDP, כשבשדה ה-Checksum כתוב 0, ואחריו את המידע. אם האורך אי-זוגי, מוסיפים בסוף בית 0.
3. מחברים הכל כמספרים בני 16 ביט. כל פעם שהסכום עובר את 16 ביט, מורידים את ה"עודף" ומוסיפים אותו לסכום מלמטה.
4. ה-Checksum הוא ההיפוך של הסכום: `~total & 0xFFFF`. אם יצא 0, שולחים 0xFFFF, כי 0 אומר "בלי Checksum".

המקבל מחבר הכל באותה שיטה, **כולל** ה-Checksum. בחבילה תקינה הסכום יוצא 0xFFFF.

כתוב `ones_complement_sum(data)` ו-`udp_checksum(src, dst, sport, dport, payload)`, והשווה ל-Scapy.

### קוד התחלה
```python title=udp_checksum.py
import socket
import struct
from scapy.all import IP, UDP, raw


def ones_complement_sum(data):
    # TODO: pad to an even length, add as 16-bit numbers, fold every carry back in
    pass


def pseudo_header(src, dst, length):
    return socket.inet_aton(src) + socket.inet_aton(dst) + struct.pack("!BBH", 0, 17, length)


def udp_checksum(src, dst, sport, dport, payload):
    # TODO: pseudo header + UDP header (checksum 0) + payload, then invert the sum
    pass


def receiver_ok(src, dst, udp_bytes):
    """The receiver adds everything, checksum included. A correct packet sums to 0xFFFF."""
    return ones_complement_sum(pseudo_header(src, dst, len(udp_bytes)) + udp_bytes) == 0xFFFF


if __name__ == "__main__":
    src, dst = "192.168.1.5", "8.8.8.8"
    for payload in [b"Hello", b"Hi!", b"\x00" * 4]:
        mine = udp_checksum(src, dst, 24601, 53, payload)
        packet = IP(raw(IP(src=src, dst=dst) / UDP(sport=24601, dport=53) / payload))
        print(payload, hex(mine), hex(packet[UDP].chksum), mine == packet[UDP].chksum)

    udp_bytes = bytearray(raw(IP(src=src, dst=dst) / UDP(sport=24601, dport=53) / b"Hello"))[20:]
    print("arrived as sent:", receiver_ok(src, dst, bytes(udp_bytes)))
    udp_bytes[-1] ^= 0x01  # one bit flips on the way: 'o' becomes 'n'
    print("one bit flipped:", receiver_ok(src, dst, bytes(udp_bytes)))
```

### רמז
מספר בן 16 ביט משני בתים: `(data[i] << 8) | data[i + 1]`. ה"עודף" מעל 16 ביט הוא `total >> 16`, ומה שנשאר למטה הוא `total & 0xFFFF`.

### רמז
את ה-Header של UDP בונים עם `struct.pack("!HHHH", sport, dport, length, 0)`, כש-`length = 8 + len(payload)`. ‏`!` אומר סדר בתים של רשת, ו-`H` הוא מספר בן 2 בתים. השתמשנו ב-`struct` כבר בפרק 4.

### פתרון
```python title=udp_checksum.py
import socket
import struct
from scapy.all import IP, UDP, raw


def ones_complement_sum(data):
    """Add the data as 16-bit numbers; a carry out of the top bit is added back at the bottom."""
    if len(data) % 2:
        data += b"\x00"
    total = 0
    for i in range(0, len(data), 2):
        total += (data[i] << 8) | data[i + 1]
        total = (total & 0xFFFF) + (total >> 16)
    return total


def pseudo_header(src, dst, length):
    return socket.inet_aton(src) + socket.inet_aton(dst) + struct.pack("!BBH", 0, 17, length)


def udp_checksum(src, dst, sport, dport, payload):
    length = 8 + len(payload)
    header = struct.pack("!HHHH", sport, dport, length, 0)  # checksum field = 0 while computing
    result = ~ones_complement_sum(pseudo_header(src, dst, length) + header + payload) & 0xFFFF
    return result or 0xFFFF  # 0 means "no checksum", so a real 0 is sent as 0xFFFF


def receiver_ok(src, dst, udp_bytes):
    """The receiver adds everything, checksum included. A correct packet sums to 0xFFFF."""
    return ones_complement_sum(pseudo_header(src, dst, len(udp_bytes)) + udp_bytes) == 0xFFFF


if __name__ == "__main__":
    src, dst = "192.168.1.5", "8.8.8.8"
    for payload in [b"Hello", b"Hi!", b"\x00" * 4]:
        mine = udp_checksum(src, dst, 24601, 53, payload)
        packet = IP(raw(IP(src=src, dst=dst) / UDP(sport=24601, dport=53) / payload))
        print(payload, hex(mine), hex(packet[UDP].chksum), mine == packet[UDP].chksum)

    udp_bytes = bytearray(raw(IP(src=src, dst=dst) / UDP(sport=24601, dport=53) / b"Hello"))[20:]
    print("arrived as sent:", receiver_ok(src, dst, bytes(udp_bytes)))
    udp_bytes[-1] ^= 0x01  # one bit flips on the way: 'o' becomes 'n'
    print("one bit flipped:", receiver_ok(src, dst, bytes(udp_bytes)))
```

### פלט צפוי
```text
b'Hello' 0xa9f6 0xa9f6 True
b'Hi!' 0x6463 0x6463 True
b'\x00\x00\x00\x00' 0xcdca 0xcdca True
arrived as sent: True
one bit flipped: False
```

### הסבר
- **`raw(...)` ואז `IP(...)` שוב:** ‏Scapy ממלא את `chksum` ואת `len` רק כשהוא הופך את הפקטה לבתים. בפקטה שרק בנינו `chksum` הוא עדיין `None`. לכן בונים בתים ומפענחים אותם מחדש.
- **`b"Hi!"`** בודק את המקרה של אורך אי-זוגי. בלי בית ה-0 בסוף, הלולאה הייתה נופלת על `data[i + 1]`.
- **`[20:]`** חותך את 20 הבתים של ה-Header של IP, ומשאיר את ה-UDP: ‏Header ומידע.
- **למה "סכום + היפוך" עובד:** המקבל מחבר את כל המידע, שסכומו `S`, ואת ה-Checksum, שהוא `~S`. מספר ועוד ההיפוך שלו נותנים תמיד 16 אחדות, כלומר 0xFFFF. ביט אחד שהתהפך משנה את `S`, והתוצאה כבר לא 0xFFFF.

## net-06.q09 · code · 2
**שרת UDP שלא נופל.** כתוב `serve(port=8821)`: שרת UDP על `127.0.0.1` שרץ לנצח. על כל הודעה (שם) הוא מדפיס `got 'Omer' from 127.0.0.1` ועונה `Hello, Omer`.

בשאלה הבאה תכתוב לקוח ותריץ בדיקה שמפעילה את שניהם. הבדיקה כוללת גם לקוח "גס רוח", ששולח שם ונסגר מיד, בלי לחכות לתשובה. השרת צריך לשרוד אותו.

### קוד התחלה
```python title=hello_server.py
import socket


def serve(port=8821):
    # TODO: a UDP socket bound to ("127.0.0.1", port); print a start line; answer forever
    pass


if __name__ == "__main__":
    serve()
```

### רמז
בשרת UDP אין `listen` ואין `accept`: אחרי `bind` עושים `recvfrom` בלולאה. הכתובת שחוזרת מ-`recvfrom` היא לאן לשלוח את התשובה עם `sendto`.

### רמז
ב-Windows, אם התשובה הקודמת נשלחה ללקוח שכבר נסגר, ה-`recvfrom` הבא זורק `ConnectionResetError`. צריך לתפוס אותה ולהמשיך ללולאה הבאה.

### פתרון
```python title=hello_server.py
import socket


def serve(port=8821):
    server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    server.bind(("127.0.0.1", port))
    print(f"UDP server on port {port}", flush=True)
    while True:
        try:
            data, client = server.recvfrom(1024)
        except ConnectionResetError:
            # Windows: an earlier reply went to a client that was already gone
            print("an earlier client left before its reply arrived", flush=True)
            continue
        name = data.decode()
        print(f"got {name!r} from {client[0]}", flush=True)
        server.sendto(f"Hello, {name}".encode(), client)


if __name__ == "__main__":
    serve()
```

### הסבר
**המלכודת, כמו שראינו אותה.** הרצנו את השרת של הספר בתוך `while True`, בלי ה-`try`. אחרי הלקוח הגס, השרת קרס:

```text
got Rude
ConnectionResetError: [WinError 10054] An existing connection was forcibly closed by the remote host
```

מה קרה: השרת שלח `Hello, Rude` לפורט שכבר אף אחד לא מאזין עליו. מערכת ההפעלה של הלקוח החזירה הודעת ICMP "Port Unreachable". ‏Windows שומר אותה, וזורק אותה בקריאה **הבאה** של השרת ל-`recvfrom`, כאילו ה-socket נשבר. ב-Linux זה לא קורה. אצל הספר זה לא קרה, כי השרת שם עונה פעם אחת ונסגר.

- **בניגוד לשרת TCP**, אין פה socket חדש לכל לקוח. ‏socket אחד מקבל את כולם, וכל הודעה מגיעה עם הכתובת של השולח שלה.
- **`!r`** מדפיס את השם עם גרשיים. ככה רואים אם הגיעו רווחים או ירידת שורה.
- **`flush=True`** מדפיס מיד. בלי זה, כשהפלט מנותב לקובץ או לתוכנה אחרת, Python צובר אותו ומדפיס בסוף.

## net-06.q10 · code · 2
**לקוח עם timeout.** כתוב `ask(name, port=8821)`: שולח את השם לשרת מהשאלה הקודמת ומחזיר את התשובה. אם תוך 2 שניות לא הגיעה תשובה, היא מחזירה `"timeout"`. אם אף אחד לא מאזין על הפורט, היא מחזירה `"nobody is listening on that port"`.

את `test_hello.py` אל תשנה. הוא מפעיל את השרת שלך ב-Thread, ושולח לו שלושה לקוחות: רגיל, גס רוח, ולקוח לפורט שאף אחד לא מאזין עליו.

### קוד התחלה
```python title=hello_client.py
import socket


def ask(name, port=8821):
    # TODO: send name to ("127.0.0.1", port) over UDP and return the reply
    pass


if __name__ == "__main__":
    print(ask(input("your name: ")))
```

```python title=test_hello.py
import socket
import threading
import time
from hello_server import serve
from hello_client import ask

threading.Thread(target=serve, daemon=True).start()
time.sleep(0.3)
print(ask("Omer"))

rude = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
rude.sendto(b"Rude", ("127.0.0.1", 8821))
rude.close()  # gone before the reply arrives
time.sleep(0.3)

print(ask("Yoav"))
print(ask("Maor", port=8822))
```

### רמז
‏`sock.settimeout(2)` גורם ל-`recvfrom` לזרוק `socket.timeout` אחרי 2 שניות.

### רמז
מול פורט סגור **על אותו מחשב**, ‏Windows לא מגיע ל-timeout: ה-`recvfrom` זורק `ConnectionResetError` כמעט מיד. זו אותה הודעת ICMP מהשאלה הקודמת. כדאי לסגור את ה-socket ב-`finally`, כדי שייסגר בכל אחד משלושת המקרים.

### פתרון
```python title=hello_client.py
import socket


def ask(name, port=8821):
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.settimeout(2)
    try:
        sock.sendto(name.encode(), ("127.0.0.1", port))
        data, server = sock.recvfrom(1024)
        return data.decode()
    except socket.timeout:
        return "timeout"
    except ConnectionResetError:
        return "nobody is listening on that port"
    finally:
        sock.close()


if __name__ == "__main__":
    print(ask(input("your name: ")))
```

### פלט צפוי
```text
UDP server on port 8821
got 'Omer' from 127.0.0.1
Hello, Omer
got 'Rude' from 127.0.0.1
an earlier client left before its reply arrived
got 'Yoav' from 127.0.0.1
Hello, Yoav
nobody is listening on that port
```

### הסבר
- **הלקוח הגס** גרם לשורה `an earlier client left...`. אחריה השרת המשיך, ו-Yoav קיבל תשובה. בלי ה-`try` מהשאלה הקודמת, הבדיקה הייתה נתקעת אחרי `got 'Rude'`.
- **הפורט 8822** החזיר תשובה כמעט מיד, בלי לחכות 2 שניות. מול מחשב אחר זה תלוי בו: יש מחשבים שמחזירים ICMP, ואז מקבלים את אותה שגיאה, ויש שחומת האש שלהם פשוט זורקת את החבילה, ואז מגיעים ל-`timeout`. לכן תופסים את שני המקרים.
- **ב-UDP אין "התחברתי"**: ‏`sendto` מצליח גם כשאף אחד לא מאזין. רק התשובה, או היעדר שלה, מגלים את זה.

## net-06.q11 · code · 2
**כמה עולה חיבור?** בספר (תרגיל 6.7) משווים את זמן התגובה של שרת הדים ב-UDP לשרת הדים ב-TCP. השלם את ארבע הפונקציות, כל אחת שולחת `ping` ומחכה לתשובה:

- `udp_new_socket()`: ‏socket חדש של UDP לכל הודעה
- `tcp_new_connection()`: חיבור TCP חדש לכל הודעה
- `udp_same_socket(sock)` ו-`tcp_same_connection(sock)`: על socket שכבר קיים

**לפני שאתה מריץ:** נחש מה יהיה הסדר מהמהיר לאיטי. אחרי ההרצה: הסבר את התוצאות.

### קוד התחלה
```python title=rtt_compare.py
import socket
import threading
import time

HOST, UDP_PORT, TCP_PORT = "127.0.0.1", 8821, 8820
ROUNDS = 500


def udp_echo_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    server.bind((HOST, UDP_PORT))
    while True:
        try:
            data, client = server.recvfrom(1024)
            server.sendto(data, client)
        except ConnectionResetError:
            continue


def tcp_echo_server():
    server = socket.socket()
    server.bind((HOST, TCP_PORT))
    server.listen()
    while True:
        conn, _ = server.accept()
        with conn:
            while data := conn.recv(1024):
                conn.sendall(data)


def average_us(action):
    start = time.perf_counter()
    for _ in range(ROUNDS):
        action()
    return (time.perf_counter() - start) / ROUNDS * 1_000_000


def udp_new_socket():
    pass  # TODO


def tcp_new_connection():
    pass  # TODO


def udp_same_socket(sock):
    pass  # TODO


def tcp_same_connection(sock):
    pass  # TODO


if __name__ == "__main__":
    threading.Thread(target=udp_echo_server, daemon=True).start()
    threading.Thread(target=tcp_echo_server, daemon=True).start()
    time.sleep(0.3)

    print(f"UDP, new socket each time:     {average_us(udp_new_socket):7.1f} us")
    print(f"TCP, new connection each time: {average_us(tcp_new_connection):7.1f} us")

    # opened only now: the TCP server above serves one connection at a time
    udp = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    tcp = socket.create_connection((HOST, TCP_PORT))
    print(f"UDP, same socket:              {average_us(lambda: udp_same_socket(udp)):7.1f} us")
    print(f"TCP, same connection:          {average_us(lambda: tcp_same_connection(tcp)):7.1f} us")
```

### רמז
‏`with socket.socket(...) as sock:` סוגר את ה-socket בסוף הבלוק. ככה 500 הודעות לא משאירות 500 sockets פתוחים.

### פתרון
```python title=rtt_compare.py
import socket
import threading
import time

HOST, UDP_PORT, TCP_PORT = "127.0.0.1", 8821, 8820
ROUNDS = 500


def udp_echo_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    server.bind((HOST, UDP_PORT))
    while True:
        try:
            data, client = server.recvfrom(1024)
            server.sendto(data, client)
        except ConnectionResetError:
            continue


def tcp_echo_server():
    server = socket.socket()
    server.bind((HOST, TCP_PORT))
    server.listen()
    while True:
        conn, _ = server.accept()
        with conn:
            while data := conn.recv(1024):
                conn.sendall(data)


def average_us(action):
    start = time.perf_counter()
    for _ in range(ROUNDS):
        action()
    return (time.perf_counter() - start) / ROUNDS * 1_000_000


def udp_new_socket():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.sendto(b"ping", (HOST, UDP_PORT))
        sock.recvfrom(1024)


def tcp_new_connection():
    with socket.socket() as sock:
        sock.connect((HOST, TCP_PORT))  # three-way handshake first
        sock.sendall(b"ping")
        sock.recv(1024)


def udp_same_socket(sock):
    sock.sendto(b"ping", (HOST, UDP_PORT))
    sock.recvfrom(1024)


def tcp_same_connection(sock):
    sock.sendall(b"ping")
    sock.recv(1024)


if __name__ == "__main__":
    threading.Thread(target=udp_echo_server, daemon=True).start()
    threading.Thread(target=tcp_echo_server, daemon=True).start()
    time.sleep(0.3)

    print(f"UDP, new socket each time:     {average_us(udp_new_socket):7.1f} us")
    print(f"TCP, new connection each time: {average_us(tcp_new_connection):7.1f} us")

    # opened only now: the TCP server above serves one connection at a time
    udp = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    tcp = socket.create_connection((HOST, TCP_PORT))
    print(f"UDP, same socket:              {average_us(lambda: udp_same_socket(udp)):7.1f} us")
    print(f"TCP, same connection:          {average_us(lambda: tcp_same_connection(tcp)):7.1f} us")
```

### פלט צפוי
```text
UDP, new socket each time:       754.1 us
TCP, new connection each time:  1482.0 us
UDP, same socket:                 30.6 us
TCP, same connection:             32.3 us
```
(אחת ההרצות שלנו. ‏us הן מיקרו-שניות, מיליוניות שנייה. המספרים אצלך יהיו אחרים, והם קופצים כשהמחשב עסוק, אבל הסדר נשאר.)

### הסבר
**הודעה עצמה עולה אותו דבר** ב-UDP וב-TCP: כ-30 מיקרו-שניות. על אותו מחשב אין כבלים ואין מרחק, ורוב הזמן הולך על Python ועל מערכת ההפעלה.

**ההקמה היא מה שיקר.** ‏socket חדש עולה כ-700 מיקרו-שניות ב-Windows, פי 20 מהודעה. חיבור TCP חדש עולה כפול מזה, כי מעבר ל-socket יש Three-Way Handshake לפני ההודעה וסגירה אחריה.

**מול שרת רחוק** ההבדל גדל, ולכן הספר מבקש להריץ מול מחשב אחר. נניח שהלוך-חזור לשרת לוקח 50 אלפיות שנייה. אז ב-UDP ההודעה יוצאת מיד, וב-TCP צריך קודם לחכות לסיבוב שלם של SYN ו-SYN+ACK. כלומר, חיבור TCP חדש לוקח בערך פי 2 מהודעה ב-UDP. לכן דפדפנים שומרים חיבורים פתוחים ומשתמשים בהם שוב, ולכן DNS עובד ב-UDP.

**ההשוואה הראשונה שכתבנו הייתה לא הוגנת.** השווינו "UDP עם socket חדש" ל-"TCP על חיבור פתוח", ו-UDP יצא פי 20 **יותר איטי**. מדידה טובה משנה רק דבר אחד בכל פעם.

## net-06.q12 · code · 2
**שאילתת DNS ב-Scapy.** כתוב `resolve(name, server="8.8.8.8")`. היא בונה שאילתת DNS בעצמה (‏IP, ‏UDP לפורט 53, ‏DNS ו-DNSQR), שולחת עם `sr1`, ומחזירה:

- רשימה של כתובות ה-IPv4 שבתשובה. תשובות שאינן כתובת, כמו CNAME, מדלגים עליהן.
- `[]` אם אין שם כזה.
- `None` אם השרת לא ענה תוך 2 שניות.

### קוד התחלה
```python title=scapy_resolve.py
import sys
from scapy.all import IP, UDP, DNS, DNSQR, sr1

TYPE_A = 1


def resolve(name, server="8.8.8.8"):
    # TODO
    pass


if __name__ == "__main__":
    for name in sys.argv[1:] or [input("domain: ")]:
        addresses = resolve(name)
        if addresses is None:
            print(f"{name}: no answer (timeout)")
        elif not addresses:
            print(f"{name}: no such name")
        else:
            print(f"{name}: {', '.join(addresses)}")
```

### רמז
בלי `rd=1` (‏Recursion Desired), השרת עלול לענות רק את מה שהוא יודע בעצמו. השאילתה: `IP(dst=server) / UDP(sport=24601, dport=53) / DNS(rd=1, qd=DNSQR(qname=name))`.

### רמז
התשובות נמצאות ב-`response[DNS].an`. ב-Scapy 2.8 זו רשימה רגילה, ואם אין תשובות היא `None` או ריקה. לכל תשובה יש `type` (‏1 זה A, ‏5 זה CNAME) ו-`rdata`.

### פתרון
```python title=scapy_resolve.py
import sys
from scapy.all import IP, UDP, DNS, DNSQR, sr1

TYPE_A = 1


def resolve(name, server="8.8.8.8"):
    """IPv4 addresses of name; [] if there is no such name; None if the server did not answer."""
    query = IP(dst=server) / UDP(sport=24601, dport=53) / DNS(rd=1, qd=DNSQR(qname=name))
    response = sr1(query, timeout=2, verbose=0)
    if response is None:
        return None
    return [rr.rdata for rr in (response[DNS].an or []) if rr.type == TYPE_A]


if __name__ == "__main__":
    for name in sys.argv[1:] or [input("domain: ")]:
        addresses = resolve(name)
        if addresses is None:
            print(f"{name}: no answer (timeout)")
        elif not addresses:
            print(f"{name}: no such name")
        else:
            print(f"{name}: {', '.join(addresses)}")
```

### פלט צפוי
```text
python scapy_resolve.py www.facebook.com www.ynet.co.il nosuch.invalid
www.facebook.com: 57.144.238.1
www.ynet.co.il: 23.209.214.52
nosuch.invalid: no such name
```
(הריצה שלנו. הכתובות אצלך כנראה יהיו אחרות.)

### הסבר
- **ל-`www.facebook.com` חזרו שתי תשובות:** ‏CNAME, שאומר שהשם האמיתי הוא `star-mini.c10r.facebook.com`, ואחריה A עם הכתובת. הסינון לפי `type` השאיר רק את הכתובת. ל-`www.google.com` חזרו אצלנו 8 תשובות מסוג A, ו-`resolve` מחזירה את כולן.
- **`nosuch.invalid`:** השרת ענה, אבל עם `rcode=3` (‏"No such name") ובלי תשובות. לכן חזרה רשימה ריקה ולא `None`.
- **הספר כותב `DNS(qdcount=1)`.** ב-Scapy 2.8 זה לא נחוץ: ‏Scapy סופר את השאילתות לבד כשהוא בונה את הבתים.
- **`rdata`** של A הוא מחרוזת כמו `'57.144.238.1'`. של CNAME הוא `bytes`. גם זו סיבה לסנן לפני `join`.

## net-06.q13 · code · 2
**מסר סודי במספרי פורטים** (תרגיל 6.13 בספר). יואב ומאור מעבירים הודעות בלי לכתוב אותן בפקטה: כל אות נשלחת כחבילת UDP **ריקה**, לפורט שהמספר שלו הוא קוד ה-ASCII של האות. ‏`ord('H')` הוא 72, אז `H` נשלחת לפורט 72.

- `send_secret(message)`: שולחת אות אחרי אות עם Scapy, מפורט מקור 55555, ובסוף חבילה לפורט 3, שמסמנת סוף.
- `receive_secret(iface)`: מסניפה רק חבילות UDP מפורט 55555, עד שמגיעה חבילת הסוף, ומחזירה את ההודעה.

הספר מבקש שני מחשבים. עם loopback מספיק אחד: ‏`test_secret.py` מריץ את המקבל ב-Thread, ואז שולח.

### קוד התחלה
```python title=secret_client.py
from scapy.all import IP, UDP, send

SERVER = "127.0.0.1"  # on two computers: the receiver's IP address
MARK = 55555          # our source port, so the receiver can ignore all other traffic
END = 3               # ASCII 3 is "End of Text"


def send_secret(message, server=SERVER):
    # TODO: one empty UDP packet per character, then one to port END
    pass


if __name__ == "__main__":
    send_secret(input("message: "))
```

```python title=secret_server.py
from scapy.all import UDP, sniff, conf

MARK = 55555
END = 3


def receive_secret(iface=None):
    # TODO: sniff until the END packet arrives, then turn the ports back into characters
    pass


if __name__ == "__main__":
    # one computer: listen on loopback. Two computers: receive_secret() with no iface
    print("secret:", receive_secret(conf.loopback_name))
```

```python title=test_secret.py
import threading
import time
from scapy.all import conf
from secret_client import send_secret
from secret_server import receive_secret

for message in ["Hello", "meet at 5!"]:
    result = []
    receiver = threading.Thread(target=lambda: result.append(receive_secret(conf.loopback_name)))
    receiver.start()
    time.sleep(2)  # sniff needs a moment to start
    send_secret(message)
    receiver.join(timeout=10)
    print(repr(message), "->", repr(result[0]) if result else "nothing arrived")
```

### רמז
‏`send` מקבל גם רשימה של פקטות. ‏`inter=0.01` מחכה קצת בין פקטה לפקטה. ההפך של `ord` הוא `chr`: ‏`chr(72)` הוא `'H'`.

### רמז
ל-`sniff` יש `stop_filter`: פונקציה שמקבלת כל פקטה, ו-`sniff` נעצר כשהיא מחזירה `True`. מסנן BPF מתאים: `f"udp and src port {MARK}"`.

### פתרון
```python title=secret_client.py
from scapy.all import IP, UDP, send

SERVER = "127.0.0.1"  # on two computers: the receiver's IP address
MARK = 55555          # our source port, so the receiver can ignore all other traffic
END = 3               # ASCII 3 is "End of Text"


def send_secret(message, server=SERVER):
    packets = [IP(dst=server) / UDP(sport=MARK, dport=ord(ch)) for ch in message]
    packets.append(IP(dst=server) / UDP(sport=MARK, dport=END))
    send(packets, inter=0.01, verbose=0)  # empty packets: the letter is the port number


if __name__ == "__main__":
    send_secret(input("message: "))
```

```python title=secret_server.py
from scapy.all import UDP, sniff, conf

MARK = 55555
END = 3


def receive_secret(iface=None):
    packets = sniff(filter=f"udp and src port {MARK}", iface=iface,
                    stop_filter=lambda p: p[UDP].dport == END)
    return "".join(chr(p[UDP].dport) for p in packets if p[UDP].dport != END)


if __name__ == "__main__":
    # one computer: listen on loopback. Two computers: receive_secret() with no iface
    print("secret:", receive_secret(conf.loopback_name))
```

### פלט צפוי
```text
'Hello' -> 'Hello'
'meet at 5!' -> 'meet at 5!'
```

### הסבר
- **פורט המקור 55555** הוא הדרך של המקבל לזהות את החבילות שלנו. בלעדיו כל חבילת DNS שעוברת ברשת הייתה נהפכת ל"אות".
- **הפורט הוא מספר של 16 ביט**, אז אפשר להגיע עד 65535. זה מספיק לא רק ל-ASCII: גם אותיות בעברית נכנסות (‏`ord` של א' הוא 1488). אימוג'י כבר לא: הקוד שלהם גבוה מ-65535.
- **על שני מחשבים:** ב-`SERVER` שמים את הכתובת של המקבל, והמקבל קורא ל-`receive_secret()` בלי `iface`, כדי להסניף על כרטיס הרשת הרגיל.
- **ה-`time.sleep(2)` בבדיקה** נמצא שם כי `sniff` צריך רגע עד שהוא באמת מסניף. חבילה שנשלחת לפני זה לא נקלטת.

## net-06.q14 · theory · 3
**כמה סודי המסר הסודי?** חזור לפתרון של השאלה הקודמת.

1. מישהו מסניף את הרשת בזמן שיואב שולח `Hello`. מה הוא רואה? האם המסר באמת סודי?
2. אילו שתי בעיות של UDP יכולות לשבש את ההודעה? תן דוגמה לכל אחת, עם `Hello`. ומה קורה אם דווקא חבילת הסוף הלכה לאיבוד?
3. הצע שינוי, בלי לעבור ל-TCP, שיאפשר למקבל לסדר את האותיות ולגלות שאות חסרה. רמז: יש שדה ב-Header של UDP שאנחנו כמעט לא משתמשים בו.

### פתרון
**1. המסר לא סודי בכלל.** ב-Wireshark רואים 6 חבילות UDP ריקות מאותו פורט מקור, לפורטים 72, 101, 108, 108, 111 ו-3. מי שחושד יפענח את זה תוך דקה: מסנן `udp.srcport == 55555` ו-`chr` על כל פורט. זה **קידוד**, לא **הצפנה**. הסוד הוא רק השיטה, ומי שמכיר אותה קורא הכל. לשיטה כזו קוראים Security through Obscurity, וזו לא הגנה.

**2.**
- **אובדן:** אחת מה-`l` לא הגיעה, והמקבל מדפיס `Helo`. אין לו שום דרך לדעת שמשהו חסר.
- **סדר:** ה-`e` עקפה את ה-`H` בדרך, והמקבל מדפיס `eHllo`.
- **חבילת הסוף אבדה:** ‏`sniff` מחכה לנצח, והמקבל לא מדפיס כלום. צריך גם `timeout`.

**3. להשתמש בפורט המקור כמספר סידורי.** האות ה-`i` נשלחת מפורט `50000 + i`, כלומר הפורט אומר איפה האות עומדת בהודעה. חבילת הסוף נשלחת מפורט `50000 + len(message)`, ככה שהמקבל יודע כמה אותיות היו אמורות להגיע.

המקבל ממיין את האותיות לפי פורט המקור, ובודק אילו מספרים חסרים בין 0 לאורך. אם משהו חסר, הוא מחזיר לשולח חבילה עם המספרים החסרים, והשולח שולח רק אותם שוב.

### הסבר
מה שבנינו בסעיף 3 הוא בדיוק הרעיון של TCP: **מספר סידורי** לכל יחידת מידע (אצלנו אות, ב-TCP בית), **אישור** על מה שהגיע ו**שליחה חוזרת** של מה שחסר. ההבדל הוא ש-TCP עושה את זה בשבילך, בתוך מערכת ההפעלה. לכן כמעט אף אחד לא בונה את זה לבד, חוץ ממי שצריך משהו ש-TCP לא נותן, כמו QUIC.

## net-06.q15 · mcq · 2
למה כל צד ב-TCP בוחר Initial Sequence Number אקראי, במקום להתחיל תמיד מ-0?

- [ ] כדי להצפין את המידע שעובר בחיבור
- [x] כדי שחבילה מאוחרת מחיבור קודם בין אותם פורטים לא תתקבל בטעות כחלק מחיבור חדש
- [ ] כי המספר 0 שמור לחבילות SYN
- [ ] כדי שהשרת יוכל לזהות לפי המספר איזה לקוח פנה אליו

### הסבר
נניח שחיבור נפל באמצע, ומיד נפתח חיבור חדש בין אותם פורטים. אם שניהם מתחילים מ-0, חבילה ישנה שהתעכבה ברשת עלולה להגיע עם מספר שנראה בדיוק כמו המספר הבא בחיבור החדש, ולהיכנס לתוכו כאילו היא שלו.

סיבה נוספת, שהספר לא מזכיר: אבטחה. תוקף שרוצה להשתיל חבילה מזויפת בחיבור של מישהו אחר צריך לנחש את ה-Sequence Number. מספר התחלתי אקראי הופך את הניחוש לכמעט בלתי אפשרי. ‏Wireshark מציג כברירת מחדל מספרים יחסיים שמתחילים מ-0, ולכן שם נראה כאילו כולם מתחילים מאפס.

## net-06.q16 · theory · 2
לקוח שולח קובץ של 3000 בתים בשלושה סגמנטים של 1000 בתים. ה-Sequence Number של הסגמנט הראשון הוא 7001.

1. מה ה-Sequence Number של הסגמנט השני ושל השלישי?
2. השרת קיבל את שלושתם ושלח ACK אחד. מה ה-Acknowledgement Number שבו?
3. הפעם הסגמנט השני הלך לאיבוד, והשרת קיבל רק את הראשון ואת השלישי. איזה ACK הוא ישלח אחרי כל אחד מהם? ואיזה ACK הוא ישלח כשהשני יישלח שוב ויגיע?

### פתרון
**1.** ‏8001 ו-9001. כל סגמנט מתחיל איפה שהקודם נגמר: 7001 + 1000 = 8001, ועוד 1000 זה 9001.

**2.** ‏10001. ‏ACK הוא מספר הבית **הבא** שהשרת מחכה לו. הבית האחרון שהגיע הוא 10000.

**3.**
- אחרי הראשון: **ACK 8001**.
- אחרי השלישי: שוב **ACK 8001**. השרת לא יכול לכתוב 10001, כי ACK אומר "קיבלתי **הכל** עד כאן", והבתים 8001–9000 חסרים. הוא שומר את הסגמנט השלישי בצד ומחכה.
- כשהשני מגיע, החור נסגר: **ACK 10001**. האישור הזה מכסה גם את השלישי, שחיכה בצד.

### הסבר
סעיף 2 הוא ה-ACK המצטבר מהספר (עמ׳ 195): אישור אחד על כמה סגמנטים.

בסעיף 3 השולח מקבל **אותו ACK פעמיים**, וזה סימן ברור שמשהו באמצע חסר. בספר כתוב שבשיפורים של TCP הצד המקבל שולח חבילות **NAK**. זה לא מדויק: ב-TCP אין חבילת NAK. מה שיש באמת: אחרי שלושה ACK כפולים, השולח שולח שוב בלי לחכות שהזמן ייגמר (‏Fast Retransmit). יש גם אופציה בשם SACK, שבה המקבל מפרט אילו קטעים כבר הגיעו.

## net-06.q17 · theory · 2
הלקוח בחר ISN של 4000, והשרת בחר ISN של 90000. השלם את הטבלה. בהודעות 4–7 דולק גם דגל ACK, ובשדה "מידע" כתוב מה נשלח.

| # | מי שולח | דגלים | מידע | Seq | Ack |
|---|---|---|---|---|---|
| 1 | לקוח | SYN | אין | 4000 | 0 |
| 2 | שרת | SYN+ACK | אין | ? | ? |
| 3 | לקוח | ACK | אין | ? | ? |
| 4 | לקוח | ACK | `LIST` (‏4 בתים) | ? | ? |
| 5 | שרת | ACK | `3 files` (‏7 בתים) | ? | ? |
| 6 | לקוח | ACK | `GET a.txt` (‏9 בתים) | ? | ? |
| 7 | שרת | ACK | אין | ? | ? |

### פתרון
| # | Seq | Ack | למה |
|---|---|---|---|
| 2 | 90000 | 4001 | ה-ISN של השרת. ה-SYN של הלקוח צרך מספר אחד |
| 3 | 4001 | 90001 | ה-SYN של השרת צרך מספר אחד |
| 4 | 4001 | 90001 | ה-ACK בהודעה 3 היה בלי מידע, אז הוא לא צרך כלום |
| 5 | 90001 | 4005 | הלקוח שלח 4 בתים: 4001 + 4 |
| 6 | 4005 | 90008 | השרת שלח 7 בתים: 90001 + 7 |
| 7 | 90008 | 4014 | הלקוח שלח 9 בתים: 4005 + 9 |

### הסבר
שני כללים מספיקים לכל הטבלה:

**Seq של הודעה** = ה-Ack האחרון שהצד הזה **קיבל**. הצד השני כבר אמר לו "את זה אני מחכה לקבל".

**Ack של הודעה** = ה-Seq של ההודעה האחרונה **שהגיעה מהצד השני**, ועוד הגודל שלה. ‏SYN נחשב כבית אחד. ‏ACK בלי מידע נחשב כאפס.

ב-Wireshark, בהודעה עם מידע, השדה `[Next Sequence Number]` מחשב את הסכום הזה בשבילך.

## net-06.q18 · theory · 2
**בית הדגלים.** כל דגל ב-TCP הוא ביט אחד:

| דגל | FIN | SYN | RST | PSH | ACK | URG |
|---|---|---|---|---|---|---|
| ערך | 0x01 | 0x02 | 0x04 | 0x08 | 0x10 | 0x20 |

1. אילו דגלים דלוקים בכל אחד מהערכים: `0x02`, ‏`0x12`, ‏`0x10`, ‏`0x18`, ‏`0x11`? ומתי רואים כל אחד מהם?
2. סורק פורטים ב-Scapy הדפיס על פורט סגור `<Flag 20 (RA)>`. למה 20?

### פתרון
**1.**
- `0x02` = SYN: החבילה הראשונה בלחיצת יד.
- `0x12` = SYN + ACK (‏0x02 + 0x10): התשובה של השרת ל-SYN.
- `0x10` = ACK בלבד: סוף לחיצת היד, או אישור בלי מידע.
- `0x18` = PSH + ACK (‏0x08 + 0x10): סגמנט עם מידע. ‏PSH מבקש מהמקבל להעביר את המידע לאפליקציה מיד.
- `0x11` = FIN + ACK: הצד הזה סיים לשלוח וסוגר את הכיוון שלו בחיבור.

**2.** ‏Scapy מדפיס את הערך בעשרוני: 20 = ‏0x14 = ‏RST (‏0x04) + ACK (‏0x10). זו התשובה של מחשב ל-SYN על פורט שאף אחד לא מאזין עליו: "אין פה אף אחד, ולגבי ה-SYN שלך, קיבלתי אותו". תשובה ל-SYN על פורט פתוח הייתה `<Flag 18 (SA)>`, כי 18 = ‏0x12.

### הסבר
כל דגל הוא ביט אחר, ולכן אפשר פשוט לחבר את הערכים: אין שני צירופים שנותנים את אותו סכום.

ב-Wireshark אפשר לסנן לפי הבית כולו, למשל `tcp.flags == 0x012`, או לפי דגל אחד, למשל `tcp.flags.reset == 1`. בדקנו את שניהם על הסנפה של לחיצת היד משאלה 20.

## net-06.q19 · mcq · 2
באיזה מסנן Wireshark יופיע **רק** הסגמנט הראשון של כל חיבור TCP חדש?

- [ ] `tcp.flags.syn == 1`
- [x] `tcp.flags.syn == 1 && tcp.flags.ack == 0`
- [ ] `tcp.flags.ack == 0`
- [ ] `tcp.port == 443`

### הסבר
הרצנו את ארבעתם על הסנפה של לחיצת יד:

- `tcp.flags.syn == 1` הראה **שתי** חבילות, גם את ה-SYN+ACK של השרת.
- הצירוף עם `ack == 0` השאיר רק את ה-SYN של הלקוח: החבילה היחידה בחיבור שבה ACK כבוי.
- `tcp.flags.ack == 0` תפס גם את ה-SYN וגם חבילות RST שבהן ACK כבוי.
- `tcp.port == 443` מסנן לפי שירות (‏HTTPS), לא לפי שלב בחיבור.

## net-06.q20 · code · 3
**לחיצת יד ב-Scapy** (תרגיל 6.18 בספר). השלם את הסקריפט:

1. שולחים SYN עם `seq=123` ל-`www.google.com` בפורט 80, ושומרים את התשובה של `sr1`.
2. אם חזר SYN+ACK, בונים ממנו ACK ושולחים אותו.
3. מדפיסים שורה לכל אחת משלוש החבילות.
4. בסוף שולחים RST, כדי לא להשאיר אצל Google חיבור פתוח שאף אחד לא ישתמש בו.

תריץ את Wireshark עם המסנן `tcp.port == 80` בזמן שהסקריפט רץ.

### קוד התחלה
```python title=scapy_handshake.py
import random
from scapy.all import IP, TCP, sr1, send

TARGET, PORT = "www.google.com", 80


def show(name, segment):
    print(f"{name:8} flags={str(segment.flags):3} seq={segment.seq:<11} ack={segment.ack}")


sport = random.randint(40000, 60000)  # a fresh port, so an old run cannot get in the way
syn = TCP(sport=sport, dport=PORT, seq=123, flags="S")
show("SYN", syn)

answer = sr1(IP(dst=TARGET) / syn, timeout=2, verbose=0)
if answer is None or answer[TCP].flags != "SA":
    print("no SYN+ACK:", "no answer" if answer is None else answer[TCP].flags)
else:
    show("SYN+ACK", answer[TCP])
    ack = ...  # TODO: the third segment of the handshake
    send(IP(dst=TARGET) / ack, verbose=0)
    show("ACK", ack)
    # TODO: send an RST so the connection does not stay open on the server
```

### רמז
ב-ACK, ה-`seq` הוא מה שהשרת אישר (`answer[TCP].ack`), וה-`ack` הוא ה-`seq` של השרת ועוד 1. ה-SYN של השרת צורך מספר אחד.

### רמז
גם פורט המקור וגם פורט היעד צריכים להיות זהים לאלה שב-SYN. חבילה מפורט אחר היא, מבחינת השרת, חיבור אחר.

### פתרון
```python title=scapy_handshake.py
import random
from scapy.all import IP, TCP, sr1, send

TARGET, PORT = "www.google.com", 80


def show(name, segment):
    print(f"{name:8} flags={str(segment.flags):3} seq={segment.seq:<11} ack={segment.ack}")


sport = random.randint(40000, 60000)  # a fresh port, so an old run cannot get in the way
syn = TCP(sport=sport, dport=PORT, seq=123, flags="S")
show("SYN", syn)

answer = sr1(IP(dst=TARGET) / syn, timeout=2, verbose=0)
if answer is None or answer[TCP].flags != "SA":
    print("no SYN+ACK:", "no answer" if answer is None else answer[TCP].flags)
else:
    show("SYN+ACK", answer[TCP])
    ack = TCP(sport=sport, dport=PORT, seq=answer[TCP].ack, ack=answer[TCP].seq + 1, flags="A")
    send(IP(dst=TARGET) / ack, verbose=0)
    show("ACK", ack)
    # we will not send anything on this connection, so close it instead of leaving it open
    send(IP(dst=TARGET) / TCP(sport=sport, dport=PORT, seq=ack.seq, flags="R"), verbose=0)
```

### פלט צפוי
```text
SYN      flags=S   seq=123         ack=0
SYN+ACK  flags=SA  seq=2274365040  ack=124
ACK      flags=A   seq=124         ack=2274365041
```
(הריצה שלנו. ה-`seq` של Google אקראי, ויהיה אחר בכל הרצה.)

### הסבר
**מה ראינו בהסנפה (tshark), ולמה זה שונה מהספר.** ה-SYN+ACK לא הגיע לשום socket של מערכת ההפעלה: את ה-SYN שלח Scapy, לא היא. בספר מערכת ההפעלה מגיבה ל-SYN+ACK ה"זר" הזה ב-RST, ולחיצת היד נהרסת. אצלנו ב-Windows זה תלוי ביעד:

| יעד | מה הלך ברשת |
|---|---|
| ‏Google, דרך כרטיס הרשת | SYN, ‏SYN+ACK, ‏ACK ואז ה-RST שלנו. מערכת ההפעלה לא שלחה RST משלה |
| ‏`127.0.0.1`, שרת מקומי על פורט 8820 | SYN, ‏SYN+ACK, ואחרי 0.02 אלפיות שנייה RST של Windows. ה-ACK שלנו הגיע אחריו, והשרת ענה עליו ב-RST |

ההסבר הסביר: חומת האש של Windows זורקת בשקט SYN+ACK שמגיע מבחוץ בלי שאף תוכנה ביקשה אותו, לפני שה-TCP של המערכת רואה אותו. על loopback היא לא מסננת, ולכן ה-TCP של Windows רואה את ה-SYN+ACK ושולח RST.

- **הספר מזהיר מ-`ConnectionResetError`** בזמן ה-`sr1`. ב-Scapy 2.8 זה לא קרה לנו.
- **הפורט האקראי:** אם מריצים פעמיים מאותו פורט, Google עלול עדיין לזכור את החיבור הקודם ולענות למשהו אחר ממה שציפינו.

## net-06.q21 · code · 3
**איזה שירותים פתוחים?** (תרגיל 6.19 בספר). כתוב `scan(host, first=20, last=1024)`. היא שולחת SYN לכל פורט בטווח, ומחזירה שלושה דברים: רשימה ממוינת של הפורטים שענו SYN+ACK, כמה פורטים ענו RST, וכמה לא ענו בכלל.

**רק על מחשבים שלך.** סריקה של מחשבים ושרתים של אחרים בלי רשות אסורה, והיא גם נראית בדיוק כמו תחילה של תקיפה. ‏`127.0.0.1` הוא המחשב שלך, ושם הכי טוב להתחיל.

### קוד התחלה
```python title=port_scanner.py
from scapy.all import IP, TCP, sr


def scan(host, first=20, last=1024):
    # TODO: one SYN per port; sort the answers into open, closed and silent
    pass


if __name__ == "__main__":
    host = input("IP to scan (only your own computers!): ") or "127.0.0.1"
    open_ports, closed, silent = scan(host)
    print("open:", open_ports)
    print(f"closed (RST): {closed}, no answer: {silent}")
```

### רמז
אין צורך בלולאה. ‏`TCP(dport=(20, 1024), flags="S")` הוא **טווח**: ‏Scapy בונה ממנו פקטה לכל פורט. ‏`sr` (בלי 1) שולח את כולן ומחזיר שני דברים: זוגות של (נשלחה, תשובה), ורשימה של פקטות שלא קיבלו תשובה.

### רמז
‏`reply[TCP].flags == "SA"` בודק אם התשובה היא SYN+ACK. ‏`"R" in reply[TCP].flags` בודק אם דלוק RST.

### פתרון
```python title=port_scanner.py
from scapy.all import IP, TCP, sr


def scan(host, first=20, last=1024):
    answered, unanswered = sr(IP(dst=host) / TCP(dport=(first, last), flags="S"),
                              timeout=2, verbose=0)
    open_ports, closed = [], 0
    for sent, reply in answered:
        if reply.haslayer(TCP) and reply[TCP].flags == "SA":
            open_ports.append(sent[TCP].dport)
        elif reply.haslayer(TCP) and "R" in reply[TCP].flags:
            closed += 1
    return sorted(open_ports), closed, len(unanswered)


if __name__ == "__main__":
    host = input("IP to scan (only your own computers!): ") or "127.0.0.1"
    open_ports, closed, silent = scan(host)
    print("open:", open_ports)
    print(f"closed (RST): {closed}, no answer: {silent}")
```

### פלט צפוי
```text
IP to scan (only your own computers!): 127.0.0.1
open: [135, 445, 1000]
closed (RST): 1002, no answer: 0
```
(הריצה שלנו, עם שרת בדיקה שהאזין על פורט 1000. אצלך הרשימה תהיה אחרת.)

### הסבר
- **135 ו-445** פתוחים כמעט בכל מחשב Windows. ‏135 הוא RPC, שבו תוכנות של Windows מדברות זו עם זו. ‏445 הוא SMB, שיתוף קבצים ומדפסות. ‏1000 הוא שרת הבדיקה שלנו.
- **3 + 1002 = 1005**, כל הפורטים מ-20 עד 1024. על loopback כל פורט עונה משהו. כשסורקים מחשב אחר, פורטים שחומת האש חוסמת לא עונים בכלל, ויופיעו ב-`no answer`.
- **השווה ל-`netstat -an | findstr LISTENING`.** כל פורט שהסורק מצא מופיע שם. אבל שם יש גם פורטים שמאזינים רק על `127.0.0.1`: הם פתוחים כשסורקים מהמחשב עצמו, ולא נגישים בכלל ממחשב אחר.
- **זו "סריקת SYN":** הסורק לא משלים את לחיצת היד. על פורט פתוח, מערכת ההפעלה שלנו שולחת RST במקומנו, כמו בשאלה 20.

## שאלות נפוצות

### `netstat` לא מראה את השרת שלי
בלי `-a` הוא מציג רק חיבורים קיימים, ושרת שמחכה ללקוח עוד לא בחיבור. צריך `netstat -an | findstr 8820` (שאלה 3).

### מה זה `TIME_WAIT`, ‏`CLOSE_WAIT` ו-`FIN_WAIT_2` ב-netstat?
אלה שלבים של **סגירת** חיבור, שהספר לא מכסה. בדקנו: שרת שסגר את החיבור בזמן שהלקוח עוד פתוח הופיע כ-`FIN_WAIT_2`, והלקוח כ-`CLOSE_WAIT` ("הצד השני סגר, אני עוד לא"). אחרי שגם הלקוח סגר, נשארה שורה אחת של `TIME_WAIT` בצד שסגר ראשון. היא נעלמת לבד אחרי זמן קצר, כדי שחבילות מאוחרות של החיבור הישן לא יתבלבלו עם חיבור חדש. זה אותו רעיון כמו ה-ISN האקראי בשאלה 15.

### קיבלתי `ConnectionResetError` ב-UDP. איך, אם אין חיבור?
זה Windows. כששולחים לפורט סגור במחשב המקומי, חוזרת הודעת ICMP "Port Unreachable", ו-Windows זורק אותה כ-`ConnectionResetError` בקריאה הבאה ל-`recvfrom`. בלקוח זה אומר "אף אחד לא מאזין" (שאלה 10). בשרת זה אומר "לקוח קודם נעלם", וצריך להמשיך (שאלה 9).

### ב-Wireshark ה-Sequence Number הוא 0. איפה המספר האמיתי?
‏Wireshark מציג מספרים יחסיים, שמתחילים מ-0 בכל חיבור. מתחת לשדה יש שורה בשם **Sequence Number (raw)** עם הערך האמיתי. אפשר גם לכבות את ההצגה היחסית: קליק ימני על שכבת ה-TCP ‏← Protocol Preferences ‏← לבטל את Relative sequence numbers.

### בהסנפה שלי אין RST כמו בספר
נכון, וזה תלוי ביעד. ב-Windows, מול שרת באינטרנט, ה-SYN+ACK שמגיע ל-SYN של Scapy נזרק בשקט, ולא יוצא RST. מול `127.0.0.1` יוצא RST. הפירוט בשאלה 20.

### למה לא להוריד את `udp_server.pyc` של הספר?
אפשר לנסות, אבל קובץ `.pyc` הוא קוד מקומפל, שנבנה לגרסה מסוימת של Python. לא בדקנו אם הוא רץ על הגרסה שלך, ואי אפשר לקרוא אותו כדי לדעת מה הוא עושה. שרת שכתבת בעצמך (שאלות 9–10) עושה את אותו הדבר, ואתה יודע בדיוק מה יש בו.
