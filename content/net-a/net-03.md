# net-03 · Wireshark ומודל חמש השכבות

פרק 3 בספר (עמ׳ 61–91): מה באמת עובר בכבל כשה-Socket שלך "סתם שולח". הפרק נותן שני דברים: **מודל חמש השכבות**, שהוא המפה של כל המשך הספר, ו-**Wireshark**, הכלי שבו רואים כל פקטה שיוצאת מכרטיס הרשת או נכנסת אליו.

| # | שכבה | התפקיד בקצרה | פרוטוקול לדוגמה | יחידת מידע |
|---|---|---|---|---|
| 5 | אפליקציה | מה שהתוכנה רוצה להגיד | HTTP, ‏DNS, ‏SMTP | (אין שם מיוחד) |
| 4 | תעבורה | בין **תוכנות**: פורטים, ולפעמים אמינות וסדר | TCP, ‏UDP | סגמנט (segment) |
| 3 | רשת | בין **מחשבים** בכל העולם: בחירת מסלול | IP | פקטה (packet) |
| 2 | קו | בין **שכנים** על אותו קו | Ethernet, ‏Wi-Fi | מסגרת (frame) |
| 1 | פיזית | ביטים על כבל, סיב או באוויר | | ביט |

כל שכבה נותנת שירות לשכבה שמעליה ולא מעניין אותה **איך** השכבות שמתחתיה עושות את העבודה. בשליחה כל שכבה עוטפת את מה שקיבלה ב-Header משלה (כימוס, Encapsulation), ובקבלה כל שכבה מקלפת את שלה.

**המסך הראשי של Wireshark:** למעלה שורת מסנן התצוגה, באמצע רשימת הפקטות (No., ‏Time, ‏Source, ‏Destination, ‏Protocol, ‏Length, ‏Info), מתחת הניתוח של הפקטה המסומנת שכבה אחרי שכבה, ולמטה הבתים עצמם בהקס וב-ASCII. לחיצה על שדה בניתוח מסמנת את הבתים שלו, ולהפך.

| פעולה | קיצור |
|---|---|
| התחלה / עצירה של הסנפה | `Ctrl+E` |
| הגדרות הסנפה (Capture Options) | `Ctrl+K` |
| התחלה מחדש | `Ctrl+R` |
| שמירה (‏`.pcapng`) / פתיחה | `Ctrl+S` / `Ctrl+O` |

**מסנני תצוגה** (Display Filter): שם פרוטוקול (`icmp`, ‏`dns`, ‏`tcp`), שדה עם השוואה (`ip.src == 192.168.1.10`, ‏`frame.len > 1000`), חיפוש תוכן (`frame contains "Hello"`), וחיבור ב-`and` / `or`. שורה ירוקה = תקין, אדומה = שגיאת תחביר.

> **ב-Windows:** כדי להסניף תעבורה שהמחשב שולח לעצמו (`127.0.0.1`), בוחרים בממשק **Adapter for loopback traffic capture**. הוא מגיע עם Npcap, שמותקן יחד עם Wireshark. בספר כתוב שזה דורש תוכנה חיצונית: Npcap היא התוכנה הזו.

> **מותר להסניף** את המחשב שלך ואת הרשת שלך. להסניף רשת של אחרים בלי רשות זה לא חוקי, גם אם זה "רק להסתכל".

## net-03.q01 · mcq · 1
באיזו שכבה של מודל חמש השכבות פועל TCP?

- [ ] שכבת הקו
- [ ] שכבת הרשת
- [x] שכבת התעבורה
- [ ] שכבת האפליקציה

### הסבר
TCP (וגם UDP) שייך לשכבת התעבורה, השכבה הרביעית. היא אחראית על העברה בין **תוכנות** (פורטים), ו-TCP מוסיף לזה אמינות וסדר. שכבת הרשת (IP) מעבירה בין **מחשבים**, ושכבת הקו (Ethernet) מעבירה בין שתי תחנות שכנות.

## net-03.q02 · mcq · 2
איזה מסנן תצוגה (Display Filter) ב-Wireshark יציג רק תעבורת HTTP אל השרת `10.0.0.5` או ממנו?

- [x] `http and ip.addr == 10.0.0.5`
- [ ] `ip.src == 10.0.0.5 or http`
- [ ] `tcp.port == 80 and ip.dst == 10.0.0.5`
- [ ] `host 10.0.0.5 and port 80`

### הסבר
`ip.addr` תופס גם כתובת מקור וגם כתובת יעד, ו-`and` מצמצם ל-HTTP בלבד.

`ip.src == 10.0.0.5 or http` מציג **כל** חבילה מהשרת וגם **כל** HTTP ברשת: ה-`or` מרחיב במקום לצמצם.

`tcp.port == 80 and ip.dst == 10.0.0.5` מציג רק את הכיוון **אל** השרת, ופורט 80 הוא לא בהכרח HTTP.

`host 10.0.0.5 and port 80` כתוב בתחביר של **מסנן הסנפה** (Capture Filter). זה תחביר אחר, והוא לא עובד בשורת מסנן התצוגה: השורה תיצבע באדום.

## net-03.q03 · theory · 2
מה זה כימוס (Encapsulation)? תאר מה קורה להודעת HTTP בדרך מהדפדפן אל הכבל, ומה קורה לה בצד השני.

### רמז
כל שכבה מקבלת "חבילה סגורה" מהשכבה שמעליה. מה היא מוסיפה לה, ואיפה?

### פתרון
כל שכבה מקבלת את מה שהשכבה שמעליה נתנה לה, מתייחסת לזה כאל מטען (Data) בלי להסתכל פנימה, ומוסיפה לפניו Header משלה:

