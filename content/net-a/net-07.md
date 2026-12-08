# net-07 · שכבת הרשת

פרק 7 בספר (עמ׳ 217–281). שכבת התעבורה מהפרק הקודם מניחה שיש "רשת", ושחבילה שנכנסת אליה בצד אחד יוצאת בצד השני. **שכבת הרשת**, השכבה השלישית, דואגת שזה יקרה. היא מעבירה חבילה **ממחשב אחד למחשב אחר**, גם כשיש ביניהם עשרות נתבים, ומחליטה באיזו דרך. בסוף הפרק כותבים `tracert` משלנו.

#### מה השכבה צריכה לדעת כדי לנתב

- איך הרשת בנויה: אילו נתבים יש ואיך הם מחוברים.
- אם בכלל יש דרך ליעד. אם אין, צריך להודיע לשולח.
- מה הדרך המהירה, או ה"זולה", ביותר (שאלה 2).
- אילו דרכים נפלו. מצב הרשת משתנה כל הזמן, ולכן ההחלטה מתקבלת מחדש לכל חבילה.

#### כתובת IP

- **ארבעה בתים**, 32 ביטים. כל בית הוא מספר מ-0 עד 255. בסך הכל 2 בחזקת 32, בערך 4.3 מיליארד כתובות (שאלה 3).
- **כתובת לוגית:** היא לא צרובה בכרטיס הרשת, ויכולה להשתנות (שאלה 20).
- היא מתחלקת ל**מזהה רשת** (Network ID) ול**מזהה ישות** (Host ID). כמה ביטים שייכים לרשת קובעת **מסכת הרשת** (Subnet Mask). ‏`255.255.255.0` היא 24 ביטים, ולכן כותבים גם `192.168.1.5/24`.
- שתי כתובות נמצאות באותה רשת אם יש להן אותו מזהה רשת, **לפי אותה מסכה**. אותן שתי כתובות יכולות להיות באותה רשת לפי `/8`, ובשתי רשתות שונות לפי `/16` (שאלה 4).

#### כתובות מיוחדות ופרטיות

| כתובת | מה היא |
|---|---|
| `255.255.255.255` | ‏Broadcast: לכל הישויות ברשת המקומית |
| `127.0.0.0/8` | ‏Loopback: החבילה לא יוצאת מהמחשב. כל הטווח, לא רק `127.0.0.1` |
| `0.0.0.0` | "אני, ואין לי עדיין כתובת", למשל ב-DHCP Discover. בטבלת ניתוב, `0.0.0.0/0` היא "כל כתובת" |
| `10.0.0.0/8`, ‏`172.16.0.0/12`, ‏`192.168.0.0/16` | כתובות פרטיות. נתבים באינטרנט לא מעבירים חבילות אליהן |

הכתובות הפרטיות נולדו כי כתובות IPv4 נגמרו. כל הבית מקבל מהספקית כתובת ציבורית אחת, והמחשבים בבית מקבלים כתובות פרטיות. הנתב מחליף את כתובת המקור הפרטית בכתובת הציבורית שלו, וזוכר את ההחלפה כדי להחזיר את התשובה למחשב הנכון. זה **NAT** (שאלה 8). לכן `ipconfig` מראה `192.168.1.5`, ואתר כמו whatismyip.com מראה כתובת אחרת.

#### נתב וטבלת ניתוב

לכל נתב, וגם לכל מחשב, יש **טבלת ניתוב**. כל שורה בה אומרת: "רשת כזו, עם מסכה כזו, שלח לשם". כשחבילה מגיעה, הנתב מחפש את השורות שמתאימות לכתובת היעד, ומביניהן בוחר את **הספציפית ביותר**, זו עם המסכה הארוכה ביותר (Longest Prefix Match). השורה `0.0.0.0/0` מתאימה לכל כתובת, ולכן היא נבחרת רק כשאין שורה אחרת. היא ה-**Default Gateway** (שאלות 9 עד 11).

#### ICMP

פרוטוקול של הודעות בקרה, שנוסע בתוך IP (בשדה Protocol שלו יש 1). ה-Header של ICMP הוא 8 בתים: Type, ‏Code, ‏Checksum, ועוד 4 בתים שתלויים בסוג ההודעה.

| Type | שם | מי שולח |
|---|---|---|
| 8 | Echo Request | ‏`ping` |
| 0 | Echo Reply | היעד, בתשובה. הוא מעתיק את ה-Identifier, את ה-Sequence Number ואת המידע |
| 11 | Time Exceeded | נתב שה-TTL של חבילה הגיע אצלו ל-0 |

**TTL** (Time To Live) הוא בית אחד ב-Header של IP. כל נתב מוריד ממנו 1. נתב שמגיע ל-0 זורק את החבילה ושולח למקור Time Exceeded. כך חבילה לא מסתובבת לנצח בלולאה (שאלה 15). וכך `tracert` מגלה את הנתבים בדרך: הוא שולח עם TTL של 1, אחר כך 2, וכן הלאה (שאלה 17).

#### DHCP

מחשב שמתחבר לרשת חדשה לא יודע מה כתובת ה-IP שלו. ‏DHCP נותן לו כתובת בארבע הודעות, כולן ב-UDP (השרת על פורט 67, הלקוח על 68):

1. **Discover:** הלקוח שולח מ-`0.0.0.0` אל `255.255.255.255`: "יש כאן שרת DHCP?"
2. **Offer:** שרת מציע כתובת, מסכה, Default Gateway, שרת DNS וזמן שכירות (Lease Time).
3. **Request:** הלקוח בוחר הצעה אחת. גם זה ב-Broadcast, כדי ששרתים אחרים ידעו שלא בחר בהם.
4. **ACK:** השרת מאשר. מעכשיו הכתובת של הלקוח, עד שהשכירות נגמרת.

#### מה בדקנו בעצמנו

כל הקוד בפרק רץ אצלנו על Windows 11 עם Scapy 2.8, בלי הרשאות מנהל.

- **‏ping ו-traceroute של Scapy עובדים.** גם הודעות ה-Time Exceeded מהנתבים מגיעות ל-Scapy (שאלות 16 ו-17).
- **פרגמנטציה עובדת על `127.0.0.1`.** הספר מבקש שני מחשבים בגלל באג ישן של Scapy ב-loopback. אצלנו מחשב אחד הספיק. אבל מצאנו מלכודת: Windows זורק בשקט הודעה שהפרגמנט האחרון שלה קצר מ-8 בתים (שאלה 22).
- **הספר מפצל את "hello world" ל-`hel`, ‏`lo worl` ו-`d`.** ב-IP זה לא אפשרי, כי ה-Offset נמדד ביחידות של 8 בתים (שאלה 22).
- **בספר הנתב סורק את טבלת הניתוב מלמטה למעלה.** זה עובד רק כשהטבלה מסודרת נכון. נתבים אמיתיים, וגם Windows, בוחרים את השורה עם המסכה הארוכה ביותר (שאלות 9 ו-10).
- **את `ipconfig /release` לא הרצנו**, כי הוא מנתק את המחשב מהרשת. הרצנו `ipconfig /renew` והסנפנו אותו (שאלה 20).
- **הכתובות של ספקית האינטרנט שלנו מוסתרות** בפלטים של tracert, וגם הכתובת הציבורית שלנו לא מופיעה כאן.

## net-07.q01 · mcq · 1
איזו מהמשימות היא של שכבת הרשת?

- [ ] לוודא שכל הבתים הגיעו, ובסדר הנכון
- [x] להעביר חבילה ממחשב אחד למחשב אחר, דרך נתבים, ולבחור באיזו דרך
- [ ] להעביר מסגרת בין שני רכיבים שמחוברים זה לזה ישירות, למשל בכבל
- [ ] למסור את המידע לתוכנה הנכונה במחשב היעד, לפי מספר הפורט

### הסבר
הראשונה והאחרונה הן של שכבת התעבורה: אמינות ב-TCP, ופורטים בכל פרוטוקול של השכבה. השלישית היא של שכבת הקו (פרק 8). שכבת הרשת מכירה את המסלול כולו, אבל לא איך עוברים כל קטע שלו. כמו אפליקציית ניווט: היא אומרת באיזה כביש לנסוע, ולא איך לנהוג.

## net-07.q02 · code · 3
**המסלול הזול ביותר** (בהשראת "תכנון מסלול ניתוב" בספר). ברשת יש מחשב A, מחשב B ושישה נתבים. לכל קישור יש "עלות". היא יכולה לבטא מרחק, איכות של קו או סוג חיבור. כל הקישורים נמצאים ברשימה `LINKS`, וכל קישור עובד בשני הכיוונים.

כתוב `cheapest_route(links, start, goal)`. היא מחזירה את העלות הכוללת ואת המסלול, או `(None, None)` אם אין דרך. הסקריפט בודק שלושה מצבים: כל הקישורים תקינים, הקישור R3–R5 נפל, ואחר כך גם הקישור R4–R6 נפל.

### קוד התחלה
```python title=cheapest_route.py
import heapq

# (router, router, cost): every link works in both directions
LINKS = [
    ("A", "R1", 1), ("A", "R2", 6), ("R1", "R3", 3), ("R1", "R4", 7),
    ("R2", "R4", 1), ("R3", "R4", 2), ("R3", "R5", 6), ("R4", "R6", 4),
    ("R5", "R6", 2), ("R5", "B", 1), ("R6", "B", 2),
]


def neighbours(links):
    graph = {}
    for a, b, cost in links:
        graph.setdefault(a, []).append((b, cost))
        graph.setdefault(b, []).append((a, cost))
    return graph


def cheapest_route(links, start, goal):
    # TODO: return (cost, path), or (None, None) if goal cannot be reached
    return None, None


def without(links, *cut):
    cut = {frozenset(pair) for pair in cut}
    return [link for link in links if frozenset(link[:2]) not in cut]


def show(title, links):
    cost, path = cheapest_route(links, "A", "B")
    if path is None:
        print(f"{title}: no route")
    else:
        print(f"{title}: {' -> '.join(path)} (cost {cost})")


show("all links up", LINKS)
show("R3-R5 down", without(LINKS, ("R3", "R5")))
show("R3-R5 and R4-R6 down", without(LINKS, ("R3", "R5"), ("R4", "R6")))
```

