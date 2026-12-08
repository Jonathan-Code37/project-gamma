# net-10 · השכבה הפיזית (העשרה)

פרק 10 בספר (עמ׳ 326–352). פרק העשרה: הספר מסמן אותו כרשות. כל השכבות שלמדנו מניחות שאפשר להעביר **ביט** בין שני רכיבים, 0 או 1. השכבה הפיזית היא זו שבאמת מעבירה אותו: היא מחליטה איך 0 ו-1 נראים בכבל, באוויר או בסיב.

#### תווך וקידוד

- **תווך** (Medium) הוא החומר שדרכו עובר המידע: כבל נחושת, אוויר, סיב אופטי.
- **קידוד** (Encoding) הוא ההסכם מה מסמן 0 ומה מסמן 1. אור או חושך, זרם קצר או ארוך, תדר אחד או אחר.

קוד מורס הוא דוגמה טובה. יש בו שני סימנים, קו ונקודה, אבל הוא עובד רק אם מסכימים גם על **זמנים**: כמה זמן נמשכת נקודה, כמה קו, וכמה שקט יש בין אותיות. בלי זה אי אפשר להבדיל בין Q ל-MA (שאלות 3 ו-4).

| תווך | מה נושא את הביט | יתרון | חיסרון |
|---|---|---|---|
| ‏כבל נחושת | זרם חשמלי | זול, ומחבר כל בית | נחלש בדרך, וקולט הפרעות חשמליות |
| ‏אוויר | גל אלקטרומגנטי (רדיו, ‏WiFi, סלולר, מיקרוגל) | בלי כבלים בכלל | כולם חולקים אותו אוויר, והאות נחלש מהר |
| ‏סיב אופטי | אור | מהיר מאוד, ועובר עשרות קילומטרים בלי ממסר | יקר להניח, ודורש ציוד מיוחד בקצוות |

#### גלים

גל הוא הפרעה שחוזרת על עצמה ומתקדמת בתווך. יש לו ארבע תכונות:

- **אורך גל** (λ): המרחק שהגל עובר במחזור אחד.
- **זמן מחזור**: כמה זמן לוקח מחזור אחד.
- **תדר** (Frequency): כמה מחזורים בשנייה. נמדד בהרץ (Hz).
- **משרעת** (Amplitude): הגובה המקסימלי של הגל, כלומר העוצמה שלו.

גל אלקטרומגנטי נע במהירות האור, ולכן אורך הגל ותדר קשורים בנוסחה אחת: אורך הגל שווה למהירות האור חלקי התדר. כשהתדר עולה, הגל מתקצר (שאלה 5).

#### אפנון

**אפנון** (Modulation) הוא הדרך לשים מידע על **גל נושא**, גל חלק בתדר קבוע. ב-**AM** משנים את המשרעת של הגל הנושא לפי המידע, וב-**FM** את התדר שלו (שאלה 6). כשהמידע הוא ביטים, אפשר פשוט להחליף בין שני תדרים: אחד ל-0 ואחד ל-1. זה מה שעשה המודם הראשון (שאלה 9).

#### טלפון, מודם ו-ADSL

- **הטלפון אנלוגי.** המיקרופון הופך את גל הקול לזרם חשמלי באותה צורה, והרמקול בצד השני הופך אותו חזרה. אין שם ביטים בכלל.
- **המודם דיגיטלי.** השם בא מ-**Mo**dulator-**Dem**odulator. הוא הופך ביטים לצלילים שעוברים בקו טלפון, ובצד השני מפענח אותם חזרה.
- **‏ADSL** משתמש באותו זוג חוטים, אבל בתדרים גבוהים בהרבה מהקול. לכן אפשר לדבר בטלפון ולגלוש באותו זמן. הפילטר שבשקע מפריד ביניהם (שאלה 7).

**מהירות** של ערוץ נמדדת בביטים לשנייה (bps). היא תלויה בכמה פעמים בשנייה מחליפים את האות, ובכמה ביטים מעביר כל שינוי (שאלה 8).

#### אנלוגי, דיגיטלי ודגימה

אות **אנלוגי** יכול לקבל כל ערך בטווח, ואות **דיגיטלי** רק מספר סופי של ערכים. כדי לשמור קול בביטים מודדים את הגל הרבה פעמים בשנייה (**דגימה**), ומעגלים כל מדידה למספר שנכנס במספר קבוע של ביטים. ב-CD מודדים 44,100 פעמים בשנייה, ב-16 ביטים לכל מדידה (שאלות 11 ו-12).

#### כבל הרשת

- **‏CAT5**: כבל עם 4 זוגות חוטים, כל זוג מלופף על עצמו כדי להקטין הפרעות. ‏CAT5e ו-CAT6 נראים אותו דבר, אבל מבודדים טוב יותר.
- **‏RJ-45**: התקע שבקצה הכבל, עם 8 פינים.
- **‏10BASE-T**: התקן שמגדיר איך מעבירים ביטים בכבל הזה, ב-10 מגה-ביט לשנייה ובשני זוגות: אחד לשליחה ואחד לקבלה. הוא מקודד ביטים בקוד מנצ'סטר (שאלה 14).
- **‏Half Duplex** אומר שרק צד אחד מדבר בכל רגע, כמו במכשיר קשר. ב-**Full Duplex** שני הצדדים מדברים בבת אחת, כמו בטלפון (שאלה 13).
- **כבל מוצלב** (Crossover) מחבר את זוג השליחה של צד אחד לזוג הקבלה של השני. פעם היה צריך אותו כדי לחבר שני מחשבים ישירות. היום הכרטיסים מזהים את זה לבד (שאלה 15).

#### ‏WiFi (נספח א׳ בספר)

‏WiFi הוא שם המשפחה של תקני IEEE 802.11. הוא משדר בסביבות 2.4GHz או 5GHz. ‏5GHz מעביר יותר ביטים בשנייה, ו-2.4GHz מגיע רחוק יותר ועובר קירות טוב יותר (שאלה 17). ב-2.4GHz יש 14 ערוצים שחופפים זה לזה, וכל רשת בוחרת אחד (שאלה 16). כולם משדרים על אותו תדר, ולכן רק אחד יכול לשדר בכל רגע (שאלה 18).

#### תיקונים לספר

- **קו טלפון לא מעביר 50Hz עד 20KHz.** זה הטווח של השמיעה. רשת הטלפונים מעבירה בערך 300Hz עד 3400Hz, מספיק כדי להבין דיבור. בגלל זה מוזיקה בהמתנה בטלפון נשמעת עמומה.
- **החשבון של המהירויות לא מדויק.** מ-300bps ל-100Mbps זה פי 333 אלף בערך, לא פי מיליון. מ-56Kbps ל-100Mbps זה פי 1,800 בערך, לא פי 10,000 (שאלה 8).
- **‏ADSL לא מגיע ל-100Mbps.** הגרסה המהירה שלו, ADSL2+, מגיעה לכ-24Mbps. ‏100Mbps על אותו זוג חוטים זו טכנולוגיה מאוחרת יותר, VDSL, שבארץ ממשיכים לקרוא לה ADSL.
- **קובץ MP3 של 192kbps לא טוב יותר כי הוא דוגם יותר נקודות** (שאלה 12).