1. **אפליקציה:** הדפדפן כותב את בקשת ה-HTTP (`GET / HTTP/1.1` ועוד שורות).
2. **תעבורה:** TCP מוסיף Header עם פורט מקור, פורט יעד (80) ומספרי סדר.
3. **רשת:** IP מוסיף Header עם כתובת IP של המקור ושל היעד.
4. **קו:** Ethernet מוסיף Header עם כתובות MAC (שלי ושל התחנה הבאה בדרך).
5. **פיזית:** המסגרת יוצאת כביטים על הכבל או באוויר.

בצד המקבל קורה ההפך, וזה נקרא קילוף (Decapsulation): כל שכבה קוראת את ה-Header **שלה**, מורידה אותו ומעבירה את מה שנשאר לשכבה שמעליה, עד שהשרת מקבל בדיוק את מה שהדפדפן כתב.

### הסבר
שים לב לנקודה שהספר מדגיש: ה-Data של שכבה הוא **כל** מה שמעליה. ה-Data של IP הוא ה-Header של TCP ועוד בקשת ה-HTTP. ב-Wireshark רואים את זה ישירות: בחלון הניתוח השכבות מופיעות אחת מתחת לשנייה (Ethernet, ‏IP, ‏TCP, ‏HTTP).

אל תתבלבל עם Encapsulation של תכנות מונחה עצמים (הסתרת מימוש): אותה מילה, רעיון אחר.

## net-03.q04 · mcq · 1
איך נקראת יחידת המידע של שכבת התעבורה?

- [ ] מסגרת (frame)
- [ ] פקטה (packet)
- [x] סגמנט (segment)
- [ ] ביט

### הסבר
מלמטה למעלה: ביט בשכבה הפיזית, מסגרת בשכבת הקו, פקטה בשכבת הרשת, סגמנט בשכבת התעבורה. לשכבת האפליקציה אין שם מיוחד.

השם מתאר את כל מה שמתחיל בשכבה הזו: "פקטה" היא ה-Header של IP **ועוד** כל מה שבתוכו. ובשפה של יום-יום, ובעמודות של Wireshark, אומרים "פקטה" על הכל.

## net-03.q05 · mcq · 1
על שרת אחד רצים גם שרת מייל וגם שרת אתרים. איזו שכבה מאפשרת לבקשה שהגיעה למחשב להגיע לתוכנה הנכונה?

- [ ] שכבת הקו, לפי כתובת ה-MAC
- [ ] שכבת הרשת, לפי כתובת ה-IP
- [x] שכבת התעבורה, לפי מספר הפורט
- [ ] שכבת האפליקציה, לפי תוכן ההודעה

### הסבר
כתובת ה-IP כבר הביאה את הבקשה **למחשב**, אבל לשני השרתים יש אותה כתובת IP. מה שמבדיל ביניהם זה הפורט (למשל 25 למייל ו-80 לאתרים), והפורט שייך לשכבת התעבורה. זה בדיוק מה שעשית בפרק 2 כשנתת ל-`bind` מספר פורט.

שכבת האפליקציה מגיעה מאוחר מדי: כדי לקרוא את תוכן ההודעה, כבר צריך לדעת לאיזו תוכנה למסור אותה.

## net-03.q06 · theory · 2
אתה מוריד קובץ ב-Wi-Fi, ובאמצע מחבר כבל רשת והמחשב עובר להשתמש בו. הדפדפן לא שם לב לכלום.

אילו שכבות השתנו? למה הדפדפן, ושרת האתר בצד השני, לא צריכים לדעת על זה?

### רמז
תחשוב על שדה התעופה מהספר: אם המזוודות עוברות בספינה במקום במטוס, האם פקיד הדרכונים צריך לדעת?

### פתרון
השתנו **השכבה הפיזית** (גלי רדיו במקום כבל נחושת) ו-**שכבת הקו** (Ethernet במקום Wi-Fi, וכרטיס רשת אחר עם כתובת MAC אחרת).

הדפדפן לא צריך לדעת, כי כל שכבה נשענת רק על **השירות** שהשכבה שמתחתיה נותנת, לא על **המימוש** שלו. שכבת הרשת עדיין מקבלת שירות של "העבר את זה לתחנה הבאה", ושכבת האפליקציה עדיין מקבלת "צינור" לשרת. השירות לא השתנה, רק הדרך שבה הוא ממומש.

### הסבר
זה היתרון הגדול של המודל: אפשר להחליף שכבה אחת בלי לגעת באחרות. בגלל זה אותו דפדפן עובד ב-Wi-Fi, בכבל, ב-4G ובסיב אופטי, ואף אחד לא כתב גרסה שלו לכל אחד מהם.

בפועל מעבר כזה לא תמיד חלק לגמרי: אם גם כתובת ה-IP של המחשב השתנתה, חיבורי TCP פתוחים יכולים להינתק, והדפדפן יתחבר מחדש. זה כבר עניין של שכבת הרשת, ונגיע אליו בהמשך הספר.

## net-03.q07 · theory · 2
למה מחלקים את המידע לפקטות? למה לא לשלוח קובץ של 2GB כרצף אחד ארוך של ביטים, מההתחלה ועד הסוף? תן שלוש סיבות.

### פתרון
1. **שגיאות זולות יותר.** אם ביט אחד השתבש, שולחים מחדש רק את הפקטה הפגומה ולא את כל 2GB. וגם מגלים את השגיאה מוקדם, אחרי פקטה אחת ולא בסוף.
2. **שיתוף הקו.** כרטיס רשת שולח בכל רגע רק דבר אחד. כשהמידע מחולק, ההורדה, הוואטסאפ והמשחק נכנסים לסירוגין, ואף אחד לא מחכה שהשני יסיים (זה נקרא ריבוב, Multiplexing).
3. **הוגנות בין מחשבים.** על אותו קו או אותה רשת Wi-Fi יש עוד מחשבים. בסוף כל מסגרת מחשב אחר מקבל הזדמנות לשדר, ואף אחד לא "תופס" את הקו לדקות שלמות (ההפך נקרא הרעבה, Starvation).