### רמז
זה אלגוריתם Dijkstra. מחזיקים תור של רשומות מהסוג "הגעתי ל-X, בעלות C, במסלול P". בכל צעד מוציאים מהתור את הרשומה הזולה ביותר וממשיכים ממנה לשכנים. בפעם הראשונה שהיעד יוצא מהתור, נמצאה הדרך הזולה.

### רמז
‏`heapq.heappush(queue, (cost, node, path))` ו-`heapq.heappop(queue)` שומרים תמיד את הרשומה הזולה ביותר בראש התור. כדי לא לטפל באותו נתב פעמיים, שומרים `set` של נתבים שכבר יצאו מהתור.

### פתרון
```python title=cheapest_route.py
import heapq

# (router, router, cost): every link works in both directions
LINKS = [
    ("A", "R1", 1), ("A", "R2", 6), ("R1", "R3", 3), ("R1", "R4", 7),
    ("R2", "R4", 1), ("R3", "R4", 2), ("R3", "R5", 6), ("R4", "R6", 4),
    ("R5", "R6", 2), ("R5", "B", 1), ("R6", "B", 2),
]


def neighbours(links):
    graph = {}
    for a, b, cost in links:
        graph.setdefault(a, []).append((b, cost))
        graph.setdefault(b, []).append((a, cost))
    return graph


def cheapest_route(links, start, goal):
    """Dijkstra: always continue from the cheapest place reached so far."""
    graph = neighbours(links)
    queue = [(0, start, [start])]
    done = set()
    while queue:
        cost, node, path = heapq.heappop(queue)
        if node == goal:
            return cost, path
        if node in done:
            continue
        done.add(node)
        for nxt, step in graph.get(node, []):
            if nxt not in done:
                heapq.heappush(queue, (cost + step, nxt, path + [nxt]))
    return None, None


def without(links, *cut):
    cut = {frozenset(pair) for pair in cut}
    return [link for link in links if frozenset(link[:2]) not in cut]


def show(title, links):
    cost, path = cheapest_route(links, "A", "B")
    if path is None:
        print(f"{title}: no route")
    else:
        print(f"{title}: {' -> '.join(path)} (cost {cost})")


show("all links up", LINKS)
show("R3-R5 down", without(LINKS, ("R3", "R5")))
show("R3-R5 and R4-R6 down", without(LINKS, ("R3", "R5"), ("R4", "R6")))
```

### פלט צפוי
```text
all links up: A -> R1 -> R3 -> R5 -> B (cost 11)
R3-R5 down: A -> R1 -> R3 -> R4 -> R6 -> B (cost 12)
R3-R5 and R4-R6 down: no route
```

### הסבר
- **כשהכל תקין:** ‏1 + 3 + 6 + 1 = 11. הדרך דרך R4 ו-R6 עולה 1 + 3 + 2 + 4 + 2 = 12. הדרך שמתחילה ב-R2 עולה 6 + 1 + 4 + 2 = 13, כי הקישור A–R2 יקר.
- **כש-R3–R5 נופל** הדרך משתנה, ומחירה עולה ל-12. זו הסיבה שההחלטה מתקבלת לכל חבילה מחדש: באמצע שיחה הרשת יכולה להשתנות.
- **כששני הקישורים נופלים,** אין שום דרך ל-R5 ול-R6, ולכן גם לא ל-B. ברשת אמיתית הנתב מודיע לשולח בהודעת ICMP מסוג Destination Unreachable (‏Type 3).
- **ברשת אמיתית** אף נתב לא מקבל "מפה" מוכנה. הנתבים מספרים זה לזה על הקישורים שלהם, בפרוטוקולי ניתוב כמו OSPF, ובונים את הטבלאות לבד. ‏OSPF מריץ בדיוק Dijkstra. בספר לא נכנסים לזה.

## net-07.q03 · code · 2
**כתובת IP כמספר.** כתוב שלוש פונקציות שנשתמש בהן בהמשך הפרק:

- `is_valid_ip(text)`: האם זו כתובת IPv4 תקינה. בדיוק ארבעה חלקים, רק ספרות, וכל חלק מ-0 עד 255.
- `ip_to_int(ip)`: הכתובת כמספר אחד של 32 ביטים. ‏`192.168.1.5` הוא 3232235781.
- `int_to_ip(n)`: הכיוון ההפוך.

### קוד התחלה
```python title=ip_tools.py
def is_valid_ip(text):
    # TODO: four parts, each one only digits, each one 0-255
    pass


def ip_to_int(ip):
    # TODO: "192.168.1.5" -> 3232235781
    pass


def int_to_ip(n):
    # TODO: 3232235781 -> "192.168.1.5"
    pass


if __name__ == "__main__":
    for text in ["192.168.2.5", "192.168.275.2", "10.0.0", "1.2.3.4.5",
                 "0.0.0.0", "255.255.255.255", "8.8.8.x", "1..2.3", "-1.2.3.4"]:
        print(f"{text:17} {is_valid_ip(text)}")
    print(ip_to_int("192.168.1.5"))
    print(int_to_ip(3232235781))
    print(ip_to_int("255.255.255.255") + 1, "addresses, which is", 2 ** 32)
```

### רמז
כל בית תופס 8 ביטים. הבית הראשון הוא החלק הכי "גבוה": `(a << 24) | (b << 16) | (c << 8) | d`.

### רמז
בכיוון ההפוך, `(n >> 8) & 0xFF` מוציא את הבית השלישי. ‏`0xFF` הוא 8 ביטים דלוקים, ו-`&` משאיר רק אותם.

### פתרון
```python title=ip_tools.py
def is_valid_ip(text):
    parts = text.split(".")
    if len(parts) != 4:
        return False
    for part in parts:
        if not (part.isascii() and part.isdigit()) or int(part) > 255:
            return False
    return True


def ip_to_int(ip):
    a, b, c, d = (int(x) for x in ip.split("."))
    return (a << 24) | (b << 16) | (c << 8) | d


def int_to_ip(n):
    return ".".join(str((n >> shift) & 0xFF) for shift in (24, 16, 8, 0))


if __name__ == "__main__":
    for text in ["192.168.2.5", "192.168.275.2", "10.0.0", "1.2.3.4.5",
                 "0.0.0.0", "255.255.255.255", "8.8.8.x", "1..2.3", "-1.2.3.4"]:
        print(f"{text:17} {is_valid_ip(text)}")
    print(ip_to_int("192.168.1.5"))
    print(int_to_ip(3232235781))
    print(ip_to_int("255.255.255.255") + 1, "addresses, which is", 2 ** 32)
```

### פלט צפוי
```text
192.168.2.5       True
192.168.275.2     False
10.0.0            False
1.2.3.4.5         False
0.0.0.0           True
255.255.255.255   True
8.8.8.x           False
1..2.3            False
-1.2.3.4          False
3232235781
192.168.1.5
4294967296 addresses, which is 4294967296
```

### הסבר
- **‏`192.168.275.2`** לא תקינה, כי 275 לא נכנס בבית אחד. זו הדוגמה מהספר.
- **‏`"-1".isdigit()`** מחזיר `False`, כי מינוס הוא לא ספרה. לכן `-1.2.3.4` נפסלת בלי בדיקה מיוחדת.
- **למה `isascii()`?** כי `"²".isdigit()` מחזיר `True`, ואז `int("²")` קורס. גם ספרות משפות אחרות עוברות את `isdigit`. הבדיקה הנוספת משאירה רק את 0 עד 9 הרגילים.
- **‏`0.0.0.0` ו-`255.255.255.255`** תקינות, אבל מיוחדות (ראה בהקדמה).
- **למה מספר אחד?** כי כך מסכת רשת היא פעולת `&` אחת (שאלה 5). בעולם האמיתי יש לזה מודול מוכן: `ipaddress.ip_address("192.168.1.5")`, ו-`int()` עליו נותן את אותו מספר.

## net-07.q04 · mcq · 2
למחשב יש כתובת `10.20.30.40`. מה נכון לגבי המחשב שכתובתו `10.99.1.1`?

- [ ] הוא תמיד באותה רשת, כי שתי הכתובות מתחילות ב-10
- [x] לפי `/8` הוא באותה רשת, ולפי `/16` לא
- [ ] לפי `/16` הוא באותה רשת, ולפי `/8` לא
- [ ] אי אפשר לדעת בלי לשלוח אליו ping

### הסבר
לפי `/8` מזהה הרשת הוא הבית הראשון, והוא 10 בשתי הכתובות. לפי `/16` הוא שני הבתים הראשונים: ‏`10.20` מול `10.99`, כלומר רשתות שונות. מסכה ארוכה יותר פירושה רשת קטנה יותר. אי אפשר לענות מהכתובת לבד: חייבים לדעת את המסכה. גם ping לא יעזור, כי הוא מקבל תשובה גם ממחשבים ברשתות אחרות. הנתב פשוט מעביר את החבילה.

## net-07.q05 · code · 3
**מזהה רשת ומזהה ישות.** בעזרת `ip_tools.py` משאלה 3, כתוב:

- `mask_int(prefix)`: המסכה כמספר. ‏`/20` היא 20 אחדות ואחריהן 12 אפסים.
- `mask_text(prefix)`: המסכה בכתיב הרגיל, למשל `255.255.240.0`.
- `network_id(ip, prefix)`: מזהה הרשת, ככתובת.
- `host_id(ip, prefix)`: מזהה הישות, כמספר.
- `same_network(a, b, prefix)`: האם שתי הכתובות באותה רשת.

בסוף הסקריפט יש בדיקה: אלף כתובות ומסכות אקראיות מושוות למודול `ipaddress` של Python.