#### מה בדקנו בעצמנו

- **כרטיס הרשת שלנו מחובר ב-1Gbps, ‏Full Duplex.** ‏Windows מראה את זה ב-PowerShell, ומציע לבחור גם 10 או 100 מגה-ביט, ב-Half Duplex או ב-Full Duplex. ב-1Gbps יש רק Full Duplex (שאלה 13).
- **כרטיס ה-WiFi** תומך ב-802.11b, ‏g, ‏n, ‏a, ‏ac ו-ax, כלומר בכל התקנים שהספר מזכיר, ובשניים חדשים יותר.
- **המודם בשאלה 9 שומר קובץ קול**, `modem.wav`. אפשר לפתוח אותו ולשמוע איך נשמעו המודמים הראשונים.
- **כל שש התוכניות בפרק** רצו אצלנו, והפלט שלהן מופיע ליד כל שאלה.

## net-10.q01 · mcq · 1
מה התפקיד של השכבה הפיזית?

- [ ] לבחור את הדרך של חבילה בין רשתות
- [ ] להעביר מסגרת בין שתי ישויות שמחוברות ישירות
- [x] להעביר ביט בודד בין שני רכיבים, על גבי תווך
- [ ] לוודא שהמידע הגיע בלי שגיאות, ולבקש אותו שוב אם לא

### הסבר
זו השכבה הראשונה, הכי נמוכה. היא לא יודעת מה זו מסגרת או כתובת. היא רק מחליטה איך 0 ו-1 עוברים בכבל, באוויר או בסיב. בחירת דרך היא של שכבת הרשת (פרק 7), ומסגרות הן של שכבת הקו (פרק 8). בקשה חוזרת של מידע שלא הגיע היא של TCP, בשכבת התעבורה (פרק 6).

## net-10.q02 · mcq · 1
מה מהבאים **אינו** תווך?

- [ ] כבל נחושת
- [ ] אוויר
- [ ] סיב אופטי
- [x] פרוטוקול Ethernet

### הסבר
תווך הוא **חומר**, משהו מוחשי שהמידע עובר דרכו. ‏Ethernet הוא אוסף של כללים. הוא אומר איך נראית מסגרת, ואיך מעבירים ביטים בכבל. אותו Ethernet יכול לעבור בכבל נחושת או בסיב אופטי. גם ריק (ואקום) הוא תווך: גלים אלקטרומגנטיים עוברים בו, וכך מתקשרים עם לוויינים.

## net-10.q03 · mcq · 2
(עמ׳ 330 בספר.) ב-Morse האות Q היא `--.-`, ו-M ו-A הן `--` ו-`.-`. איך מי שמקבל את ההבהובים יודע אם נשלחה Q או MA?

- [ ] ‏Q נשלחת באור חזק יותר
- [x] בין שתי אותיות יש שקט ארוך יותר מאשר בין הסימנים שבתוך אות
- [ ] אי אפשר לדעת, ולכן לא משתמשים ב-Q
- [ ] אחרי כל אות שולחים נקודה נוספת

### הסבר
במורס מסכימים על **זמנים**, ולא רק על סימנים. נקודה היא יחידת זמן אחת של אור, וקו הוא שלוש. בין סימנים באותה אות יש יחידת שקט אחת, בין אותיות שלוש, ובין מילים שבע. ב-Q כל השקטים קצרים. ב-MA יש שקט ארוך אחד, אחרי ה-M. שאלה 4 בונה את זה בקוד.

זה רעיון שחוזר בכל השכבה הפיזית: המקבל חייב לדעת **מתי** כל ביט מתחיל. בכבל רשת זה התפקיד של קוד מנצ'סטר (שאלה 14).

## net-10.q04 · code · 2
**מורס עם זמנים.** כתוב את `encode(text)`, שהופכת טקסט לציר זמן: `=` הוא יחידת זמן של אור, ו-`.` יחידת זמן של חושך. נקודה היא `=` וקו הוא `===`. בין סימנים באותה אות יש `.`, בין אותיות `...`, ובין מילים `.......`. כתוב גם את `decode(timeline)`, שעושה את ההפך.

### קוד התחלה
```python title=morse.py
MORSE = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.", "G": "--.",
    "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..", "M": "--", "N": "-.",
    "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.", "S": "...", "T": "-", "U": "..-",
    "V": "...-", "W": ".--", "X": "-..-", "Y": "-.--", "Z": "--..",
}
FROM_CODE = {code: letter for letter, code in MORSE.items()}

ON = {".": "=", "-": "==="}          # a dot is 1 unit of light, a dash is 3
SYMBOL_GAP, LETTER_GAP, WORD_GAP = ".", "...", "......."


def encode(text):
    """Text -> a timeline: '=' is one unit of light, '.' is one unit of darkness."""
    # TODO: symbols joined by SYMBOL_GAP, letters by LETTER_GAP, words by WORD_GAP
    pass


def decode(timeline):
    # TODO: split by WORD_GAP, then LETTER_GAP, then SYMBOL_GAP
    pass


for text in ["Q", "MA"]:
    print(f"{text:<3} {encode(text)}")
print("dots and dashes only:", "".join(MORSE[c] for c in "Q"), "".join(MORSE[c] for c in "MA"))
sos = encode("SOS")
print(f"SOS {sos}  ({len(sos)} units)")
print("round trip:", decode(encode("hello world")))
```

### רמז
‏`join` עובד שלוש פעמים, מבפנים החוצה. אות אחת: `SYMBOL_GAP.join(ON[s] for s in MORSE[ch])`. את האותיות של מילה מחברים ב-`LETTER_GAP`, ואת המילים ב-`WORD_GAP`.

### רמז
ב-`decode` מפצלים בסדר ההפוך: קודם לפי `WORD_GAP`, הארוך ביותר. אם תפצל קודם לפי `.`, כל השקטים ייראו אותו דבר. סימן שהוא `=` הוא נקודה, וכל סימן אחר הוא קו.

### פתרון
```python title=morse.py
MORSE = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.", "G": "--.",
    "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..", "M": "--", "N": "-.",
    "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.", "S": "...", "T": "-", "U": "..-",
    "V": "...-", "W": ".--", "X": "-..-", "Y": "-.--", "Z": "--..",
}
FROM_CODE = {code: letter for letter, code in MORSE.items()}

ON = {".": "=", "-": "==="}          # a dot is 1 unit of light, a dash is 3
SYMBOL_GAP, LETTER_GAP, WORD_GAP = ".", "...", "......."


def encode(text):
    """Text -> a timeline: '=' is one unit of light, '.' is one unit of darkness."""
    words = []
    for word in text.upper().split():
        letters = [SYMBOL_GAP.join(ON[s] for s in MORSE[ch]) for ch in word]
        words.append(LETTER_GAP.join(letters))
    return WORD_GAP.join(words)


def decode(timeline):
    words = []
    for word in timeline.split(WORD_GAP):
        letters = []
        for letter in word.split(LETTER_GAP):
            code = "".join("." if flash == "=" else "-" for flash in letter.split(SYMBOL_GAP))
            letters.append(FROM_CODE[code])
        words.append("".join(letters))
    return " ".join(words)


for text in ["Q", "MA"]:
    print(f"{text:<3} {encode(text)}")
print("dots and dashes only:", "".join(MORSE[c] for c in "Q"), "".join(MORSE[c] for c in "MA"))
sos = encode("SOS")
print(f"SOS {sos}  ({len(sos)} units)")
print("round trip:", decode(encode("hello world")))
```