### הסבר
סיבה רביעית שהספר מזכיר: סנכרון ברמת החומרה קל יותר כשהמנות קטנות. ויש עוד סיבות שנראה בהמשך, למשל שכל פקטה יכולה לעבור במסלול אחר ברשת.

## net-03.q08 · code · 2
נממש כימוס וקילוף. כל שכבה מוסיפה Header בצורה `[NAME src>dst]` לפני מה שקיבלה:

```text
[ETH 02:00:00:00:00:01>02:00:00:00:00:fe][IP 192.168.1.10>203.0.113.5][TCP 51000>80]GET / HTTP/1.1
```

השלם את שלוש הפונקציות:

1. `encapsulate(data, ports, ips, macs)`: מקבלת את הודעת האפליקציה וזוגות של (מקור, יעד), ומחזירה את המסגרת השלמה.
2. `peel(frame, name)`: מורידה Header אחד ומחזירה `(src, dst, rest)`. אם ה-Header הראשון הוא לא של השכבה `name`, היא זורקת `ValueError`.
3. `forward(frame, new_src_mac, new_dst_mac)`: מה שנתב עושה בדרך. הוא מוריד את ה-Header של Ethernet ושם חדש, בלי לגעת בשום דבר אחר.

### קוד התחלה
```python title=layers.py
def encapsulate(data, ports, ips, macs):
    # TODO: TCP first (closest to the data), then IP, then ETH outside
    pass


def peel(frame, name):
    # TODO: check the frame starts with "[" + name + " ", cut the header, split src>dst
    pass


def forward(frame, new_src_mac, new_dst_mac):
    # TODO: peel ETH, wrap again with the new MAC addresses
    pass


frame = encapsulate("GET / HTTP/1.1", (51000, 80),
                    ("192.168.1.10", "203.0.113.5"),
                    ("02:00:00:00:00:01", "02:00:00:00:00:fe"))
print(frame)

src, dst, ip_data = peel(frame, "ETH")
print("ETH:", src, ">", dst)
src, dst, tcp_data = peel(ip_data, "IP")
print("IP:", src, ">", dst)
print("IP carries:", ip_data)
src, dst, app = peel(tcp_data, "TCP")
print("TCP:", src, ">", dst)
print("app:", app)

hop = forward(frame, "02:00:00:00:00:fe", "02:00:00:00:00:77")
print(hop)
print("same IP part:", peel(hop, "ETH")[2] == ip_data)

try:
    peel(frame, "IP")
except ValueError as e:
    print("error:", e)
```

### רמז
ה-Header החיצוני ביותר הוא האחרון שנוסף. אם בונים מבפנים החוצה: `tcp = f"[TCP ...]" + data`, ואז IP עוטף את `tcp`, ו-ETH עוטף את מה שיצא.

### רמז
ב-`peel`: ‏`frame.index("]")` מוצא את סוף ה-Header. מה שבין `[NAME ` ל-`]` הוא `src>dst`, ו-`split(">")` מפריד ביניהם.

### פתרון
```python title=layers.py
def encapsulate(data, ports, ips, macs):
    segment = f"[TCP {ports[0]}>{ports[1]}]" + data
    packet = f"[IP {ips[0]}>{ips[1]}]" + segment
    return f"[ETH {macs[0]}>{macs[1]}]" + packet


def peel(frame, name):
    start = f"[{name} "
    if not frame.startswith(start):
        raise ValueError(f"expected a {name} header, got {frame[:12]!r}")
    end = frame.index("]")
    src, dst = frame[len(start):end].split(">")
    return src, dst, frame[end + 1:]


def forward(frame, new_src_mac, new_dst_mac):
    _, _, packet = peel(frame, "ETH")
    return f"[ETH {new_src_mac}>{new_dst_mac}]" + packet


frame = encapsulate("GET / HTTP/1.1", (51000, 80),
                    ("192.168.1.10", "203.0.113.5"),
                    ("02:00:00:00:00:01", "02:00:00:00:00:fe"))
print(frame)

src, dst, ip_data = peel(frame, "ETH")
print("ETH:", src, ">", dst)
src, dst, tcp_data = peel(ip_data, "IP")
print("IP:", src, ">", dst)
print("IP carries:", ip_data)
src, dst, app = peel(tcp_data, "TCP")
print("TCP:", src, ">", dst)
print("app:", app)

hop = forward(frame, "02:00:00:00:00:fe", "02:00:00:00:00:77")
print(hop)
print("same IP part:", peel(hop, "ETH")[2] == ip_data)

try:
    peel(frame, "IP")
except ValueError as e:
    print("error:", e)
```

### פלט צפוי
```text
[ETH 02:00:00:00:00:01>02:00:00:00:00:fe][IP 192.168.1.10>203.0.113.5][TCP 51000>80]GET / HTTP/1.1
ETH: 02:00:00:00:00:01 > 02:00:00:00:00:fe
IP: 192.168.1.10 > 203.0.113.5
IP carries: [IP 192.168.1.10>203.0.113.5][TCP 51000>80]GET / HTTP/1.1
TCP: 51000 > 80
app: GET / HTTP/1.1
[ETH 02:00:00:00:00:fe>02:00:00:00:00:77][IP 192.168.1.10>203.0.113.5][TCP 51000>80]GET / HTTP/1.1
same IP part: True
error: expected a IP header, got '[ETH 02:00:0'
```

### הסבר
שלושה דברים מהפרק רואים כאן בקוד:

**ה-Data של שכבה = כל מה שמעליה.** השורה `IP carries` היא ה-Header של IP ובתוכו גם ה-Header של TCP וגם הבקשה.

