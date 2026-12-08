# net-09 · רכיבי רשת

פרק 9 בספר (עמ׳ 322–325). זה הפרק הקצר בספר: ארבעה עמודים שמסדרים את שלושת הרכיבים שכבר פגשנו, Hub, ‏Switch ו-Router. את ההבדל הבסיסי ביניהם כבר תרגלנו בפרק 8 (שאלות 22 עד 24), ולכן כאן נסתכל עליהם מזוויות חדשות: מה כל רכיב **מחלק** ברשת, מה יש בקופסה שבבית, ואיך נתבים מעדכנים את הטבלאות שלהם לבד. חלק מהנושאים לא מופיעים בספר, וזה כתוב ליד כל אחד.

#### טבלת הסיכום

| רכיב | שכבה | מה הוא מכיר | מה הוא עושה |
|---|---|---|---|
| ‏Hub (רכזת) | ‏1, הפיזית | כלום | מעביר זרם חשמלי מפורט אחד לכל השאר. הוא לא יודע איפה מסגרת מתחילה, ולכן גם לא יודע אם היא פגומה |
| ‏Switch (מתג) | ‏2, הקו | כתובות MAC | מבין מסגרות, בודק את ה-Checksum שלהן (ה-FCS), ושולח כל מסגרת רק לפורט של היעד |
| ‏Router (נתב) | ‏3, הרשת | כתובות IP ומסכות רשת | מחבר בין רשתות, ובוחר לכל חבילה את הדרך הטובה ביותר לפי טבלאות ניתוב **דינמיות** |

כל רכיב מבין גם את מה שהרכיבים שמתחתיו מבינים. נתב מבין מסגרות Ethernet, כי כל כרטיס שלו הוא כרטיס רשת רגיל. ‏Switch מעביר זרם חשמלי, כמו Hub. ההפך לא נכון (שאלה 1).

#### תחום התנגשות ותחום Broadcast (לא בספר)

שני מושגים שעוזרים לספור מה כל רכיב עושה לרשת:

- **תחום התנגשות** (Collision Domain): קבוצת הקישורים שבה שתי ישויות שמשדרות באותו רגע מתנגשות. ‏Hub מחבר את כל הפורטים שלו לתחום אחד. ב-Switch ובנתב כל פורט הוא תחום נפרד.
- **תחום Broadcast** (Broadcast Domain): כל הישויות שמקבלות מסגרת שנשלחה ל-`FF:FF:FF:FF:FF:FF`, למשל שאלת ARP. ‏Hub ו-Switch מעבירים Broadcast לכולם. נתב עוצר אותו, ולכן כל פורט של נתב הוא תחום Broadcast נפרד. תחום Broadcast הוא בדיוק **רשת** במובן של פרק 7: לכל אחד יש מזהה רשת משלו (שאלות 3 עד 5).

כש-Hub מתחלף ב-Switch, יש יותר תחומי התנגשות, ופחות התנגשויות. מספר תחומי ה-Broadcast לא משתנה. רק נתב מחלק אותם (שאלה 6).

#### הקופסה שבבית (לא בספר)

הקופסה שהספקית נותנת היא כמה רכיבים בגוף אחד:

- **‏Switch**, הפורטים בגב הקופסה. המחשב שלנו מחובר לאחד מהם בכבל.
- **נקודת גישה אלחוטית** (Access Point). היא מחברת את מכשירי ה-WiFi לאותה רשת, בשכבה 2. מבחינת המחשב בכבל, טלפון ב-WiFi הוא עוד ישות ב-Switch.
- **נתב**, שמחבר את הרשת בבית לרשת של הספקית, ועושה NAT (פרק 7, שאלה 8).
- **לפעמים גם מודם**, רכיב של שכבה 1 שמתרגם ביטים לאות שמתאים לקו: סיב, כבלים או טלפון.

ההסנפה בשאלה 7 מראה שהחלק של ה-Switch באמת מתנהג כמו Switch (שאלות 7 עד 10).

#### טבלאות ניתוב דינמיות

הספר כותב שהנתבים מעדכנים את הטבלאות שלהם בעזרת הודעות שהם שולחים זה לזה, למשל כשנתב קורס. בפרק 7 (שאלה 2) חישבנו דרך עם Dijkstra, כשיש לנו מפה של כל הרשת. כך עובד OSPF. יש גם דרך שנייה, בלי מפה בכלל:

**1.** כל נתב מתחיל כשהוא מכיר רק את עצמו.

**2.** בכל סיבוב, כל נתב שולח לשכנים שלו את הטבלה שלו: "אני מגיע ל-X במחיר 2".

**3.** נתב ששומע משכן על דרך זולה יותר מזו שיש לו, מעדכן את הטבלה: "ל-X דרך השכן הזה, במחיר 3".

זה **Distance Vector**, הרעיון של פרוטוקול RIP. כל נתב יודע רק מה השכנים שלו סיפרו לו. זה פשוט, אבל כשנתב קורס, השמועות הישנות ממשיכות להסתובב (שאלות 11 ו-12).

#### מה בדקנו בעצמנו

הכל רץ אצלנו על Windows 11 עם Scapy 2.8, בלי הרשאות מנהל, במחשב שמחובר לקופסה בכבל.

- **הקופסה בבית מתנהגת כמו Switch.** הסנפנו פעמיים, דקה בכל פעם, כשהכרטיס מקבל הכל (Promiscuous). קיבלנו עשרות אלפי מסגרות, Broadcast ו-Multicast מ-9 או 10 מכשירים, ואף מסגרת Unicast שמיועדת למישהו אחר (שאלה 7).
- **‏ping לנתב חוזר עם TTL של 64.** אין אף נתב בדרך, וה-Switch שבקופסה לא נוגע ב-TTL (שאלה 9).
- **שלוש הסימולציות בפרק** יצאו בדיוק לפי החישוב: אחוז ההצלחה ב-Hub, מספר הסיבובים עד שהטבלאות מתייצבות, והספירה עד 16 אחרי קריסה (שאלות 4, 6 ו-11).