### קוד התחלה
```python title=subnet.py
import ipaddress
import random

from ip_tools import int_to_ip, ip_to_int


def mask_int(prefix):
    # TODO: /20 -> 11111111 11111111 11110000 00000000, as one number
    pass


def mask_text(prefix):
    # TODO
    pass


def network_id(ip, prefix):
    # TODO: returns an address, like "10.20.16.0"
    pass


def host_id(ip, prefix):
    # TODO: returns a number, like 3624
    pass


def same_network(a, b, prefix):
    # TODO
    pass


if __name__ == "__main__":
    for p in (24, 16, 20, 0, 32):
        print(f"/{p:<2} {mask_text(p)}")
    print(network_id("192.168.1.5", 24), host_id("192.168.1.5", 24))
    print(network_id("10.20.30.40", 20), host_id("10.20.30.40", 20))
    print(same_network("10.20.30.40", "10.20.31.200", 20), same_network("10.20.30.40", "10.20.32.1", 20))
    print(same_network("192.168.0.2", "192.160.0.1", 8), same_network("192.168.0.2", "192.160.0.1", 16))

    random.seed(7)
    for _ in range(1000):
        ip = int_to_ip(random.getrandbits(32))
        p = random.randint(0, 32)
        net = ipaddress.ip_interface(f"{ip}/{p}").network
        assert network_id(ip, p) == str(net.network_address), (ip, p)
        assert mask_text(p) == str(net.netmask), (ip, p)
    print("1000 random checks against ipaddress: OK")
```

### רמז
‏`0xFFFFFFFF << (32 - prefix)` מזיז 32 אחדות שמאלה, וכך מכניס אפסים מימין. ב-Python מספרים לא נחתכים אחרי 32 ביטים, ולכן צריך עוד `& 0xFFFFFFFF` כדי לזרוק את מה שגלש שמאלה.

### רמז
מזהה הרשת הוא הכתובת AND המסכה. מזהה הישות הוא הכתובת AND **ההפך** של המסכה (`~mask`). גם כאן צריך `& 0xFFFFFFFF`, כי `~` ב-Python נותן מספר שלילי.

### פתרון
```python title=subnet.py
import ipaddress
import random

from ip_tools import int_to_ip, ip_to_int


def mask_int(prefix):
    """prefix ones and then zeros, 32 bits in all. /20 -> 11111111 11111111 11110000 00000000"""
    return (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF


def mask_text(prefix):
    return int_to_ip(mask_int(prefix))


def network_id(ip, prefix):
    return int_to_ip(ip_to_int(ip) & mask_int(prefix))


def host_id(ip, prefix):
    return ip_to_int(ip) & ~mask_int(prefix) & 0xFFFFFFFF


def same_network(a, b, prefix):
    return network_id(a, prefix) == network_id(b, prefix)


if __name__ == "__main__":
    for p in (24, 16, 20, 0, 32):
        print(f"/{p:<2} {mask_text(p)}")
    print(network_id("192.168.1.5", 24), host_id("192.168.1.5", 24))
    print(network_id("10.20.30.40", 20), host_id("10.20.30.40", 20))
    print(same_network("10.20.30.40", "10.20.31.200", 20), same_network("10.20.30.40", "10.20.32.1", 20))
    print(same_network("192.168.0.2", "192.160.0.1", 8), same_network("192.168.0.2", "192.160.0.1", 16))

    random.seed(7)
    for _ in range(1000):
        ip = int_to_ip(random.getrandbits(32))
        p = random.randint(0, 32)
        net = ipaddress.ip_interface(f"{ip}/{p}").network
        assert network_id(ip, p) == str(net.network_address), (ip, p)
        assert mask_text(p) == str(net.netmask), (ip, p)
    print("1000 random checks against ipaddress: OK")
```

### פלט צפוי
```text
/24 255.255.255.0
/16 255.255.0.0
/20 255.255.240.0
/0  0.0.0.0
/32 255.255.255.255
192.168.1.0 5
10.20.16.0 3624
True False
True False
1000 random checks against ipaddress: OK
```

### הסבר
- **‏`/20` לא נגמרת בגבול של בית.** בבית השלישי, ‏30 הוא `00011110` והמסכה היא `11110000`. ה-AND נותן `00010000`, שזה 16. לכן מזהה הרשת הוא `10.20.16.0`. מזהה הישות הוא מה שנשאר: ‏14 בבית השלישי ו-40 ברביעי, כלומר 14 × 256 + 40 = 3624.
- **‏`10.20.31.200` באותה רשת, ו-`10.20.32.1` לא:** ‏31 AND 240 הוא 16, אבל 32 AND 240 הוא 32.
- **השורה האחרונה היא הדוגמה מהספר.** ‏`192.160.0.1` ו-`192.168.0.2` נמצאות באותה רשת לפי `/8`, ולא לפי `/16`.
- **בקוד אמיתי** משתמשים במודול: `ipaddress.ip_interface("10.20.30.40/20").network` נותן `10.20.16.0/20`. כתבנו את זה בעצמנו פעם אחת כדי לראות מה המודול עושה.

## net-07.q06 · mcq · 1
תוכנה שולחת חבילת UDP לכתובת `127.5.6.7`. לאן החבילה מגיעה?

- [ ] לנתב, כי זו לא הכתובת של המחשב
- [ ] לשום מקום: Loopback הוא רק `127.0.0.1`, ושאר הכתובות לא קיימות
- [x] היא לא יוצאת מהמחשב. כל הטווח `127.0.0.0/8` הוא Loopback
- [ ] לכל המחשבים ברשת המקומית

### הסבר
בטבלת הניתוב של Windows (שאלה 11) יש שורה שמפנה את כל `127.0.0.0` עם המסכה `255.0.0.0` אל הממשק `127.0.0.1`. מזהה הרשת הוא בית אחד, ולכן כל כתובת שמתחילה ב-127 היא "המחשב הזה". ‏`127.0.0.1` היא פשוט הכתובת המוכרת ביותר בטווח. לכל המחשבים ברשת המקומית שולחים ב-Broadcast, `255.255.255.255`.

## net-07.q07 · mcq · 2
איזו מהכתובות **אינה** כתובת פרטית?

- [ ] `10.255.0.1`
- [ ] `172.31.255.254`
- [x] `172.32.0.1`
- [ ] `192.168.200.3`

### הסבר
הטווח `172.16.0.0/12` הוא 12 ביטים: הבית הראשון כולו, ועוד 4 ביטים מהשני. ‏16 בבינארי הוא `00010000`, וכל מספר שמתחיל ב-`0001` הוא בין 16 ל-31. ‏32 הוא `00100000`, ולכן `172.32.0.1` כבר מחוץ לטווח. אפשר לבדוק עם שאלה 5: `same_network("172.32.0.1", "172.16.0.0", 12)` מחזיר `False`. ‏`ipaddress.ip_address("172.32.0.1").is_private` מסכים. הטעות הנפוצה היא לחשוב ש"כל מה שמתחיל ב-172" פרטי.

## net-07.q08 · theory · 3
בבית יש שני מחשבים: `192.168.1.5` ו-`192.168.1.7`. לנתב יש כתובת ציבורית אחת, ובדוגמה הזו היא `1.1.1.1`. שני המחשבים פונים **באותו רגע** לאותו שרת, `3.3.3.3` בפורט 443. במקרה, שניהם קיבלו ממערכת ההפעלה את אותו פורט מקור, 51000.

**1.** איך נראות שתי החבילות כשהן יוצאות מהנתב לאינטרנט?

**2.** תשובה חוזרת מ-`3.3.3.3:443` אל `1.1.1.1`. איך הנתב יודע לאיזה מחשב להעביר אותה? (הספר משאיר את השאלה הזו פתוחה.)

### פתרון
**1.** הנתב מחליף לא רק את כתובת המקור, אלא גם את **פורט המקור**. לכל חיבור הוא בוחר פורט חיצוני משלו, ורושם את ההחלפה בטבלה:

| בפנים | בחוץ | השרת |
|---|---|---|
| `192.168.1.5:51000` | `1.1.1.1:40001` | `3.3.3.3:443` |
| `192.168.1.7:51000` | `1.1.1.1:40002` | `3.3.3.3:443` |

לכן שתי החבילות יוצאות מ-`1.1.1.1`, אחת מפורט 40001 ואחת מפורט 40002. מבחינת השרת אלה שני לקוחות שונים מאותה כתובת. (המספרים 40001 ו-40002 לדוגמה. כל נתב בוחר בדרך שלו.)

**2.** התשובה מגיעה לפורט 40001 או 40002. הנתב מוצא את הפורט בטבלה, מחזיר את כתובת היעד ואת פורט היעד למקור, ומעביר את החבילה פנימה. זו הצורה הנפוצה של NAT, והיא נקראת לפעמים NAPT או PAT.

### הסבר
- **NAT שובר את הסדר של השכבות.** נתב, רכיב של שכבה 3, משנה פורטים, שהם של שכבה 4. הוא גם חייב לחשב מחדש את ה-Checksum של TCP או של UDP. זוכר את ה-pseudo header משאלה 8 בפרק 6? כתובות ה-IP נכנסות לחישוב.
- **מבחוץ אי אפשר לפתוח חיבור פנימה.** חבילה שמגיעה לפורט שאין לו שורה בטבלה נזרקת. לכן שרת שרץ בבית לא נגיש מהאינטרנט, אלא אם מגדירים בנתב Port Forwarding.
- **ול-ping אין פורטים.** ב-ICMP הנתב משתמש ב-Identifier (שאלה 12) כמו שהוא משתמש בפורט.
- **בדוק אצלך:** `ipconfig` מראה כתובת פרטית, ואתר כמו whatismyip.com מראה את הכתובת הציבורית של הנתב. את הכתובת הציבורית שלנו לא כתבנו כאן בכוונה: היא מזהה את הבית.

## net-07.q09 · theory · 2
זו טבלת הניתוב של נתב. השורות בכוונה לא ממוינות:

| שורה | רשת | מסכה | לאן |
|---|---|---|---|
| 1 | `10.1.2.0` | `255.255.255.0` | C |
| 2 | `0.0.0.0` | `0.0.0.0` | D |
| 3 | `10.1.0.0` | `255.255.0.0` | B |
| 4 | `10.0.0.0` | `255.0.0.0` | A |

**1.** לאן הנתב ישלח חבילות ליעדים `10.1.2.3`, ‏`10.1.9.9`, ‏`10.200.0.1` ו-`11.0.0.1`?

**2.** בספר הנתב עובר על הטבלה מלמטה למעלה, ולוקח את השורה הראשונה שמתאימה. מה היו התשובות בשיטה הזו?