**כל שכבה מכירה רק את ה-Header שלה.** ‏`peel(frame, "IP")` נכשל, כי בחוץ יש Ethernet. בדיוק כמו שכרטיס רשת אמיתי לא יכול לקרוא IP לפני שהוריד את מסגרת ה-Ethernet.

**שכבת הקו היא רק בין שכנים.** הנתב החליף את כתובות ה-MAC (מהמחשב שלך → הנתב, ועכשיו הנתב → התחנה הבאה), אבל כתובות ה-IP נשארו מקצה לקצה. נחזור לזה בפרקים על שכבת הרשת ושכבת הקו.

## net-03.q09 · mcq · 2
הסנפת 10 דקות וקיבלת 40,000 פקטות. עכשיו אתה רוצה לראות רק את פקטות ה-DNS, ואחר כך לחזור ולראות את כל השאר. מה נכון?

- [ ] צריך לעצור, לכתוב `port 53` ב-Capture Filter ולהסניף מחדש
- [x] כותבים `dns` במסנן התצוגה. שאר הפקטות לא נמחקות, הן רק מוסתרות
- [ ] כותבים `dns` במסנן התצוגה, ושאר הפקטות נמחקות מההסנפה
- [ ] אי אפשר לסנן אחרי שההסנפה הסתיימה

### הסבר
**מסנן תצוגה** (Display Filter) רץ בתוך Wireshark ומשפיע רק על מה שמוצג. אפשר לשנות אותו מתי שרוצים, וכשמוחקים אותו כל הפקטות חוזרות.

**מסנן הסנפה** (Capture Filter) רץ ברמת מערכת ההפעלה **לפני** שהפקטה נשמרת: מה שלא עבר אותו לא נקלט בכלל ואי אפשר להחזיר אותו. הוא מהיר יותר ושימושי בהסנפות ארוכות מאוד, אבל התחביר שלו מצומצם ושונה (`port 53` ולא `dns`), ואי אפשר לשנות אותו באמצע ההסנפה.

## net-03.q10 · theory · 2
**תרגיל ב-Wireshark** (כמו תרגיל 3.3 בספר). התחל הסנפה על כרטיס הרשת שמחובר לאינטרנט, ובחלון `cmd` הרץ:

```text
ping 8.8.8.8 -n 1
ping 8.8.8.8 -n 1 -l 500
```

עצור את ההסנפה וכתוב `icmp` במסנן התצוגה.

1. מצא את הבקשה (`Echo (ping) request`) ואת התשובה של ה-ping הראשון. חשב את זמן ההלוך-חזור מעמודת Time, והשווה למה ש-`cmd` הדפיס.
2. ה-flag ‏`-l 500` שולח 500 בתים של מידע במקום 32. מצא לפחות **שני מקומות** ב-Wireshark שבהם רואים שהבקשה השנייה גדולה יותר. מה הגודל בכל אחד מהם?
3. מה כתוב בתוך המידע ש-ping שולח? (חלון הבתים, או השדה Data בניתוח של ICMP.)

### רמז
עמודת Time סופרת שניות מתחילת ההסנפה, אז זמן ההלוך-חזור הוא ההפרש בין שתי השורות. לסעיף 2: חפש את עמודת Length, ובחלון הניתוח פתח את Frame, את Internet Protocol ואת ICMP.

### פתרון
1. אם הבקשה ב-`3.104` והתשובה ב-`3.131`, זמן ההלוך-חזור הוא `0.027` שניות, כלומר 27ms. ‏`cmd` מדפיס `time=27ms` או קרוב לזה. ההבדל של מילישנייה או שתיים בא מזה ש-Wireshark ו-ping מודדים בנקודות קצת שונות בדרך.
2. בכל שכבה רואים את הגודל, וכל שכבה מוסיפה את ה-Header שלה:

| איפה | ping רגיל (32) | ping עם ‎-l 500 |
|---|---|---|
| ICMP → Data | 32 בתים | 500 בתים |
| IP → Total Length | 60 | 528 |
| עמודת Length / ‏Frame Length | 74 | 542 |

ההפרשים הם בדיוק ה-Headers: ‏8 בתים של ICMP ועוד 20 של IP נותנים 528, ועוד 14 של Ethernet נותנים 542.

3. אותיות האלפבית ברצף: `abcdefghijklmnopqrstuvw`, ושוב מההתחלה. כך נראה המידע של ping ב-Windows: אין בו שום דבר חשוב, הוא שם רק כדי שיהיה מה להחזיר. ב-500 בתים הרצף פשוט חוזר על עצמו שוב ושוב.

### הסבר
סעיף 2 הוא כימוס במספרים: אותם 500 בתים נראים גדולים יותר בכל שכבה שמוסיפה עטיפה. ‏Wireshark יודע לחשב את זמן התגובה גם לבד: ליד התשובה מופיע השדה `[Response time: ...]` בסוגריים מרובעים, כי הוא לא באמת בפקטה. הוא חישוב של Wireshark, ואפשר לסנן לפיו: `icmp.resptime > 100`.

אם השורה של ה-ping לא מופיעה בכלל, כנראה שבחרת כרטיס רשת לא נכון. בחר את זה שהגרף הקטן ליד השם שלו זז.

## net-03.q11 · theory · 2
**תרגיל ב-Wireshark** (כמו תרגילים 3.1 ו-3.4 בספר): להסניף את שרת ה-echo שכתבת בפרק 2 (`net-02.q02` ו-`net-02.q04`), על אותו מחשב.

1. התחל הסנפה על הממשק **Adapter for loopback traffic capture**, והרץ את השרת ואת הלקוח. שלח `Hello` ועוד שתי הודעות, ואז `quit`.
2. כתוב במסנן התצוגה `tcp.port == 8820`. כמה פקטות יש? למה הרבה יותר מ-7 (4 הודעות הלוך ו-3 חזור, כי השרת לא מחזיר את `quit`)?
3. כתוב `frame contains "Hello"`. אילו פקטות נשארו?
4. לחץ קליק ימני על אחת הפקטות ← Follow ← TCP Stream. מה רואים בחלון, ומה **לא** רואים בו?
5. פתח את Statistics ← Conversations, בלשונית TCP. איזה פורט קיבל הלקוח?