## net-09.q01 · mcq · 1
איזה רכיב **לא יכול** לדעת שמסגרת הגיעה פגומה?

- [x] ‏Hub
- [ ] ‏Switch
- [ ] נתב
- [ ] כרטיס הרשת של המחשב

### הסבר
כדי לבדוק מסגרת צריך לדעת איפה היא מתחילה ואיפה היא נגמרת, ואז לחשב את ה-CRC ולהשוות ל-FCS שבסופה (פרק 8, שאלה 12). ‏Hub לא מבין מסגרות. הוא רק מעביר זרם חשמלי מפורט לפורטים, ולכן גם מסגרת פגומה יוצאת ממנו לכולם.

‏Switch יודע לחשב Checksum, כמו שהספר כותב בעמ׳ 323, וזורק מסגרת פגומה. גם כרטיס הרשת של הנתב ושל המחשב בודקים. בגלל זה Wireshark ב-Windows לא מראה את ה-FCS: הכרטיס כבר בדק אותו והוריד אותו.

## net-09.q02 · mcq · 1
לפי הספר, נתבים מחליטים לאן לשלוח חבילה בעזרת **טבלאות ניתוב דינמיות**. מה מעדכן אותן?

- [ ] מנהל הרשת, שמעדכן כל נתב ביד כשמשהו משתנה
- [x] הודעות שהנתבים שולחים זה לזה
- [ ] שאלות ARP שהנתב שולח לכל האינטרנט
- [ ] ה-Switch, שמעביר לנתב את טבלת כתובות ה-MAC שלו

### הסבר
"דינמיות" אומר שהטבלאות משתנות לבד. כשנתב קורס, או כשיש עומס באזור מסוים, הנתבים מספרים על זה לשכנים, והשכנים מעדכנים את הטבלאות שלהם. שאלה 11 בונה פרוטוקול כזה.

טבלה שמישהו כותב ביד נקראת **סטטית**. המחשב שלנו משתמש בטבלה כזו: ב-`route print` (פרק 7, שאלה 11) יש בעיקר "הרשת שלי" ו"כל השאר ל-192.168.1.1". ‏ARP לא עובר נתבים בכלל, וה-Switch לא מדבר עם הנתב. הנתב לא יודע שהוא קיים.

## net-09.q03 · theory · 2
**ספירת תחומים.** ברשת של בית ספר יש נתב R שמחובר לשני מתגים, S1 ו-S2. ל-S1 מחוברים רכזת H1 ומחשב D. ל-H1 מחוברים המחשבים A, ‏B ו-C. ל-S2 מחוברים E, ‏F ו-G.

```text
            R
          /   \
        S1     S2
       /  \   / | \
     H1    D E  F  G
    / | \
   A  B  C
```

**1.** כמה תחומי התנגשות יש ברשת? כמה תחומי Broadcast? אילו מחשבים בכל תחום Broadcast?

**2.** מחליפים את H1 ב-Switch. מה משתנה?

**3.** במקום זה, מחליפים את R ב-Switch. מה משתנה?

### פתרון
**1.** ‏**7 תחומי התנגשות.** יש 10 קישורים. ‏H1 מחבר את ארבעת הקישורים שלו (ל-S1, ל-A, ל-B ול-C) לתחום אחד. כל אחד מ-6 הקישורים האחרים הוא תחום לבד: ‏R–S1, ‏R–S2, ‏S1–D, ‏S2–E, ‏S2–F ו-S2–G.

**‏2 תחומי Broadcast**, אחד לכל פורט של הנתב: A, ‏B, ‏C ו-D באחד, ו-E, ‏F ו-G בשני.

**2.** ‏**10 תחומי התנגשות**, כל קישור לבד. תחומי ה-Broadcast לא משתנים: עדיין 2.

**3.** תחומי ההתנגשות לא משתנים: 7. אבל עכשיו יש **תחום Broadcast אחד**, וכל שבעת המחשבים נמצאים בו.

### הסבר
- **‏Hub מאחד, ו-Switch מפריד התנגשויות.** שלושה מחשבים על H1 מתחלקים בערוץ אחד, בדיוק כמו בדוגמה בעמ׳ 322.
- **רק נתב מפריד Broadcast.** ‏Switch מעביר מסגרת ל-`FF:FF:FF:FF:FF:FF` לכל הפורטים, ולכן שני מתגים שמחוברים זה לזה הם רשת אחת.
- **סעיף 3 נשמע כמו שיפור, אבל הוא לא.** כל שאלת ARP של E תגיע עכשיו גם ל-A, וברשת גדולה זה הרבה רעש. בגלל זה מחלקים רשתות גדולות לכמה רשתות קטנות, עם נתב ביניהן.
- **שאלה 4** בודקת את הספירה בקוד.

## net-09.q04 · code · 3
**ספירת תחומים בקוד.** הרשת היא רשימה של קישורים, ולכל ישות יש סוג. כתוב `domains(links, kinds, joiners)`, שמחלקת את הקישורים לקבוצות. ישות שהסוג שלה ב-`joiners` מחברת את כל הקישורים שלה לקבוצה אחת. ישות מסוג אחר משאירה אותם נפרדים.

עם `joiners={"hub"}` יוצאים תחומי ההתנגשות, ועם `{"hub", "switch"}` יוצאים תחומי ה-Broadcast. בדוק את התשובות של שאלה 3.