### פלט צפוי
```text
Q   ===.===.=.===
MA  ===.===...=.===
dots and dashes only: --.- --.-
SOS =.=.=...===.===.===...=.=.=  (27 units)
round trip: HELLO WORLD
```

### הסבר
- **ההבדל היחיד בין Q ל-MA** הוא שתי יחידות חושך: `.` מול `...` אחרי הקו השני. בלי הזמנים, שתיהן `--.-`.
- **הפיצול חייב להתחיל מהשקט הארוך.** ‏`"......."` מכיל בתוכו `"..."`, ולכן אם מפצלים קודם לפי אותיות, המילים נשברות לחתיכות לא נכונות.
- **‏SOS נמשך 27 יחידות.** הוא נבחר לאות מצוקה כי קל לזהות אותו: שלוש קצרות, שלוש ארוכות, שלוש קצרות.
- **‏`FROM_CODE`** בנוי מ-`MORSE` בהפיכה של מפתח וערך. זה עובד כי אין שתי אותיות עם אותו קוד.

## net-10.q05 · code · 1
**אורך גל.** גל אלקטרומגנטי נע במהירות האור, ולכן אורך הגל שווה למהירות האור חלקי התדר. כתוב את `wavelength(freq)` ואת `frequency(length)`, והדפס טבלה של גלים מוכרים.

### קוד התחלה
```python title=wavelength.py
C = 299_792_458          # speed of light in vacuum, meters per second


def wavelength(freq):
    # TODO: meters, from Hz
    pass


def frequency(length):
    # TODO: Hz, from meters
    pass


def show_length(m):
    for unit, size in [("km", 1e3), ("m", 1), ("cm", 1e-2), ("mm", 1e-3), ("nm", 1e-9)]:
        if m >= size:
            return f"{m / size:.3g} {unit}"
    return f"{m:.3g} m"


def show_freq(hz):
    for unit, size in [("THz", 1e12), ("GHz", 1e9), ("MHz", 1e6), ("kHz", 1e3)]:
        if hz >= size:
            return f"{hz / size:.3g} {unit}"
    return f"{hz:.3g} Hz"


WAVES = [("AM radio", 1e6), ("FM radio", 100e6), ("microwave, low end", 1e9),
         ("WiFi 2.4 GHz", 2.4e9), ("WiFi 5 GHz", 5e9), ("microwave, high end", 30e9)]
for name, f in WAVES:
    print(f"{name:<20} {show_freq(f):>9} -> wavelength {show_length(wavelength(f))}")

for name, length in [("TV remote (infrared)", 940e-9), ("red light", 700e-9), ("violet light", 400e-9)]:
    print(f"{name:<20} {show_length(length):>9} -> frequency {show_freq(frequency(length))}")
```

### רמז
שתי הפונקציות הן חילוק אחד: `C / freq` ו-`C / length`. אותה נוסחה בשני הכיוונים.

### פתרון
```python title=wavelength.py
C = 299_792_458          # speed of light in vacuum, meters per second


def wavelength(freq):
    return C / freq


def frequency(length):
    return C / length


def show_length(m):
    for unit, size in [("km", 1e3), ("m", 1), ("cm", 1e-2), ("mm", 1e-3), ("nm", 1e-9)]:
        if m >= size:
            return f"{m / size:.3g} {unit}"
    return f"{m:.3g} m"


def show_freq(hz):
    for unit, size in [("THz", 1e12), ("GHz", 1e9), ("MHz", 1e6), ("kHz", 1e3)]:
        if hz >= size:
            return f"{hz / size:.3g} {unit}"
    return f"{hz:.3g} Hz"


WAVES = [("AM radio", 1e6), ("FM radio", 100e6), ("microwave, low end", 1e9),
         ("WiFi 2.4 GHz", 2.4e9), ("WiFi 5 GHz", 5e9), ("microwave, high end", 30e9)]
for name, f in WAVES:
    print(f"{name:<20} {show_freq(f):>9} -> wavelength {show_length(wavelength(f))}")

for name, length in [("TV remote (infrared)", 940e-9), ("red light", 700e-9), ("violet light", 400e-9)]:
    print(f"{name:<20} {show_length(length):>9} -> frequency {show_freq(frequency(length))}")
```

### פלט צפוי
```text
AM radio                 1 MHz -> wavelength 300 m
FM radio               100 MHz -> wavelength 3 m
microwave, low end       1 GHz -> wavelength 30 cm
WiFi 2.4 GHz           2.4 GHz -> wavelength 12.5 cm
WiFi 5 GHz               5 GHz -> wavelength 6 cm
microwave, high end     30 GHz -> wavelength 9.99 mm
TV remote (infrared)    940 nm -> frequency 319 THz
red light               700 nm -> frequency 428 THz
violet light            400 nm -> frequency 749 THz
```

### הסבר
- **הספר אומר שאורכי הגל של מיקרוגל נמדדים בסנטימטרים.** החישוב מסכים: מ-30 ס"מ ב-1GHz ועד בערך סנטימטר אחד ב-30GHz.
- **‏9.99 ולא 10 מ"מ**, כי מהירות האור קצת פחות מ-300 אלף קילומטר בשנייה. ‏`:.3g` מציג שלוש ספרות משמעותיות, ולכן זה נראה.
- **אנטנה טובה היא בערך באורך של חצי גל או רבע גל.** לכן אנטנת WiFi היא כמה סנטימטרים, ואנטנה של תחנת AM היא תורן בגובה עשרות מטרים.
- **‏`show_length`** עוברת על היחידות מהגדולה לקטנה, ומחזירה את הראשונה שהערך גדול ממנה. ככה 0.125 מטר יוצא 12.5 ס"מ.

## net-10.q06 · mcq · 2
ב-FM (‏Frequency Modulation), מה משתנה בגל הנושא לפי המידע?

- [ ] המשרעת שלו
- [x] התדר שלו
- [ ] המהירות שבה הוא נע
- [ ] הכיוון שבו הוא משודר

### הסבר
ב-FM המשרעת קבועה, והתדר זז קצת למעלה ולמטה סביב התדר של התחנה. ב-AM זה הפוך: התדר קבוע, והמשרעת משתנה. רעש חשמלי משנה בעיקר משרעת, ולכן FM נשמע נקי יותר.

המהירות של גל אלקטרומגנטי באוויר קבועה, מהירות האור, ואי אפשר לשנות אותה. המודם בשאלה 9 עושה גרסה דיגיטלית של FM: שני תדרים בלבד, אחד ל-0 ואחד ל-1.

## net-10.q07 · mcq · 2
למה מחברים פילטר לשקע הטלפון כשיש מודם ADSL באותו קו?

- [ ] כדי להצפין את שיחות הטלפון
- [x] כי השיחה והאינטרנט עוברים באותו קו בתדרים שונים, והפילטר מונע מהם להפריע זה לזה
- [ ] כדי להכפיל את מהירות האינטרנט
- [ ] כי המודם מקבל חשמל מהפילטר