### רמז
לסעיף 2: חפש פקטות שעמודת Length שלהן קטנה ושב-Info שלהן כתוב `[SYN]`, ‏`[ACK]` או `[FIN]`.

### פתרון
2. כשבדקנו (`Hello`, ‏`how are you?`, ‏`bye`, ‏`quit`) יצאו בדיוק 21 פקטות:

| מה | כמה |
|---|---|
| פתיחת החיבור: `SYN`, ‏`SYN, ACK`, ‏`ACK` | 3 |
| ההודעות עצמן (מסומנות `PSH, ACK`, ועמודת Length גדולה יותר) | 7 |
| אישור קבלה (`ACK`) על כל הודעה | 7 |
| סגירה: `FIN, ACK` ו-`ACK` מכל צד | 4 |

רק 7 מתוך 21 נושאות מידע של האפליקציה. את השאר TCP מוסיף כדי לתת אמינות, וה-Socket שלך לא רואה אותן בכלל.

אם תסתכל על הפקטה של `quit`, ייתכן שבעמודת Protocol יהיה כתוב `TPKT` וב-Info ‏`Continuation`. זו לא תקלה שלך: Wireshark מנחש פרוטוקול לפי התוכן, ו-4 הבתים של `quit` נראים לו כמו פרוטוקול טלפוניה בשם TPKT. ניחוש לא נכון. אם פותחים את הפקטה רואים שזה פשוט TCP עם 4 בתים של מידע.
3. נשארות שתי פקטות: ה-`Hello` מהלקוח לשרת, וה-`Hello` שהשרת החזיר. רואים בהן את הכתובת `127.0.0.1` בשני הצדדים, ואת הפורט 8820 פעם כיעד ופעם כמקור.
4. בחלון רואים את כל השיחה כמו שהאפליקציה ראתה אותה: מה שהלקוח שלח בצבע אחד ומה שהשרת החזיר בצבע אחר. **לא** רואים אף Header, לא את פקטות ה-ACK, ולא את החלוקה לפקטות. זה Data של שכבת האפליקציה בלבד, "דרך העיניים של ה-Socket".
5. הלקוח קיבל פורט גבוה ואקראי (למשל `53912`), שמערכת ההפעלה בחרה לו כשהוא קרא ל-`connect`. רק לשרת יש פורט קבוע (8820), כי הלקוח צריך לדעת לאן לפנות.

### הסבר
הספר מריץ את השרת והלקוח על שני מחשבים שונים, כי ב-Windows קשה להסניף את `127.0.0.1`. עם Npcap זה עובד על מחשב אחד דרך הממשק המיוחד. אם יש לך חבר עם מחשב, נסה גם את הדרך של הספר: תריץ את השרת אצלו ותתחבר לכתובת ה-IP שלו (ראה `net-02.q06`).

שים לב שכל מה שעבר בשיחה גלוי לגמרי בהסנפה. אם השרת שלך היה מבקש סיסמה, היא הייתה מופיעה כאן כמו `Hello`. זו הסיבה שאתרים משתמשים ב-HTTPS, ונגיע לזה בהמשך הספר.

## net-03.q12 · code · 3
נכתוב מסנן תצוגה קטן, כמו של Wireshark. כל פקטה היא מילון, ו-`layers` היא רשימת השכבות שבה, מבחוץ פנימה:

```python
{"no": 3, "layers": ["eth", "ip", "tcp", "http"], "src": "192.168.1.10", "dst": "203.0.113.5",
 "sport": 51000, "dport": 80, "len": 431, "data": "GET / HTTP/1.1"}
```

השלם את `matches(packet, expr)`. הביטוי בנוי מתנאים שמחוברים ב-`and` וב-`or`, ו-`and` קודם ל-`or` (כמו כפל לפני חיבור). כל תנאי הוא אחד מאלה:

1. שם פרוטוקול לבד (`tcp`, ‏`dns`): נכון אם הוא באחת השכבות של הפקטה.
2. `field op value`, כשהשדות הם `ip.src`, ‏`ip.dst`, ‏`ip.addr` (מקור או יעד), ‏`tcp.port` ו-`udp.port` (מקור או יעד, ורק אם הפרוטוקול באמת בפקטה), ו-`frame.len`. האופרטורים: `==`, ‏`!=`, ‏`>`, ‏`<`.
3. `frame contains "text"`: נכון אם הטקסט מופיע ב-`data`.

שדה לא מוכר זורק `ValueError`, כמו השורה האדומה של Wireshark.