### פתרון
**1.** בוחרים, מבין השורות שמתאימות, את זו עם המסכה הארוכה ביותר:

| יעד | שורות שמתאימות | השורה שנבחרת | המסכה שלה | לאן |
|---|---|---|---|---|
| `10.1.2.3` | 1, 2, 3, 4 | 1 | `/24` | C |
| `10.1.9.9` | 2, 3, 4 | 3 | `/16` | B |
| `10.200.0.1` | 2, 4 | 4 | `/8` | A |
| `11.0.0.1` | 2 | 2 | `/0` | D |

**2.** מלמטה למעלה, שורה 4 נבדקת ראשונה, והיא מתאימה לכל כתובת שמתחילה ב-10. לכן `10.1.2.3` ו-`10.1.9.9` היו נשלחות ל-A, וזו טעות. שתי התשובות האחרות לא משתנות.

### הסבר
השורה `10.1.0.0/16` אומרת "את הרשת הזו מכיר B", והשורה `10.0.0.0/8` אומרת רק "הכיוון הכללי הוא A". המידע המדויק יותר צריך לנצח. זה **Longest Prefix Match**, והוא מה שנתבים אמיתיים עושים. בטבלה שבספר אין שורות חופפות, חוץ מ-`0.0.0.0/0`, ולכן השיטה של הספר נותנת שם את אותה תשובה. בטבלה של Windows (שאלה 11) השורות ממוינות לפי כתובת ולא לפי מסכה, ו-Windows בכל זאת בוחר לפי המסכה. בשאלה הבאה כותבים את זה בקוד.

## net-07.q10 · code · 3
**חיפוש בטבלת ניתוב.** בקובץ יש את הטבלה משאלה 9, ופונקציה `first_match` שעובדת כמו בספר. כתוב את `lookup(table, ip)`. היא מחזירה לאן לשלוח לפי Longest Prefix Match, או `None` אם אף שורה לא מתאימה. הפונקציה `network_id` באה משאלה 5.

### קוד התחלה
```python title=route_lookup.py
from subnet import network_id

# (network, prefix, where to send). On purpose not sorted.
TABLE = [
    ("10.1.2.0", 24, "C"),
    ("0.0.0.0", 0, "D"),
    ("10.1.0.0", 16, "B"),
    ("10.0.0.0", 8, "A"),
]


def matches(ip, network, prefix):
    return network_id(ip, prefix) == network


def first_match(table, ip):
    """The book's way: from the bottom row up, take the first row that matches."""
    for network, prefix, out in reversed(table):
        if matches(ip, network, prefix):
            return out
    return None


def lookup(table, ip):
    # TODO: of all the rows that match, the one with the longest prefix wins
    pass


if __name__ == "__main__":
    print("destination  bottom-up  longest prefix")
    for ip in ["10.1.2.3", "10.1.9.9", "10.200.0.1", "11.0.0.1"]:
        print(f"{ip:12} {first_match(TABLE, ip):9}  {lookup(TABLE, ip)}")
    no_default = [row for row in TABLE if row[1] > 0]
    print("without a default route, 11.0.0.1 ->", lookup(no_default, "11.0.0.1"))
```

### רמז
עוברים על **כל** השורות, ולא עוצרים בהתאמה הראשונה. שומרים את ההתאמה הטובה ביותר עד עכשיו, ומחליפים אותה רק כשמוצאים התאמה עם `prefix` גדול יותר.

### פתרון
```python title=route_lookup.py
from subnet import network_id

# (network, prefix, where to send). On purpose not sorted.
TABLE = [
    ("10.1.2.0", 24, "C"),
    ("0.0.0.0", 0, "D"),
    ("10.1.0.0", 16, "B"),
    ("10.0.0.0", 8, "A"),
]


def matches(ip, network, prefix):
    return network_id(ip, prefix) == network


def first_match(table, ip):
    """The book's way: from the bottom row up, take the first row that matches."""
    for network, prefix, out in reversed(table):
        if matches(ip, network, prefix):
            return out
    return None


def lookup(table, ip):
    """Longest prefix match: of all the rows that match, the most specific one wins."""
    best = None
    for network, prefix, out in table:
        if matches(ip, network, prefix) and (best is None or prefix > best[0]):
            best = (prefix, out)
    return best[1] if best else None


if __name__ == "__main__":
    print("destination  bottom-up  longest prefix")
    for ip in ["10.1.2.3", "10.1.9.9", "10.200.0.1", "11.0.0.1"]:
        print(f"{ip:12} {first_match(TABLE, ip):9}  {lookup(TABLE, ip)}")
    no_default = [row for row in TABLE if row[1] > 0]
    print("without a default route, 11.0.0.1 ->", lookup(no_default, "11.0.0.1"))
```

### פלט צפוי
```text
destination  bottom-up  longest prefix
10.1.2.3     A          C
10.1.9.9     A          B
10.200.0.1   A          A
11.0.0.1     D          D
without a default route, 11.0.0.1 -> None
```

### הסבר
- **שתי השורות הראשונות** הן ההבדל בין השיטות, בדיוק כמו בשאלה 9.
- **בלי Default Gateway** אין לאן לשלוח את `11.0.0.1`. הנתב זורק את החבילה, ושולח לשולח ICMP Destination Unreachable.
- **הפתרון שלנו עובר על כל הטבלה לכל חבילה.** בנתב של ספקית יש מאות אלפי שורות, ומיליוני חבילות בשנייה. נתבים אמיתיים שומרים את הטבלה במבנה של עץ לפי ביטים, או בחומרה מיוחדת שבודקת את כל השורות בבת אחת.

## net-07.q11 · theory · 2
זה מה שהראו אצלנו `ipconfig` ו-`route print -4`. הורדנו מתאמים מנותקים, ואת רשימת הממשקים שבראש `route print`, שיש בה כתובות MAC:

```text
Ethernet adapter Ethernet:

   IPv4 Address. . . . . . . . . . . : 192.168.1.5
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.1.1
```

```text
IPv4 Route Table
===========================================================================
Active Routes:
Network Destination        Netmask          Gateway       Interface  Metric
          0.0.0.0          0.0.0.0      192.168.1.1      192.168.1.5     25
        127.0.0.0        255.0.0.0         On-link         127.0.0.1    331
        127.0.0.1  255.255.255.255         On-link         127.0.0.1    331
  127.255.255.255  255.255.255.255         On-link         127.0.0.1    331
      192.168.1.0    255.255.255.0         On-link       192.168.1.5    281
      192.168.1.5  255.255.255.255         On-link       192.168.1.5    281
    192.168.1.255  255.255.255.255         On-link       192.168.1.5    281
        224.0.0.0        240.0.0.0         On-link         127.0.0.1    331
        224.0.0.0        240.0.0.0         On-link       192.168.1.5    281
  255.255.255.255  255.255.255.255         On-link         127.0.0.1    331
  255.255.255.255  255.255.255.255         On-link       192.168.1.5    281
```

**1.** מה מזהה הרשת ומה מזהה הישות של המחשב? כמה כתובות יש ברשת הביתית?

**2.** לפי הטבלה, לאן Windows שולח חבילה ליעדים `192.168.1.77`, ‏`1.2.3.4`, ‏`127.5.5.6` ו-`192.168.1.255`?

**3.** הרץ את שתי הפקודות אצלך, וענה על אותן שאלות.

### פתרון
**1.** המסכה היא `/24`. מזהה הרשת הוא `192.168.1.0`, ומזהה הישות הוא 5. ברשת יש 256 כתובות, אבל רק 254 מהן למחשבים: `192.168.1.0` היא הרשת עצמה, ו-`192.168.1.255` היא ה-Broadcast של הרשת הזו. רואים אותה בטבלה.

**2.** לפי Longest Prefix Match:

| יעד | השורה שנבחרת | מה קורה |
|---|---|---|
| `192.168.1.77` | `192.168.1.0/24`, ‏On-link | נשלחת ישירות למחשב, בלי נתב. הוא באותה רשת |
| `1.2.3.4` | `0.0.0.0/0` | נשלחת ל-Gateway, ‏`192.168.1.1`. זה הנתב בבית |
| `127.5.5.6` | `127.0.0.0/8` | נשארת במחשב |
| `192.168.1.255` | `192.168.1.255/32` | ‏Broadcast לכל המחשבים ברשת הביתית |

### הסבר
- **‏On-link** פירושו "היעד מחובר אליי ישירות, ואין צורך בנתב". איך מוצאים מחשב שנמצא באותה רשת? בעזרת ARP, בפרק הבא.
- **השורה `0.0.0.0/0`** היא ה-Default Gateway מ-`ipconfig`. זו אותה כתובת בשני המקומות.
- **‏`255.255.255.255` מופיעה פעמיים**, פעם לכל ממשק. כשיש שתי שורות ספציפיות באותה מידה, ה-Metric הנמוך מנצח. ‏281 נמוך מ-331, ולכן החבילה יוצאת בכרטיס הרשת.
- **‏`224.0.0.0/4`** הוא Multicast, שליחה לקבוצה של מחשבים. הספר לא מכסה אותו.

## net-07.q12 · mcq · 2
‏Scapy שלח ל-`8.8.8.8` ‏Echo Request עם `id=1111`, ‏`seq=1` והמידע `first`. אילו ערכים בתשובה **חייבים** להיות זהים לבקשה?

- [ ] כל ה-Header של ICMP, כולל ה-Type וה-Checksum
- [x] ה-Identifier, ה-Sequence Number והמידע. ה-Type משתנה מ-8 ל-0
- [ ] רק המידע. את המזהים השרת בוחר מחדש
- [ ] ה-TTL, כדי שנדע כמה נתבים התשובה עברה

### הסבר
כך זה נראה אצלנו: הבקשה יצאה עם `id=1111` ו-`first`, והתשובה חזרה עם `type=0`, ‏`id=1111` ו-`first` (שאלה 13). ה-Checksum משתנה, כי ה-Type השתנה. ה-TTL של התשובה נקבע אצל השרת. התשובה של 8.8.8.8 הגיעה אלינו עם TTL של 113, בלי קשר ל-64 ששלחנו. ההשוואה ל-ping של Windows, לפי הסנפה:

| שדה | ‏ping של Windows | ‏Scapy, ברירת מחדל |
|---|---|---|
| TTL | 128 | 64 |
| Identifier | 1 | 0 |
| Sequence Number | מונה שממשיך בין הרצות. אצלנו 417 ואז 418 | 0 |
| מידע | `abcdefghijklmnopqrstuvwabcdefghi`, ‏32 בתים | אין |

## net-07.q13 · code · 2
**של מי התשובה?** (תרגיל 7.6, סעיפים 1 ו-2 בספר.) שלח ל-`8.8.8.8`, שרת ה-DNS של Google, שתי בקשות Echo Request: אחת עם `id=1111` והמידע `first`, והשנייה עם `id=2222` והמידע `second`. שלח את שתיהן יחד עם `sr`, והדפס לכל זוג את ה-id ואת המידע של הבקשה ושל התשובה.

### קוד התחלה
```python title=ping_ids.py
from scapy.all import ICMP, IP, Raw, conf, sr

conf.verb = 0
TARGET = "8.8.8.8"

# TODO: two Echo Requests: id=1111 with b"first", id=2222 with b"second"
requests = []
answered, unanswered = sr(requests, timeout=2)
# TODO: for every (request, reply) pair, print the id and the data of both
print("no answer:", len(unanswered))
```

### רמז
‏`IP(dst=TARGET) / ICMP(id=1111, seq=1) / b"first"`. ‏`sr` מחזיר זוגות של (בקשה, תשובה), ורשימה של בקשות שלא נענו.

### רמז
את המידע לוקחים עם `reply[Raw].load`, ולא עם `bytes(reply[ICMP].payload)`. ההסבר בהמשך.

### פתרון
```python title=ping_ids.py
from scapy.all import ICMP, IP, Raw, conf, sr

conf.verb = 0
TARGET = "8.8.8.8"

requests = [IP(dst=TARGET) / ICMP(id=1111, seq=1) / b"first",
            IP(dst=TARGET) / ICMP(id=2222, seq=1) / b"second"]
answered, unanswered = sr(requests, timeout=2)
for request, reply in answered:
    print(f"sent id={request[ICMP].id} data={request[Raw].load}  ->  "
          f"got type={reply[ICMP].type} id={reply[ICMP].id} data={reply[Raw].load}")
print("no answer:", len(unanswered))
```

### פלט צפוי
```text
sent id=1111 data=b'first'  ->  got type=0 id=1111 data=b'first'
sent id=2222 data=b'second'  ->  got type=0 id=2222 data=b'second'
no answer: 0
```
(הריצה שלנו. אם הרשת עמוסה, ייתכן שאחת התשובות לא תגיע בזמן.)

### הסבר
- **‏`sr` מצמיד כל תשובה לבקשה שלה** לפי ה-Identifier וה-Sequence Number. זה בדיוק מה שהמזהים האלה נועדו לו: גם `ping` שולח כמה בקשות, וצריך לדעת איזו תשובה שייכת לאיזו בקשה.
- **המלכודת:** `bytes(reply[ICMP].payload)` מחזיר `b'first'` ואחריו 13 אפסים. המסגרת של Ethernet צריכה להיות באורך 60 בתים לפחות. התשובה היא 14 בתים של Ethernet ועוד 33 של IP, כלומר 47, ולכן היא רופדה באפסים בדרך אלינו. ‏Scapy שם את הריפוד בשכבה נפרדת בשם Padding, ו-`reply[Raw].load` נותן רק את המידע עצמו.
- **הספר שולח ל-www.kan.org.il.** אנחנו השתמשנו ב-8.8.8.8, כי הוא תמיד ענה לנו ל-ping. לא כל שרת עונה.

## net-07.q14 · code · 2
**‏ping משלך** (תרגיל 7.6, סעיפים 3 ו-4 בספר). כתוב `my_ping.py`, שמקבל בשורת הפקודה כתובת ומספר חבילות (ברירת המחדל 4). הסקריפט שולח **קודם את כל החבילות**, ורק אחר כך מחכה לתשובות. בסוף הוא מדפיס כמה תשובות הגיעו.

### קוד התחלה
```python title=my_ping.py
import sys

from scapy.all import ICMP, IP, conf, sr

conf.verb = 0


def my_ping(dst, count=4, timeout=2):
    # TODO: build count Echo Requests, send them all with one sr, return how many were answered
    pass


if __name__ == "__main__":
    dst = sys.argv[1]
    count = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    print(f"Sending {count} packets to {dst}.")
    print(f"Received {my_ping(dst, count)} reply packets.")
```

### רמז
‏`sys.argv[1]` הוא הארגומנט הראשון אחרי שם הסקריפט. בונים רשימה של בקשות, ונותנים לכל אחת `seq` אחר. ‏`sr(requests, timeout=timeout)` שולח את כולן ואז אוסף תשובות.

### פתרון
```python title=my_ping.py
import sys

from scapy.all import ICMP, IP, conf, sr

conf.verb = 0


def my_ping(dst, count=4, timeout=2):
    """Send count Echo Requests at once, wait for the replies, return how many came back."""
    requests = [IP(dst=dst) / ICMP(id=0x4747, seq=i) / b"gamma" for i in range(1, count + 1)]
    answered, unanswered = sr(requests, timeout=timeout)
    return len(answered)


if __name__ == "__main__":
    dst = sys.argv[1]
    count = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    print(f"Sending {count} packets to {dst}.")
    print(f"Received {my_ping(dst, count)} reply packets.")
```

### פלט צפוי
```text
> python my_ping.py 8.8.8.8
Sending 4 packets to 8.8.8.8.
Received 4 reply packets.
> python my_ping.py 192.0.2.1 3
Sending 3 packets to 192.0.2.1.
Received 0 reply packets.
```
(הריצה שלנו.)

### הסבר
- **‏`192.0.2.1`** שייכת לטווח `192.0.2.0/24`, שמוקצה לדוגמאות בספרים ובתיעוד, ואף אחד לא משתמש בו. לכן היא טובה לבדיקה של "אין תשובה".
- **בלי `timeout`**, הפונקציה `sr` מחכה לנצח לתשובות שלא יגיעו. עם `timeout=2`, אחרי 2 שניות של שקט היא מוותרת.
- **ההבדל מ-`ping` של Windows:** ‏`ping` שולח בקשה, מחכה לתשובה או לזמן קצוב, ורק אז שולח את הבאה. הוא גם מודד זמן לכל אחת. הסקריפט שלנו שולח את כולן יחד, כמו שהספר מבקש.

## net-07.q15 · theory · 2
**1.** מחשב A שולח חבילה למחשב B עם TTL של 6. בגלל טעות בטבלאות הניתוב, R1 מעביר אותה ל-R2, ‏R2 ל-R3, ו-R3 מחזיר אותה ל-R1. איזה נתב זורק את החבילה, ומי מקבל על זה הודעה?

**2.** אצלנו, `ping 8.8.8.8` מקבל תשובות עם TTL של 113. ‏`tracert` מצא בדרך לשם 13 נתבים. אם 8.8.8.8 שולח את התשובות שלו עם TTL של 128, דרך כמה נתבים עברה התשובה? מה זה אומר?

**3.** למה בקשת ping של Windows יוצאת עם TTL של 128, ושל Scapy עם 64?

### פתרון
**1.** כל נתב מוריד 1:

| נתב | ה-TTL כשהחבילה הגיעה | ה-TTL אחרי |
|---|---|---|
| R1 | 6 | 5 |
| R2 | 5 | 4 |
| R3 | 4 | 3 |
| R1 | 3 | 2 |
| R2 | 2 | 1 |
| R3 | 1 | ‏0: נזרקת |

‏R3, בסיבוב השני, זורק את החבילה. הוא שולח ICMP Time Exceeded (‏Type 11) אל כתובת המקור של החבילה, כלומר אל A.

**2.** ‏128 פחות 113 הם 15 נתבים. בדרך לשם היו 13, כלומר **הדרך חזרה לא אותה דרך**. כל כיוון מנותב לחוד, וכל נתב מחליט לפי הטבלה שלו. הנחנו ש-8.8.8.8 מתחיל מ-128, ואת זה אי אפשר לדעת בוודאות. ערכי ההתחלה הנפוצים הם 64, ‏128 ו-255, ו-113 הוא קצת מתחת ל-128.

**3.** כל מערכת קובעת לעצמה ערך התחלתי. ב-Windows הוא 128. ‏Scapy משתמש ב-64, ערך ברירת המחדל של Linux. אפשר לשנות אותו: `IP(ttl=...)`.

### הסבר
בלי TTL, החבילה מסעיף 1 הייתה מסתובבת בין שלושת הנתבים לנצח. היא הייתה מעסיקה אותם, ותופסת מקום בקישורים שאחרות צריכות. ה-TTL לא מתקן את הטעות בטבלאות. הוא רק מגביל את הנזק, ומודיע לשולח שמשהו לא בסדר. ב-IPv6 השדה נקרא Hop Limit, שם מדויק יותר: הוא סופר נתבים, לא זמן.

## net-07.q16 · mcq · 2
‏traceroute שולח כמה חבילות עם TTL שונה, ומקבל כמה הודעות Time Exceeded. איך הוא יודע איזו הודעה שייכת לאיזו חבילה?

- [ ] לפי סדר ההגעה: התשובה הראשונה שייכת לחבילה הראשונה
- [ ] הנתב כותב בהודעה עם איזה TTL החבילה הגיעה אליו
- [x] בתוך ה-Time Exceeded יש העתק של ה-Header של החבילה המקורית ושל תחילת ה-ICMP שלה, כולל ה-Identifier וה-Sequence Number
- [ ] ‏Time Exceeded הוא בעצם Echo Reply עם Type אחר, ולכן יש בו את אותם מזהים