### הסבר
כל השקעים בבית מחוברים לאותו מעגל חשמלי, ולכן כל מה שמכשיר אחד מכניס לקו מגיע לכל השאר. הקול עובר בתדרים נמוכים, עד בערך 4KHz. ‏ADSL שולח את הנתונים בתדרים גבוהים בהרבה, מעל 25KHz ועד בערך 1MHz או יותר.

הפילטר שליד הטלפון מעביר לטלפון רק את התדרים הנמוכים. בלעדיו, הטלפון עלול להכניס לקו תדרים גבוהים שמפריעים לסנכרון של המודם, וזה בדיוק מה שהספר מתאר. הספר כותב שהטלפון מעביר 50Hz עד 20KHz, אבל רשת הטלפונים מעבירה רק עד בערך 3400Hz.

## net-10.q08 · theory · 2
(עמ׳ 337 עד 339 בספר.) המודם הראשון החליף תדר 300 פעמים בשנייה, ושלח ביט אחד בכל פעם.

**1.** מה המהירות שלו בביטים לשנייה?

**2.** משתמשים ב-4 תדרים במקום 2, באותו קצב של 300 החלפות בשנייה. מה המהירות עכשיו? ומה עם 16 תדרים?

**3.** הספר כותב שמ-300bps ל-100Mbps זה "שיפור של פי מיליון", ושמודם ADSL של 100Mbps מהיר פי 10,000 ממודם של 56Kbps. בדוק את שני החשבונות.

### פתרון
**1.** ‏**300bps.** ‏300 החלפות בשנייה, ביט אחד בכל החלפה.

**2.** עם 4 תדרים, כל תדר מסמן **שני ביטים**: `00`, ‏`01`, ‏`10` או `11`. זה **600bps**. עם 16 תדרים כל תדר מסמן 4 ביטים, כי 2 בחזקת 4 הוא 16. זה **1200bps**.

**3.** שני החשבונות לא מדויקים:

| השוואה | מה הספר כותב | החשבון |
|---|---|---|
| ‏300bps מול 100Mbps | פי מיליון | ‏100,000,000 חלקי 300, פי 333 אלף בערך |
| ‏56Kbps מול 100Mbps | פי 10,000 | ‏100,000,000 חלקי 56,000, פי 1,800 בערך |

### הסבר
- **שני מספרים שונים.** **‏Baud** הוא כמה פעמים בשנייה האות משתנה. ‏**bps** הוא כמה ביטים עוברים בשנייה. המהירות היא Baud כפול מספר הביטים שכל שינוי מעביר.
- **כל ביט נוסף מכפיל את מספר התדרים.** כדי להעביר 3 ביטים בכל שינוי צריך 8 תדרים, ו-4 ביטים דורשים 16. תדרים צפופים קשה יותר להבדיל ביניהם כשיש רעש, ולכן אי אפשר להוסיף בלי סוף.
- **הספר צודק בכיוון.** השיפור עצום גם אם הוא "רק" פי 333 אלף. ובכל מקרה, ‏ADSL מגיע לכ-24Mbps לכל היותר. מהירויות של 100Mbps על חוטי טלפון הן כבר VDSL.

## net-10.q09 · code · 3
**מודם בפייתון.** (עמ׳ 337 בספר.) המודם הראשון שלח 0 בתדר של 1070Hz, ו-1 בתדר של 1270Hz. נבנה מודם כזה: הודעה הופכת לביטים, הביטים הופכים לצליל, והצליל הופך חזרה לביטים.

כתוב את `modulate(bits)`, שמחזירה רשימה של דגימות, ואת `demodulate(samples)`, שמחזירה את הביטים. בדוק כמה ביטים יוצאים לא נכון כשמוסיפים רעש.

### קוד התחלה
```python title=fsk_modem.py
import math
import random
import struct
import wave

RATE = 48000                 # samples per second
BAUD = 300                   # bits per second, like the first modems
PER_BIT = RATE // BAUD       # 160 samples for every bit
FREQ = {"0": 1070, "1": 1270}


def text_to_bits(text):
    return "".join(f"{byte:08b}" for byte in text.encode("ascii"))


def bits_to_text(bits):
    chars = [int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)]
    return "".join(chr(c) if 32 <= c < 127 else "?" for c in chars)


def modulate(bits):
    # TODO: PER_BIT samples of a sine wave for every bit, at FREQ[bit]
    pass


def power(chunk, freq):
    """How much of freq is in chunk: compare it with a sine and a cosine of freq."""
    s = sum(x * math.sin(2 * math.pi * freq * n / RATE) for n, x in enumerate(chunk))
    c = sum(x * math.cos(2 * math.pi * freq * n / RATE) for n, x in enumerate(chunk))
    return s * s + c * c


def demodulate(samples):
    # TODO: for every chunk of PER_BIT samples, which of the two frequencies is stronger?
    pass


def save_wav(path, samples):
    with wave.open(path, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(b"".join(struct.pack("<h", int(x * 20000)) for x in samples))


message = "Hello, modem!"
bits = text_to_bits(message)
signal = modulate(bits)
save_wav("modem.wav", signal)
print(f"{len(bits)} bits -> {len(signal)} samples, {len(signal) / RATE:.2f} s of sound")

rng = random.Random(10)
for noise in [0, 1, 2, 3]:
    noisy = [x + rng.gauss(0, noise) for x in signal]
    got = demodulate(noisy)
    errors = sum(a != b for a, b in zip(bits, got))
    print(f"noise {noise}: {errors:>2} wrong bits -> \"{bits_to_text(got)}\"")
```

### רמז
ב-`modulate`, החזק משתנה `phase` שמתחיל מ-0. כל דגימה היא `math.sin(phase)`, ואחריה `phase` גדל ב-`2 * math.pi * FREQ[bit] / RATE`. אם תתחיל כל ביט מ-0 מחדש, יהיו בגל קפיצות.

### רמז
ב-`demodulate`, עוברים בקפיצות של `PER_BIT`: `range(0, len(samples), PER_BIT)`. לכל חתיכה משווים את `power(chunk, 1270)` מול `power(chunk, 1070)`.