### קוד התחלה
```python title=domains.py
def domains(links, kinds, joiners):
    """Split the links of a network into groups. A device whose kind is in joiners
    glues all of its links into one group; every other device keeps them apart."""
    groups = [{link} for link in links]
    # TODO: for every joiner device, merge all the groups that contain one of its links
    return groups


def end_devices(group, kinds):
    return sorted({d for link in group for d in link if kinds[d] == "pc"})


def report(title, links, kinds):
    collision = domains(links, kinds, {"hub"})
    broadcast = domains(links, kinds, {"hub", "switch"})
    print(f"{title}: collision domains {len(collision)}, broadcast domains {len(broadcast)}")
    for group in sorted(broadcast, key=lambda g: end_devices(g, kinds)):
        print("   broadcast domain:", " ".join(end_devices(group, kinds)))


LINKS = [("R", "S1"), ("R", "S2"), ("S1", "H1"), ("H1", "A"), ("H1", "B"), ("H1", "C"),
         ("S1", "D"), ("S2", "E"), ("S2", "F"), ("S2", "G")]
KINDS = {"R": "router", "S1": "switch", "S2": "switch", "H1": "hub",
         "A": "pc", "B": "pc", "C": "pc", "D": "pc", "E": "pc", "F": "pc", "G": "pc"}

report("school", LINKS, KINDS)
report("H1 replaced by a switch", LINKS, {**KINDS, "H1": "switch"})
report("R replaced by a switch", LINKS, {**KINDS, "R": "switch"})
```

### רמז
עוברים על `kinds.items()`. לכל ישות שמחברת, מוצאים את כל הקבוצות שיש בהן קישור שלה: `any(device in link for link in g)`. ‏`device in link` בודק אם הישות היא אחד משני הצדדים של הקישור.

### רמז
את הקבוצות שמצאת מוציאים מהרשימה, ומכניסים במקומן אחת גדולה: `set().union(*mine)`. ‏`*mine` פורס את הרשימה, כך ש-`union` מקבל כל קבוצה כארגומנט נפרד.

### פתרון
```python title=domains.py
def domains(links, kinds, joiners):
    """Split the links of a network into groups. A device whose kind is in joiners
    glues all of its links into one group; every other device keeps them apart."""
    groups = [{link} for link in links]
    for device, kind in kinds.items():
        if kind not in joiners:
            continue
        mine = [g for g in groups if any(device in link for link in g)]
        groups = [g for g in groups if g not in mine] + [set().union(*mine)]
    return groups


def end_devices(group, kinds):
    return sorted({d for link in group for d in link if kinds[d] == "pc"})


def report(title, links, kinds):
    collision = domains(links, kinds, {"hub"})
    broadcast = domains(links, kinds, {"hub", "switch"})
    print(f"{title}: collision domains {len(collision)}, broadcast domains {len(broadcast)}")
    for group in sorted(broadcast, key=lambda g: end_devices(g, kinds)):
        print("   broadcast domain:", " ".join(end_devices(group, kinds)))


LINKS = [("R", "S1"), ("R", "S2"), ("S1", "H1"), ("H1", "A"), ("H1", "B"), ("H1", "C"),
         ("S1", "D"), ("S2", "E"), ("S2", "F"), ("S2", "G")]
KINDS = {"R": "router", "S1": "switch", "S2": "switch", "H1": "hub",
         "A": "pc", "B": "pc", "C": "pc", "D": "pc", "E": "pc", "F": "pc", "G": "pc"}

report("school", LINKS, KINDS)
report("H1 replaced by a switch", LINKS, {**KINDS, "H1": "switch"})
report("R replaced by a switch", LINKS, {**KINDS, "R": "switch"})
```

### פלט צפוי
```text
school: collision domains 7, broadcast domains 2
   broadcast domain: A B C D
   broadcast domain: E F G
H1 replaced by a switch: collision domains 10, broadcast domains 2
   broadcast domain: A B C D
   broadcast domain: E F G
R replaced by a switch: collision domains 7, broadcast domains 1
   broadcast domain: A B C D E F G
```

### הסבר
- **הפונקציה לא יודעת מה זה Hub או Switch.** היא יודעת רק מי "מחבר". זה כל ההבדל בין שתי הספירות: ‏Switch מחבר Broadcast, אבל לא התנגשויות.
- **מיזוג הדרגתי.** כש-S1 מחבר את הקבוצה של H1 (שכבר מוזגה) עם R–S1 ו-S1–D, יוצאת קבוצה אחת של שישה קישורים. הסדר שבו עוברים על הישויות לא משנה את התוצאה.
- **‏`{**KINDS, "H1": "switch"}`** הוא מילון חדש: עותק של KINDS עם ערך אחר ל-H1. המקורי לא משתנה, ולכן כל `report` מתחיל מהרשת המקורית.
- **‏`g not in mine`** משווה קבוצות לפי התוכן שלהן. זה עובד כאן כי כל קישור נמצא בדיוק בקבוצה אחת.

## net-09.q05 · mcq · 2
ברשת של שאלה 3, כמה **מזהי רשת** (כמו `192.168.1.0/24`) צריך לתת?

- [ ] אחד, לכל הרשת
- [x] שניים
- [ ] שלושה, אחד לכל רכיב שאינו מחשב
- [ ] שבעה, אחד לכל תחום התנגשות

### הסבר
מזהה רשת אחד לכל **תחום Broadcast**, כלומר לכל פורט של הנתב. ‏A, ‏B, ‏C ו-D יקבלו כתובות מרשת אחת, למשל `10.0.1.0/24`, ו-E, ‏F ו-G מרשת אחרת, למשל `10.0.2.0/24`. לכל פורט של R תהיה כתובת בכל אחת מהן, והיא תהיה ה-Default Gateway של המחשבים בצד שלה.

ככה זה מתחבר לפרק 8: מחשב שולח שאלת ARP רק על כתובת שנמצאת ברשת שלו, ושאלת ARP מגיעה בדיוק לכל תחום ה-Broadcast. ‏Hub ו-Switch לא צריכים כתובת IP בכלל.

## net-09.q06 · code · 2
**למה ה-Switch החליף את ה-Hub?** כמה תחנות מחוברות לרכיב אחד. בכל יחידת זמן, כל תחנה שולחת מסגרת בסיכוי של 10%, לתחנה אקראית אחרת.

