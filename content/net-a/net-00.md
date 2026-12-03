# net-00 · Python למי שמכיר C#

בלי Python אי אפשר לעשות את תרגילי הקוד של הספר: כבר בפרק 1 יש תרגילי קוד, ומפרק 2 כותבים בה לקוחות ושרתים. לפרק הזה אין ספר, אז **ההקדמה הזו היא השיעור עצמו**. קרא אותה עם VS Code פתוח, נסה כל דוגמה, ואז עבור לתרגילים.

החדשות הטובות: אם אתה מכיר C#, אתה כבר יודע לתכנת. משתנים, תנאים, לולאות, פונקציות ורשימות עובדים אותו דבר. משתנה בעיקר התחביר, ו-Python קצרה יותר כמעט בכל דבר.

#### התקנה והרצה
1. מורידים Python 3.13 מ-[python.org](https://www.python.org/downloads/). במסך הראשון של ההתקנה מסמנים **Add python.exe to PATH**. זה הצעד שהכי הרבה אנשים מפספסים.
2. פותחים `cmd` וכותבים `python --version`. צריך לראות `Python 3.13` ומשהו. אם לא, נסה `py --version` (ראה "שאלות נפוצות").
3. ב-VS Code מתקינים את התוסף **Python** של מיקרוסופט.
4. יוצרים תיקיית עבודה **בלי עברית בנתיב**, למשל `C:\networks\work`, ופותחים אותה ב-VS Code.
5. יוצרים קובץ `hello.py`, כותבים בו `print("hello")`, ומריצים: בכפתור ▷ למעלה, או בטרמינל עם `python hello.py`.

אין `Main` ואין `class`: הקובץ רץ מהשורה הראשונה עד האחרונה. אם כותבים בטרמינל רק `python`, נפתחת שורת `>>>` שמריצה כל שורה מיד. היא מעולה לבדיקות קטנות, ויוצאים ממנה עם `exit()`.

#### C# מול Python במבט אחד

| ב-C# | ב-Python | הערה |
|---|---|---|
| `int x = 5;` | `x = 5` | אין הצהרת טיפוס ואין `;` |
| `{ ... }` | נקודתיים `:` והזחה | ההזחה היא חלק מהשפה |
| `Console.WriteLine(x);` | `print(x)` | `print(a, b)` שם רווח ביניהם |
| `Console.ReadLine()` | `input("prompt: ")` | **תמיד מחזיר מחרוזת** |
| `int.Parse(s)` | `int(s)` | וגם `str(5)`, ‏`float("2.5")` |
| `a && b` ‏`!done` | `a and b` ‏`not done` | ו"או" (שני קווים אנכיים ב-C#) הוא `or` |
| `true` ‏`false` ‏`null` | `True` ‏`False` ‏`None` | באות גדולה |
| `else if` | `elif` | |
| `// comment` | `# comment` | |
| `x++` | `x += 1` | אין `++` |
| `7 / 2` הוא 3 | `7 / 2` הוא 3.5 | חלוקה שלמה: `7 // 2` הוא 3 |
| `for (int i = 0; i < n; i++)` | `for i in range(n):` | |
| `foreach (var x in list)` | `for x in list:` | |
| `List<int>` | `[1, 2, 3]` | רשימה, `list` |
| `Dictionary<string, int>` | `{"a": 1}` | מילון, `dict` |
| `$"Hi {name}"` | `f"Hi {name}"` | f-string |

```python title=hello.py
name = input("What is your name? ")
age = int(input("How old are you? "))

if age >= 18:
    print(f"Hi {name}, you are an adult")
elif age >= 16:
    print(f"Hi {name}, almost there")
else:
    print(f"Hi {name}, {18 - age} more years")
```

#### הזחה (Indentation)
ב-C# הסוגריים המסולסלים קובעים מה בתוך ה-`if`, וההזחה רק לנוחות. ב-Python **ההזחה היא הסוגריים**. אחרי כל `if`, ‏`for`, ‏`while` ו-`def` באות נקודתיים, והשורות שבפנים מוזחות ב-4 רווחים. כשחוזרים לעמודה הקודמת, הבלוק נגמר. הזחה לא עקבית נותנת `IndentationError`. VS Code שם 4 רווחים כשלוחצים Tab, אז פשוט לוחצים Tab.

#### מחרוזות
`s = "network"`: אפשר לגשת לתו לפי מיקום, ומספר שלילי סופר מהסוף. **חיתוך** (slicing) נותן חלק מהמחרוזת: `s[a:b]` מתחיל ב-`a` ונעצר **לפני** `b`.

| ביטוי | תוצאה | |
|---|---|---|
| `s[0]` | `"n"` | התו הראשון |
| `s[-1]` | `"k"` | התו האחרון |
| `s[1:4]` | `"etw"` | מקומות 1, 2, 3 |
| `s[:3]` | `"net"` | מההתחלה |
| `s[3:]` | `"work"` | עד הסוף |
| `len(s)` | `7` | אורך |

פעולות שחוזרות בכל הספר:

| פעולה | דוגמה | תוצאה |
|---|---|---|
| `split` | `"a b c".split(" ")` | `["a", "b", "c"]` |
| `join` | `"-".join(["a", "b"])` | `"a-b"` |
| `strip` | `"  hi \n".strip()` | `"hi"` (מוריד רווחים וירידות שורה מהצדדים) |
| `upper` / `lower` | `"Get".upper()` | `"GET"` |
| `startswith` | `"GET /".startswith("GET")` | `True` |
| `replace` | `"a.b".replace(".", "/")` | `"a/b"` |
| `isdigit` | `"8820".isdigit()` | `True` |
| `in` | `"lo" in "hello"` | `True` |

מחרוזת לא משתנה (בדיוק כמו ב-C#): כל הפעולות האלה מחזירות מחרוזת **חדשה**. ב-f-string אפשר גם לעצב: `f"{5:02}"` נותן `"05"`, ‏`f"{3.14159:.2f}"` נותן `"3.14"`.

#### רשימות, מילונים ו-tuple

```python title=collections.py
ports = [80, 443, 22]
ports.append(8820)          # add at the end
print(ports[0], len(ports)) # 80 4
print(sorted(ports))        # [22, 80, 443, 8820]
print(22 in ports)          # True

dns = {"localhost": "127.0.0.1"}
dns["router"] = "192.168.1.1"      # add or replace
print(dns["router"])               # 192.168.1.1
print(dns.get("nosuch"))           # None (dns["nosuch"] would crash)
for name, ip in dns.items():
    print(name, ip)

point = (3, 4)      # a tuple: like a list that can't change
x, y = point        # unpacking: x = 3, y = 4
```

פירוק (unpacking) מופיע בספר כל הזמן, למשל `method, path, version = line.split(" ")`.

#### פונקציות

```python title=functions.py
def area(width, height=1):   # height has a default value
    return width * height

def min_max(numbers):
    return min(numbers), max(numbers)   # returns a tuple

print(area(3, 4))        # 12
print(area(5))           # 5
low, high = min_max([7, 2, 9])
print(low, high)         # 2 9
```

אין טיפוס החזרה ואין `void`. פונקציה בלי `return` מחזירה `None`.

#### שגיאות (Exceptions)
`try` / `except` עובד כמו `try` / `catch` ב-C#. זורקים שגיאה עם `raise`:

```python title=errors.py
text = "abc"
try:
    n = int(text)
except ValueError:
    print("not a number")

def check_port(port):
    if not 1 <= port <= 65535:          # chained comparison, not possible in C#
        raise ValueError("bad port")
    return port
```

#### מודולים
`import random` ואחר כך `random.randint(1, 6)`. או `from random import randint` ואז פשוט `randint(1, 6)`. בספר תפגוש את `socket`, ‏`time`, ‏`os` ו-`random`. **אל תקרא לקובץ שלך בשם של מודול** (`socket.py`, ‏`random.py`): Python תטען את הקובץ שלך במקום המודול האמיתי.

#### bytes מול str: הנושא הכי חשוב לרשתות
ברשת עוברים **בתים**, לא אותיות. ב-Python אלה שני טיפוסים שונים: `str` (טקסט) ו-`bytes` (בתים). ‏`"hi"` הוא str, ו-`b"hi"` הוא bytes. מעבירים ביניהם כך:

| כיוון | פעולה | דוגמה |
|---|---|---|
| טקסט ← בתים | `encode()` | `"hi".encode()` נותן `b"hi"` |
| בתים ← טקסט | `decode()` | `b"hi".decode()` נותן `"hi"` |

באנגלית כל אות היא בית אחד. בעברית כל אות היא **שני** בתים (בקידוד UTF-8, ברירת המחדל): `len("שלום")` הוא 4, אבל `len("שלום".encode())` הוא 8. ‏`socket.send` מקבל רק bytes, ו-`recv` מחזיר רק bytes. זה המקור של רוב השגיאות בפרק 2.

#### קבצים

```python title=files.py
with open("notes.txt", "w") as f:    # "w" = write (creates or overwrites)
    f.write("first line\n")

with open("notes.txt") as f:         # default = read text
    for line in f:
        print(line.strip())

with open("logo.png", "rb") as f:    # "rb" = read bytes (images, any binary file)
    data = f.read()
```

`with` סוגר את הקובץ לבד בסוף הבלוק, גם אם הייתה שגיאה. בפרק 4 תשתמש ב-`"rb"` כדי להגיש תמונות משרת HTTP.

> זה כל מה שצריך לספר. מחלקות (class), ירושה ושאר הדברים המתקדמים לא נדרשים כאן. אם תפגוש בספר משהו שלא מופיע כאן, ‏`>>>` היא הדרך הכי מהירה לנסות.

## net-00.q01 · mcq · 1
הקוד הזה לא רץ. מה חסר בו?

```python
x = 7
if x > 5
    print("big")
```

- [x] נקודתיים בסוף שורת ה-`if`
- [ ] סוגריים סביב התנאי: `if (x > 5)`
- [ ] נקודה-פסיק בסוף כל שורה
- [ ] סוגריים מסולסלים סביב `print("big")`

### הסבר
ב-Python כל שורה שפותחת בלוק (`if`, ‏`elif`, ‏`else`, ‏`for`, ‏`while`, ‏`def`) נגמרת בנקודתיים, והבלוק עצמו מוזח. סוגריים סביב התנאי מותרים אבל מיותרים, ונקודה-פסיק וסוגריים מסולסלים לא בשימוש בכלל. השגיאה שתקבל: `SyntaxError: expected ':'`.

## net-00.q02 · mcq · 1
המשתמש מקליד `5` ואחר כך `3`. מה יודפס?

```python
a = input("a: ")
b = input("b: ")
print(a + b)
```

- [ ] `8`
- [x] `53`
- [ ] שגיאה
- [ ] `5 + 3`

### הסבר
`input` מחזיר **תמיד** מחרוזת, גם כשמקלידים מספר. חיבור של שתי מחרוזות מדביק אותן: `"5" + "3"` הוא `"53"`. כדי לחבר כמספרים ממירים קודם: `int(a) + int(b)`. זה ההבדל מ-C#: גם שם `ReadLine` מחזיר string, אבל שם רגילים לכתוב `int.Parse` מיד. ב-Python קל לשכוח.

## net-00.q03 · mcq · 1
מה ידפיס `print(7 / 2, 7 // 2, 7 % 2)`?

- [x] `3.5 3 1`
- [ ] `3 3 1`
- [ ] `3.5 3.5 1`
- [ ] `3 3.5 1`

### הסבר
ב-Python ‏`/` היא **תמיד** חלוקה רגילה ומחזירה מספר עשרוני, גם בין שני מספרים שלמים. זה שונה מ-C#, שם `7 / 2` בין שני int הוא 3. חלוקה שלמה כותבים `//`, ושארית `%` כמו ב-C#. ‏`print` עם כמה ערכים שם רווח ביניהם.

## net-00.q04 · code · 1
כתוב קוד שממיר מספר שניות לשעון בפורמט `h:mm:ss`. לדוגמה, 3725 שניות הן שעה, 2 דקות ו-5 שניות: `1:02:05`. השתמש ב-`//`, ב-`%` וב-f-string.

### קוד התחלה
```python title=clock.py
for seconds in [3725, 59]:
    # TODO: compute hours, minutes and secs, then print them as h:mm:ss
    pass
```

### רמז
בשעה יש 3600 שניות. ‏`seconds // 3600` הן השעות. מה שנשאר (`seconds % 3600`) מתחלק לדקות ושניות באותה שיטה עם 60.

### רמז
כדי שהדקות יודפסו `02` ולא `2`, כותבים ב-f-string ‏`{minutes:02}`.

### פתרון
```python title=clock.py
for seconds in [3725, 59]:
    hours = seconds // 3600
    minutes = seconds % 3600 // 60
    secs = seconds % 60
    print(f"{hours}:{minutes:02}:{secs:02}")
```

### פלט צפוי
```text
1:02:05
0:00:59
```

### הסבר
`seconds % 3600 // 60`: קודם השארית אחרי השעות המלאות, ואז כמה דקות שלמות יש בה. ‏`%` ו-`//` באותה רמת קדימות, אז הם מחושבים משמאל לימין. ‏`pass` בקוד ההתחלה היא שורה ש"לא עושה כלום": בלוק ב-Python לא יכול להיות ריק.

## net-00.q05 · mcq · 2
מה ידפיס הקוד?

```python
for i in range(2, 10, 3):
    print(i)
```

- [x] ‏2, 5, 8 (כל אחד בשורה)
- [ ] ‏2, 5, 8, 11
- [ ] ‏3, 6, 9
- [ ] כל המספרים מ-2 עד 9

### הסבר
`range(start, stop, step)`: מתחיל ב-`start`, קופץ ב-`step`, ונעצר **לפני** `stop`. אחרי 8 הבא היה 11, והוא כבר לא קטן מ-10. ‏`range(n)` לבד הוא 0 עד n-1, בדיוק כמו `for (int i = 0; i < n; i++)`.

## net-00.q06 · code · 1
הדפס בשורה אחת את כל המספרים הזוגיים מ-2 עד 20, מופרדים ברווח, ובשורה שנייה את הסכום שלהם.

### קוד התחלה
```python title=evens.py
line = ""
total = 0
# TODO: loop over the even numbers 2..20, add each one to line and to total
print(line.strip())
print("sum:", total)
```

### רמז
`range(2, 21, 2)`: עד 21 ולא עד 20, כי `range` נעצר לפני הגבול.

### רמז
מספר ומחרוזת לא מתחברים ישירות: `line += str(n) + " "`.

### פתרון
```python title=evens.py
line = ""
total = 0
for n in range(2, 21, 2):
    line += str(n) + " "
    total += n
print(line.strip())
print("sum:", total)
```

### פלט צפוי
```text
2 4 6 8 10 12 14 16 18 20
sum: 110
```

### הסבר
`"1" + 1` נותן `TypeError` ב-Python, בניגוד ל-C# שממיר לבד. ממירים במפורש עם `str()`. ה-`strip()` בסוף מוריד את הרווח המיותר שנשאר אחרי 20.

## net-00.q07 · mcq · 2
`s = "192.168.1.20"`. מה ידפיס `print(s[4:7], s[-2:])`?

- [x] `168 20`
- [ ] `.168 .20`
- [ ] `168. 20`
- [ ] `168 2`

### הסבר
סופרים מ-0: ‏`1` במקום 0, ‏`9` במקום 1, ‏`2` במקום 2, הנקודה במקום 3. ‏`s[4:7]` לוקח את מקומות 4, 5, 6, כלומר `168` (מקום 7 הוא הנקודה, והוא לא נכלל). ‏`s[-2:]` לוקח משני-מהסוף ועד הסוף: `20`. כדי לפרק כתובת IP בצורה נוחה יותר משתמשים ב-`s.split(".")`.

## net-00.q08 · code · 2
זו שורת בקשה של HTTP, כמו שתראה בפרק 4: `GET /images/logo.png HTTP/1.1`. פרק אותה לשלושת החלקים שלה, ומצא את סיומת הקובץ.

### קוד התחלה
```python title=request_line.py
line = "GET /images/logo.png HTTP/1.1"
# TODO: split line into method, path and version
# TODO: the extension is whatever comes after the last "."
```

### רמז
`line.split(" ")` מחזיר רשימה של שלושה חלקים, ואפשר לפרק אותה ישר לשלושה משתנים.

### רמז
`path.split(".")` מחזיר רשימה, והחלק האחרון שלה הוא `[-1]`.

### פתרון
```python title=request_line.py
line = "GET /images/logo.png HTTP/1.1"
method, path, version = line.split(" ")
extension = path.split(".")[-1]
print("method:", method)
print("path:", path)
print("version:", version)
print("extension:", extension)
```

### פלט צפוי
```text
method: GET
path: /images/logo.png
version: HTTP/1.1
extension: png
```

### הסבר
פירוק (unpacking) עובד רק כשמספר החלקים מתאים בדיוק: אם השורה הייתה מכילה ארבעה חלקים, ‏Python הייתה זורקת `ValueError: too many values to unpack`. בשרת HTTP אמיתי בודקים את זה לפני הפירוק. ‏`[-1]` עדיף על `[1]` כי שם קובץ יכול להכיל כמה נקודות, למשל `backup.tar.gz`.

## net-00.q09 · theory · 1
הקוד הזה זורק `TypeError: 'str' object does not support item assignment`. למה? איך מקבלים את `"Hello"` מ-`s`?

```python
s = "hello"
s[0] = "H"
```

### פתרון
מחרוזת ב-Python לא ניתנת לשינוי (immutable): אי אפשר להחליף בה תו. בונים מחרוזת **חדשה** ומציבים אותה במשתנה:

- `s = "H" + s[1:]`
- או `s = s.capitalize()`
- או `s = s.replace("h", "H", 1)` (ה-1 אומר להחליף רק את המופע הראשון)

### הסבר
זה בדיוק כמו ב-C#: גם שם `string` הוא immutable ו-`s[0] = 'H'` לא מתקמפל. הסיבה זהה בשתי השפות: מחרוזות משותפות בין הרבה משתנים, ושינוי במקום אחד היה משנה את כולם בלי שמישהו התכוון.

## net-00.q10 · code · 2
יש לך רשימה של פורטים פתוחים בשרת. בנה רשימה חדשה רק של הפורטים ה"מוכרים" (מתחת ל-1024), ממוינת, והדפס כמה כאלה יש, מה הפורט הכי גבוה, והאם 8820 ברשימה.

### קוד התחלה
```python title=ports.py
ports = [443, 22, 8080, 80, 21, 3389, 53, 8820]
well_known = []
# TODO: fill well_known with the ports below 1024
# TODO: print the four lines of the expected output
```

### רמז
לולאה על `ports`, ו-`well_known.append(p)` לכל פורט שעובר את התנאי.

### רמז
`sorted(list)`, ‏`len(list)`, ‏`max(list)` ו-`x in list` עושים את כל השאר.

### פתרון
```python title=ports.py
ports = [443, 22, 8080, 80, 21, 3389, 53, 8820]
well_known = []
for p in ports:
    if p < 1024:
        well_known.append(p)
well_known = sorted(well_known)
print("well known:", well_known)
print("count:", len(well_known))
print("highest:", max(ports))
print("8820 open:", 8820 in ports)
```

### פלט צפוי
```text
well known: [21, 22, 53, 80, 443]
count: 5
highest: 8820
8820 open: True
```

### הסבר
`sorted` מחזיר רשימה **חדשה**. יש גם `well_known.sort()`, שממיין את הרשימה עצמה ולא מחזיר כלום. טעות נפוצה היא `well_known = well_known.sort()`, שמשאירה ב-`well_known` את `None`. ‏`print` של רשימה מדפיס אותה עם סוגריים מרובעים, כמו שהיא נראית בקוד.

## net-00.q11 · mcq · 2
מה ידפיס הקוד?

```python
a = [1, 2]
b = a
b.append(3)
print(a)
```

- [ ] `[1, 2]`
- [x] `[1, 2, 3]`
- [ ] `[3]`
- [ ] שגיאה

### הסבר
`b = a` לא מעתיק את הרשימה: שני השמות מצביעים על **אותה** רשימה, בדיוק כמו `List<int>` ב-C#. שינוי דרך `b` נראה גם דרך `a`. כדי לקבל עותק נפרד כותבים `b = a.copy()` או `b = a[:]`.

## net-00.q12 · code · 2
בנה "טבלת DNS" קטנה כמילון. עבור כל שם ברשימה `names`, הדפס את הכתובת שלו, או `not found` אם הוא לא בטבלה. אחר כך הוסף לטבלה את `printer` עם הכתובת `192.168.1.50`, והדפס כמה רשומות יש.

### קוד התחלה
```python title=dns_table.py
dns = {
    "router": "192.168.1.1",
    "localhost": "127.0.0.1",
    "nas": "192.168.1.20",
}
names = ["nas", "laptop", "localhost"]
# TODO: print "name -> ip" or "name -> not found" for each name
# TODO: add printer, then print the number of entries
```

### רמז
`dns.get(name, "not found")` מחזיר את הערך, או את ברירת המחדל אם המפתח לא קיים.

### פתרון
```python title=dns_table.py
dns = {
    "router": "192.168.1.1",
    "localhost": "127.0.0.1",
    "nas": "192.168.1.20",
}
names = ["nas", "laptop", "localhost"]
for name in names:
    print(name, "->", dns.get(name, "not found"))
dns["printer"] = "192.168.1.50"
print("entries:", len(dns))
```

### פלט צפוי
```text
nas -> 192.168.1.20
laptop -> not found
localhost -> 127.0.0.1
entries: 4
```

### הסבר
`dns["laptop"]` היה זורק `KeyError`. ‏`get` מתאים כשמפתח חסר הוא מצב רגיל ולא שגיאה. אפשר גם לבדוק קודם: `if name in dns:`. ‏`len` של מילון סופר מפתחות. זה בדיוק מה ששרת DNS אמיתי עושה, רק עם מיליוני שמות ובמחשבים רבים.

## net-00.q13 · mcq · 2
`d = {"a": 1}`. מה ידפיס `print(d.get("b"), d.get("b", 0))`?

- [x] `None 0`
- [ ] שגיאה, כי `"b"` לא קיים
- [ ] `0 0`
- [ ] `None None`

### הסבר
`get` לא זורק שגיאה: הוא מחזיר את ברירת המחדל שנתת, ואם לא נתת, ‏`None`. שגיאה (`KeyError`) מקבלים רק בגישה עם סוגריים מרובעים, ‏`d["b"]`. ‏`None` הוא המקביל של `null` ב-C#.

## net-00.q14 · code · 2
כתוב פונקציה `parse_address(text)` שמקבלת כתובת בצורה `host:port` ומחזירה שני ערכים: שם השרת ומספר הפורט (כ-int). אם אין בכתובת פורט, הפורט הוא 80.

### קוד התחלה
```python title=address.py
def parse_address(text, default_port=80):
    # TODO: return the real host and port instead of these placeholders
    return "?", 0

for t in ["example.com:8080", "example.com", "localhost:8820"]:
    host, port = parse_address(t)
    print(host, port)
```

### רמז
בדוק אם יש `":"` בטקסט עם `in`. אם כן, ‏`split(":")` נותן שני חלקים.

### רמז
`return host, int(port)` מחזיר את שניהם בבת אחת (כ-tuple), והקוד שקורא לפונקציה מפרק אותם.

### פתרון
```python title=address.py
def parse_address(text, default_port=80):
    if ":" in text:
        host, port = text.split(":")
        return host, int(port)
    return text, default_port

for t in ["example.com:8080", "example.com", "localhost:8820"]:
    host, port = parse_address(t)
    print(host, port)
```

### פלט צפוי
```text
example.com 8080
example.com 80
localhost 8820
```

### הסבר
ב-C# היית צריך `out` או מחלקה כדי להחזיר שני ערכים. ב-Python פשוט מחזירים כמה ערכים מופרדים בפסיק. ‏`default_port=80` הוא פרמטר עם ערך ברירת מחדל, וקוראים לפונקציה גם בלעדיו. ‏80 הוא הפורט של HTTP, ולכן דפדפן לא מבקש שתכתוב אותו.

## net-00.q15 · mcq · 2
מה ידפיס הקוד?

```python
def add(a, b):
    total = a + b

result = add(2, 3)
print(result)
```

- [x] `None`
- [ ] `5`
- [ ] שגיאה
- [ ] `0`

### הסבר
הפונקציה מחשבת את `total` אבל לא מחזירה אותו. פונקציה בלי `return` מחזירה `None`, ו-Python לא מתלוננת. ב-C# זו הייתה שגיאת קומפילציה ("not all code paths return a value"), אז זו מלכודת חדשה: כשמשהו יוצא `None`, בדוק קודם אם שכחת `return`.

## net-00.q16 · code · 2
כתוב פונקציה `to_port(text)` שממירה טקסט למספר פורט. אם הטקסט הוא לא מספר, היא זורקת `ValueError("not a number")`. אם המספר לא בין 1 ל-65535, היא זורקת `ValueError("out of range")`. הלולאה בקוד ההתחלה תופסת את השגיאות ומדפיסה אותן.

### קוד התחלה
```python title=to_port.py
def to_port(text):
    # TODO: convert, check the range, raise ValueError with the right message
    pass

for t in ["80", "abc", "70000", " 443 "]:
    try:
        print(f"'{t}' -> ok {to_port(t)}")
    except ValueError as e:
        print(f"'{t}' -> error: {e}")
```

### רמז
`int(text)` כבר זורק `ValueError` על `"abc"`, אבל עם הודעה אחרת. תפוס אותו עם `try` / `except ValueError` וזרוק שגיאה עם ההודעה שלך.

### רמז
בדיקת טווח: `if not 1 <= port <= 65535:`.

### פתרון
```python title=to_port.py
def to_port(text):
    try:
        port = int(text)
    except ValueError:
        raise ValueError("not a number")
    if not 1 <= port <= 65535:
        raise ValueError("out of range")
    return port

for t in ["80", "abc", "70000", " 443 "]:
    try:
        print(f"'{t}' -> ok {to_port(t)}")
    except ValueError as e:
        print(f"'{t}' -> error: {e}")
```

### פלט צפוי
```text
'80' -> ok 80
'abc' -> error: not a number
'70000' -> error: out of range
' 443 ' -> ok 443
```

### הסבר
`int(" 443 ")` מצליח: הוא מתעלם מרווחים בצדדים. ‏`except ValueError as e` נותן גישה לשגיאה עצמה, ו-`{e}` מדפיס את ההודעה שלה. ‏`1 <= port <= 65535` היא השוואה משורשרת, שב-C# צריך לכתוב כ-`port >= 1 && port <= 65535`. פונקציה כזו תשמש אותך בכל שרת שמקבל פורט מהמשתמש.

## net-00.q17 · theory · 2
שלוש שאלות על bytes:

1. למה `client.send("hello")` נכשל עם `TypeError`, ומה מתקנים?
2. כמה מחזיר `len("שלום")`, וכמה `len("שלום".encode())`? למה זה משנה ברשת?
3. שרת קרא מה-socket רק את 3 הבתים הראשונים של `"שלום".encode()` וניסה לעשות להם `decode()`. מה יקרה?

### רמז
באנגלית אות אחת היא בית אחד. כמה בתים תופסת אות בעברית ב-UTF-8?

### פתרון
1. `send` שולח **בתים**, ו-`"hello"` הוא מחרוזת (`str`). מתקנים עם `client.send("hello".encode())` או `client.send(b"hello")`. בצד השני מקבלים bytes ועושים `decode()`.
2. `len("שלום")` הוא 4: ארבע אותיות. ‏`len("שלום".encode())` הוא 8: כל אות בעברית היא שני בתים ב-UTF-8. ברשת זה משנה כשמודדים אורך, למשל בפרוטוקול ששולח קודם את אורך ההודעה: צריך לשלוח את אורך **הבתים** (8), כי זה מה שהצד השני יקרא מה-socket. אם שולחים 4, הצד השני יקרא רק חצי מההודעה.
3. `UnicodeDecodeError`. שלושה בתים הם אות אחת שלמה (שני בתים) ועוד חצי אות. בית בודד מתוך אות בעברית הוא לא טקסט חוקי ב-UTF-8, ו-`decode` נכשל.

### הסבר
סעיף 3 קורה באמת: `recv(1024)` יכול להחזיר הודעה חתוכה, בדיוק באמצע אות. לכן קודם אוספים את כל הבתים של ההודעה, ורק בסוף עושים `decode`. בפרק 2 תראה איך פרוטוקול עם אורך בראש ההודעה פותר את זה.

## net-00.q18 · code · 2
פרוטוקול פשוט: כל הודעה נשלחת עם שתי ספרות בהתחלה שאומרות כמה **בתים** יש בה. ‏`"hi"` נשלחת כ-`b"02hi"`. כתוב `make_message(text)`, שבונה את הבתים, ו-`read_message(data)`, שמחזירה את הטקסט מתוך בתים כאלה (ומתעלמת ממה שאחרי ההודעה).

### קוד התחלה
```python title=length_prefix.py
def make_message(text):
    # TODO: encode, then put the byte length (2 digits) in front
    pass

def read_message(data):
    # TODO: read the length from the first 2 bytes, then decode that many bytes
    pass

print(make_message("hi"))
print(make_message("hello world"))
print(make_message("café"))
print(read_message(b"05helloEXTRA"))
print(read_message(make_message("café")))
```

### רמז
`str(5).zfill(2)` נותן `"05"`. אחרי זה צריך `encode()` גם לו, כי bytes ו-str לא מתחברים.

### רמז
`data[:2]` הם שני הבתים של האורך, ו-`data[2:2 + length]` הם ההודעה עצמה. חיתוך עובד על bytes בדיוק כמו על מחרוזות.

### פתרון
```python title=length_prefix.py
def make_message(text):
    data = text.encode()
    return str(len(data)).zfill(2).encode() + data

def read_message(data):
    length = int(data[:2].decode())
    return data[2:2 + length].decode()

print(make_message("hi"))
print(make_message("hello world"))
print(make_message("café"))
print(read_message(b"05helloEXTRA"))
print(read_message(make_message("café")))
```

### פלט צפוי
```text
b'02hi'
b'11hello world'
b'05caf\xc3\xa9'
hello
café
```

### הסבר
`café` הוא 4 אותיות אבל 5 בתים: ה-`é` הוא שני בתים (`\xc3\xa9`), ולכן האורך הוא `05`. זה בדיוק המקרה מהשאלה הקודמת, רק עם אות שאפשר לכתוב בקוד. אם היינו כותבים `len(text)` במקום `len(data)`, ההודעה הייתה נקטעת. כך מדפיסים bytes: ‏`b'...'`, ובתים שאינם אותיות באנגלית מופיעים כ-`\x` ועוד שתי ספרות הקס. שתי ספרות מגבילות הודעה ל-99 בתים, ובפרק 2 תחליט בעצמך כמה ספרות צריך.

## net-00.q19 · mcq · 1
איזו שורה צריך לכתוב בראש הקובץ כדי ש-`randint(1, 6)` יעבוד **בלי** לכתוב `random.` לפניו?

- [x] `from random import randint`
- [ ] `import random`
- [ ] `import randint from random`
- [ ] `using random;`

### הסבר
`import random` מייבא את המודול כולו, ואז כותבים `random.randint(1, 6)`. ‏`from random import randint` מייבא רק את הפונקציה, ואז קוראים לה ישירות. הסדר הפוך מזה שבאפשרות השלישית (שהוא תחביר של JavaScript), ו-`using` הוא של C#.

## net-00.q20 · code · 2
כתוב לקובץ `visits.txt` את ארבע השורות שבקוד ההתחלה, כל אחת בשורה משלה. אחר כך קרא את הקובץ, הדפס את הנתיב של כל בקשה שנגמרה ב-`404` (דף שלא נמצא), ובסוף כמה שורות יש בקובץ.

### קוד התחלה
```python title=visits.py
lines = [
    "GET /index.html 200",
    "GET /secret.txt 404",
    "GET /logo.png 200",
    "GET /old.html 404",
]
# TODO: write the lines to visits.txt
# TODO: read visits.txt, print the 404 paths, then the number of lines
```

### רמז
`f.write` לא מוסיף ירידת שורה לבד: `f.write(line + "\n")`.

### רמז
כשקוראים שורה מקובץ, ה-`"\n"` נשאר בסופה. ‏`line.strip()` מוריד אותו, ו-`line.split()[1]` הוא הנתיב.

### פתרון
```python title=visits.py
lines = [
    "GET /index.html 200",
    "GET /secret.txt 404",
    "GET /logo.png 200",
    "GET /old.html 404",
]
with open("visits.txt", "w") as f:
    for line in lines:
        f.write(line + "\n")

count = 0
with open("visits.txt") as f:
    for line in f:
        count += 1
        if line.strip().endswith("404"):
            print("missing:", line.split()[1])
print("lines:", count)
```

### פלט צפוי
```text
missing: /secret.txt
missing: /old.html
lines: 4
```

### הסבר
`split()` בלי פרמטר מפצל לפי כל רצף של רווחים וגם מתעלם מה-`"\n"` בסוף, ולכן הוא בטוח יותר מ-`split(" ")` כשקוראים מקובץ. הקובץ נוצר בתיקייה שממנה הרצת את הקוד. כך נראים יומני גישה (access logs) של שרתי אינטרנט אמיתיים, ותוכנה כזו היא הבסיס לזיהוי מי מחפש קבצים שלא קיימים.

## net-00.q21 · code · 3
תרגיל מסכם, הכנה לשרת של פרק 2 (בלי sockets עדיין). כתוב פונקציה `handle(command)` שמקבלת פקודה של "מחשבון ברשת" ומחזירה את התשובה כמחרוזת:

- `ADD a b`, ‏`SUB a b`, ‏`MUL a b`, ‏`DIV a b`: החישוב. אותיות קטנות עובדות גם (`add 1 2`).
- חלוקה ב-0: ‏`ERR division by zero`.
- לא בדיוק שני מספרים אחרי הפקודה: ‏`ERR need 2 numbers`.
- משהו שהוא לא מספר: ‏`ERR not a number`.
- פקודה לא מוכרת: ‏`ERR unknown command`.

### קוד התחלה
```python title=calc_protocol.py
def handle(command):
    # TODO: split, check the parts, compute, return a string
    pass

tests = ["ADD 3 4", "mul 6 7", "DIV 7 2", "DIV 1 0", "SUB 10", "ADD x 2", "POW 2 3", ""]
for cmd in tests:
    print(f"'{cmd}' -> {handle(cmd)}")
```

### רמז
`command.split()` נותן רשימה. האיבר הראשון הוא הפקודה (עשה לו `upper()`), והשאר הם המספרים. ‏`""` נותן רשימה ריקה: טפל במקרה הזה קודם.

### רמז
סדר הבדיקות קובע איזו שגיאה תצא. בדוק קודם שהפקודה מוכרת, אחר כך את מספר הארגומנטים, אחר כך את ההמרה ל-int, ורק בסוף חשב.

### פתרון
```python title=calc_protocol.py
def handle(command):
    parts = command.split()
    if not parts:
        return "ERR unknown command"
    op = parts[0].upper()
    if op not in ["ADD", "SUB", "MUL", "DIV"]:
        return "ERR unknown command"
    if len(parts) != 3:
        return "ERR need 2 numbers"
    try:
        a = int(parts[1])
        b = int(parts[2])
    except ValueError:
        return "ERR not a number"
    if op == "ADD":
        return str(a + b)
    if op == "SUB":
        return str(a - b)
    if op == "MUL":
        return str(a * b)
    if b == 0:
        return "ERR division by zero"
    return str(a / b)

tests = ["ADD 3 4", "mul 6 7", "DIV 7 2", "DIV 1 0", "SUB 10", "ADD x 2", "POW 2 3", ""]
for cmd in tests:
    print(f"'{cmd}' -> {handle(cmd)}")
```

### פלט צפוי
```text
'ADD 3 4' -> 7
'mul 6 7' -> 42
'DIV 7 2' -> 3.5
'DIV 1 0' -> ERR division by zero
'SUB 10' -> ERR need 2 numbers
'ADD x 2' -> ERR not a number
'POW 2 3' -> ERR unknown command
'' -> ERR unknown command
```

### הסבר
הפונקציה **אף פעם לא קורסת**: כל קלט מוזר הופך לתשובת `ERR`. זה הכלל הכי חשוב בשרת. אם שרת קורס על קלט לא צפוי, כל אחד ברשת יכול להפיל אותו. ‏`return` באמצע הפונקציה יוצא ממנה מיד, וכך נמנעים מקינון עמוק של `if`. כשתגיע לפרק 2, הפונקציה הזו תיכנס כמעט כמו שהיא לתוך לולאת ה-`recv` / `send` של השרת. כל מה שיתווסף זה ה-socket מסביב.

## שאלות נפוצות

### כתבתי `python` ב-cmd וקיבלתי "is not recognized"
Python לא נוספה ל-PATH בהתקנה. נסה `py` במקום `python` (ה-launcher של Windows, שמותקן תמיד), למשל `py hello.py`. לתיקון קבוע: הרץ שוב את קובץ ההתקנה, בחר Modify, וסמן Add Python to environment variables.

### כתבתי `python` ונפתחה חנות של מיקרוסופט
זה קיצור דרך של Windows שמחכה במקום Python אמיתית. אחרי שמתקינים מ-python.org: הגדרות ← אפליקציות ← אפליקציות מתקדמות ← "כינויים להפעלת אפליקציה" (App execution aliases), ומכבים את שני ה-`python`.

### קיבלתי `IndentationError`
ההזחה לא עקבית: שורה אחת עם 4 רווחים ואחרת עם 3, או ערבוב של Tab ורווחים. ב-VS Code, ‏Tab תמיד שם 4 רווחים, אז מספיק למחוק את ההזחה בשורה הבעייתית ולהזיח מחדש.

### `import random` פתאום לא עובד
כנראה קראת לאחד הקבצים שלך `random.py` (או `socket.py`), ו-Python טוענת אותו במקום המודול האמיתי. שנה את שם הקובץ, ומחק את התיקייה `__pycache__` אם נוצרה.

### מה זה `if __name__ == "__main__":` שמופיע בקוד של הספר?
הקוד שבתוך ה-`if` הזה רץ רק כשמריצים את הקובץ ישירות, ולא כשקובץ אחר עושה לו `import`. ככה אפשר לכתוב קובץ עם פונקציות שימושיות וגם קוד שמריץ אותן, בלי שה-import יריץ גם את הקוד. בתרגילים כאן לא צריך את זה, אבל אל תיבהל כשתראה את זה בספר.