### קוד התחלה
```python title=mini_filter.py
PACKETS = [
    {"no": 1, "layers": ["eth", "ip", "udp", "dns"], "src": "192.168.1.10", "dst": "192.168.1.1",
     "sport": 53001, "dport": 53, "len": 74, "data": "A? example.com"},
    {"no": 2, "layers": ["eth", "ip", "udp", "dns"], "src": "192.168.1.1", "dst": "192.168.1.10",
     "sport": 53, "dport": 53001, "len": 90, "data": "example.com A 203.0.113.5"},
    {"no": 3, "layers": ["eth", "ip", "tcp", "http"], "src": "192.168.1.10", "dst": "203.0.113.5",
     "sport": 51000, "dport": 80, "len": 431, "data": "GET / HTTP/1.1"},
    {"no": 4, "layers": ["eth", "ip", "tcp"], "src": "203.0.113.5", "dst": "192.168.1.10",
     "sport": 80, "dport": 51000, "len": 54, "data": ""},
    {"no": 5, "layers": ["eth", "ip", "tcp", "http"], "src": "203.0.113.5", "dst": "192.168.1.10",
     "sport": 80, "dport": 51000, "len": 1514, "data": "HTTP/1.1 200 OK"},
    {"no": 6, "layers": ["eth", "ip", "icmp"], "src": "192.168.1.10", "dst": "8.8.8.8",
     "sport": None, "dport": None, "len": 74, "data": "abcdefghijklmnopqrstuvwabcdefghi"},
    {"no": 7, "layers": ["eth", "ip", "icmp"], "src": "8.8.8.8", "dst": "192.168.1.10",
     "sport": None, "dport": None, "len": 74, "data": "abcdefghijklmnopqrstuvwabcdefghi"},
    {"no": 8, "layers": ["eth", "arp"], "src": None, "dst": None,
     "sport": None, "dport": None, "len": 42, "data": "who has 192.168.1.1?"},
]


def matches(packet, expr):
    # TODO: split by " or ", each part by " and ", check every condition
    pass


def show(expr):
    try:
        print(f"{expr:42} ->", [p["no"] for p in PACKETS if matches(p, expr)])
    except ValueError as e:
        print(f"{expr:42} -> error: {e}")


show("dns")
show("tcp")
show("ip.addr == 8.8.8.8")
show("tcp.port == 80 and frame.len > 100")
show("icmp or arp")
show("ip.src == 192.168.1.10 and udp or http")
show('frame contains "HTTP"')
show("udp.port == 80")
show("ip.dst != 192.168.1.10")
show("ip.source == 1.2.3.4")
```

### רמז
מתחילים מ-`for part in expr.split(" or ")`: אם **אחד** החלקים נכון, הפקטה עוברת. בתוך כל חלק, `part.split(" and ")`, וכל התנאים חייבים להיות נכונים. כך `and` "נדבק" חזק יותר מ-`or` בלי לכתוב מפרש אמיתי.

### רמז
לשדות שיש להם שני ערכים (`ip.addr`, ‏`tcp.port`), תחזיר רשימה של ערכים, ותנאי `==` נכון אם **אחד** מהם שווה. את `!=` הכי פשוט לממש כ"לא `==`": בדיוק כך עובד Wireshark בגרסאות החדשות.

### רמז
פקטת ARP (מספר 8) לא עוברת דרך IP בכלל: אין לה `ip.src`. שדה שלא קיים בפקטה הוא תנאי שלא מתקיים, גם עם `!=`.

### פתרון
```python title=mini_filter.py
PACKETS = [
    {"no": 1, "layers": ["eth", "ip", "udp", "dns"], "src": "192.168.1.10", "dst": "192.168.1.1",
     "sport": 53001, "dport": 53, "len": 74, "data": "A? example.com"},
    {"no": 2, "layers": ["eth", "ip", "udp", "dns"], "src": "192.168.1.1", "dst": "192.168.1.10",
     "sport": 53, "dport": 53001, "len": 90, "data": "example.com A 203.0.113.5"},
    {"no": 3, "layers": ["eth", "ip", "tcp", "http"], "src": "192.168.1.10", "dst": "203.0.113.5",
     "sport": 51000, "dport": 80, "len": 431, "data": "GET / HTTP/1.1"},
    {"no": 4, "layers": ["eth", "ip", "tcp"], "src": "203.0.113.5", "dst": "192.168.1.10",
     "sport": 80, "dport": 51000, "len": 54, "data": ""},
    {"no": 5, "layers": ["eth", "ip", "tcp", "http"], "src": "203.0.113.5", "dst": "192.168.1.10",
     "sport": 80, "dport": 51000, "len": 1514, "data": "HTTP/1.1 200 OK"},
    {"no": 6, "layers": ["eth", "ip", "icmp"], "src": "192.168.1.10", "dst": "8.8.8.8",
     "sport": None, "dport": None, "len": 74, "data": "abcdefghijklmnopqrstuvwabcdefghi"},
    {"no": 7, "layers": ["eth", "ip", "icmp"], "src": "8.8.8.8", "dst": "192.168.1.10",
     "sport": None, "dport": None, "len": 74, "data": "abcdefghijklmnopqrstuvwabcdefghi"},
    {"no": 8, "layers": ["eth", "arp"], "src": None, "dst": None,
     "sport": None, "dport": None, "len": 42, "data": "who has 192.168.1.1?"},
]

OPS = {
    "==": lambda a, b: a == b,
    "!=": lambda a, b: a != b,
    ">": lambda a, b: a > b,
    "<": lambda a, b: a < b,
}


def field_values(packet, field):
    """All the values a field has in this packet ([] = the field is not there)."""
    has_ip = "ip" in packet["layers"]
    if field == "ip.src":
        return [packet["src"]] if has_ip else []
    if field == "ip.dst":
        return [packet["dst"]] if has_ip else []
    if field == "ip.addr":
        return [packet["src"], packet["dst"]] if has_ip else []
    if field in ("tcp.port", "udp.port"):
        proto = field.split(".")[0]
        return [packet["sport"], packet["dport"]] if proto in packet["layers"] else []
    if field == "frame.len":
        return [packet["len"]]
    raise ValueError(f"unknown field {field!r}")


def condition(packet, cond):
    words = cond.split(maxsplit=2)
    if len(words) == 1:
        return words[0] in packet["layers"]
    field, op, value = words
    if field == "frame" and op == "contains":
        return value.strip('"') in packet["data"]
    if op not in OPS:
        raise ValueError(f"unknown operator {op!r}")
    values = field_values(packet, field)
    if not values:
        return False
    if value.isdigit():
        value = int(value)
    if op == "!=":
        return not any(v == value for v in values)
    return any(OPS[op](v, value) for v in values)


def matches(packet, expr):
    return any(
        all(condition(packet, c.strip()) for c in part.split(" and "))
        for part in expr.split(" or ")
    )


def show(expr):
    try:
        print(f"{expr:42} ->", [p["no"] for p in PACKETS if matches(p, expr)])
    except ValueError as e:
        print(f"{expr:42} -> error: {e}")


show("dns")
show("tcp")
show("ip.addr == 8.8.8.8")
show("tcp.port == 80 and frame.len > 100")
show("icmp or arp")
show("ip.src == 192.168.1.10 and udp or http")
show('frame contains "HTTP"')
show("udp.port == 80")
show("ip.dst != 192.168.1.10")
show("ip.source == 1.2.3.4")
```