### פתרון
```python title=fsk_modem.py
import math
import random
import struct
import wave

RATE = 48000                 # samples per second
BAUD = 300                   # bits per second, like the first modems
PER_BIT = RATE // BAUD       # 160 samples for every bit
FREQ = {"0": 1070, "1": 1270}


def text_to_bits(text):
    return "".join(f"{byte:08b}" for byte in text.encode("ascii"))


def bits_to_text(bits):
    chars = [int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)]
    return "".join(chr(c) if 32 <= c < 127 else "?" for c in chars)


def modulate(bits):
    """Every bit becomes PER_BIT samples of a sine wave at its frequency.
    The phase carries on from bit to bit, so the wave has no jumps."""
    samples, phase = [], 0.0
    for bit in bits:
        step = 2 * math.pi * FREQ[bit] / RATE
        for _ in range(PER_BIT):
            samples.append(math.sin(phase))
            phase += step
    return samples


def power(chunk, freq):
    """How much of freq is in chunk: compare it with a sine and a cosine of freq."""
    s = sum(x * math.sin(2 * math.pi * freq * n / RATE) for n, x in enumerate(chunk))
    c = sum(x * math.cos(2 * math.pi * freq * n / RATE) for n, x in enumerate(chunk))
    return s * s + c * c


def demodulate(samples):
    bits = ""
    for start in range(0, len(samples), PER_BIT):
        chunk = samples[start:start + PER_BIT]
        bits += "1" if power(chunk, FREQ["1"]) > power(chunk, FREQ["0"]) else "0"
    return bits


def save_wav(path, samples):
    with wave.open(path, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(b"".join(struct.pack("<h", int(x * 20000)) for x in samples))


message = "Hello, modem!"
bits = text_to_bits(message)
signal = modulate(bits)
save_wav("modem.wav", signal)
print(f"{len(bits)} bits -> {len(signal)} samples, {len(signal) / RATE:.2f} s of sound")

rng = random.Random(10)
for noise in [0, 1, 2, 3]:
    noisy = [x + rng.gauss(0, noise) for x in signal]
    got = demodulate(noisy)
    errors = sum(a != b for a, b in zip(bits, got))
    print(f"noise {noise}: {errors:>2} wrong bits -> \"{bits_to_text(got)}\"")
```

### פלט צפוי
```text
104 bits -> 16640 samples, 0.35 s of sound
noise 0:  0 wrong bits -> "Hello, modem!"
noise 1:  0 wrong bits -> "Hello, modem!"
noise 2:  2 wrong bits -> "Hello, modee "
noise 3:  5 wrong bits -> "Hello,!m~dcm!"
```

### הסבר
- **‏`power` משווה את החתיכה לגל של תדר מסוים.** כשהתדרים מתאימים, המכפלות יוצאות חיוביות ברוב המקומות והסכום גדול. כשהם לא מתאימים, החיובי והשלילי מבטלים זה את זה. סינוס וקוסינוס יחד דואגים שזה יעבוד גם כשהגל לא מתחיל בדיוק מ-0.
- **הרעש חזק יותר מהאות, ובכל זאת כמעט הכל עובר.** ברעש 1, גודל הרעש זהה לגודל הגל, ואף ביט לא יצא לא נכון. כל ביט נמשך 160 דגימות, והרעש האקראי מתבטל כשסוכמים את כולן. מודמים אמיתיים הוסיפו גם קודים לתיקון שגיאות, כמו שהספר כותב בעמ׳ 338.
- **‏`modem.wav`** הוא הצליל עצמו. פתח אותו ותשמע שני צפצופים שמתחלפים מהר. ככה נשמע אינטרנט בשנות ה-80.
- **הצד השני של השיחה** השתמש בתדרים אחרים, כדי ששני המודמים לא יפריעו זה לזה. הספר כותב 2070Hz ו-2270Hz. בתקן המקורי, Bell 103, אלה 2025Hz ו-2225Hz.

## net-10.q10 · mcq · 2
(עמ׳ 338 בספר.) מודמים מהירים השתמשו ב**ביטול הד**: כל מודם מסנן מהקו את מה שהוא עצמו שלח. מה זה איפשר?

- [ ] לשמוע את הצד השני גם בלי רמקול
- [x] ששני הצדדים ישתמשו באותם תדרים בבת אחת, וכך יהיו לכל צד יותר תדרים
- [ ] לשלוח את אותו ביט פעמיים, כדי לגלות שגיאות
- [ ] לחבר כמה טלפונים לאותו קו

### הסבר
בלי ביטול הד, כל צד חייב תדרים משלו, כמו במודם הראשון: 1070Hz ו-1270Hz לצד אחד, ושני תדרים אחרים לצד השני. אחרת המודם שומע את עצמו, ולא יודע מה הגיע מהצד השני. כשהוא יודע בדיוק מה הוא שלח, הוא יכול להחסיר את זה ממה שהוא שומע. אז שני הצדדים יכולים להשתמש בכל התדרים.

אותו רעיון עובד היום בכבל הרשת שלך. ב-1Gbps כל אחד מארבעת הזוגות שולח ומקבל בבת אחת, וכל כרטיס מחסיר את מה שהוא עצמו שלח (שאלה 13).

## net-10.q11 · code · 3
**דגימה.** (עמ׳ 340 בספר.) כדי לשמור קול בביטים, מודדים את הגל הרבה פעמים בשנייה, ומעגלים כל מדידה למספר שלם. כתוב את `sample(freq, rate, count)` ואת `quantize(x, bits)`, ובדוק שלושה דברים: כמה ביטים CD צריך, כמה דיוק מאבדים בעיגול, ומה קורה כשדוגמים לאט מדי.

### קוד התחלה
```python title=sampling.py
import math


def sample(freq, rate, count):
    # TODO: count measurements of a sine wave of freq Hz, rate times a second
    pass


def quantize(x, bits):
    # TODO: a value between -1 and 1 -> a whole number between -top and top
    pass


def show(values):
    return " ".join(f"{v:+.2f}" for v in values).replace("-0.00", "+0.00")


# 1. how many bits a CD needs
rate, bits, channels = 44100, 16, 2
cd = rate * bits * channels
print(f"CD: {rate} samples/s x {bits} bits x {channels} channels = {cd:,} bits/s")
print(f"one minute of CD = {cd * 60 / 8 / 1e6:.1f} MB, an MP3 of 128 kbps is {cd / 128000:.0f} times smaller")

# 2. rounding every sample costs a little accuracy
wave = sample(1000, 44100, 441)
for b in [4, 8, 16]:
    top = 2 ** (b - 1) - 1
    worst = max(abs(x - quantize(x, b) / top) for x in wave)
    print(f"{b:>2} bits per sample: {2 ** b:>5} levels, worst error {worst:.6f}")

# 3. sampling too slowly: a 5000 Hz tone measured 8000 times a second
high, low = sample(5000, 8000, 8), sample(3000, 8000, 8)
print("5000 Hz at 8000/s:", show(high))
print("3000 Hz at 8000/s:", show(low))
print("the same numbers with the opposite sign:", all(abs(a + b) < 1e-9 for a, b in zip(high, low)))
```

### רמז
המדידה ה-n נלקחת בזמן `n / rate` שניות. בזמן הזה הגל שווה ל-`math.sin(2 * math.pi * freq * t)`.

### רמז
עם `bits` ביטים, המספר הכי גדול עם סימן הוא `2 ** (bits - 1) - 1`. ב-16 ביטים זה 32767. כופלים את הערך בו ומעגלים עם `round`.

### פתרון
```python title=sampling.py
import math


def sample(freq, rate, count):
    """Measure a sine wave of freq Hz, rate times a second."""
    return [math.sin(2 * math.pi * freq * n / rate) for n in range(count)]


def quantize(x, bits):
    """Round a value between -1 and 1 to a whole number that fits in bits."""
    top = 2 ** (bits - 1) - 1
    return round(x * top)


def show(values):
    return " ".join(f"{v:+.2f}" for v in values).replace("-0.00", "+0.00")


# 1. how many bits a CD needs
rate, bits, channels = 44100, 16, 2
cd = rate * bits * channels
print(f"CD: {rate} samples/s x {bits} bits x {channels} channels = {cd:,} bits/s")
print(f"one minute of CD = {cd * 60 / 8 / 1e6:.1f} MB, an MP3 of 128 kbps is {cd / 128000:.0f} times smaller")

# 2. rounding every sample costs a little accuracy
wave = sample(1000, 44100, 441)
for b in [4, 8, 16]:
    top = 2 ** (b - 1) - 1
    worst = max(abs(x - quantize(x, b) / top) for x in wave)
    print(f"{b:>2} bits per sample: {2 ** b:>5} levels, worst error {worst:.6f}")

# 3. sampling too slowly: a 5000 Hz tone measured 8000 times a second
high, low = sample(5000, 8000, 8), sample(3000, 8000, 8)
print("5000 Hz at 8000/s:", show(high))
print("3000 Hz at 8000/s:", show(low))
print("the same numbers with the opposite sign:", all(abs(a + b) < 1e-9 for a, b in zip(high, low)))
```