- **‏Hub** הוא ערוץ אחד משותף. יחידת זמן מצליחה רק אם בדיוק תחנה אחת שלחה. אחרת כל המסגרות בה מתנגשות.
- **‏Switch** מעביר מסגרות לפורטים שונים באותו זמן. אם שתי מסגרות הולכות לאותו פורט, השנייה מחכה בתור.

כתוב את `hub_delivered(frames)`, שמחזירה כמה מסגרות עברו, ואת `switch_delayed(frames)`, שמחזירה כמה מסגרות חיכו. הרץ 10000 יחידות זמן עם 2, ‏4, ‏8 ו-16 תחנות.

### קוד התחלה
```python title=shared_vs_switched.py
import random


def one_slot(stations, p, rng):
    """Every station sends with probability p, to a random other station.
    Returns a list of (src, dst) for this time slot."""
    frames = []
    for src in range(stations):
        if rng.random() < p:
            dst = rng.choice([d for d in range(stations) if d != src])
            frames.append((src, dst))
    return frames


def hub_delivered(frames):
    # TODO: a slot works only if exactly one station sent
    pass


def switch_delayed(frames):
    # TODO: frames to the same port wait in line, all but the first one
    pass


rng = random.Random(9)
SLOTS, P = 10000, 0.1
for stations in [2, 4, 8, 16]:
    total = ok = late = 0
    for _ in range(SLOTS):
        frames = one_slot(stations, P, rng)
        total += len(frames)
        ok += hub_delivered(frames)
        late += switch_delayed(frames)
    print(f"{stations:>2} stations, {total:>5} frames: hub delivered {ok / total:4.0%}, "
          f"switch delivered 100% ({late / total:3.0%} waited)")
```

### רמז
ב-Hub: אם יש בדיוק מסגרת אחת, עברה אחת. אם יש 0 או יותר מאחת, עברו 0.

### רמז
ב-Switch: כמה יעדים **שונים** יש? ‏`{dst for _, dst in frames}` היא קבוצה, ולכן כל יעד מופיע בה פעם אחת. כל מסגרת מעבר למספר הזה חיכתה.

### פתרון
```python title=shared_vs_switched.py
import random


def one_slot(stations, p, rng):
    """Every station sends with probability p, to a random other station.
    Returns a list of (src, dst) for this time slot."""
    frames = []
    for src in range(stations):
        if rng.random() < p:
            dst = rng.choice([d for d in range(stations) if d != src])
            frames.append((src, dst))
    return frames


def hub_delivered(frames):
    """A hub is one shared channel: a slot works only if exactly one station sent."""
    return len(frames) if len(frames) == 1 else 0


def switch_delayed(frames):
    """A switch sends frames to different ports at the same time. Frames to the
    same port wait in line: all but the first one are delayed."""
    return len(frames) - len({dst for _, dst in frames})


rng = random.Random(9)
SLOTS, P = 10000, 0.1
for stations in [2, 4, 8, 16]:
    total = ok = late = 0
    for _ in range(SLOTS):
        frames = one_slot(stations, P, rng)
        total += len(frames)
        ok += hub_delivered(frames)
        late += switch_delayed(frames)
    print(f"{stations:>2} stations, {total:>5} frames: hub delivered {ok / total:4.0%}, "
          f"switch delivered 100% ({late / total:3.0%} waited)")
```

### פלט צפוי
```text
 2 stations,  2006 frames: hub delivered  91%, switch delivered 100% ( 0% waited)
 4 stations,  3959 frames: hub delivered  74%, switch delivered 100% ( 3% waited)
 8 stations,  8087 frames: hub delivered  48%, switch delivered 100% ( 4% waited)
16 stations, 15949 frames: hub delivered  21%, switch delivered 100% ( 4% waited)
```

### הסבר
- **ב-Hub, כל תחנה שמתווספת מקלקלת לכולן.** מסגרת עוברת רק אם כל שאר התחנות שתקו, והסיכוי לזה הוא 0.9 בחזקת מספר התחנות האחרות. עם 16 תחנות זה 0.9 בחזקת 15, בערך 21%, בדיוק כמו בסימולציה.
- **ב-Switch אין התנגשויות בכלל.** מה שנשאר הוא תור קצר, כששתי תחנות שולחות לאותה תחנה באותו רגע. גם עם 16 תחנות, רק 4% מהמסגרות חיכו.
- **עם 2 תחנות אף מסגרת לא חיכתה.** כל אחת יכולה לשלוח רק לשנייה, ולכן היעדים תמיד שונים.
- **מה פישטנו:** מסגרת שהתנגשה לא נשלחת שוב, ומסגרת שחיכתה לא מעכבת את יחידת הזמן הבאה. ב-Hub אמיתי היו גם שליחות חוזרות, כמו ב-ALOHA (פרק 8, שאלה 25), והן היו מוסיפות עוד התנגשויות.

## net-09.q07 · code · 2
**האם בבית יש Switch או Hub?** אם הקופסה בבית מתנהגת כמו Hub, נקבל עותק של כל מסגרת שמכשיר אחר שולח, גם כשהיא מיועדת למישהו שלישי. אם היא Switch, יגיעו אלינו רק מסגרות שמיועדות לנו, ו-Broadcast ו-Multicast.

כתוב את `kind(frame)`, שמסווגת מסגרת לאחת מחמש קבוצות. הסנף דקה וספור כמה מסגרות יש בכל קבוצה.