### הסבר
שלחנו עם Scapy ל-8.8.8.8 חבילה עם `ttl=1`, ‏`id=5`, ‏`seq=1` והמידע `ttl one`. הנתב בבית, `192.168.1.1`, החזיר Type 11 עם Code 0. בתוך ההודעה הוא שם את **כל** החבילה שלנו, 35 בתים: ה-Header של IP (עם `ttl=1` ו-`dst=8.8.8.8`), ה-ICMP עם `id=5` ו-`seq=1`, והמידע. ‏Scapy מציג את החלק הזה כשכבות בשם `IPerror` ו-`ICMPerror`. כך `sr1` יודע להצמיד את ההודעה לבקשה שלנו. התקן מחייב להעתיק את ה-Header ולפחות 8 בתים אחריו, מספיק בשביל פורטים או מזהים. סדר ההגעה לא אמין: תשובה מנתב רחוק יכולה להגיע אחרי תשובה מנתב קרוב שנשלחה אחריה.

## net-07.q17 · code · 3
**traceroute משלך** (תרגיל 7.8 בספר). כתוב `my_traceroute.py`:

1. הוא מקבל יעד בשורת הפקודה. ברירת המחדל היא `www.google.com`.
2. בלולאה, עם TTL מ-1 עד 30, הוא שולח Echo Request ומדפיס את כתובת מי שענה, ואת הזמן באלפיות שנייה. אם אף אחד לא ענה תוך שנייה, הוא מדפיס `*`.
3. כשהיעד עצמו עונה (Echo Reply), הוא עוצר.

### קוד התחלה
```python title=my_traceroute.py
import socket
import sys

from scapy.all import ICMP, IP, conf, sr1

conf.verb = 0
MAX_HOPS = 30


def probe(dst, ttl, timeout=1):
    """Send one Echo Request with this TTL.
    Returns (address, ms, reached) or (None, None, False) if nobody answered."""
    # TODO
    return None, None, False


def traceroute(name):
    # TODO: resolve the name, then one probe per TTL until the target answers
    pass


if __name__ == "__main__":
    traceroute(sys.argv[1] if len(sys.argv) > 1 else "www.google.com")
```

### רמז
‏`IP(dst=dst, ttl=ttl) / ICMP()`, ואז `sr1(request, timeout=1)`. אם אין תשובה, `sr1` מחזיר `None`. היעד ענה אם `reply[ICMP].type == 0`.

### רמז
הזמן: `reply.time - request.sent_time`, בשניות. ‏Scapy ממלא את `sent_time` כשהוא שולח.

### רמז
‏`socket.gethostbyname(name)` מתרגם את השם לכתובת פעם אחת. בלי זה, כל `IP(dst="www.google.com")` שואל את ה-DNS מחדש, ול-Google יש הרבה כתובות.

### פתרון
```python title=my_traceroute.py
import socket
import sys

from scapy.all import ICMP, IP, conf, sr1

conf.verb = 0
MAX_HOPS = 30


def probe(dst, ttl, timeout=1):
    """Send one Echo Request with this TTL.
    Returns (address, ms, reached) or (None, None, False) if nobody answered."""
    request = IP(dst=dst, ttl=ttl) / ICMP(id=0x6767, seq=ttl)
    reply = sr1(request, timeout=timeout)
    if reply is None:
        return None, None, False
    ms = (reply.time - request.sent_time) * 1000
    reached = reply[ICMP].type == 0          # Echo Reply: the target itself answered
    return reply[IP].src, ms, reached


def traceroute(name):
    dst = socket.gethostbyname(name)         # resolve once, so every probe goes to the same address
    print(f"traceroute to {name} ({dst})")
    for ttl in range(1, MAX_HOPS + 1):
        address, ms, reached = probe(dst, ttl)
        if address is None:
            print(f"{ttl:2}  *")
        else:
            print(f"{ttl:2}  {address:15}  {ms:5.1f} ms")
        if reached:
            return


if __name__ == "__main__":
    traceroute(sys.argv[1] if len(sys.argv) > 1 else "www.google.com")
```

### פלט צפוי
```text
traceroute to www.google.com (142.251.150.119)
 1  192.168.1.1        1.3 ms
 2  *
 3  *
 4  *
 5  *
 6  *
 7  x.x.x.x            5.9 ms
 8  *
 9  *
10  *
11  192.178.69.120    10.6 ms
12  142.251.150.119   11.5 ms
```
(הריצה שלנו. את הנתב בתחנה 7, של ספקית האינטרנט שלנו, הסתרנו. אצלך המסלול יהיה אחר.)

### הסבר
- **אותו מסלול כמו ב-`tracert`.** ‏`tracert -d 8.8.8.8` ענה אצלנו מאותן תחנות, עם אותן תחנות שקטות (שאלה 18). ההבדל: `tracert` שולח שלוש בקשות לכל TTL, ואנחנו אחת.
- **כל `*` עולה שנייה שלמה,** כי זה ה-`timeout`. אצלנו יש 8 כאלה, ולכן הריצה לקחה בערך 8 שניות. אפשר מהר יותר: `sr(IP(dst=dst, ttl=(1, 30)) / ICMP(), timeout=2)` שולח את כל ה-TTL-ים בבת אחת.
- **הזמנים לא חייבים לעלות.** כל שורה היא סיבוב נפרד, ונתב עונה ל-ICMP בעדיפות נמוכה. נתב רחוק יכול לענות מהר יותר מנתב קרוב.
- **ב-Linux** הפקודה `traceroute` שולחת כברירת מחדל UDP לפורט גבוה. היעד עונה ICMP Port Unreachable, וכך היא יודעת שהגיעה.

## net-07.q18 · theory · 2
זה הפלט של `tracert -d 8.8.8.8` אצלנו. את הנתב בתחנה 7, של ספקית האינטרנט, הסתרנו:

```text
Tracing route to 8.8.8.8 over a maximum of 30 hops

  1     1 ms    <1 ms    <1 ms  192.168.1.1
  2     *        *        *     Request timed out.
  3     *        *        *     Request timed out.
  4     *        *        *     Request timed out.
  5     *        *        *     Request timed out.
  6     *        *        *     Request timed out.
  7     8 ms     6 ms     5 ms  x.x.x.x
  8     *        *        *     Request timed out.
  9     *        *        *     Request timed out.
 10     *        *        *     Request timed out.
 11     9 ms     9 ms     8 ms  192.178.69.120
 12    10 ms    10 ms     8 ms  142.251.68.113
 13     8 ms     9 ms    10 ms  142.251.240.177
 14    20 ms    11 ms    13 ms  8.8.8.8

Trace complete.
```

**1.** מי בתחנה 1, ואיך אפשר לוודא את זה בלי tracert?

**2.** בתחנות 2 עד 6 אין תשובה. האם החבילה עברה דרכן? איך אפשר לדעת שיש שם בדיוק חמישה נתבים?

**3.** במה השורה האחרונה שונה מכל האחרות?

**4.** מה עושה `-d`?

### פתרון
**1.** ‏`192.168.1.1` הוא הנתב בבית. זה ה-Default Gateway ב-`ipconfig`, וזו השורה `0.0.0.0/0` ב-`route print` (שאלה 11).

**2.** כן. בתחנה 7 ענה נתב לחבילה עם TTL של 7, כלומר שישה נתבים לפניו הורידו לה 1 כל אחד. הראשון ענה, וחמשת האחרים לא. הם מעבירים חבילות כרגיל, אבל לא שולחים Time Exceeded, או מגבילים את כמות ההודעות האלה.

**3.** ‏8.8.8.8 קיבל את החבילה כשעוד נשאר לה TTL. לכן הוא לא שלח Time Exceeded, אלא Echo Reply (‏Type 0), כמו ל-ping רגיל. ככה `tracert` יודע שהגיע ליעד ועוצר.

**4.** בלי `-d`, ‏`tracert` מנסה לתרגם כל כתובת לשם, ב-DNS הפוך. זה לוקח זמן, ובשביל המטרה שלנו הכתובות מספיקות.

### הסבר
תחנות 11 עד 13 הן כבר של Google. הכתובות `142.251.x.x` ו-`192.178.x.x` שייכות לה. השם `www.google.com` והכתובת 8.8.8.8 הם שירותים שונים של Google, ולכן המסלולים בשאלה 17 ובשאלה הזו מתפצלים אחרי תחנה 11. הזמן בתחנה 14 קפץ ל-20 אלפיות שנייה רק בבקשה הראשונה, ושתי האחרות היו 11 ו-13. עיכוב רגעי כזה הוא דבר רגיל.

## net-07.q19 · mcq · 2
מחשב שעדיין אין לו כתובת IP שולח DHCP Discover. אילו כתובות IP יש בחבילה, ולמה DHCP רץ על UDP?

- [x] מ-`0.0.0.0` אל `255.255.255.255`. ‏UDP כי צריך Broadcast, ו-TCP לא יכול לשלוח "לכולם": הוא צריך חיבור עם צד אחד מסוים
- [ ] מ-`0.0.0.0` אל הכתובת של שרת ה-DHCP. ‏UDP כי הוא מהיר יותר
- [ ] מ-`127.0.0.1` אל `255.255.255.255`. ‏UDP כי ההודעות קצרות
- [ ] מהכתובת הקודמת של המחשב אל ה-Default Gateway. ‏TCP, כדי שההודעה תגיע בוודאות

### הסבר
למחשב אין כתובת, ולכן הוא כותב `0.0.0.0`, "אני". הוא גם לא יודע מי שרת ה-DHCP, ולכן שולח לכולם. ‏TCP מתחיל ב-Three-Way Handshake עם צד אחד מסוים, ואין דרך לעשות Handshake עם "כולם". ואם הודעה הלכה לאיבוד? ‏DHCP הוא שאלה ותשובה, אז פשוט שולחים שוב. ‏`127.0.0.1` לא יוצאת מהמחשב בכלל. ומחשב שזוכר את הכתובת הקודמת שלו מבקש אותה בתוך ה-Discover, בשדה Requested IP Address, אבל עדיין שולח מ-`0.0.0.0` לכולם.

## net-07.q20 · theory · 2
את `ipconfig /release` של הספר לא הרצנו, כי הוא מנתק את המחשב. הרצנו `ipconfig /renew` והסנפנו. זה מה ש-tshark מצא (מקוצר):

```text
2.2800  192.168.1.5 -> 192.168.1.1  DHCP Request
2.2820  192.168.1.1 -> 192.168.1.5  DHCP ACK  lease=3600  renewal=1676  rebinding=3026
```