### פלט צפוי
```text
CD: 44100 samples/s x 16 bits x 2 channels = 1,411,200 bits/s
one minute of CD = 10.6 MB, an MP3 of 128 kbps is 11 times smaller
 4 bits per sample:    16 levels, worst error 0.071359
 8 bits per sample:   256 levels, worst error 0.003927
16 bits per sample: 65536 levels, worst error 0.000015
5000 Hz at 8000/s: +0.00 -0.71 +1.00 -0.71 +0.00 +0.71 -1.00 +0.71
3000 Hz at 8000/s: +0.00 +0.71 -1.00 +0.71 +0.00 -0.71 +1.00 -0.71
the same numbers with the opposite sign: True
```

### הסבר
- **כל ביט נוסף מכפיל את מספר הרמות, ומחלק את השגיאה בחצי.** השגיאה הכי גדולה היא חצי מהמרחק בין שתי רמות. ב-16 ביטים זה פחות מאלפית אחוז, ואף אוזן לא שומעת את זה.
- **דגימה לאט מדי מבלבלת בין תדרים.** טון של 5000Hz שנמדד 8000 פעמים בשנייה נותן בדיוק את המדידות של טון של 3000Hz, הפוך. מי שמנגן את המדידות ישמע 3000Hz. זה נקרא **Aliasing**.
- **הכלל: צריך לדגום יותר מפי 2 מהתדר הכי גבוה** (משפט הדגימה של Nyquist). 8000 פעמים בשנייה מספיק רק לתדרים עד 4000Hz. האוזן שומעת עד 20KHz בערך, ולכן ב-CD דוגמים 44,100 פעמים, קצת יותר מפי 2.
- **8000 דגימות בשנייה זה בדיוק מה שהטלפון הדיגיטלי משתמש בו.** הוא צריך רק עד 3400Hz בערך, כמו שראינו בשאלה 7.

## net-10.q12 · mcq · 2
(עמ׳ 340 בספר.) שני קבצי MP3 של אותו שיר, שניהם בנויים מ-44,100 דגימות בשנייה. אחד של 192kbps ואחד של 128kbps. למה הראשון נשמע טוב יותר?

- [ ] כי הוא דוגם את הגל ביותר נקודות בשנייה
- [x] כי הדחיסה זרקה ממנו פחות פרטים
- [ ] כי כל דגימה בו היא של 192 ביטים
- [ ] הוא לא נשמע טוב יותר, ההבדל רק בגודל הקובץ

### הסבר
**הספר כותב שהקובץ של 192kbps מעביר יותר נקודות של הגל. זה לא מדויק.** שני הקבצים בנויים מאותן 44,100 דגימות בשנייה. ה-kbps הוא הגודל של הקובץ **אחרי דחיסה**: כמה ביטים נשארו לכל שנייה של שיר.

CD צריך 1,411,200 ביטים לשנייה (שאלה 11). כדי להגיע ל-128 אלף, ‏MP3 זורק פרטים שהאוזן כמעט לא שומעת, למשל צליל שקט שמגיע מיד אחרי צליל חזק. ב-192kbps הוא חייב לזרוק פחות, ולכן נשאר יותר מהמקור. ההבדל קיים, אבל רוב האנשים לא שומעים אותו באוזניות רגילות.

## net-10.q13 · theory · 2
**מה הכבל שלך עושה?** הרצנו אצלנו ב-PowerShell:

```shell
Get-NetAdapter -Name Ethernet | Format-List Name, InterfaceDescription, LinkSpeed, FullDuplex
(Get-NetAdapterAdvancedProperty -Name Ethernet -DisplayName "Speed & Duplex").ValidDisplayValues
```

```text
Name                 : Ethernet
InterfaceDescription : Realtek PCIe GbE Family Controller
LinkSpeed            : 1 Gbps
FullDuplex           : True

Auto Negotiation
10 Mbps Half Duplex
10 Mbps Full Duplex
100 Mbps Half Duplex
100 Mbps Full Duplex
1.0 Gbps Full Duplex
```

**1.** באיזו מהירות הכרטיס עובד, והאם שני הצדדים יכולים לשדר בבת אחת?

**2.** מה אומר Auto Negotiation?

**3.** ‏10BASE-T משתמש בשני זוגות מתוך הארבעה שבכבל (עמ׳ 345 בספר). למה אין ברשימה `1.0 Gbps Half Duplex`?

### פתרון
**1.** ‏**1Gbps, ‏Full Duplex.** כלומר 1000 מגה-ביט לשנייה, פי 100 מ-10BASE-T. שני הצדדים, הכרטיס וה-Switch בקופסה, שולחים ומקבלים באותו זמן.

**2.** כשמחברים את הכבל, שני הצדדים שולחים זה לזה אילו מהירויות הם יודעים, ובוחרים את הכי טובה ששניהם תומכים בה. אצלנו זו 1Gbps. אם הכבל ישן או פגום, הם יכולים להסתפק ב-100Mbps. אפשר גם לקבע מהירות ביד מהרשימה.

**3.** ב-1Gbps (התקן נקרא 1000BASE-T) **כל ארבעת הזוגות** שולחים ומקבלים בבת אחת. אין זוג לשליחה וזוג לקבלה. כל צד מחסיר מהקו את מה שהוא עצמו שלח, אותו ביטול הד מהמודמים (שאלה 10). ‏Full Duplex הוא חלק מהשיטה עצמה. התקן מתיר Half Duplex על הנייר, אבל כמעט אף כרטיס לא מממש אותו, וגם בכרטיס שלנו אין אפשרות כזו.

### הסבר
- **‏Half Duplex נשאר ברשימה בגלל ציוד ישן.** ‏Hub, למשל, הוא ערוץ משותף, ולכן כל מי שמחובר אליו חייב לעבוד ב-Half Duplex ולהתמודד עם התנגשויות (פרק 9, שאלה 6).
- **הכבל צריך להתאים.** ‏1Gbps דורש את כל ארבעת הזוגות, ולכן כבל CAT5e לפחות. כבל שחוטים בו רק שני זוגות יעבוד, אבל רק ב-100Mbps.
- **יש ברשימה של `Get-NetAdapterAdvancedProperty` עוד דברים מעניינים.** למשל Checksum Offload: הכרטיס מחשב בעצמו את ה-Checksum של IP, ‏TCP ו-UDP, ולא המעבד. לכן Wireshark יכול להראות Checksum לא נכון בחבילות שהמחשב שלנו שולח. הוא רואה אותן לפני שהכרטיס חישב אותו.