### פלט צפוי
```text
dns                                        -> [1, 2]
tcp                                        -> [3, 4, 5]
ip.addr == 8.8.8.8                         -> [6, 7]
tcp.port == 80 and frame.len > 100         -> [3, 5]
icmp or arp                                -> [6, 7, 8]
ip.src == 192.168.1.10 and udp or http     -> [1, 3, 5]
frame contains "HTTP"                      -> [3, 5]
udp.port == 80                             -> []
ip.dst != 192.168.1.10                     -> [1, 3, 6]
ip.source == 1.2.3.4                       -> error: unknown field 'ip.source'
```

### הסבר
כמה דברים שכדאי לשים לב אליהם, כי הם בדיוק מה שמבלבל ב-Wireshark האמיתי:

**`tcp` תופס גם HTTP.** פקטות 3 ו-5 הן HTTP, אבל HTTP עובר **בתוך** TCP, אז גם הן מכילות את שכבת TCP. כך גם ב-Wireshark: `tcp` מציג גם את כל ה-HTTP.

**`and` לפני `or`.** הביטוי `ip.src == 192.168.1.10 and udp or http` נקרא כמו `(ip.src == 192.168.1.10 and udp) or http`. אם התכוונת למשהו אחר, ב-Wireshark שמים סוגריים. בתרגיל שלנו אין סוגריים, כדי שהמפרש יישאר קצר.

**`!=` על שדה עם שני ערכים.** ‏`ip.dst != 192.168.1.10` מחזיר רק פקטות שאף כתובת יעד בהן היא לא `192.168.1.10`. ‏ARP (פקטה 8) לא מופיע, כי אין לו IP בכלל: שדה שלא קיים לא שווה וגם לא שונה.

**המגבלה של `split`.** אם מחפשים `frame contains "rock and roll"`, המילה `and` בתוך המרכאות תשבור את הביטוי. מפרש אמיתי קורא את הביטוי תו אחרי תו ויודע מתי הוא בתוך מחרוזת.

## net-03.q13 · code · 3
נממש את Follow TCP Stream. כל פקטה בהסנפה היא מילון עם כתובות, פורטים ו-`data` (מה שהאפליקציה שלחה בפקטה הזו, אולי ריק):

```python
{"no": 4, "src": "192.168.1.10", "sport": 53912, "dst": "203.0.113.5", "dport": 8850, "data": b"TIME"}
```

1. `follow_stream(packets, no)`: מוצאת את כל הפקטות ששייכות לאותו חיבור כמו הפקטה `no` (אותו זוג כתובת:פורט, בכל אחד משני הכיוונים), ומחזירה רשימה של `(who, data)`, כש-`who` הוא `"C"` ללקוח (מי ששלח את הפקטה הראשונה בחיבור) ו-`"S"` לשרת. פקטות בלי `data` לא נכנסות.
2. `server_messages(stream)`: השרת עונה בפרוטוקול של שתי ספרות אורך ואחריהן התשובה (כמו בתרגיל 2.6 בספר). אבל TCP הוא זרם: תשובה יכולה להתפצל בין שתי פקטות, ושתי תשובות יכולות להגיע באחת. אחד את כל מה שהשרת שלח, וחלק אותו להודעות.

### קוד התחלה
```python title=follow_stream.py
C = ("192.168.1.10", 53912)
S = ("203.0.113.5", 8850)
OTHER = ("192.168.1.10", 53977)
DNS = ("192.168.1.1", 53)


def pkt(no, a, b, data=b""):
    return {"no": no, "src": a[0], "sport": a[1], "dst": b[0], "dport": b[1], "data": data}


CAPTURE = [
    pkt(1, C, S),                         # SYN
    pkt(2, S, C),                         # SYN, ACK
    pkt(3, C, S),                         # ACK
    pkt(4, C, S, b"TIME"),
    pkt(5, OTHER, DNS, b"A? example.com"),
    pkt(6, S, C, b"0815:42:07"),
    pkt(7, C, S, b"NAME"),
    pkt(8, S, C, b"1"),
    pkt(9, OTHER, S, b"EXIT"),
    pkt(10, C, S, b"RAND"),
    pkt(11, S, C, b"5Echo server 0.9"),
    pkt(12, S, C, b"0274"),
    pkt(13, C, S, b"EXIT"),
    pkt(14, S, C, b"03bye"),
    pkt(15, C, S),                        # FIN
]


def follow_stream(packets, no):
    # TODO: find packet `no`, keep only packets of the same two endpoints
    pass


def server_messages(stream):
    # TODO: join everything the server sent, then cut by the 2-digit lengths
    pass


stream = follow_stream(CAPTURE, 7)
for who, data in stream:
    print(who, data)
print(server_messages(stream))
print(follow_stream(CAPTURE, 5))
```

### רמז
חיבור מזוהה על ידי שני הקצוות שלו, בלי חשיבות לכיוון. ‏`frozenset({(src, sport), (dst, dport)})` יוצא אותו דבר לפקטה הלוך ולפקטה חזור.

### רמז
ב-`server_messages`: ‏`b"".join(...)` של כל ה-`data` שבו `who == "S"`. אחר כך בלולאה: שתי הספרות הראשונות הן האורך, `int(buf[:2])`, וההודעה היא הבתים שאחריהן.