ולפני ואחרי, `ipconfig /all`:

```text
before:  Lease Expires . . . : Tuesday, December 8, 2026 6:29:02 PM
after:   Lease Expires . . . : Tuesday, December 8, 2026 6:31:05 PM
```

**1.** בספר יש ארבע הודעות, כולן ב-Broadcast. למה כאן יש רק שתיים, וישירות לנתב?

**2.** מה המשמעות של 3600, ‏1676 ו-3026? מה יקרה למחשב אם הנתב יכבה לשעתיים?

### פתרון
**1.** למחשב כבר יש כתובת, והוא יודע מי שרת ה-DHCP: ‏`192.168.1.1`, שהוא גם הנתב. לכן הוא מדלג על Discover ועל Offer, ושואל את השרת ישירות: "אפשר להמשיך עם `192.168.1.5`?" השרת עונה ACK. כל ארבע ההודעות ב-Broadcast נשלחות רק כשהמחשב לא יודע כלום: ברשת חדשה, אחרי `/release`, או כשהשכירות נגמרה.

**2.** כל המספרים בשניות:

| שדה | ערך | משמעות |
|---|---|---|
| Lease Time | 3600 | הכתובת שלך לשעה אחת |
| Renewal Time (T1) | 1676 | אחרי בערך 28 דקות המחשב מחדש לבד, ישירות מול השרת. בדיוק מה שעשינו ידנית |
| Rebinding Time (T2) | 3026 | אחרי בערך 50 דקות בלי תשובה, הוא פונה ב-Broadcast לכל שרת DHCP |

אם הנתב כבוי שעתיים, אחרי שעה השכירות נגמרת, והמחשב חייב להפסיק להשתמש בכתובת. כשהנתב חוזר, המחשב מתחיל מחדש ב-Discover.

### הסבר
רואים את זה גם ב-`ipconfig /all`: אחרי ה-renew, ‏Lease Expires זז לשעה בדיוק אחרי הרגע שבו הרצנו את הפקודה. בתוך ה-ACK השרת שלח גם את המסכה, `255.255.255.0`, ואת ה-Router, ‏`192.168.1.1`. משם `ipconfig` יודע מה ה-Default Gateway. ‏`/release` מסוכן במחשב שמחוברים אליו מרחוק: הוא מנתק את החיבור, ואין דרך להריץ אחריו `/renew`.

## net-07.q21 · mcq · 2
‏Scapy שלח `IP(dst="8.8.8.8") / ICMP(id=1111, seq=1) / b"first"`. מה הערך בשדה Total Length ב-Header של IP?

- [ ] 5, אורך המידע
- [ ] 13, ה-ICMP והמידע
- [x] 33
- [ ] 47, כל המסגרת של Ethernet

### הסבר
‏Total Length כולל את ה-Header של IP ואת כל מה שאחריו: 20 בתים של IP, ‏8 של ICMP ו-5 של `first`. בסך הכל 33, וזה מה ש-tshark הראה. ‏20 בתים זה Header בלי Options. השדה Header Length מכיל 5, כי הוא נמדד ביחידות של 4 בתים. המסגרת של Ethernet היא עוד 14 בתים, כלומר 47, והיא מרופדת ל-60 (שאלה 13). השדה Total Length הוא 16 ביטים, ולכן חבילת IP היא לכל היותר 65,535 בתים. בשדה Protocol יש 1, הסימן של ICMP. ל-TCP הוא 6, ול-UDP ‏17.

## net-07.q22 · code · 3
**פרגמנטציה בעצמנו** (תרגיל 7.10 בספר, אתגר). לקוח שולח הודעת UDP לשרת שמאזין על `127.0.0.1:55555`. את ההודעה הוא מפצל בעצמו ל-N פרגמנטים של IP. הכללים:

- לכל הפרגמנטים של אותה חבילה יש אותו **Identification**.
- ‏**Fragment Offset** נמדד ביחידות של 8 בתים. לכן בכל פרגמנט חוץ מהאחרון, כמות המידע מתחלקת ב-8.
- הדגל **MF** (More Fragments) דלוק בכל הפרגמנטים חוץ מהאחרון.
- ה-Header של UDP (‏8 בתים) מופיע פעם אחת בלבד, בתחילת הפרגמנט הראשון.

כתוב את `make_fragments(message, parts)`, שמחזירה רשימה של חבילות Scapy. ‏`test_frag.py` בודק את הפרגמנטים בלי לשלוח כלום. אחר כך מריצים את השרת בחלון אחד ואת הלקוח בחלון שני.

### קוד התחלה
```python title=frag_server.py
import socket

server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
server.bind(("127.0.0.1", 55555))
server.settimeout(1)          # wake up every second, so Ctrl+C can stop the server on Windows
print("listening on 127.0.0.1:55555", flush=True)
while True:
    try:
        data, address = server.recvfrom(65535)
    except socket.timeout:
        continue
    print(f"{address[0]}:{address[1]} -> {data.decode(errors='replace')}", flush=True)
```

```python title=frag_client.py
import random
import sys

from scapy.all import IP, UDP, Raw, conf, send

conf.verb = 0
SERVER, PORT = "127.0.0.1", 55555


def chunk_size(total, parts):
    """Data bytes in every fragment but the last: a multiple of 8, and at least 8."""
    size = max(8, total // parts // 8 * 8)
    if size * (parts - 1) >= total:
        raise ValueError(f"{total} bytes cannot be split into {parts} fragments")
    return size


def make_fragments(message, parts, dst=SERVER, dport=PORT, sport=40000):
    # TODO: the UDP datagram as bytes, cut into parts, one IP packet per part
    pass


if __name__ == "__main__":
    text = sys.argv[1] if len(sys.argv) > 1 else "hello world from gamma!"
    parts = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    fragments = make_fragments(text.encode(), parts)
    for f in fragments:
        print(f"offset {f.frag * 8:4}  MF={int(f.flags.MF)}  {len(f[Raw].load):3} bytes")
    if len(fragments[-1][Raw].load) < 8:
        print("warning: the last fragment is under 8 bytes, and Windows drops such datagrams")
    send(fragments)
```

```python title=test_frag.py
from scapy.all import Raw

from frag_client import make_fragments


def reassemble(fragments):
    data = b""
    for f in sorted(fragments, key=lambda f: f.frag):
        assert f.frag * 8 == len(data), "a gap or an overlap"
        data += f[Raw].load
    return data


for text, parts in [("hello world from gamma!", 3), ("hello world", 3), ("A" * 100, 4)]:
    fragments = make_fragments(text.encode(), parts)
    sizes = [len(f[Raw].load) for f in fragments]
    mf = [int(f.flags.MF) for f in fragments]
    one_id = len({f.id for f in fragments}) == 1
    back = reassemble(fragments)[8:] == text.encode()   # skip the 8-byte UDP header
    print(f"{text[:23]:23}  parts={parts}  sizes={sizes}  MF={mf}  one id: {one_id}  message back: {back}")

try:
    make_fragments(b"hi", 5)
except ValueError as e:
    print("ValueError:", e)
```

### רמז
‏`bytes(IP(dst=dst) / UDP(sport=sport, dport=dport) / message)[20:]` נותן את ה-Header של UDP, עם Checksum נכון, ואחריו את ההודעה. את זה חותכים. ‏`[20:]` מדלג על ה-Header של IP.

### רמז
פרגמנט אחד: `IP(dst=dst, id=ip_id, proto=17, flags="MF", frag=start // 8) / Raw(chunk)`. באחרון, `flags=0`. את `proto=17` חייבים לכתוב: מעל IP יש רק `Raw`, ו-Scapy לא יודע שזה UDP.

### רמז
‏Scapy נותן לכל חבילה `id=1`, אם לא כותבים אחרת. בחר מספר אקראי אחד לכל ההודעה, עם `random.randint(1, 65535)`.

### פתרון
```python title=frag_client.py
import random
import sys

from scapy.all import IP, UDP, Raw, conf, send

conf.verb = 0
SERVER, PORT = "127.0.0.1", 55555


def chunk_size(total, parts):
    """Data bytes in every fragment but the last: a multiple of 8, and at least 8."""
    size = max(8, total // parts // 8 * 8)
    if size * (parts - 1) >= total:
        raise ValueError(f"{total} bytes cannot be split into {parts} fragments")
    return size


def make_fragments(message, parts, dst=SERVER, dport=PORT, sport=40000):
    datagram = IP(dst=dst) / UDP(sport=sport, dport=dport) / message
    udp_bytes = bytes(datagram)[20:]      # UDP header (checksum included) + the message
    size = chunk_size(len(udp_bytes), parts)
    ip_id = random.randint(1, 65535)      # left alone, Scapy gives every packet id=1
    fragments = []
    for i in range(parts):
        last = i == parts - 1
        start = i * size
        end = len(udp_bytes) if last else start + size
        fragments.append(IP(dst=dst, id=ip_id, proto=17, flags=0 if last else "MF",
                            frag=start // 8) / Raw(udp_bytes[start:end]))
    return fragments


if __name__ == "__main__":
    text = sys.argv[1] if len(sys.argv) > 1 else "hello world from gamma!"
    parts = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    fragments = make_fragments(text.encode(), parts)
    for f in fragments:
        print(f"offset {f.frag * 8:4}  MF={int(f.flags.MF)}  {len(f[Raw].load):3} bytes")
    if len(fragments[-1][Raw].load) < 8:
        print("warning: the last fragment is under 8 bytes, and Windows drops such datagrams")
    send(fragments)
```

### פלט צפוי
```text
hello world from gamma!  parts=3  sizes=[8, 8, 15]  MF=[1, 1, 0]  one id: True  message back: True
hello world              parts=3  sizes=[8, 8, 3]  MF=[1, 1, 0]  one id: True  message back: True
AAAAAAAAAAAAAAAAAAAAAAA  parts=4  sizes=[24, 24, 24, 36]  MF=[1, 1, 1, 0]  one id: True  message back: True
ValueError: 10 bytes cannot be split into 5 fragments
```

### הסבר
**מה קרה כששלחנו באמת.** השרת בחלון אחד, הלקוח בחלון שני:

```text
> python frag_client.py
offset    0  MF=1    8 bytes
offset    8  MF=1    8 bytes
offset   16  MF=0   15 bytes
> python frag_client.py "hello world" 3
offset    0  MF=1    8 bytes
offset    8  MF=1    8 bytes
offset   16  MF=0    3 bytes
warning: the last fragment is under 8 bytes, and Windows drops such datagrams
```

השרת הדפיס `127.0.0.1:40000 -> hello world from gamma!`, ועל `hello world` לא הדפיס כלום. בדקנו את זה באורכים רבים. כש-ID שונה לכל הודעה, Windows קיבל כל הודעה שהפרגמנט האחרון שלה הוא 8 בתים או יותר, וזרק בשקט כל הודעה שבה הוא 1 עד 7 בתים. התקן לא אוסר פרגמנט קטן כזה. ההסבר הסביר: פרגמנטים זעירים הם טריק ישן של תוקפים, ו-Windows פשוט לא מקבל אותם.

- **הפיצול של הספר**, `hel`, ‏`lo worl` ו-`d`, לא אפשרי ב-IP. הפרגמנט השני היה צריך להתחיל ב-Offset של 11 בתים: 8 של UDP ועוד 3 אותיות. ‏11 לא מתחלק ב-8.
- **למה ID אקראי?** כששלחנו כמה הודעות מפוצלות ברצף, כולן עם `id=1` של Scapy, חלק מההודעות נעלמו, גם כאלה עם פרגמנטים בגודל תקין. לפי ה-ID המקבל יודע איזה פרגמנט שייך לאיזו הודעה. כשכולן עם אותו ID, אין לו דרך לדעת.
- **ב-Wireshark** על ממשק ה-loopback רואים שלוש שורות של `Fragmented IP protocol`, ובשורה של הפרגמנט האחרון את ההודעה המלאה. בהסנפה שלנו, עם הודעה של 43 בתים, זו הייתה השורה `40000 → 55555 Len=43`. ‏Wireshark מרכיב את הפרגמנטים בעצמו.
- **בעולם האמיתי** נתב מפצל חבילה כשה-MTU של הקישור הבא קטן ממנה. היום משתדלים להימנע מזה: שולחים עם הדגל DF, ומקטינים את החבילות כשנתב מדווח שהן גדולות מדי. ב-IPv6 נתבים לא מפצלים בכלל.

## net-07.q23 · code · 2
**קיצור כתובת IPv6.** כתובת IPv6 היא 128 ביטים, שנכתבים כשמונה קבוצות של ארבע ספרות הקסדצימליות. כללי הקיצור:

1. בכל קבוצה מורידים אפסים מההתחלה: `0DB8` הופכת ל-`db8`, ו-`0000` ל-`0`.
2. את הרצף **הארוך ביותר** של שתי קבוצות אפס או יותר מחליפים ב-`::`, פעם אחת בלבד. אם יש שני רצפים ארוכים באותה מידה, מקצרים את הראשון.
3. אותיות קטנות.

כתוב `shorten(full)`. הבדיקה בסוף משווה חמשת אלפים כתובות אקראיות למודול `ipaddress`.

### קוד התחלה
```python title=ipv6_short.py
import ipaddress
import random


def shorten(address):
    """Full IPv6 address (8 groups of 4 hex digits) -> the short form."""
    # TODO
    pass


if __name__ == "__main__":
    for full in ["2001:0DB8:0000:0000:0008:0800:200C:417A",
                 "0000:0000:0000:0000:0000:0000:0000:0001",
                 "0000:0000:0000:0000:0000:0000:0000:0000",
                 "FE80:0000:0000:0000:0000:0000:0000:0000",
                 "2001:0DB8:0000:0001:0000:0000:0000:0001",
                 "2001:0DB8:0000:0000:0001:0000:0000:0001",
                 "2001:0DB8:0001:0000:0001:0001:0001:0001"]:
        print(f"{full}  ->  {shorten(full)}")

    random.seed(6)
    for _ in range(5000):
        groups = [random.choice(["0000", "0000", "0000", f"{random.getrandbits(16):04X}"]) for _ in range(8)]
        full = ":".join(groups)
        assert shorten(full) == ipaddress.IPv6Address(full).compressed, full
    print("5000 random checks against ipaddress: OK")
```

### רמז
‏`"0DB8".lstrip("0")` נותן `"DB8"`, אבל `"0000".lstrip("0")` נותן מחרוזת ריקה. ‏`x or "0"` מחזיר `"0"` כש-`x` ריק.

### רמז
מוצאים רצפים עם לולאת `while` ושני אינדקסים, ושומרים את ההתחלה ואת האורך של הרצף הארוך ביותר. אחר כך מחברים: מה שלפני הרצף, `::`, ומה שאחריו.

### פתרון
```python title=ipv6_short.py
import ipaddress
import random


def shorten(address):
    """Full IPv6 address (8 groups of 4 hex digits) -> the short form."""
    groups = [g.lstrip("0").lower() or "0" for g in address.split(":")]
    best_start, best_len = -1, 0
    i = 0
    while i < 8:
        if groups[i] != "0":
            i += 1
            continue
        j = i
        while j < 8 and groups[j] == "0":
            j += 1
        if j - i > best_len:            # strictly longer: on a tie the first run wins
            best_start, best_len = i, j - i
        i = j
    if best_len < 2:                    # a single zero group stays "0"
        return ":".join(groups)
    left = ":".join(groups[:best_start])
    right = ":".join(groups[best_start + best_len:])
    return left + "::" + right


if __name__ == "__main__":
    for full in ["2001:0DB8:0000:0000:0008:0800:200C:417A",
                 "0000:0000:0000:0000:0000:0000:0000:0001",
                 "0000:0000:0000:0000:0000:0000:0000:0000",
                 "FE80:0000:0000:0000:0000:0000:0000:0000",
                 "2001:0DB8:0000:0001:0000:0000:0000:0001",
                 "2001:0DB8:0000:0000:0001:0000:0000:0001",
                 "2001:0DB8:0001:0000:0001:0001:0001:0001"]:
        print(f"{full}  ->  {shorten(full)}")

    random.seed(6)
    for _ in range(5000):
        groups = [random.choice(["0000", "0000", "0000", f"{random.getrandbits(16):04X}"]) for _ in range(8)]
        full = ":".join(groups)
        assert shorten(full) == ipaddress.IPv6Address(full).compressed, full
    print("5000 random checks against ipaddress: OK")
```

### פלט צפוי
```text
2001:0DB8:0000:0000:0008:0800:200C:417A  ->  2001:db8::8:800:200c:417a
0000:0000:0000:0000:0000:0000:0000:0001  ->  ::1
0000:0000:0000:0000:0000:0000:0000:0000  ->  ::
FE80:0000:0000:0000:0000:0000:0000:0000  ->  fe80::
2001:0DB8:0000:0001:0000:0000:0000:0001  ->  2001:db8:0:1::1
2001:0DB8:0000:0000:0001:0000:0000:0001  ->  2001:db8::1:0:0:1
2001:0DB8:0001:0000:0001:0001:0001:0001  ->  2001:db8:1:0:1:1:1:1
5000 random checks against ipaddress: OK
```

### הסבר
- **למה `::` רק פעם אחת?** ב-`2001:db8::1::1` אי אפשר לדעת כמה קבוצות אפס יש בכל `::`. שלוש ואחת? שתיים ושתיים?
- **קבוצת אפס בודדת נשארת `0`.** בשורה האחרונה אין רצף של שתיים, ולכן אין `::`. הכלל הזה, והכלל של רצף ראשון כשיש שוויון, באים מהתקן (RFC 5952). הספר לא מזכיר אותם, ו-`ipaddress` של Python מקיים את שניהם.
- **‏`::1`** היא ה-Loopback של IPv6, כמו `127.0.0.1`. ‏`fe80::` היא התחלה של כתובות link-local, שכל כרטיס רשת נותן לעצמו. ‏`2001:db8::/32` שמור לדוגמאות, כמו `192.0.2.0/24` ב-IPv4 (שאלה 14). לכן כל הדוגמאות כאן משתמשות בו.

## שאלות נפוצות

### ‏`sr1` תקוע ולא חוזר
בלי `timeout` הוא מחכה לנצח לתשובה. תמיד כדאי `sr1(packet, timeout=2)`, ולבדוק אם חזר `None`. יש שרתים שלא עונים ל-ping בכלל, כי חומת האש שלהם חוסמת ICMP. ‏8.8.8.8 ענה לנו תמיד.

### במידע של התשובה ל-ping יש אפסים בסוף
זה ריפוד של Ethernet, לא חלק מהתשובה. משתמשים ב-`reply[Raw].load` (שאלה 13).

### ב-`tracert` יש שורות של כוכביות
נתבים שלא שולחים Time Exceeded. החבילה עברה דרכם, והם פשוט לא עונים (שאלה 18).

### ‏`ipconfig` מראה הרבה מתאמים
‏Wi-Fi Direct, ‏Bluetooth, ‏Teredo ועוד. מחפשים את המתאם שיש לו IPv4 Address וגם Default Gateway. אצלנו זה `Ethernet adapter Ethernet`. במחשב נייד זה בדרך כלל `Wireless LAN adapter WiFi`.

### השרת של שאלה 22 לא מקבל כלום
בדוק שלושה דברים. הפרגמנט האחרון קצר מ-8 בתים? הלקוח מדפיס על זה אזהרה, ו-Windows זורק הודעות כאלה. האם השרת רץ לפני שהלקוח שלח? ‏UDP לא מחכה לאף אחד. והאם הפורט זהה בשני הקבצים?

### ‏Ctrl+C לא עוצר שרת UDP ב-Windows
ב-Windows, ‏`recvfrom` שמחכה לא נקטע ב-Ctrl+C עד שמגיעה חבילה. בגלל זה השרת בשאלה 22 משתמש ב-`settimeout(1)`: פעם בשנייה `recvfrom` חוזר, ו-Python מספיק לטפל ב-Ctrl+C.

### המסנן `bootp` של הספר לא עובד ב-Wireshark
בגרסאות חדשות של Wireshark המסנן נקרא `dhcp`. בו השתמשנו בשאלה 20.