## net-10.q14 · code · 2
**קוד מנצ'סטר.** (עמ׳ 345 בספר, הערה 85.) הדרך הפשוטה לשלוח ביטים בכבל היא מתח גבוה ל-1 ומתח נמוך ל-0, לאורך כל הביט. זה נקרא NRZ. ב-**מנצ'סטר**, שבו משתמש 10BASE-T, באמצע כל ביט המתח מתחלף: 0 הוא מגבוה לנמוך, ו-1 מנמוך לגבוה.

כל ביט מצויר כשני חצאים, `H` (גבוה) או `L` (נמוך). כתוב את `manchester(bits)` ואת `decode_manchester(signal)`. השווה כמה פעמים האות משתנה בכל שיטה, כשיש רצף ארוך של אפסים.

### קוד התחלה
```python title=manchester.py
def nrz(bits):
    """The simple way: high voltage for 1, low for 0, for the whole bit.
    Every bit is two half-slots, so both methods are drawn at the same scale."""
    return "".join("HH" if b == "1" else "LL" for b in bits)


def manchester(bits):
    # TODO: 0 = "HL", 1 = "LH"
    pass


def decode_manchester(signal):
    # TODO: read two half-slots at a time; anything other than "LH" or "HL" is "!"
    pass


def changes(signal):
    return sum(a != b for a, b in zip(signal, signal[1:]))


def longest_flat(signal):
    """The longest stretch with no change, in half-slots."""
    best = run = 1
    for a, b in zip(signal, signal[1:]):
        run = run + 1 if a == b else 1
        best = max(best, run)
    return best


bits = "1011" + "0" * 12 + "1"
for name, signal in [("NRZ", nrz(bits)), ("Manchester", manchester(bits))]:
    print(f"{name:<10} {signal}")
    print(f"{'':<10} changes {changes(signal)}, longest flat part {longest_flat(signal)} half-slots")

signal = manchester(bits)
print("decoded:", decode_manchester(signal), decode_manchester(signal) == bits)
broken = signal[:9] + ("L" if signal[9] == "H" else "H") + signal[10:]
print("one half-slot flipped:", decode_manchester(broken))
```

### רמז
‏`manchester` כמעט זהה ל-`nrz`, רק עם זוגות אחרים.

### רמז
ב-`decode_manchester` עוברים בקפיצות של 2. מילון עושה את התרגום: `{"LH": "1", "HL": "0"}.get(pair, "!")`. ‏`get` מחזיר את `"!"` כשהזוג לא במילון.

### פתרון
```python title=manchester.py
def nrz(bits):
    """The simple way: high voltage for 1, low for 0, for the whole bit.
    Every bit is two half-slots, so both methods are drawn at the same scale."""
    return "".join("HH" if b == "1" else "LL" for b in bits)


def manchester(bits):
    """10BASE-T: every bit changes in the middle. 0 = high to low, 1 = low to high."""
    return "".join("LH" if b == "1" else "HL" for b in bits)


def decode_manchester(signal):
    bits = ""
    for i in range(0, len(signal), 2):
        pair = signal[i:i + 2]
        bits += {"LH": "1", "HL": "0"}.get(pair, "!")      # "!" = no change in the middle
    return bits


def changes(signal):
    return sum(a != b for a, b in zip(signal, signal[1:]))


def longest_flat(signal):
    """The longest stretch with no change, in half-slots."""
    best = run = 1
    for a, b in zip(signal, signal[1:]):
        run = run + 1 if a == b else 1
        best = max(best, run)
    return best


bits = "1011" + "0" * 12 + "1"
for name, signal in [("NRZ", nrz(bits)), ("Manchester", manchester(bits))]:
    print(f"{name:<10} {signal}")
    print(f"{'':<10} changes {changes(signal)}, longest flat part {longest_flat(signal)} half-slots")

signal = manchester(bits)
print("decoded:", decode_manchester(signal), decode_manchester(signal) == bits)
broken = signal[:9] + ("L" if signal[9] == "H" else "H") + signal[10:]
print("one half-slot flipped:", decode_manchester(broken))
```

### פלט צפוי
```text
NRZ        HHLLHHHHLLLLLLLLLLLLLLLLLLLLLLLLHH
           changes 4, longest flat part 24 half-slots
Manchester LHHLLHLHHLHLHLHLHLHLHLHLHLHLHLHLLH
           changes 29, longest flat part 2 half-slots
decoded: 10110000000000001 True
one half-slot flipped: 1011!000000000001
```

### הסבר
- **ב-NRZ, ‏12 אפסים הם קו שטוח.** המקבל צריך לנחש כמה ביטים עברו לפי השעון שלו. אם השעון שלו קצת מהיר או איטי, הוא יספור 11 או 13. זו הבעיה של Q ו-MA ממורס, בגרסה של מחשבים.
- **במנצ'סטר יש שינוי באמצע כל ביט**, ולכן אף פעם לא עוברים יותר משני חצאים בלי שינוי. המקבל מכוון את השעון שלו לפי השינויים, כל הזמן. השעון עובר בתוך האות עצמו.
- **גם שגיאה מתגלה.** כשחצי אחד מתהפך, יוצא זוג בלי שינוי באמצע (`HH`), וזה לא 0 וגם לא 1.
- **המחיר: פי 2 שינויים.** כדי להעביר 10 מגה-ביט בשנייה, האות ב-10BASE-T משתנה עד 20 מיליון פעמים בשנייה. תקנים מהירים יותר משתמשים בקודים חסכוניים יותר.

## net-10.q15 · mcq · 2
(עמ׳ 346 בספר.) פעם, כשחיברו שני מחשבים ישירות בכבל רשת רגיל, הם לא הצליחו לתקשר. כשחיברו כל אחד מהם ל-Switch, זה עבד. למה?

- [ ] כרטיס רשת לא יכול לדבר עם כרטיס רשת, רק עם Switch
- [x] שני המחשבים שידרו על אותו זוג חוטים, והקשיבו על אותו זוג, שאף אחד לא שידר בו
- [ ] לשני המחשבים הייתה אותה כתובת MAC
- [ ] כבל רגיל קצר מדי לחיבור ישיר

### הסבר
ב-10BASE-T יש זוג לשליחה (פינים 1 ו-2) וזוג לקבלה (פינים 3 ו-6). ‏Switch מחובר הפוך: הוא מקשיב על הזוג שהמחשב שולח בו, ושולח בזוג שהמחשב מקשיב לו. שני מחשבים עם כבל רגיל שולחים שניהם על 1 ו-2, ומקשיבים שניהם על 3 ו-6.

**כבל מוצלב** מחבר את 1 ו-2 בצד אחד ל-3 ו-6 בצד השני. היום כמעט כל כרטיס תומך ב-**Auto MDI-X**: הוא בודק על איזה זוג מגיע אות, ומחליף לבד. ב-1Gbps כל הזוגות שולחים ומקבלים (שאלה 13), אבל הכרטיסים עדיין צריכים להסכים איזה זוג הוא איזה, והם מסדרים את זה לבד.