### קוד התחלה
```python title=frame_census.py
import time
from collections import Counter
from scapy.all import sniff, Ether, conf, get_if_hwaddr

MY_MAC = get_if_hwaddr(conf.iface).lower()
BROADCAST = "ff:ff:ff:ff:ff:ff"


def kind(frame):
    """Sort a frame into one of five boxes, by its two MAC addresses."""
    src, dst = frame[Ether].src.lower(), frame[Ether].dst.lower()
    # TODO: "sent by me", "unicast to me", "broadcast", "multicast", "unicast to someone else"
    pass


SECONDS = 60
counts = Counter()
senders = Counter()


def handle(frame):
    if Ether in frame:
        k = kind(frame)
        counts[k] += 1
        if k in ("broadcast", "multicast", "unicast to someone else"):
            senders[frame[Ether].src] += 1


start = time.time()
sniff(prn=handle, store=False, timeout=SECONDS)
print(f"listened {SECONDS} s on {conf.iface.name}")
for k in ["sent by me", "unicast to me", "broadcast", "multicast", "unicast to someone else"]:
    print(f"{k:<24} {counts[k]:>6}")
print("other devices heard:", len(senders))
```

### רמז
הסדר חשוב. קודם בודקים את המקור: אם הוא `MY_MAC`, זו מסגרת שלנו, לא משנה למי. אחר כך בודקים את היעד: שלנו, Broadcast, ‏Multicast, ורק בסוף "מישהו אחר".

### רמז
‏Multicast הוא הביט הנמוך של הבית הראשון (פרק 8, שאלה 7): `int(dst[:2], 16) & 1`. בודקים Broadcast לפניו, כי גם ב-Broadcast הביט הזה דולק.

### פתרון
```python title=frame_census.py
import time
from collections import Counter
from scapy.all import sniff, Ether, conf, get_if_hwaddr

MY_MAC = get_if_hwaddr(conf.iface).lower()
BROADCAST = "ff:ff:ff:ff:ff:ff"


def kind(frame):
    """Sort a frame into one of five boxes, by its two MAC addresses."""
    src, dst = frame[Ether].src.lower(), frame[Ether].dst.lower()
    if src == MY_MAC:
        return "sent by me"
    if dst == MY_MAC:
        return "unicast to me"
    if dst == BROADCAST:
        return "broadcast"
    if int(dst[:2], 16) & 1:
        return "multicast"
    return "unicast to someone else"


SECONDS = 60
counts = Counter()
senders = Counter()


def handle(frame):
    if Ether in frame:
        k = kind(frame)
        counts[k] += 1
        if k in ("broadcast", "multicast", "unicast to someone else"):
            senders[frame[Ether].src] += 1


start = time.time()
sniff(prn=handle, store=False, timeout=SECONDS)
print(f"listened {SECONDS} s on {conf.iface.name}")
for k in ["sent by me", "unicast to me", "broadcast", "multicast", "unicast to someone else"]:
    print(f"{k:<24} {counts[k]:>6}")
print("other devices heard:", len(senders))
```

### פלט צפוי
(הריצה שלנו, במחשב שמחובר בכבל. המספרים אצלך יהיו אחרים, חוץ מהשורה של unicast to someone else.)

```text
listened 60 s on Ethernet
sent by me                 7703
unicast to me             18717
broadcast                    11
multicast                    60
unicast to someone else       0
other devices heard: 9
```

### הסבר
- **‏0 מסגרות למישהו אחר, בשתי ריצות.** בריצה הראשונה יצא 0 מתוך יותר מ-16 אלף מסגרות, ושמענו 10 מכשירים. בבית יש טלפונים ומחשבים שמעבירים מידע כל הזמן, ושום דבר מזה לא הגיע אלינו. שאלה 8 מסבירה למה זו הוכחה.
- **‏Scapy מקשיב במצב Promiscuous.** בדקנו: `conf.sniff_promisc` הוא `True`. במצב הזה הכרטיס לא זורק מסגרות שלא מיועדות לו, אלא מעביר הכל ל-Scapy. כלומר, מישהו אחר סינן אותן לפני שהגיעו אלינו.
- **‏`conf.iface.name`** הוא השם הקצר של הכרטיס, כמו ב-`ipconfig`. ‏`print(conf.iface)` לבד מדפיס את השם הפנימי של Windows, שמתחיל ב-`\Device\NPF_`.
- **הסקריפט לא מדפיס כתובות MAC**, רק מספרים, ולכן אפשר לשתף את הפלט. ‏`senders` שומר את הכתובות רק כדי לספור כמה מכשירים יש.

## net-09.q08 · mcq · 2
איזה ממצא בשאלה 7 מראה שהקופסה בבית מתנהגת כמו **Switch** ולא כמו Hub?

- [ ] הגיעו אלינו מסגרות Broadcast מ-9 מכשירים אחרים
- [ ] רוב המסגרות שהגיעו אלינו היו Unicast שמיועד לנו
- [x] אף מסגרת Unicast לא הייתה מיועדת למישהו אחר, למרות שהכרטיס במצב Promiscuous
- [ ] הסנפנו עשרות אלפי מסגרות בלי אף מסגרת פגומה

### הסבר
צריך ממצא ש**שונה** בין שני הרכיבים. ‏Broadcast מגיע לכולם גם דרך Hub וגם דרך Switch. גם מסגרות שמיועדות לנו מגיעות בשני המקרים. מסגרות פגומות ממילא נזרקות בכרטיס שלנו, ולא מגיעות ל-Scapy.

ההבדל היחיד הוא Unicast של אחרים. ‏Hub היה מעתיק אלינו כל מסגרת של כל מכשיר בבית. ‏Switch שולח אותה רק לפורט של היעד. בגלל מצב ה-Promiscuous, אנחנו יודעים שהסינון לא קרה בכרטיס שלנו.

‏Switch כן שולח לכולם מסגרת ליעד שהוא עדיין לא מכיר (פרק 8, שאלה 24). לכן לפעמים אפשר לראות כמה מסגרות כאלה, למשל אחרי שמכשיר חזר לרשת. אצלנו, בשתי דקות, לא הייתה אף אחת.

## net-09.q09 · mcq · 2
‏ping לנתב בבית חזר אצלנו עם TTL של 64. בדרך, החבילה עברה דרך ה-Switch שבתוך הקופסה. למה ה-Switch לא הוריד מה-TTL?