### פתרון
```python title=follow_stream.py
C = ("192.168.1.10", 53912)
S = ("203.0.113.5", 8850)
OTHER = ("192.168.1.10", 53977)
DNS = ("192.168.1.1", 53)


def pkt(no, a, b, data=b""):
    return {"no": no, "src": a[0], "sport": a[1], "dst": b[0], "dport": b[1], "data": data}


CAPTURE = [
    pkt(1, C, S),                         # SYN
    pkt(2, S, C),                         # SYN, ACK
    pkt(3, C, S),                         # ACK
    pkt(4, C, S, b"TIME"),
    pkt(5, OTHER, DNS, b"A? example.com"),
    pkt(6, S, C, b"0815:42:07"),
    pkt(7, C, S, b"NAME"),
    pkt(8, S, C, b"1"),
    pkt(9, OTHER, S, b"EXIT"),
    pkt(10, C, S, b"RAND"),
    pkt(11, S, C, b"5Echo server 0.9"),
    pkt(12, S, C, b"0274"),
    pkt(13, C, S, b"EXIT"),
    pkt(14, S, C, b"03bye"),
    pkt(15, C, S),                        # FIN
]


def endpoints(p):
    return frozenset({(p["src"], p["sport"]), (p["dst"], p["dport"])})


def follow_stream(packets, no):
    chosen = next(p for p in packets if p["no"] == no)
    same = [p for p in packets if endpoints(p) == endpoints(chosen)]
    client = (same[0]["src"], same[0]["sport"])
    return [("C" if (p["src"], p["sport"]) == client else "S", p["data"])
            for p in same if p["data"]]


def server_messages(stream):
    buf = b"".join(data for who, data in stream if who == "S")
    messages = []
    while buf:
        size = int(buf[:2])
        messages.append(buf[2:2 + size].decode())
        buf = buf[2 + size:]
    return messages


stream = follow_stream(CAPTURE, 7)
for who, data in stream:
    print(who, data)
print(server_messages(stream))
print(follow_stream(CAPTURE, 5))
```

### פלט צפוי
```text
C b'TIME'
S b'0815:42:07'
C b'NAME'
S b'1'
C b'RAND'
S b'5Echo server 0.9'
S b'0274'
C b'EXIT'
S b'03bye'
['15:42:07', 'Echo server 0.9', '74', 'bye']
[('C', b'A? example.com')]
```

### הסבר
**איך מזהים חיבור.** פקטה 9 הולכת לאותו שרת ולאותו פורט (8850), אבל מפורט אחר של הלקוח (53977), ולכן היא חיבור אחר ולא נכנסה. ‏Wireshark עושה בדיוק את זה: כל ארבעת הערכים (שתי כתובות ושני פורטים) צריכים להתאים. בגלל זה כל לשונית בדפדפן יכולה לפתוח חיבור משלה לאותו אתר.

**למה צריך לאחד לפני שמפרקים.** התשובה `15Echo server 0.9` התפצלה: הספרה `1` הגיעה בפקטה 8 והשאר בפקטה 11, ובאמצע הלקוח כבר שלח `RAND`. ובפקטה 12 הגיעה עוד תשובה שלמה. מי שמפרק פקטה-פקטה היה קורא את `1` לבד בתור אורך, ונתקע. זה בדיוק הלקח של `net-02.q08`: ‏TCP הוא זרם של בתים, וה-Socket לא רואה פקטות. ‏Follow TCP Stream מציג את מה שה-Socket רואה.

**הסדר.** הסידור כאן הוא לפי מספרי הפקטות, וזה מספיק כשהכל הגיע בסדר. ‏TCP אמיתי שם בכל סגמנט מספר סדר (Sequence Number), וכך הצד המקבל, ו-Wireshark, מסדרים מחדש גם פקטות שהגיעו הפוך. נלמד את זה בפרק על שכבת התעבורה.

## שאלות נפוצות

### פתחתי את Wireshark ואין שום ממשק ברשימה
‏Npcap לא מותקן, או שההתקנה שלו נכשלה. הרץ שוב את ההתקנה של Wireshark וסמן את Npcap, או התקן אותו לבד מ-npcap.com. אחרי ההתקנה צריך לסגור ולפתוח מחדש את Wireshark.

### התחלתי הסנפה ולא מופיעה אף שורה
בחרת ממשק שהמחשב לא משתמש בו (במחשב יש הרבה ממשקים וירטואליים). עצור, וחזור למסך הפתיחה: בחר את הממשק שהגרף הקטן ליד השם שלו זז. בדרך כלל זה Wi-Fi או Ethernet.

### הכנסתי מסנן והשורה נצבעה באדום
יש שגיאת תחביר. הסיבה הנפוצה: כתבת תחביר של מסנן הסנפה (`host 1.2.3.4`, ‏`port 80`) בשורת מסנן התצוגה. בתצוגה כותבים `ip.addr == 1.2.3.4` ו-`tcp.port == 80`. אם אתה לא בטוח איך קוראים לשדה, לחץ עליו קליק ימני בחלון הניתוח ← Apply as Filter ← Selected, ו-Wireshark יכתוב את המסנן בשבילך.

### אני לא רואה את התעבורה של השרת שלי שרץ על 127.0.0.1
תעבורה שהמחשב שולח לעצמו לא עוברת בכרטיס הרשת. הסנף על הממשק **Adapter for loopback traffic capture** (ראה `net-03.q11`).

### מה ההבדל בין pcap ל-pcapng?
שניהם קבצי הסנפה. ‏`pcapng` הוא הפורמט החדש, שבו Wireshark שומר כברירת מחדל, ויכול לשמור גם הערות ופרטים על הממשק. הספר מזכיר `pcap` כי הוא ישן יותר. ‏Wireshark פותח את שניהם.