## net-10.q16 · code · 2
**ערוצי WiFi.** (נספח א׳ בספר.) ב-2.4GHz, המרכז של ערוץ 1 עד 13 הוא 2407 ועוד 5 כפול מספר הערוץ, ב-MHz. ערוץ 14 נמצא ב-2484MHz. כל ערוץ רוחבו 22MHz. כתוב את `center(channel)` ואת `overlap(a, b)`. בדוק את ערוץ 6 מול מה שכתוב בספר, ומצא כמה שיותר ערוצים שלא חופפים זה לזה.

### קוד התחלה
```python title=wifi_channels.py
WIDTH = 22                       # MHz, the width of one 2.4 GHz WiFi channel


def center(channel):
    # TODO: 2407 + 5 * channel, but channel 14 is at 2484
    pass


def band(channel):
    c = center(channel)
    return c - WIDTH // 2, c + WIDTH // 2


def overlap(a, b):
    # TODO: two different channels overlap if their centers are less than WIDTH apart
    pass


low, high = band(6)
print(f"channel 6: center {center(6)} MHz, from {low} to {high} MHz")
print("channel 3 overlaps:", *[ch for ch in range(1, 14) if overlap(3, ch)])

chosen = []
for ch in range(1, 14):
    if not any(overlap(ch, other) for other in chosen):
        chosen.append(ch)
print("channels that do not overlap:", *chosen)
print("gap between them:", center(chosen[1]) - center(chosen[0]), "MHz")
```

### רמז
שני ערוצים חופפים כשהמרחק בין המרכזים קטן מרוחב ערוץ אחד: חצי מכל צד. ‏`abs(center(a) - center(b)) < WIDTH`. ערוץ לא חופף לעצמו.

### פתרון
```python title=wifi_channels.py
WIDTH = 22                       # MHz, the width of one 2.4 GHz WiFi channel


def center(channel):
    return 2484 if channel == 14 else 2407 + 5 * channel


def band(channel):
    c = center(channel)
    return c - WIDTH // 2, c + WIDTH // 2


def overlap(a, b):
    return a != b and abs(center(a) - center(b)) < WIDTH


low, high = band(6)
print(f"channel 6: center {center(6)} MHz, from {low} to {high} MHz")
print("channel 3 overlaps:", *[ch for ch in range(1, 14) if overlap(3, ch)])

chosen = []
for ch in range(1, 14):
    if not any(overlap(ch, other) for other in chosen):
        chosen.append(ch)
print("channels that do not overlap:", *chosen)
print("gap between them:", center(chosen[1]) - center(chosen[0]), "MHz")
```

### פלט צפוי
```text
channel 6: center 2437 MHz, from 2426 to 2448 MHz
channel 3 overlaps: 1 2 4 5 6 7
channels that do not overlap: 1 6 11
gap between them: 25 MHz
```

### הסבר
- **ערוץ 6 יצא בדיוק כמו בספר**: מ-2.426GHz עד 2.448GHz.
- **ערוצים צמודים חופפים כמעט לגמרי.** המרכזים רחוקים רק 5MHz, והרוחב הוא 22. לכן ערוץ 3 מפריע לכל ערוץ עד 4 ערוצים ממנו.
- **‏1, ‏6 ו-11** הם הבחירה הקלאסית: שלוש רשתות שכנות שלא מפריעות זו לזו. נתב ששם רשת בערוץ 3 מפריע גם לרשת בערוץ 1 וגם לרשת בערוץ 6.
- **ב-5GHz יש הרבה יותר מקום,** ושם הערוצים לא חופפים. זו עוד סיבה ש-5GHz מהיר יותר בבניין עם הרבה רשתות.

## net-10.q17 · mcq · 2
ב-5GHz ה-WiFi מהיר יותר, אבל בחדר הרחוק בבית הקליטה שלו חלשה יותר מאשר ב-2.4GHz. למה?

- [ ] הנתב משדר ב-5GHz בעוצמה חלשה יותר כדי לחסוך חשמל
- [x] לגל של 5GHz יש אורך גל קצר יותר, וקירות ומכשולים מחלישים אותו יותר
- [ ] גלים של 5GHz נעים לאט יותר
- [ ] ב-5GHz יש פחות ערוצים

### הסבר
אורך הגל של 2.4GHz הוא 12.5 ס"מ, ושל 5GHz הוא 6 ס"מ (שאלה 5). ככלל, גל קצר יותר נבלע ומוחזר יותר כשהוא פוגע בקירות, ומגיע פחות רחוק. הספר כותב את זה בהערה 91. כל הגלים האלה נעים באותה מהירות, מהירות האור, ויש ב-5GHz יותר ערוצים, לא פחות (שאלה 16).

לכן נתבים היום משדרים בשני התדרים בבת אחת. טלפון קרוב מתחבר ב-5GHz, וטלפון רחוק ב-2.4GHz.

## net-10.q18 · mcq · 2
(עמ׳ 352 בספר.) בבית אחד, נקודת גישה אחת, ועשרה טלפונים מחוברים אליה ב-WiFi באותו ערוץ. מה קורה למהירות?

- [ ] כל טלפון מקבל את המהירות המלאה, כי לכל אחד יש חיבור משלו
- [x] המהירות מתחלקת ביניהם, כי רק אחד יכול לשדר בכל רגע
- [ ] המהירות עולה, כי יש יותר אנטנות
- [ ] רק הטלפון הראשון שהתחבר עובד

### הסבר
כל הטלפונים ונקודת הגישה משדרים על אותו תדר, באותו אוויר. לכן ה-WiFi עובד ב-**Half Duplex**: מישהו אחד מדבר, וכל השאר מקשיבים. זה בדיוק ה-Hub מפרק 9: ערוץ אחד משותף, ועם התנגשויות כששניים משדרים יחד.

ההבדל מכבל הרשת גדול. בכבל, לכל מחשב יש קו משלו ל-Switch, ב-Full Duplex. בגלל זה, כשאפשר, עדיף לחבר מחשב שעומד במקום אחד בכבל.

## שאלות נפוצות

### איך שומעים את `modem.wav`?
הקובץ נוצר בתיקייה שממנה הרצת את `fsk_modem.py`. לחיצה כפולה עליו פותחת אותו בנגן של Windows. הוא קצר, שליש שנייה. כדי לשמוע יותר, שנה את `message` להודעה ארוכה יותר: כל תו מוסיף 8 ביטים, כלומר 27 אלפיות שנייה.

### ‏`Get-NetAdapter` מראה מהירות אחרת, או `Disconnected`
אם המחשב מחובר ב-WiFi, השורה של Ethernet תהיה Disconnected. אז אפשר לראות את ה-WiFi עם `netsh wlan show interfaces`, בשורות Radio type, ‏Channel ו-Receive rate. אם ב-Ethernet מופיע 100 Mbps, כנראה שהכבל ישן, או שיש בו רק שני זוגות.

### למה בשאלה 9 צריך גם סינוס וגם קוסינוס?
כי הגל שמגיע לא מתחיל בדיוק כשהחתיכה מתחילה. אם משווים רק לסינוס, וגל באותו תדר מגיע בדיוק ברבע מחזור הפרש, המכפלות מבטלות זו את זו ויוצא 0. עם שניהם, אחד מהם תמיד יתפוס את הגל. הסכום של שני הריבועים לא תלוי בהפרש.