- [ ] הוא הוריד 1, אבל הנתב הוסיף 1 בחזרה
- [x] ‏TTL הוא שדה ב-Header של IP, ו-Switch לא קורא את ה-Header של IP
- [ ] ‏TTL יורד רק בחבילות שיוצאות לאינטרנט
- [ ] ‏Switch מוריד מה-TTL רק כשהוא מציף מסגרת לכל הפורטים

### הסבר
‏Switch מסתכל רק על ה-Header של Ethernet: כתובת היעד, וכתובת המקור כדי ללמוד. מה שיש בתוך המסגרת לא מעניין אותו. רק נתב, רכיב של שכבה 3, מוריד מה-TTL (פרק 7).

‏64 הוא ה-TTL ההתחלתי של הנתב עצמו. רוב הנתבים הביתיים מריצים Linux, ושם זו ברירת המחדל. ‏Windows מתחיל מ-128. התשובה הגיעה עם 64 בדיוק, ולכן אין אף נתב בין המחשב לקופסה. מאותה סיבה, `tracert` אף פעם לא מראה Switch: התחנה הראשונה שלו אצלנו היא `192.168.1.1`.

## net-09.q10 · theory · 2
המחשב שלנו מחובר לקופסה בבית בכבל, וטלפון מחובר אליה ב-WiFi. לכל אחד מהמקרים, כתוב איזה חלק של הקופסה עובד, ואם ה-TTL של החבילה יורד:

**1.** המחשב שולח ping לטלפון.

**2.** המחשב שולח ping ל-`8.8.8.8`.

**3.** הטלפון שולח שאלת ARP על `192.168.1.1`.

### פתרון
| מקרה | איזה חלק עובד | ה-TTL יורד? |
|---|---|---|
| ‏1, ping לטלפון | ה-Switch, ונקודת הגישה האלחוטית | לא |
| ‏2, ping ל-`8.8.8.8` | ה-Switch, הנתב, ואם יש גם המודם | כן, כבר בנתב שבבית |
| ‏3, ARP של הטלפון | נקודת הגישה וה-Switch. גם החלק של הנתב מקבל אותה, כי היא על הכתובת שלו | אין TTL. ‏ARP הוא לא חבילת IP |

### הסבר
- **במקרה 1 אין ניתוב בכלל.** הטלפון והמחשב באותה רשת, ‏`192.168.1.0/24`, ולכן המחשב שואל ARP על הטלפון ושולח אליו מסגרת ישירות (פרק 8, שאלה 19). נקודת הגישה מעבירה אותה בין WiFi ל-Ethernet, בשכבה 2. ה-TTL יגיע לטלפון כמו שיצא.
- **במקרה 2 הנתב בבית הוא הנתב הראשון בדרך.** הוא מוריד את ה-TTL, מחליף את כתובות ה-MAC, ועושה NAT. ‏`tracert` מראה אותו כתחנה הראשונה.
- **במקרה 3 שאלת ה-ARP מגיעה לכל הבית**, כולל למחשב שלנו בכבל. היא לא יוצאת מהבית, כי הנתב עוצר Broadcast. את ה-Broadcast מ-9 המכשירים בשאלה 7 קיבלנו בדיוק כך.
- **מודם** עובד רק בשכבה 1. הוא מתרגם ביטים לאות של הקו, ולא קורא כתובות בכלל.

## net-09.q11 · code · 3
**נתבים שמדברים זה עם זה.** חמישה נתבים מחוברים כך: R1–R2, ‏R1–R3, ‏R2–R4, ‏R3–R5, ‏R4–R5. כל קישור עולה 1. כל נתב מכיר בהתחלה רק את עצמו.

בכל סיבוב, כל נתב שולח את הטבלה שלו לכל השכנים, וכולם באותו זמן. נתב ששומע מהשכן `n` "אני מגיע ל-X במחיר c" מקבל הצעה: X דרך `n`, במחיר `c + 1`. הוא מעדכן את הטבלה שלו אם:

- **אין לו דרך ל-X, או שההצעה זולה יותר** ממה שיש לו. הצעה במחיר 16 לא נחשבת: ‏16 הוא "אין דרך", כמו ב-RIP.
- **הדרך שלו עוברת דרך `n`, והמחיר של `n` השתנה.** השכן הוא המקור של המידע, ולכן מאמינים לו גם כשהמחיר עולה.

כתוב את `one_round`. אחר כך R3 קורס: הקישורים שלו נעלמים, והשכנים שלו מסמנים כל דרך שעוברת דרכו במחיר 16.

### קוד התחלה
```python title=dv_routing.py
INFINITY = 16          # like RIP: a route of cost 16 means "no route"


def neighbors(router, links):
    return sorted({b if a == router else a for a, b in links if router in (a, b)})


def start_tables(routers):
    """At first every router knows only itself: cost 0, no next hop."""
    return {r: {r: (0, "-")} for r in routers}


def one_round(tables, links):
    """Every router sends its table to its neighbors, all at the same time.
    Returns the new tables and whether anything changed."""
    new = {r: dict(t) for r, t in tables.items()}
    changed = False
    # TODO: for every router, every neighbor n, every (dest, cost) in n's table:
    #       offer = cost + 1 (at most INFINITY); take it if it is better,
    #       or if the current route already goes through n and the cost changed
    return new, changed


def run(tables, links, watch=None):
    """Repeat rounds until nothing changes. With watch=dest, also returns the
    cheapest cost to dest that any router believes in, after every round."""
    rounds, history = 0, []
    while True:
        tables, changed = one_round(tables, links)
        if not changed:
            return tables, rounds, history
        rounds += 1
        if watch:
            history.append(min(t.get(watch, (INFINITY,))[0] for t in tables.values()))


def show(table):
    for dest in sorted(table):
        cost, hop = table[dest]
        print(f"   {dest}: " + ("no route" if cost >= INFINITY else f"cost {cost} via {hop}"))


ROUTERS = ["R1", "R2", "R3", "R4", "R5"]
LINKS = [("R1", "R2"), ("R1", "R3"), ("R2", "R4"), ("R3", "R5"), ("R4", "R5")]

tables, rounds, _ = run(start_tables(ROUTERS), LINKS)
print(f"stable after {rounds} rounds. R1's table:")
show(tables["R1"])

# R3 crashes: its links disappear, and its neighbors notice that it stopped talking
LINKS = [link for link in LINKS if "R3" not in link]
del tables["R3"]
for table in tables.values():
    for dest, (cost, hop) in table.items():
        if hop == "R3":
            table[dest] = (INFINITY, hop)

tables, rounds, history = run(tables, LINKS, watch="R3")
print(f"R3 crashed. stable again after {rounds} rounds. R1's table:")
show(tables["R1"])
print("cheapest route to R3 anyone believes in, round by round:", *history)
```

### רמז
קוראים מ-`tables`, הטבלאות של הסיבוב הקודם, וכותבים ל-`new`. כך כל הנתבים שולחים "באותו זמן", ומה שנתב למד בסיבוב הזה לא עובר הלאה עד הסיבוב הבא.

### רמז
‏`old = new[router].get(dest)` הוא `None` או `(cost, hop)`. שני התנאים: `old is None or offer < old[0]` (ובנוסף `offer < INFINITY`), או `old is not None and old[1] == n and offer != old[0]`.

### פתרון
```python title=dv_routing.py
INFINITY = 16          # like RIP: a route of cost 16 means "no route"


def neighbors(router, links):
    return sorted({b if a == router else a for a, b in links if router in (a, b)})


def start_tables(routers):
    """At first every router knows only itself: cost 0, no next hop."""
    return {r: {r: (0, "-")} for r in routers}


def one_round(tables, links):
    """Every router sends its table to its neighbors, all at the same time.
    Returns the new tables and whether anything changed."""
    new = {r: dict(t) for r, t in tables.items()}
    changed = False
    for router in sorted(tables):
        for n in neighbors(router, links):
            for dest, (cost, _) in tables[n].items():
                offer = min(INFINITY, cost + 1)
                old = new[router].get(dest)
                better = old is None or offer < old[0]
                news_from_next_hop = old is not None and old[1] == n and offer != old[0]
                if (better and offer < INFINITY) or news_from_next_hop:
                    new[router][dest] = (offer, n)
                    changed = True
    return new, changed


def run(tables, links, watch=None):
    """Repeat rounds until nothing changes. With watch=dest, also returns the
    cheapest cost to dest that any router believes in, after every round."""
    rounds, history = 0, []
    while True:
        tables, changed = one_round(tables, links)
        if not changed:
            return tables, rounds, history
        rounds += 1
        if watch:
            history.append(min(t.get(watch, (INFINITY,))[0] for t in tables.values()))


def show(table):
    for dest in sorted(table):
        cost, hop = table[dest]
        print(f"   {dest}: " + ("no route" if cost >= INFINITY else f"cost {cost} via {hop}"))


ROUTERS = ["R1", "R2", "R3", "R4", "R5"]
LINKS = [("R1", "R2"), ("R1", "R3"), ("R2", "R4"), ("R3", "R5"), ("R4", "R5")]

tables, rounds, _ = run(start_tables(ROUTERS), LINKS)
print(f"stable after {rounds} rounds. R1's table:")
show(tables["R1"])

# R3 crashes: its links disappear, and its neighbors notice that it stopped talking
LINKS = [link for link in LINKS if "R3" not in link]
del tables["R3"]
for table in tables.values():
    for dest, (cost, hop) in table.items():
        if hop == "R3":
            table[dest] = (INFINITY, hop)

tables, rounds, history = run(tables, LINKS, watch="R3")
print(f"R3 crashed. stable again after {rounds} rounds. R1's table:")
show(tables["R1"])
print("cheapest route to R3 anyone believes in, round by round:", *history)
```

### פלט צפוי
```text
stable after 2 rounds. R1's table:
   R1: cost 0 via -
   R2: cost 1 via R2
   R3: cost 1 via R3
   R4: cost 2 via R2
   R5: cost 2 via R3
R3 crashed. stable again after 14 rounds. R1's table:
   R1: cost 0 via -
   R2: cost 1 via R2
   R3: no route
   R4: cost 2 via R2
   R5: cost 3 via R2
cheapest route to R3 anyone believes in, round by round: 3 4 5 6 7 8 9 10 11 12 13 14 15 16
```

### הסבר
- **‏2 סיבובים בהתחלה**, כי הדרך הארוכה ברשת היא 2 קישורים. אחרי סיבוב אחד כל נתב מכיר את השכנים, ואחרי שניים גם את השכנים שלהם.
- **הדרך ל-R5 תוקנה מהר.** ‏R1 איבד אותה כש-R3 קרס, ובסיבוב הראשון כבר שמע מ-R2 על דרך במחיר 2 דרך R4. היא עולה לו 3, ולא 2 כמו קודם.
- **הדרך ל-R3 לקחה 14 סיבובים.** לא היה מי שיגיד "R3 מת" לכל הרשת. כל נתב שמע מהשכן שלו על דרך ל-R3, שהשכן למד ממנו עצמו סיבוב קודם, והמחיר עלה ב-1 בכל פעם. זו **ספירה לאינסוף** (Count to Infinity), ושאלה 12 עוסקת בה.
- **ב-RIP** הטבלאות נשלחות כל 30 שניות. אם כל סיבוב היה מחכה לזה, 14 סיבובים היו 7 דקות. ‏RIP אמיתי שולח עדכון מיד כשמשהו משתנה, וזה מקצר את הזמן. בינתיים, חבילות ל-R3 מסתובבות בלולאה בין הנתבים עד שה-TTL שלהן נגמר.

## net-09.q12 · mcq · 3
בשאלה 11, אחרי ש-R3 קרס, הנתבים המשיכו להאמין 13 סיבובים שיש דרך ל-R3. למה?

- [x] כל נתב שמע מהשכן שלו "יש לי דרך ל-R3", בלי לדעת שהדרך הזו עוברת דרכו עצמו
- [ ] ‏R3 המשיך לשלוח טבלאות גם אחרי שקרס
- [ ] נתב מחכה כמה סיבובים לפני שהוא מוחק דרך מהטבלה
- [ ] ‏R4 לא שכן של R3, ולכן לא שמע על הקריסה

### הסבר
לפני הקריסה, ל-R2 היה "R3 במחיר 2, דרך R1". ‏R1 איבד את R3, ובסיבוב הבא שמע מ-R2 "אני מגיע ל-R3 במחיר 2". הוא לא יודע שהדרך של R2 עוברת דרכו, אז רשם "R3 במחיר 3, דרך R2". ‏R2, בתורו, שומע מהשכנים שלו על דרכים שהם למדו ממנו. כך השמועה מסתובבת בין R1, ‏R2, ‏R4 ו-R5, והמחיר הזול ביותר שמישהו מאמין בו עולה ב-1 בכל סיבוב, עד 16.

בשביל זה RIP קבע ש-16 הוא "אין דרך". בלי הגבול הזה, הספירה לא הייתה נגמרת. ‏RIP משתמש גם בתיקון שנקרא **Split Horizon**: נתב לא מספר לשכן על דרך שלמד מאותו שכן. בדוגמה הזו, R2 לא היה מספר ל-R1 על R3. ‏Split Horizon עוצר לולאה בין שני שכנים, אבל לא תמיד לולאה שעוברת דרך שלושה נתבים או יותר.

‏OSPF מפרק 7 לא סובל מזה: כל נתב מחזיק מפה של כל הרשת, ומחשב בעצמו.

## net-09.q13 · theory · 2
**מה כל רכיב משנה?** חבילת IP עוברת דרך Hub, דרך Switch או דרך נתב (בלי NAT). לכל שדה, כתוב אם הרכיב משנה אותו, ואיך.

| שדה | ‏Hub | ‏Switch | נתב |
|---|---|---|---|
| ‏MAC יעד | ? | ? | ? |
| ‏MAC מקור | ? | ? | ? |
| ‏IP מקור | ? | ? | ? |
| ‏IP יעד | ? | ? | ? |
| ‏TTL | ? | ? | ? |
| ה-Checksum של IP | ? | ? | ? |
| ‏FCS | ? | ? | ? |

### פתרון
| שדה | ‏Hub | ‏Switch | נתב |
|---|---|---|---|
| ‏MAC יעד | לא | לא | כן, לכתובת של הצעד הבא |
| ‏MAC מקור | לא | לא | כן, לכתובת של הכרטיס שממנו הוא שולח |
| ‏IP מקור | לא | לא | לא |
| ‏IP יעד | לא | לא | לא |
| ‏TTL | לא | לא | יורד ב-1 |
| ה-Checksum של IP | לא | לא | מחושב מחדש, כי ה-TTL השתנה |
| ‏FCS | לא | לא, רק בודק אותו | מחושב מחדש, כי זו מסגרת חדשה |

### הסבר
- **‏Hub ו-Switch לא משנים אף ביט.** המחשבים לא יודעים שהם קיימים, וזו הסיבה. ההבדל ביניהם הוא **לאן** המסגרת יוצאת, לא מה יש בה. ‏Switch גם זורק מסגרת שה-FCS שלה לא מתאים, ו-Hub מעביר אותה הלאה.
- **נתב בונה מסגרת חדשה בכל צעד.** הוא מוריד את כותרת ה-Ethernet, קורא את ה-IP, מוריד מה-TTL, ועוטף את החבילה במסגרת חדשה לצעד הבא. זה מה שראינו בפרק 8, שאלה 15.
- **ה-Checksum של IP מכסה רק את ה-Header**, וה-TTL נמצא בו. כל נתב בדרך מחשב אותו מחדש.
- **עם NAT**, הנתב בבית משנה גם את כתובת ה-IP של המקור ואת הפורט, ולכן גם את ה-Checksum של TCP או של UDP (פרק 7, שאלה 8).

## שאלות נפוצות

### ‏frame_census מראה כמה מסגרות `unicast to someone else`
כמה בודדות זה תקין. ‏Switch שולח לכל הפורטים מסגרת ליעד שהוא עדיין לא מכיר, למשל אחרי שמכשיר נכנס לרשת, או אחרי שהכתובת שלו נמחקה מהטבלה של ה-Switch (פרק 8, שאלה 24). אם יש מאות או אלפים, ייתכן שיש בדרך Hub, או Switch שמוגדר להעתיק אליך את כל התעבורה.

### במחשב ב-WiFi ההסנפה של שאלה 7 נראית אחרת
הרבה כרטיסי WiFi ב-Windows מתעלמים ממצב Promiscuous, ומעבירים רק מסגרות שמיועדות למחשב, ו-Broadcast ו-Multicast. אז 0 בשורה של unicast to someone else לא מוכיח כלום, כי הכרטיס עצמו סינן. ההסנפה שלנו נעשתה בכבל.

### ‏ping לנתב חוזר עם TTL אחר, לא 64
ה-TTL ההתחלתי תלוי במערכת ההפעלה של הנתב: ‏64 ב-Linux, ‏128 ב-Windows, ו-255 בחלק מהנתבים של Cisco. הנקודה של שאלה 9 היא שהתשובה מגיעה עם אחד הערכים האלה בדיוק, בלי שום נתב שהוריד ממנו.

### גם ב-Switch יש התנגשויות?
ברשת של היום, לא. כל מחשב מחובר ל-Switch בכבל משלו, והכבל שולח ומקבל באותו זמן (Full Duplex). לכן אף אחד לא משדר על אותו ערוץ עם מישהו אחר. ספירת תחומי ההתנגשות בשאלה 3 היא הדרך הקלאסית להבין למה Switch עדיף, וב-WiFi התנגשויות עדיין קיימות.
