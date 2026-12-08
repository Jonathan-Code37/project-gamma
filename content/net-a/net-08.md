# net-08 · שכבת הקו

פרק 8 בספר (עמ׳ 282–321). בפרק הקודם הנחנו שחבילה עוברת "איכשהו" מנתב לנתב. **שכבת הקו**, השכבה השנייה, היא ה"איכשהו" הזה. היא מעבירה מידע רק בין שתי ישויות **שמחוברות ישירות**, בלי אף תחנה באמצע: מהמחשב לנתב, מהנתב לנתב הבא, וכן הלאה. שכבת הרשת מחליטה על הדרך כולה, ושכבת הקו דואגת לכל צעד בה.

#### איפה היא ממומשת

בכרטיס הרשת. כרטיס Ethernet מממש את פרוטוקול Ethernet, וכרטיס WiFi מממש את WiFi. בפרק הזה מדברים על Ethernet, חיבור בכבל. כרטיס Ethernet לא יכול לדבר ישירות עם כרטיס WiFi. כשמחשב בכבל מדבר עם טלפון ב-WiFi, הנתב באמצע מתרגם.

#### כתובת MAC

כדי לשלוח מסגרת (Frame, כך נקראת "חבילה" בשכבה הזו) צריך כתובת. הכתובת של שכבת הקו נקראת **כתובת MAC**, ו-`ipconfig /all` קורא לה Physical Address (שאלה 2).

- **שישה בתים.** ‏`ipconfig` כותב אותם עם מקפים, `08-BF-B8-12-34-56`, ו-Scapy ו-Wireshark עם נקודתיים ובאותיות קטנות, `08:bf:b8:12:34:56`. זו אותה כתובת (שאלה 3).
- **שלושת הבתים הראשונים הם מזהה היצרן** (OUI). כל יצרן קונה מזהה כזה, ולכן אפשר לדעת מי ייצר כרטיס לפי הכתובת שלו (שאלה 4). שלושת האחרונים הם מספר שהיצרן נתן לכרטיס.
- **הכתובת צרובה בכרטיס**, בניגוד לכתובת IP, שהיא לוגית. אבל מערכת ההפעלה יכולה לשלוח בשמה כתובת אחרת. טלפונים עושים את זה כל הזמן, כדי שאי אפשר יהיה לעקוב אחריהם בין רשתות.

#### שני ביטים מיוחדים בבית הראשון

| ביט בבית הראשון | כבוי (0) | דולק (1) |
|---|---|---|
| הנמוך ביותר | ‏Unicast: כתובת של כרטיס אחד | ‏Multicast: כתובת של קבוצה |
| השני מהסוף | כתובת שהיצרן צרב | כתובת שמישהו קבע מקומית (Locally Administered) |

**‏`FF:FF:FF:FF:FF:FF`** היא **Broadcast**, הקבוצה של כל הישויות ברשת. מסגרת אליה מגיעה לכולם. כל הביטים בה דולקים, ולכן היא גם Multicast. ‏`03:04:05:06:07:08` היא Multicast, כי `03` הוא `00000011`. ‏`D4:BE:D9:D6:0C:2A` היא Unicast, כי `D4` הוא `11010100` (שאלות 6 עד 8).

#### מבנה מסגרת Ethernet

| שדה | גודל | מה יש בו |
|---|---|---|
| ‏Preamble | ‏8 בתים | רצף קבוע שאומר "מתחילה מסגרת". ‏Wireshark לא מראה אותו |
| ‏Destination | ‏6 בתים | כתובת ה-MAC של היעד. הכרטיס בודק אותה ראשונה |
| ‏Source | ‏6 בתים | כתובת ה-MAC של השולח |
| ‏Type | ‏2 בתים | מה יש בפנים: `0x0800` הוא IPv4, ‏`0x0806` הוא ARP, ‏`0x86DD` הוא IPv6 |
| ‏Data | ‏46 עד 1500 בתים | המידע. אם הוא קצר מ-46, מוסיפים אפסים בסוף |
| ‏FCS | ‏4 בתים | ‏CRC-32 לגילוי שגיאות. גם אותו Wireshark לא מראה ב-Windows |

**הספר כותב שהמידע צריך להיות באורך 64 בתים לפחות. זה לא מדויק.** ‏64 הוא האורך המינימלי של **כל המסגרת**: ‏14 בתים של כותרת, ‏46 של מידע ו-4 של FCS. בלי ה-FCS יוצא 60, ובאמת כל מסגרת שהגיעה אלינו הייתה באורך 60 לפחות (שאלות 10 ו-11).

#### ARP: מכתובת IP לכתובת MAC

מחשב A יודע את כתובת ה-IP של B, למשל מ-DNS. כדי לבנות מסגרת הוא צריך גם את כתובת ה-MAC של B. לזה יש **ARP** (Address Resolution Protocol):

**1.** ‏A שולח ל-Broadcast שאלה (Request, ‏opcode 1): "למי יש את `10.0.0.2`? תגיד ל-`10.0.0.1`".

**2.** כל הישויות ברשת מקבלות את השאלה. רק B עונה (Reply, ‏opcode 2), ישירות ל-A ולא ל-Broadcast: "‏`10.0.0.2` נמצא ב-MAC הזה".

**3.** ‏A שומר את התשובה ב-**ARP Cache**, כדי לא לשאול שוב לפני כל חבילה. ‏`arp -a` מראה את המטמון (שאלה 17).

‏ARP הוא של שכבה 2 בלבד, ולכן **נתב לא מעביר אותו הלאה**. כשהיעד ברשת אחרת, המחשב בכלל לא שואל עליו. הוא שואל על ה-Default Gateway ושולח אליו את המסגרת. את ההחלטה הזו הוא מקבל לפי מסכת הרשת (שאלה 19).

#### רכיבי רשת

| רכיב | שכבה | מה הוא מכיר | מה הוא עושה עם מסגרת |
|---|---|---|---|
| ‏Hub (רכזת) | ‏1, הפיזית | כלום | מעתיק אותה לכל הפורטים חוץ מזה שממנו הגיעה |
| ‏Switch (מתג) | ‏2, הקו | כתובות MAC | שולח רק לפורט של היעד. כשהוא לא יודע איפה היעד, מתנהג כמו Hub |
| ‏Router (נתב) | ‏3, הרשת | כתובות IP | בוחר לאן להמשיך לפי טבלת הניתוב (פרק 7) |

ה-Switch לומד לבד: על כל מסגרת שמגיעה הוא רושם בטבלה "כתובת המקור הזו נמצאת בפורט הזה". המחשבים לא יודעים שיש Hub או Switch. את הנתב, לעומת זאת, הם חייבים להכיר (שאלות 22 עד 24).

#### התנגשויות

כשכמה ישויות מחוברות ל**ערוץ משותף**, למשל דרך Hub, ושתיים משדרות באותו רגע, המידע מתערבב. זו **התנגשות** (Collision), והזמן שלה מבוזבז. ב-**ALOHA**, אחד הפרוטוקולים הראשונים, תחנה משדרת מיד ומקשיבה לערוץ. אם מה שהיא שומעת שונה ממה ששידרה, היא מחכה זמן **אקראי** ומנסה שוב. אם שתיהן יחכו אותו זמן קבוע, הן יתנגשו שוב ושוב (שאלה 25). ‏Switch פותר את הבעיה מראש: הוא מחזיק מסגרת עד שהקו לפורט היעד פנוי. ב-WiFi אין Switch באוויר, ושם צריך פתרונות אחרים.

#### מה בדקנו בעצמנו

כל הקוד בפרק רץ אצלנו על Windows 11 עם Scapy 2.8, בלי הרשאות מנהל.

- **‏ARP עובד מ-Scapy בלי הרשאות מנהל.** הנתב ענה תוך שבריר שנייה, והכתובת שקיבלנו זהה לזו שב-`arp -a` (שאלה 17). רק `arp -d`, שמוחק שורה מהמטמון, דורש הרשאות מנהל, כמו שהספר כותב.
- **הנתב עונה ל-ping שנשלח ל-Broadcast בשכבה 2, ומתעלם מ-ping שנשלח ל-MAC של מישהו אחר.** זה נכון גם כשכתובת ה-IP היא שלו (שאלה 20).
- **‏`sendp` בלי שכבת Ethernet שולח לרשת שטויות.** בדקנו בדיוק אילו, ב-Wireshark (שאלה 21).
- **‏FCS שחישבנו בפייתון עבר את הבדיקה של Wireshark** (שאלה 12).
- **הספר אומר שכל המסגרות שהגיעו אלינו הגיעו מהנתב.** אצלנו, בתוך 3 שניות, הגיעו מסגרות גם משלושה מכשירים אחרים בבית (שאלה 9).

את כתובות ה-MAC שלנו, של הנתב ושל המכשירים בבית הסתרנו מהפלטים. בכל מקום שכתוב `xx` הייתה כתובת אמיתית.

## net-08.q01 · mcq · 1
מה התפקיד של שכבת הקו?

- [ ] למצוא את הדרך הטובה ביותר מהמחשב שלך לשרת באינטרנט
- [x] להעביר מידע בין שתי ישויות שמחוברות זו לזו ישירות
- [ ] להבטיח שכל המידע יגיע ליעד בסדר הנכון
- [ ] לתרגם שמות אתרים לכתובות IP

### הסבר
שכבת הקו אחראית על **צעד אחד** בדרך: מהמחשב לנתב, או מנתב לנתב שמחובר אליו בכבל, ב-WiFi, או בכל דרך אחרת. היא לא יודעת מה היעד הסופי. את הדרך כולה בוחרת שכבת הרשת (פרק 7). סדר ואמינות הם של TCP, בשכבת התעבורה (פרק 6), ותרגום שמות הוא DNS, בשכבת האפליקציה (פרק 4).

## net-08.q02 · theory · 1
**מה כתובת ה-MAC שלך?** הרצנו `ipconfig /all`. אלה השורות שחשובות כאן, אחרי שהסתרנו חלק מהכתובות:

```text
Ethernet adapter Ethernet:
   Description . . . . . . . . . . . : Realtek PCIe GbE Family Controller
   Physical Address. . . . . . . . . : 08-BF-B8-xx-xx-xx
   IPv4 Address. . . . . . . . . . . : 192.168.1.5(Preferred)
Wireless LAN adapter WiFi:
   Description . . . . . . . . . . . : Intel(R) Wi-Fi 6 AX201 160MHz
   Physical Address. . . . . . . . . : C4-3D-1A-xx-xx-D1
Wireless LAN adapter Local Area Connection* 9:
   Description . . . . . . . . . . . : Microsoft Wi-Fi Direct Virtual Adapter #2
   Physical Address. . . . . . . . . : C6-3D-1A-xx-xx-D1
Tunnel adapter Teredo Tunneling Pseudo-Interface:
   Physical Address. . . . . . . . . : 00-00-00-00-00-00-00-E0
```

‏א. באיזה כרטיס המחשב משתמש עכשיו, ואיך יודעים?

‏ב. למה צריך `/all`?

‏ג. הכתובת של ה-Wi-Fi Direct כמעט זהה לכתובת של כרטיס ה-WiFi. מה ההבדל, ולמה?

‏ד. מה מוזר בכתובת של Teredo?

### פתרון
‏א. בכרטיס **Ethernet**. רק לו יש `IPv4 Address`. כרטיס ה-WiFi לא מחובר לשום רשת. גם Scapy בחר בו: ‏`conf.iface` הוא `Ethernet`, ו-`get_if_hwaddr(conf.iface)` מחזיר את אותה כתובת, עם נקודתיים.

‏ב. בלי `/all`, הפקודה `ipconfig` לא מראה את ה-Physical Address בכלל, רק כתובות IP.

‏ג. ההבדל רק בבית הראשון: `C4` הוא `11000100`, ו-`C6` הוא `11000110`. ‏Windows יצר כרטיס וירטואלי, ונתן לו את הכתובת של הכרטיס האמיתי עם **הביט השני מהסוף דולק**: "כתובת שנקבעה מקומית". כך שתי הכתובות שונות, ואף אחת מהן לא מתנגשת בכתובת שיצרן צרב.

‏ד. היא באורך **שמונה** בתים, ולא שישה. ‏Teredo הוא לא כרטיס רשת אמיתי, אלא מנהרה של IPv6 בתוך IPv4. אין לו כתובת Ethernet, ו-Windows פשוט מציג במקומה מספר.

### הסבר
במחשב אחד יש בדרך כלל כמה "כרטיסים": אמיתיים, וירטואליים ומנהרות. לכל אחד יש כתובת משלו. הכתובת שרואים בהסנפה היא של הכרטיס שהמסגרת באמת יצאה ממנו. גם `getmac /v` מראה את הכתובות, בטבלה קצרה יותר.

## net-08.q03 · code · 2
**כתובת MAC תקינה?** (תרגיל 8.6 בספר.) כתוב פונקציה `is_valid_mac(text)` שמחזירה `True` אם הטקסט הוא כתובת בפורמט `AA:BB:CC:DD:EE:FF`. מותר להשתמש גם באותיות קטנות. כתוב גם `vendor_id(mac)`, שמחזירה את מזהה היצרן באותיות גדולות. הרץ על כל הקלטים ברשימה.

### קוד התחלה
```python title=mac_check.py
def is_valid_mac(text):
    # TODO: six parts separated by ':', each exactly two hex digits
    pass


def vendor_id(mac):
    # TODO: the first three bytes, in capital letters
    pass


TESTS = ["11:22:33:44:55:66", "FF:FF:FF:FF:FF:FF", "AB:12:cd:34:31:21",
         "11:22:33:44:55:66:77", "11-22-33-44-55-66", "11:22:33:44:55",
         "1H:22:33:44:55:66", "+1:22:33:44:55:66", " 1:22:33:44:55:66"]

for text in TESTS:
    if is_valid_mac(text):
        print(f"{text!r:<24} Valid    vendor {vendor_id(text)}")
    else:
        print(f"{text!r:<24} Invalid")
```

### רמז
‏`text.split(":")` מחזיר רשימה של החלקים. צריכים להיות בדיוק שישה, וכל אחד באורך 2.

### רמז
אל תבדוק עם `int(part, 16)`. היא מקבלת גם `"+1"` וגם `" 1"`, כי היא מתעלמת מרווח ומסימן. עדיף לבדוק כל תו מול מחרוזת של הספרות המותרות.

### פתרון
```python title=mac_check.py
HEX_DIGITS = "0123456789abcdefABCDEF"


def is_valid_mac(text):
    """True if text looks like AA:BB:CC:DD:EE:FF: six parts, two hex digits each."""
    parts = text.split(":")
    if len(parts) != 6:
        return False
    for part in parts:
        if len(part) != 2:
            return False
        for ch in part:
            if ch not in HEX_DIGITS:
                return False
    return True


def vendor_id(mac):
    """The first three bytes, in capital letters."""
    return ":".join(mac.split(":")[:3]).upper()


TESTS = ["11:22:33:44:55:66", "FF:FF:FF:FF:FF:FF", "AB:12:cd:34:31:21",
         "11:22:33:44:55:66:77", "11-22-33-44-55-66", "11:22:33:44:55",
         "1H:22:33:44:55:66", "+1:22:33:44:55:66", " 1:22:33:44:55:66"]

for text in TESTS:
    if is_valid_mac(text):
        print(f"{text!r:<24} Valid    vendor {vendor_id(text)}")
    else:
        print(f"{text!r:<24} Invalid")
```

### פלט צפוי
```text
'11:22:33:44:55:66'      Valid    vendor 11:22:33
'FF:FF:FF:FF:FF:FF'      Valid    vendor FF:FF:FF
'AB:12:cd:34:31:21'      Valid    vendor AB:12:CD
'11:22:33:44:55:66:77'   Invalid
'11-22-33-44-55-66'      Invalid
'11:22:33:44:55'         Invalid
'1H:22:33:44:55:66'      Invalid
'+1:22:33:44:55:66'      Invalid
' 1:22:33:44:55:66'      Invalid
```

### הסבר
- **‏`{text!r}`** מדפיס את המחרוזת עם המירכאות, ואז רואים את הרווח בקלט האחרון.
- **‏`11-22-33-44-55-66` לא תקינה כאן**, כי ביקשנו נקודתיים. זו אותה כתובת שבפורמט של `ipconfig`. אם רוצים לקבל את שני הפורמטים, מתחילים ב-`text.replace("-", ":")`.
- **‏`FF:FF:FF:FF:FF:FF` תקינה,** אבל מזהה היצרן שלה לא שייך לשום יצרן. זו Broadcast. שאלה 7 מזהה אותה.
- הספר מציע גם ביטוי רגולרי: `re.fullmatch(r"[0-9A-Fa-f]{2}(:[0-9A-Fa-f]{2}){5}", text)`. זה עובד, אבל הלולאה ברורה יותר כשלא מכירים ביטויים רגולריים.

## net-08.q04 · mcq · 2
‏`ipconfig /all` כותב שהכרטיס שלנו הוא **Realtek** PCIe GbE. ‏Scapy ו-Wireshark אומרים שהמזהה `08:BF:B8` שייך ל-**ASUSTek**. מי צודק?

- [ ] ‏`ipconfig`. ‏Scapy משתמש ברשימת יצרנים ישנה
- [ ] ‏Scapy. ‏`ipconfig` מציג רק את שם הדרייבר
- [x] שניהם. השבב של Realtek, אבל הכתובת שייכת ל-ASUS, שהרכיבה אותו על הלוח שלה
- [ ] אף אחד. הכתובת הוחלפה על ידי Windows

### הסבר
את מזהה היצרן קונה מי שצורב את הכתובת בכרטיס. במחשב שלנו כרטיס הרשת הוא חלק מלוח האם של ASUS, ו-ASUS צרבה בו כתובת מהטווח שלה, גם אם השבב עצמו של Realtek. ככה זה גם בהרבה נתבים וטלפונים.

‏Windows לא החליף את הכתובת: הביט השני מהסוף בבית `08` כבוי, כלומר זו כתובת של יצרן. אפשר לשאול את Scapy בעצמך: `conf.manufdb._get_manuf("08:bf:b8:12:34:56")` מחזיר `ASUSTek COMPUTER INC.`. ‏Wireshark מראה את אותו שם בעמודת המקור. האתר שהספר ממליץ עליו (coffer.com) עדיין עובד, אבל שתי הדרכים האלה עובדות גם בלי אינטרנט.

## net-08.q05 · mcq · 2
(תרגיל 8.5 בספר.) הורד את `Layer2_Broadcast.pcap` מהקישור שבספר. **כמה מסגרות נשלחו לכתובת Broadcast?**

- [ ] ‏2
- [x] ‏3
- [ ] ‏4
- [ ] ‏12

### הסבר
המסגרות 8, ‏12 ו-17. כולן שאלות ARP. המסנן הוא `eth.dst == ff:ff:ff:ff:ff:ff`. בדקנו את הקובץ עם tshark:

- **‏12 היא המלכודת.** המסנן `eth.dst.ig == 1` ("ביט הקבוצה דולק") מחזיר 12 מסגרות. תשע מהן הן הודעות STP של Switch, ששולח ל-`01:80:C2:00:00:00`. זו כתובת Multicast, ולא Broadcast.
- **‏4 היא מספר מסגרות ה-ARP.** אחת מהן, מסגרת 9, היא תשובה, והיא נשלחת ישירות לשואל ולא לכולם.
- **שאלה למחשבה:** מסגרות 12 ו-17 הן אותה שאלה בדיוק: "למי יש את `192.168.14.200`?". אף אחד לא ענה, אז המחשב שאל שוב.

## net-08.q06 · mcq · 2
איזו מהכתובות היא כתובת **Multicast**?

- [ ] ‏`3E:AD:AC:11:22:33`
- [x] ‏`01:80:C2:00:00:00`
- [ ] ‏`D4:BE:D9:D6:0C:2A`
- [ ] ‏`02:00:00:00:00:01`

### הסבר
מסתכלים רק על הביט הנמוך ביותר בבית הראשון. ‏`01` הוא `00000001`: הביט דולק, וזו Multicast. זו הכתובת של STP, הפרוטוקול שבו Switch-ים מדברים זה עם זה.

**‏`3E`** הוא `00111110`: הביט הנמוך כבוי, אבל הביט שלידו דולק. זו כתובת Unicast שנקבעה מקומית. כתובת כזו הופיעה ב-`arp -a` שלנו: כנראה טלפון בבית, שממציא לעצמו כתובת אקראית לכל רשת. **‏`02`** גם הוא Unicast מקומי. **‏`D4`** הוא `11010100`, כתובת רגילה של יצרן.

טריק מהיר: הספרה ה**שנייה** של הכתובת מספיקה. אם היא אי-זוגית (1, ‏3, ‏5, ‏7, ‏9, ‏B, ‏D, ‏F), הכתובת היא Multicast.

## net-08.q07 · code · 2
**איזה סוג כתובת?** (תרגיל 8.16 בספר, ועוד קצת.) כתוב `kind(mac)`, שמחזירה `"broadcast"`, ‏`"multicast"` או `"unicast"`, ו-`scope(mac)`, שמחזירה לכתובת Unicast את `"local"` או `"global"`, ולכל כתובת אחרת את `"-"`. הפונקציות צריכות לקבל גם מקפים וגם נקודתיים.

### קוד התחלה
```python title=mac_kind.py
def first_byte(mac):
    # TODO: the first byte as a number (accept '-' and ':')
    pass


def kind(mac):
    # TODO: broadcast / multicast / unicast
    pass


def scope(mac):
    # TODO: '-' unless unicast; then local if the second-lowest bit is on
    pass


ADDRESSES = ["08:BF:B8:12:34:56", "3e:ad:ac:11:22:33", "02:00:00:00:00:01",
             "01-00-5e-00-00-fb", "01:80:C2:00:00:00", "33:33:00:00:00:01",
             "ff-ff-ff-ff-ff-ff"]

for mac in ADDRESSES:
    print(f"{mac}  first byte {first_byte(mac):08b}  {kind(mac):<9} {scope(mac)}")
```

### רמז
‏`int("3e", 16)` הוא 62. ‏`number & 0b01` בודק את הביט הנמוך ביותר, ו-`number & 0b10` את השני מהסוף.

### רמז
את Broadcast צריך לבדוק **לפני** Multicast. גם בה הביט הנמוך דולק.

### פתרון
```python title=mac_kind.py
def first_byte(mac):
    return int(mac.replace("-", ":").split(":")[0], 16)


def kind(mac):
    """broadcast / multicast / unicast, by the lowest bit of the first byte."""
    if mac.upper().replace("-", ":") == "FF:FF:FF:FF:FF:FF":
        return "broadcast"
    if first_byte(mac) & 0b01:
        return "multicast"
    return "unicast"


def scope(mac):
    """For a unicast address: local if the second-lowest bit is on, otherwise global."""
    if kind(mac) != "unicast":
        return "-"
    return "local" if first_byte(mac) & 0b10 else "global"


ADDRESSES = ["08:BF:B8:12:34:56", "3e:ad:ac:11:22:33", "02:00:00:00:00:01",
             "01-00-5e-00-00-fb", "01:80:C2:00:00:00", "33:33:00:00:00:01",
             "ff-ff-ff-ff-ff-ff"]

for mac in ADDRESSES:
    print(f"{mac}  first byte {first_byte(mac):08b}  {kind(mac):<9} {scope(mac)}")
```

### פלט צפוי
```text
08:BF:B8:12:34:56  first byte 00001000  unicast   global
3e:ad:ac:11:22:33  first byte 00111110  unicast   local
02:00:00:00:00:01  first byte 00000010  unicast   local
01-00-5e-00-00-fb  first byte 00000001  multicast -
01:80:C2:00:00:00  first byte 00000001  multicast -
33:33:00:00:00:01  first byte 00110011  multicast -
ff-ff-ff-ff-ff-ff  first byte 11111111  broadcast -
```

### הסבר
- **‏`{number:08b}`** מדפיס את המספר בבינארי, עם אפסים משמאל עד 8 ספרות. זה מה שהספר עושה עם המחשבון של Windows.
- **‏`01:00:5E:...`** היא Multicast של IPv4, ו-`33:33:...` היא Multicast של IPv6. שאלה 8 מראה איך מגיעים אליהן מכתובת IP.
- **לא מבדילים local ו-global בכתובת קבוצה.** הביט השני קיים גם בה, אבל המשמעות שלו נוגעת לכתובות של כרטיסים. לכן `scope` מחזירה `-`.

## net-08.q08 · code · 3
**מ-IP של קבוצה ל-MAC של קבוצה.** ב-`arp -a` שלנו הופיעו שורות "static" כמו `224.0.0.251` עם `01-00-5e-00-00-fb`. ‏Windows לא שאל עליהן ב-ARP, אלא **חישב** אותן: כתובת Multicast של IPv4 (מ-`224.0.0.0` עד `239.255.255.255`) הופכת ל-MAC כך: `01:00:5e`, ואחריו **‏23 הביטים הנמוכים** של כתובת ה-IP.

כתוב `multicast_mac(ip)`. היא תזרוק `ValueError` על כתובת שאינה Multicast. השווה מול כל שורות ה-static, וגלה כמה כתובות IP שונות מקבלות את אותה כתובת MAC.

### קוד התחלה
```python title=multicast_mac.py
import ipaddress


def multicast_mac(ip):
    # TODO: check the first 4 bits are 1110, keep the low 23 bits, put 01:00:5e in front
    pass


# the static rows of our arp -a, written the way Windows prints them
ARP_A = {"224.0.0.2": "01-00-5e-00-00-02", "224.0.0.22": "01-00-5e-00-00-16",
         "224.0.0.251": "01-00-5e-00-00-fb", "224.0.0.252": "01-00-5e-00-00-fc",
         "224.0.0.253": "01-00-5e-00-00-fd", "239.255.255.250": "01-00-5e-7f-ff-fa"}

for ip, windows in ARP_A.items():
    ours = multicast_mac(ip)
    print(f"{ip:<16} {ours}  same as arp -a: {ours == windows.replace('-', ':')}")

# TODO: build the list of all multicast addresses that share the MAC of 224.0.0.251
```

### רמז
‏`int(ipaddress.IPv4Address(ip))` הופך כתובת למספר של 32 ביטים. ‏`value >> 28` הם 4 הביטים העליונים, וב-Multicast הם `0b1110`. ‏`value & 0x7FFFFF` הם 23 הביטים הנמוכים.

### רמז
בכתובת Multicast, ‏4 ביטים קבועים ו-28 משתנים. ה-MAC שומר רק 23 מהם. כמה ביטים הולכים לאיבוד, וכמה כתובות זה נותן? אל תעבור בלולאה על כל 268 מיליון הכתובות: בנה את הכתובות מהביטים.

### פתרון
```python title=multicast_mac.py
import ipaddress


def multicast_mac(ip):
    """IPv4 multicast address -> its Ethernet address: 01:00:5e + the low 23 bits."""
    value = int(ipaddress.IPv4Address(ip))
    if value >> 28 != 0b1110:
        raise ValueError(f"{ip} is not a multicast address (224.0.0.0/4)")
    low23 = value & 0x7FFFFF
    mac = (0x01005E << 24) | low23
    return ":".join(f"{(mac >> shift) & 0xFF:02x}" for shift in range(40, -8, -8))


# the static rows of our arp -a, written the way Windows prints them
ARP_A = {"224.0.0.2": "01-00-5e-00-00-02", "224.0.0.22": "01-00-5e-00-00-16",
         "224.0.0.251": "01-00-5e-00-00-fb", "224.0.0.252": "01-00-5e-00-00-fc",
         "224.0.0.253": "01-00-5e-00-00-fd", "239.255.255.250": "01-00-5e-7f-ff-fa"}

for ip, windows in ARP_A.items():
    ours = multicast_mac(ip)
    print(f"{ip:<16} {ours}  same as arp -a: {ours == windows.replace('-', ':')}")

print()
low23 = int(ipaddress.IPv4Address("224.0.0.251")) & 0x7FFFFF
twins = [ipaddress.IPv4Address((0b1110 << 28) | (high5 << 23) | low23) for high5 in range(32)]
print(len(twins), "multicast addresses share", multicast_mac("224.0.0.251"))
print("for example:", ", ".join(str(ip) for ip in twins[:3]), "...", twins[-1])

for ip in ["192.168.1.5", "255.255.255.255"]:
    try:
        multicast_mac(ip)
    except ValueError as error:
        print("ValueError:", error)
```

### פלט צפוי
```text
224.0.0.2        01:00:5e:00:00:02  same as arp -a: True
224.0.0.22       01:00:5e:00:00:16  same as arp -a: True
224.0.0.251      01:00:5e:00:00:fb  same as arp -a: True
224.0.0.252      01:00:5e:00:00:fc  same as arp -a: True
224.0.0.253      01:00:5e:00:00:fd  same as arp -a: True
239.255.255.250  01:00:5e:7f:ff:fa  same as arp -a: True

32 multicast addresses share 01:00:5e:00:00:fb
for example: 224.0.0.251, 224.128.0.251, 225.0.0.251 ... 239.128.0.251
ValueError: 192.168.1.5 is not a multicast address (224.0.0.0/4)
ValueError: 255.255.255.255 is not a multicast address (224.0.0.0/4)
```

### הסבר
- **למה 32:** מתוך 28 הביטים המשתנים, ה-MAC שומר 23. חמישה הולכים לאיבוד, ו-2 בחזקת 5 הוא 32. כרטיס שמצטרף לקבוצה `224.0.0.251` יקבל גם מסגרות של `225.0.0.251`, ומערכת ההפעלה תזרוק אותן לפי כתובת ה-IP.
- **הבדיקה מול Scapy:** הפונקציה `getmacbyip` של Scapy עושה את אותו חישוב. השווינו את שתיהן על 2000 כתובות Multicast אקראיות, ולא היה אף הבדל.
- **מה הקבוצות האלה:** ‏`224.0.0.251` היא mDNS, שבה מכשירים בבית מכריזים על עצמם (מדפסות, ‏Chromecast). ‏`239.255.255.250` היא SSDP, שבה הם מחפשים זה את זה. ‏`224.0.0.22` היא IGMP, שבה מחשב מודיע לאילו קבוצות הוא שייך.
- **‏`255.255.255.255` היא לא Multicast** אלא Broadcast של IP, ולכן ה-MAC שלה הוא `ff:ff:ff:ff:ff:ff`. גם היא מופיעה ב-`arp -a`.

## net-08.q09 · code · 2
**מי מדבר אליי?** (תרגילים 8.1 ו-8.2 בספר.) כתוב סקריפט שמסניף במשך 5 דקות, ומדפיס את כתובת המקור של כל מסגרת **שנשלחה לכתובת ה-MAC שלך**. כל כתובת מודפסת פעם אחת בלבד. אל תעתיק את הכתובת שלך לקוד: בקש אותה מ-Scapy.

### קוד התחלה
```python title=mac_sniffer.py
import time

from scapy.all import Ether, conf, get_if_hwaddr, sniff

MY_MAC = get_if_hwaddr(conf.iface)     # the address of the card Scapy sniffs on
SECONDS = 300
seen = set()
start = time.time()


def to_me(frame):
    # TODO: True only for Ethernet frames whose destination is MY_MAC
    pass


def print_new_source(frame):
    # TODO: print the source address the first time it shows up
    pass


print(f"sniffing for frames to {MY_MAC} for {SECONDS} seconds...", flush=True)
# TODO: sniff with lfilter, prn and timeout
```

### רמז
‏`sniff(lfilter=to_me, prn=print_new_source, store=False, timeout=SECONDS)`. ‏`lfilter` מחליט אילו מסגרות לקבל, ו-`prn` נקרא על כל מסגרת שהתקבלה. ‏`store=False` חוסך זיכרון: אנחנו לא צריכים את המסגרות אחרי ההדפסה.

### פתרון
```python title=mac_sniffer.py
import time

from scapy.all import Ether, conf, get_if_hwaddr, sniff

MY_MAC = get_if_hwaddr(conf.iface)     # the address of the card Scapy sniffs on
SECONDS = 300
seen = set()
start = time.time()


def to_me(frame):
    return Ether in frame and frame[Ether].dst == MY_MAC


def print_new_source(frame):
    src = frame[Ether].src
    if src not in seen:
        seen.add(src)
        print(f"{time.time() - start:6.1f}s  new source: {src}", flush=True)


print(f"sniffing for frames to {MY_MAC} for {SECONDS} seconds...", flush=True)
sniff(lfilter=to_me, prn=print_new_source, store=False, timeout=SECONDS)
print(f"done: {len(seen)} different sources")
```

### פלט צפוי
```text
sniffing for frames to 08:bf:b8:xx:xx:xx for 300 seconds...
   0.0s  new source: xx:xx:xx:xx:xx:xx
   0.5s  new source: xx:xx:xx:xx:xx:xx
   1.4s  new source: 3e:xx:xx:xx:xx:xx
   2.7s  new source: xx:xx:xx:xx:xx:xx
done: 4 different sources
```
(הריצה שלנו. הסתרנו את הכתובות. הראשונה היא הנתב.)

### הסבר
- **‏`get_if_hwaddr(conf.iface)`** מחזירה את הכתובת של הכרטיס ש-Scapy מסניף עליו. הספר מעתיק את הכתובת ידנית מ-`ipconfig`. זה עובד רק על המחשב שלו, וקל לטעות: צריך להחליף מקפים בנקודתיים ולהקטין אותיות.
- **‏`flush=True`** מדפיס מיד. בלעדיו, כשהפלט הולך לקובץ, השורות מחכות בזיכרון עד סוף הריצה.
- **מה מצאנו:** כמעט כל המסגרות אלינו הגיעו מהנתב (בהסנפה של 20 שניות, 6471 מתוך 6536), כי כל התעבורה מהאינטרנט עוברת דרכו. אבל שלושה מכשירים בבית שלחו לנו מסגרות ישירות, בלי נתב, כי הם באותה רשת. אחד מהם הוא הטלפון עם הכתובת המקומית מ-`3E` (שאלה 6).
- **‏`print frame[Ether].src`** בספר הוא Python 2. ב-Python 3 צריך סוגריים.

## net-08.q10 · mcq · 2
‏Header של ARP מעל Ethernet הוא 28 בתים. כמה בתים של **ריפוד** (אפסים) יש במסגרת של תשובת ARP שמגיעה מהנתב?

- [ ] ‏0. ‏ARP לא צריך ריפוד
- [x] ‏18
- [ ] ‏22
- [ ] ‏36

### הסבר
מה שבא אחרי ה-Header של Ethernet צריך להיות באורך **46** בתים לפחות, ו-46 פחות 28 הוא 18. במסגרת יש 14 בתים של Header, ‏28 של ARP ו-18 של ריפוד, כלומר 60, ועוד 4 של FCS שלא רואים. בדקנו: התשובה שקיבלנו מהנתב הייתה באורך 60, ו-Scapy הראה אחרי ה-ARP שכבה בשם Padding עם 18 אפסים.

‏**22** יוצא כשמחשבים לפי מינימום של 64 בלי לספור את ה-FCS: ‏64 פחות 14 פחות 28. ‏**36** יוצא אם מאמינים לספר שהמידע עצמו צריך להיות באורך 64. שתי הטעויות נפוצות.

## net-08.q11 · theory · 2
שלחנו שאלת ARP לנתב. ב-Scapy השאלה שלנו היא באורך **42** בתים, והתשובה של הנתב באורך **60**. גם בקובץ של הספר, `Layer2_Broadcast.pcap`, מסגרת 8 היא באורך 42 ומסגרת 9 באורך 60. אבל ראינו בשאלה 10 שמסגרת לא יכולה להיות קצרה מ-60. איך מסגרת של 42 בתים מופיעה בהסנפה?

### פתרון
הריפוד מתווסף **אחרי** הנקודה שבה מסניפים. ‏Wireshark ו-Scapy מקבלים עותק של המסגרת היוצאת לפני שהכרטיס מוסיף לה את האפסים ואת ה-FCS. לכן אצל השולח היא נראית באורך 42.

בדרך החוצה הכרטיס מרפד אותה ל-60 ומוסיף FCS, וכך היא עוברת בכבל: ‏64 בתים. הכרטיס של המקבל בודק ומוריד את ה-FCS, ולכן אצלו רואים 60, עם 18 אפסים.

בקובץ של הספר: מסגרת 8 נשלחה **מהמחשב שהסניף** (`192.168.14.153`), ולכן היא 42. מסגרת 9 היא תשובה ש**הגיעה** אליו, ולכן היא 60. כך אפשר לנחש איזה מחשב הסניף.

### הסבר
ראינו את אותו דבר עם ping: הבקשות שלנו היו באורך 52 ו-55 בתים בהסנפה, והתשובות של הנתב ושל Google היו 60. בכל פעם שמסגרת קצרה מ-60, זו מסגרת שיצאה מהמחשב שמסניף.

## net-08.q12 · code · 3
**בונים מסגרת, כולל FCS.** כתוב `build_frame(dst, src, ethertype, data)`, שמחזירה את כל המסגרת כ-`bytes`: ‏Header, מידע מרופד באפסים ל-46 בתים לפחות, ו-FCS. כתוב גם `parse_frame(raw)`, שמפרקת מסגרת ובודקת אם ה-FCS נכון.

ה-FCS הוא `zlib.crc32` של כל מה שלפניו, ונכתב **מהבית הנמוך לגבוה** (`struct.pack("<I", ...)`). ב-Type נשתמש ב-`0x88B5`, ערך ששמור לניסויים מקומיים.

### קוד התחלה
```python title=frame_tool.py
import struct
import zlib

MIN_DATA = 46   # 64 bytes minimum = 14 header + 46 data + 4 FCS


def mac_to_bytes(mac):
    return bytes(int(part, 16) for part in mac.split(":"))


def bytes_to_mac(raw):
    return ":".join(f"{b:02x}" for b in raw)


def build_frame(dst, src, ethertype, data):
    # TODO: header (dst, src, type as 2 bytes, big end first), pad data to MIN_DATA, append the FCS
    pass


def parse_frame(raw):
    # TODO: return dst, src, ethertype, data, fcs_ok
    pass


if __name__ == "__main__":
    frame = build_frame("ff:ff:ff:ff:ff:ff", "02:00:00:00:00:01", 0x88B5, b"hello")
    print("length:", len(frame))
    print("header:", frame[:14].hex(" "))
    print("fcs:   ", frame[-4:].hex(" "))
    dst, src, ethertype, data, ok = parse_frame(frame)
    print(f"parsed: dst={dst} src={src} type=0x{ethertype:04x} data={data[:5]} +{len(data) - 5} zeros, fcs ok={ok}")

    damaged = bytearray(frame)
    damaged[20] ^= 0b00000001                # one bit flips on the cable
    print("one bit flipped -> fcs ok =", parse_frame(bytes(damaged))[4])

    big = build_frame("02:00:00:00:00:02", "02:00:00:00:00:01", 0x88B5, bytes(100))
    print("100 bytes of data -> length", len(big), "(no padding)")
```

### רמז
‏`struct.pack("!H", 0x88B5)` נותן `b'\x88\xb5'`. הסימן `!` הוא "סדר רשת", מהבית הגבוה לנמוך. ‏`bytes(n)` הוא n אפסים.

### רמז
ב-`parse_frame`, ה-FCS הוא 4 הבתים האחרונים (`raw[-4:]`). מחשבים CRC על כל מה שלפניהם ומשווים.

### פתרון
```python title=frame_tool.py
import struct
import zlib

MIN_DATA = 46   # 64 bytes minimum = 14 header + 46 data + 4 FCS


def mac_to_bytes(mac):
    return bytes(int(part, 16) for part in mac.split(":"))


def bytes_to_mac(raw):
    return ":".join(f"{b:02x}" for b in raw)


def build_frame(dst, src, ethertype, data):
    """Header + data padded with zeros to 46 bytes + FCS (CRC-32, low byte first)."""
    header = mac_to_bytes(dst) + mac_to_bytes(src) + struct.pack("!H", ethertype)
    if len(data) < MIN_DATA:
        data = data + bytes(MIN_DATA - len(data))
    frame = header + data
    return frame + struct.pack("<I", zlib.crc32(frame))


def parse_frame(raw):
    """Split a frame that ends with an FCS. Returns dst, src, type, data, fcs_ok."""
    body, fcs = raw[:-4], raw[-4:]
    fcs_ok = struct.pack("<I", zlib.crc32(body)) == fcs
    dst, src = bytes_to_mac(body[0:6]), bytes_to_mac(body[6:12])
    (ethertype,) = struct.unpack("!H", body[12:14])
    return dst, src, ethertype, body[14:], fcs_ok


if __name__ == "__main__":
    frame = build_frame("ff:ff:ff:ff:ff:ff", "02:00:00:00:00:01", 0x88B5, b"hello")
    print("length:", len(frame))
    print("header:", frame[:14].hex(" "))
    print("fcs:   ", frame[-4:].hex(" "))
    dst, src, ethertype, data, ok = parse_frame(frame)
    print(f"parsed: dst={dst} src={src} type=0x{ethertype:04x} data={data[:5]} +{len(data) - 5} zeros, fcs ok={ok}")

    damaged = bytearray(frame)
    damaged[20] ^= 0b00000001                # one bit flips on the cable
    print("one bit flipped -> fcs ok =", parse_frame(bytes(damaged))[4])

    big = build_frame("02:00:00:00:00:02", "02:00:00:00:00:01", 0x88B5, bytes(100))
    print("100 bytes of data -> length", len(big), "(no padding)")
```

### פלט צפוי
```text
length: 64
header: ff ff ff ff ff ff 02 00 00 00 00 01 88 b5
fcs:    05 ea 07 4d
parsed: dst=ff:ff:ff:ff:ff:ff src=02:00:00:00:00:01 type=0x88b5 data=b'hello' +41 zeros, fcs ok=True
one bit flipped -> fcs ok = False
100 bytes of data -> length 118 (no padding)
```

### הסבר
- **בדקנו מול Wireshark:** כתבנו את המסגרת לקובץ pcap, ופתחנו אותו ב-tshark עם ההגדרה `eth.fcs:always` ("יש FCS בסוף כל מסגרת"). ‏Wireshark זיהה את ה-Type כ-Local Experimental Ethertype 1, והראה `Frame check sequence: 0x05ea074d [correct]`. כשהפכנו ביט אחד, הוא כתב `FCS INCORRECT`.
- **למה הבתים הפוכים:** ה-CRC הוא המספר `0x4d07ea05`. ‏Ethernet שולח אותו מהבית הנמוך, ולכן בסוף המסגרת רואים `05 ea 07 4d`. כל שאר השדות נשלחים מהבית הגבוה. זה יוצא דופן, ולכן קל לטעות בו.
- **‏CRC תופס כל שגיאה של ביט בודד**, וגם כמעט כל שגיאה אחרת. מה שהוא לא עושה זה לתקן: כרטיס שמוצא FCS שגוי פשוט זורק את המסגרת, ומישהו בשכבה גבוהה יותר (למשל TCP) צריך לשלוח שוב.
- **‏Scapy מסכים:** ‏`Ether(frame[:-4])` מפרק את אותה מסגרת ל-`dst`, ‏`src` ו-`type` זהים.

## net-08.q13 · theory · 2
הסנפנו 9 שניות במחשב שלנו, וספרנו את הערכים בשדה Type:

| ‏Type | מסגרות |
|---|---|
| ‏`0x0800` | ‏3144 |
| ‏`0x0806` | ‏4 |
| ‏`0x86DD` | ‏4 |
| אין Type (‏Wireshark כותב STP) | ‏5 |
| ‏`0x893A` | ‏1 |
| ‏`0xC0A8` | ‏1 |

‏א. מה יש במסגרות מכל אחד מ-3 הסוגים הראשונים?

‏ב. ב-5 מסגרות ה-STP, במקום Type יש שדה בשם Length עם הערך 38. איך הכרטיס יודע שזה אורך ולא סוג?

‏ג. את המסגרת עם `0xC0A8` שלחנו אנחנו. נחש מה זה. (התשובה המלאה בשאלה 21.)

### פתרון
‏א. ‏`0x0800` הוא IPv4: כמעט כל התעבורה. ‏`0x0806` הוא ARP. ‏`0x86DD` הוא IPv6, ובמקרה שלנו הודעות שמכשירים בבית שולחים לגילוי זה את זה.

‏ב. ערך של **1500 או פחות** הוא אורך, וערך של 1536 (`0x0600`) או יותר הוא סוג. ‏1500 הוא האורך המקסימלי של Data, ולכן אין התנגשות. זו הצורה הישנה של Ethernet (‏IEEE 802.3), והספר מזכיר אותה בהערת שוליים 63. ‏STP הוא הפרוטוקול שבו Switch-ים מדברים זה עם זה. אצלנו הוא הגיע ממכשיר אחר בבית, לא מהנתב.

‏ג. ‏`0xC0A8` הוא `192.168`. זו התחלה של כתובת IP, שהגיעה למקום שבו Wireshark מחפש Type. זה מה שקורה כששולחים חבילת IP עם `sendp`, בלי שכבת Ethernet.

### הסבר
‏`0x893A` הוא IEEE 1905.1, פרוטוקול שבו רכיבים של רשת ביתית (נתב, מגדילי טווח) מגלים זה את זה. גם כתובת המקור שלו מקומית: היא כמעט כתובת הנתב, אבל הביט השני מהסוף דולק, והבית האחרון גדול ב-1. זה אותו טריק כמו ה-Wi-Fi Direct בשאלה 2.

את הטבלה בנינו מקובץ ההסנפה: ‏`tshark -r cap.pcapng -T fields -e eth.type`, ואחר כך ספרנו כמה פעמים הופיע כל ערך.

## net-08.q14 · theory · 2
(תרגילים 8.7 ו-8.8 בספר.) שלחנו ping ל-`8.8.8.8` עם `sendp(Ether() / IP(dst="8.8.8.8") / ICMP())`, בלי לציין כתובת MAC של יעד, והסנפנו. מלא את הטבלה לבקשה ולתשובה. כתוב "המחשב שלנו", "הנתב" או "Google".

| שדה | הבקשה | התשובה |
|---|---|---|
| ‏MAC מקור | ? | ? |
| ‏MAC יעד | ? | ? |
| ‏IP מקור | ? | ? |
| ‏IP יעד | ? | ? |

איך אפשר לוודא למי שייכת כל כתובת MAC?

### פתרון
| שדה | הבקשה | התשובה |
|---|---|---|
| ‏MAC מקור | המחשב שלנו | הנתב |
| ‏MAC יעד | הנתב | המחשב שלנו |
| ‏IP מקור | המחשב שלנו | ‏Google |
| ‏IP יעד | ‏Google | המחשב שלנו |

**כתובת ה-MAC של Google לא מופיעה בכלל.** ‏Google לא מחובר אלינו ישירות. בשכבה 2 המסגרת עוברת רק צעד אחד: מהמחשב לנתב. ב-IP רואים את כל הדרך, ממי ולמי.

כדי לוודא: את הכתובת שלנו רואים ב-`ipconfig /all`. את הכתובת של הנתב רואים ב-`arp -a`, בשורה של ה-Default Gateway (`192.168.1.1` אצלנו). אצלנו שתיהן התאימו להסנפה.

### הסבר
‏Scapy מילא את ה-MAC של היעד לבד. הוא בדק בטבלת הניתוב, ראה ש-`8.8.8.8` לא ברשת שלנו, ולכן שם את ה-MAC של **הנתב**. זה בדיוק מה שמערכת ההפעלה עושה. בהסנפה, ה-MAC של היעד היה זהה לזה של ping לנתב עצמו.

בנתב הבא בדרך, שתי כתובות ה-MAC יתחלפו לכתובות של הצעד הבא, וכתובות ה-IP יישארו אותו דבר. בגלל NAT יש חריג אחד: בצאת מהבית, הנתב מחליף את כתובת ה-IP שלנו בכתובת הציבורית שלו (פרק 7, שאלה 8).

## net-08.q15 · theory · 2
**איך תיראה החבילה?** (תרגיל 8.9 בספר, עם רשת אחרת.) מחשב A שולח ping למחשב B. ביניהם יש נתב R עם שני כרטיסים:

| ישות | כתובת IP | כתובת MAC |
|---|---|---|
| ‏A | ‏`10.1.1.10` | ‏`02:00:00:00:00:0a` |
| ‏R, כרטיס לרשת של A | ‏`10.1.1.1` | ‏`02:00:00:00:01:01` |
| ‏R, כרטיס לרשת של B | ‏`10.2.2.1` | ‏`02:00:00:00:01:02` |
| ‏B | ‏`10.2.2.20` | ‏`02:00:00:00:00:0b` |

מלא את ארבעת השדות לכל אחת משתי המסגרות: זו שיוצאת מ-A ל-R, וזו שיוצאת מ-R ל-B. כמה שאלות ARP נשלחו בדרך, אם המטמונים ריקים?

### פתרון
| שדה | ‏A אל R | ‏R אל B |
|---|---|---|
| ‏IP מקור | ‏`10.1.1.10` | ‏`10.1.1.10` |
| ‏IP יעד | ‏`10.2.2.20` | ‏`10.2.2.20` |
| ‏MAC מקור | ‏`02:00:00:00:00:0a` | ‏`02:00:00:00:01:02` |
| ‏MAC יעד | ‏`02:00:00:00:01:01` | ‏`02:00:00:00:00:0b` |

**שתי שאלות ARP:** ‏A שואל "למי יש את `10.1.1.1`?" ולא על B, כי B ברשת אחרת. ‏R שואל ברשת של B "למי יש את `10.2.2.20`?". השאלה של A לא עוברת את הנתב.

### הסבר
- **‏R שולח מהכרטיס שלו לרשת של B**, ולכן ה-MAC של המקור הוא `...:01:02` ולא `...:01:01`. לנתב יש כתובת MAC לכל כרטיס, כמו שהספר מציין.
- **כתובות ה-IP לא השתנו בדרך.** ‏R הוריד את ה-TTL ב-1, ובנה מסגרת חדשה לגמרי.
- **‏A יודע ש-B ברשת אחרת** כי הוא משווה את מזהה הרשת שלו לזה של B (‏`10.1.1` מול `10.2.2`, עם מסכה `/24`). שאלה 19 כותבת את ההחלטה הזו בקוד.

## net-08.q16 · mcq · 1
מה שואלת שאלת ARP (‏ARP Request)?

- [ ] "מה כתובת ה-IP של כתובת ה-MAC הזו?"
- [x] "למי יש את כתובת ה-IP הזו? שלח לי את כתובת ה-MAC שלך."
- [ ] "תן לי כתובת IP פנויה."
- [ ] "מה הדרך לרשת הזו?"

### הסבר
‏ARP מתרגם כתובת IP (שכבה 3) לכתובת MAC (שכבה 2), בתוך הרשת המקומית. השאלה נשלחת ל-Broadcast, לכולם, ורק מי שהכתובת שלו עונה, ישירות לשואל. בקשה לכתובת פנויה היא DHCP (פרק 7, שאלה 19), ושאלה על דרך היא ניתוב. גם התרגום ההפוך, מ-MAC ל-IP, היה פעם פרוטוקול נפרד בשם RARP. היום כבר לא משתמשים בו.

## net-08.q17 · code · 2
**‏ARP משלך** (תרגילים 8.10 ו-8.11 בספר). שלח עם Scapy שאלת ARP על ה-Default Gateway, והדפס את התשובה: ה-opcode, הכתובת שהתקבלה, ולאן נשלחה מסגרת התשובה. בסוף בדוק שהכתובת זהה לזו ש-`arp -a` מראה.

### קוד התחלה
```python title=my_arp.py
import subprocess

from scapy.all import ARP, Ether, conf, srp

conf.verb = 0
gateway = conf.route.route("0.0.0.0")[2]          # the Default Gateway, from the routing table

# TODO: an ARP request inside a broadcast Ethernet frame, sent with srp
# TODO: for the reply print op, psrc, hwsrc and the Ethernet destination
# TODO: run "arp -a <gateway>" and check that hwsrc shows up there (Windows uses '-')
```

### רמז
‏`Ether(dst="ff:ff:ff:ff:ff:ff") / ARP(op=1, pdst=gateway)`. מכיוון שבנינו את Ethernet בעצמנו, שולחים עם **`srp`** ולא עם `sr`. ‏Scapy ממלא לבד את הכתובות שלנו (`hwsrc`, ‏`psrc`).

### רמז
‏`subprocess.run(["arp", "-a", gateway], capture_output=True, text=True).stdout` מחזיר את הפלט של הפקודה כמחרוזת.

### פתרון
```python title=my_arp.py
import subprocess

from scapy.all import ARP, Ether, conf, srp

conf.verb = 0
gateway = conf.route.route("0.0.0.0")[2]          # the Default Gateway, from the routing table

request = Ether(dst="ff:ff:ff:ff:ff:ff") / ARP(op=1, pdst=gateway)
answered, unanswered = srp(request, timeout=2)
for sent, reply in answered:
    print(f"asked: who has {sent[ARP].pdst}? tell {sent[ARP].psrc}")
    print(f"reply: op={reply[ARP].op}  {reply[ARP].psrc} is at {reply[ARP].hwsrc}")
    print(f"the reply frame went to {reply[Ether].dst} (not broadcast), {len(reply)} bytes")
    windows = subprocess.run(["arp", "-a", gateway], capture_output=True, text=True).stdout
    print("same as arp -a:", reply[ARP].hwsrc.replace(":", "-") in windows)
if unanswered:
    print("no answer")
```

### פלט צפוי
```text
asked: who has 192.168.1.1? tell 192.168.1.5
reply: op=2  192.168.1.1 is at xx:xx:xx:xx:xx:xx
the reply frame went to 08:bf:b8:xx:xx:xx (not broadcast), 60 bytes
same as arp -a: True
```
(הריצה שלנו. הסתרנו את הכתובות. הראשונה היא של הנתב, והשנייה שלנו.)

### הסבר
- **‏`conf.route.route("0.0.0.0")`** שואל את טבלת הניתוב לאן הולכת כתובת שאין לה שורה משלה, כלומר מה ה-Default Gateway. המקום השלישי בתשובה (`[2]`) הוא כתובת ה-Gateway. כך הקוד עובד בכל רשת, ולא רק אצלנו.
- **לא צריך הרשאות מנהל.** הספר מבקש למחוק את השורה מהמטמון עם `arp -d`, כדי שה-Windows ישאל בעצמו ונראה את השאלה ב-Wireshark. אצלנו `arp -d` נכשל עם `The requested operation requires elevation`. ‏Scapy שולח את השאלה בעצמו, אז המחיקה מיותרת.
- **התשובה לא נשלחה ל-Broadcast.** הנתב כבר יודע מי שאל: הכתובת שלנו כתובה בשאלה. ‏60 הבתים הם 42 של ARP ו-Ethernet ועוד 18 של ריפוד (שאלה 10).

## net-08.q18 · mcq · 2
בתשובת ARP מהנתב, באיזה שדה נמצאת **התשובה עצמה**, כתובת ה-MAC של הנתב?

- [ ] ‏Target MAC Address (`hwdst`). זה ה-MAC שחיפשנו
- [x] ‏Sender MAC Address (`hwsrc`). בתשובה, הנתב הוא השולח
- [ ] ‏Opcode. הערך 2 מצביע על הכתובת
- [ ] בתשובת ARP אין כתובות MAC, רק ב-Header של Ethernet

### הסבר
בשאלה, השולח הוא אנחנו: ‏`hwsrc` הוא שלנו, ו-`hwdst` הוא אפסים, כי את הכתובת הזו אנחנו לא יודעים. בתשובה התפקידים מתהפכים. הנתב הוא השולח, ולכן `hwsrc` הוא הכתובת שלו, `psrc` היא `192.168.1.1`, ו-`hwdst` ו-`pdst` הם שלנו.

הכתובת של הנתב מופיעה **גם** ב-Source של Ethernet, אבל ARP לא סומך על זה. הפרוטוקול נבנה כך שיעבוד גם מעל רשתות שאינן Ethernet, ולכן הכתובות כתובות בתוכו. מאותה סיבה יש בתחילת ה-Header של ARP שדות שמתארים את סוג הכתובות: ‏`hwtype=1` (‏Ethernet), ‏`ptype=0x0800` (‏IPv4), ‏`hwlen=6` ו-`plen=4`. כך זה הופיע אצלנו.

## net-08.q19 · code · 2
**על מי לשאול?** (עמ׳ 300–301 בספר.) כתוב `next_hop(my_ip, mask, gateway, dst)`, שמחזירה את כתובת ה-IP שהמסגרת באמת תישלח אליה: ‏`dst` עצמו אם הוא ברשת שלנו, ואחרת ה-Gateway. אחר כך כתוב `plan(...)`, שבודקת אם ה-MAC כבר במטמון, או שצריך לשאול ב-ARP.

### קוד התחלה
```python title=next_hop.py
import ipaddress


def next_hop(my_ip, mask, gateway, dst):
    # TODO: dst if it is in my network, otherwise the gateway
    pass


def plan(my_ip, mask, gateway, dst, arp_cache):
    hop = next_hop(my_ip, mask, gateway, dst)
    if hop in arp_cache:
        return f"to {dst:<12} via {hop:<12} MAC from the cache: {arp_cache[hop]}"
    return f"to {dst:<12} via {hop:<12} ARP first: who has {hop}?"


cache = {"192.168.1.1": "aa:aa:aa:00:00:01"}
for dst in ["192.168.1.109", "8.8.8.8", "192.168.2.7", "192.168.1.1"]:
    print(plan("192.168.1.5", "255.255.255.0", "192.168.1.1", dst, cache))

print()
# the book's example: A is 10.0.0.1 with mask 255.0.0.0, empty cache
for dst in ["10.0.0.2", "3.3.3.3", "10.200.1.1"]:
    print(plan("10.0.0.1", "255.0.0.0", "10.0.0.254", dst, {}))
```

### רמז
‏`ipaddress.IPv4Network("192.168.1.5/255.255.255.0", strict=False)` היא הרשת `192.168.1.0/24`. ‏`strict=False` מרשה לתת כתובת של מחשב ולא של הרשת. אחר כך `ipaddress.IPv4Address(dst) in network` אומר אם היעד בפנים.

### פתרון
```python title=next_hop.py
import ipaddress


def next_hop(my_ip, mask, gateway, dst):
    """Which IP address the frame really goes to: dst itself, or the gateway."""
    my_net = ipaddress.IPv4Network(f"{my_ip}/{mask}", strict=False)
    if ipaddress.IPv4Address(dst) in my_net:
        return dst
    return gateway


def plan(my_ip, mask, gateway, dst, arp_cache):
    hop = next_hop(my_ip, mask, gateway, dst)
    if hop in arp_cache:
        return f"to {dst:<12} via {hop:<12} MAC from the cache: {arp_cache[hop]}"
    return f"to {dst:<12} via {hop:<12} ARP first: who has {hop}?"


cache = {"192.168.1.1": "aa:aa:aa:00:00:01"}
for dst in ["192.168.1.109", "8.8.8.8", "192.168.2.7", "192.168.1.1"]:
    print(plan("192.168.1.5", "255.255.255.0", "192.168.1.1", dst, cache))

print()
# the book's example: A is 10.0.0.1 with mask 255.0.0.0, empty cache
for dst in ["10.0.0.2", "3.3.3.3", "10.200.1.1"]:
    print(plan("10.0.0.1", "255.0.0.0", "10.0.0.254", dst, {}))
```

### פלט צפוי
```text
to 192.168.1.109 via 192.168.1.109 ARP first: who has 192.168.1.109?
to 8.8.8.8      via 192.168.1.1  MAC from the cache: aa:aa:aa:00:00:01
to 192.168.2.7  via 192.168.1.1  MAC from the cache: aa:aa:aa:00:00:01
to 192.168.1.1  via 192.168.1.1  MAC from the cache: aa:aa:aa:00:00:01

to 10.0.0.2     via 10.0.0.2     ARP first: who has 10.0.0.2?
to 3.3.3.3      via 10.0.0.254   ARP first: who has 10.0.0.254?
to 10.200.1.1   via 10.200.1.1   ARP first: who has 10.200.1.1?
```

### הסבר
- **‏`192.168.2.7` נראית קרובה**, אבל עם מסכה `/24` היא ברשת אחרת, ולכן הולכים דרך הנתב. כל מה שלא ברשת שלנו, גם `8.8.8.8`, משתמש באותה שורה במטמון: ה-MAC של הנתב.
- **‏`10.200.1.1` נראית רחוקה**, אבל עם מסכה `/8` היא באותה רשת כמו `10.0.0.1`, ולכן שואלים עליה ישירות. אין קשר למראה של הכתובת, רק למסכה.
- **למה זה מוזר, כמו שהספר כותב:** רשת היא מושג של שכבה 3, ולכתובת IP אין קשר למקום הפיזי של הכרטיס. ובכל זאת, המחשב מחליט לפי המסכה אם ה-ARP יגיע ליעד. אם המסכה מוגדרת לא נכון, הוא ישאל על מחשבים שלא נמצאים איתו ברשת, ואף אחד לא יענה.
- **ב-Windows ההחלטה הזו מגיעה מטבלת הניתוב**, זו ש-`route print` מראה (פרק 7, שאלה 11). השורה של הרשת שלנו אומרת On-link, כלומר "שלח ישירות", וכל השאר הולך ל-Gateway. זה בדיוק מה ש-`next_hop` עושה.

## net-08.q20 · code · 2
**מי מקבל את המסגרת?** (תרגיל 8.12 בספר.) שלח ping לנתב שלוש פעמים. בכל פעם שנה רק את כתובת ה-MAC של היעד: הכתובת של הנתב, Broadcast, ו-`02:00:00:00:00:01`, כתובת שלא שייכת לאף אחד. כתובת ה-IP היא תמיד של הנתב. הדפס בכל פעם אם הגיעה תשובה.

### קוד התחלה
```python title=l2_tests.py
from scapy.all import ICMP, IP, Ether, conf, srp

conf.verb = 0
gateway = conf.route.route("0.0.0.0")[2]

TESTS = [("the router's MAC (Scapy finds it)", Ether()),
         ("broadcast ff:ff:ff:ff:ff:ff", Ether(dst="ff:ff:ff:ff:ff:ff")),
         ("someone else's MAC 02:00:00:00:00:01", Ether(dst="02:00:00:00:00:01"))]

# TODO: for every test, put IP(dst=gateway) / ICMP() on top, send with srp, print reply / no reply
```

### רמז
‏`ether / IP(dst=gateway) / ICMP(id=0x0808, seq=seq)` ואחר כך `srp(frame, timeout=2)`. אם הרשימה `answered` לא ריקה, הגיעה תשובה.

### פתרון
```python title=l2_tests.py
from scapy.all import ICMP, IP, Ether, conf, srp

conf.verb = 0
gateway = conf.route.route("0.0.0.0")[2]

TESTS = [("the router's MAC (Scapy finds it)", Ether()),
         ("broadcast ff:ff:ff:ff:ff:ff", Ether(dst="ff:ff:ff:ff:ff:ff")),
         ("someone else's MAC 02:00:00:00:00:01", Ether(dst="02:00:00:00:00:01"))]

for seq, (name, ether) in enumerate(TESTS, start=1):
    frame = ether / IP(dst=gateway) / ICMP(id=0x0808, seq=seq)
    answered, unanswered = srp(frame, timeout=2)
    print(f"{name:<38} -> {'reply' if answered else 'no reply'}")
```

### פלט צפוי
```text
the router's MAC (Scapy finds it)      -> reply
broadcast ff:ff:ff:ff:ff:ff            -> reply
someone else's MAC 02:00:00:00:00:01   -> no reply
```
(הריצה שלנו, פעמיים, עם אותה תוצאה. נתב אחר עלול לא לענות ל-Broadcast.)

### הסבר
- **‏Broadcast: הנתב ענה.** הספר שואל "האם הנתב ענה? מדוע?". הכרטיס של הנתב מקבל כל מסגרת ל-Broadcast, ומעביר אותה הלאה בתוך הנתב. שם שכבת ה-IP רואה חבילה ש**הכתובת שלה היא של הנתב**, ועונה. התשובה חזרה רק אלינו, כי היא נבנתה לפי כתובת המקור שלנו.
- **כתובת של מישהו אחר: אין תשובה**, למרות שכתובת ה-IP נכונה. הכרטיס של הנתב בודק קודם את ה-MAC של היעד. הוא לא שלו, לא Broadcast, ולא של קבוצה שהוא שייך אליה, ולכן הכרטיס זורק את המסגרת. שכבת ה-IP לא ראתה אותה בכלל.
- **ככה מגלים מסניפים** (תרגיל 8.15, האתגר שבספר). כרטיס שמסניף ב-Promiscuous Mode לא זורק מסגרות שלא שייכות לו, אלא מעביר את כולן למערכת ההפעלה. אם מערכת ההפעלה עונה למסגרת שהכרטיס היה אמור לזרוק, הכרטיס כנראה מסניף. השיטה במאמר שהספר מקשר אליו משתמשת בשאלת ARP לכתובת "Broadcast מזויפת", למשל `FF:FF:FF:FF:FF:FE`. לא בדקנו אותה, כי צריך מחשב שני ברשת שמסניף.

## net-08.q21 · mcq · 3
מה יקרה אם נשלח חבילת IP עם `sendp`, בלי שכבת Ethernet?

```python
sendp(IP(dst="192.168.1.1") / ICMP() / b"no-ether-sendp")
```

מה Wireshark יראה בשדה Type של המסגרת?

- [ ] ‏`0x0800`. ‏Scapy יוסיף Ethernet לבד
- [x] ‏`0xc0a8`
- [ ] ‏`0x4500`
- [ ] כלום. ‏`sendp` יזרוק שגיאה ולא ישלח

### הסבר
‏`sendp` שולח את הבתים כמו שהם. הכרטיס מניח שהם מתחילים ב-Header של Ethernet, ו-Wireshark קורא אותם כך:

| בתים | ‏Wireshark חושב שזה | מה זה באמת |
|---|---|---|
| ‏1 עד 6 | ‏MAC יעד: `45:00:00:2a:00:01` | ‏Version, ‏Header Length, ‏Total Length ו-ID של IP |
| ‏7 עד 12 | ‏MAC מקור: `00:00:40:01:f7:7b` | ‏Flags, ‏TTL (‏`0x40` הוא 64), ‏Protocol (1 הוא ICMP) ו-Checksum |
| ‏13 עד 14 | ‏Type: `0xc0a8` | תחילת כתובת המקור: `192.168` |

שלחנו את זה באמת, וזה מה שראינו. המסגרת הייתה באורך 42 בתים. אף אחד לא ענה, כי לא הייתה לה כתובת יעד אמיתית. **‏`0x4500`** הם שני הבתים הראשונים של החבילה, אבל הם נקראים כחלק מה-MAC של היעד, לא כ-Type.

הטעות ההפוכה מוזרה עוד יותר: `send(Ether(...) / IP(...) / ICMP())`. ‏`send` עובד בשכבה 3 ובונה Ethernet משלו. לכן הוא שם את ה-Ethernet שלנו **בתוך** Ethernet נוסף, ומדפיס `MAC address to reach destination not found. Using broadcast`. אצלנו Wireshark סימן את המסגרת `Malformed Packet`. הכלל: ‏`send` לחבילות שמתחילות ב-IP, ו-`sendp` למסגרות שמתחילות ב-Ether.

## net-08.q22 · theory · 2
**‏Hub מול Switch** (תרגילים 8.13 ו-8.14 בספר, עם רשת אחרת). לרכיב יש 6 פורטים. מחשב A מחובר לפורט 1, מדפסת P לפורט 2, מחשב B לפורט 5 ושרת S לפורט 6. הרכיב חדש, וכל שורה ממשיכה מהשורות שלפניה. לאילו פורטים תצא כל מסגרת, אם הרכיב הוא Hub ואם הוא Switch?

**1.** ‏A שולח ל-B.

**2.** ‏B שולח ל-A.

**3.** ‏S שולח ל-Broadcast.

**4.** ‏P שולח ל-S.

**5.** ‏A שולח שוב ל-B.

**6.** ‏B שולח ל-P.

### פתרון
| מסגרת | ‏Hub | ‏Switch | מה ה-Switch יודע אחריה |
|---|---|---|---|
| ‏A אל B | ‏`2, 3, 4, 5, 6` | ‏`2, 3, 4, 5, 6` | ‏A בפורט 1 |
| ‏B אל A | ‏`1, 2, 3, 4, 6` | ‏`1` | גם B בפורט 5 |
| ‏S אל כולם | ‏`1, 2, 3, 4, 5` | ‏`1, 2, 3, 4, 5` | גם S בפורט 6 |
| ‏P אל S | ‏`1, 3, 4, 5, 6` | ‏`6` | גם P בפורט 2 |
| ‏A אל B | ‏`2, 3, 4, 5, 6` | ‏`5` | אין חדש |
| ‏B אל P | ‏`1, 2, 3, 4, 6` | ‏`2` | אין חדש |

### הסבר
- **ה-Hub תמיד שולח לכל הפורטים חוץ מזה שממנו המסגרת הגיעה.** גם לפורטים 3 ו-4, שאין בהם אף אחד.
- **ה-Switch לומד מכתובת המקור, ולא מכתובת היעד.** אחרי מסגרת 1 הוא יודע איפה A, אבל עדיין לא איפה B. לכן מסגרת 1 יוצאת לכולם, ומסגרת 2 רק לפורט 1.
- **‏Broadcast יוצא לכולם גם מ-Switch.** זו לא הצפה בגלל חוסר ידע: המסגרת באמת מיועדת לכולם.
- **בפורט 4 אין אף אחד, ובכל זאת מסגרות יוצאות אליו.** ה-Switch לא יודע שהפורט ריק. הוא יודע רק מה שלמד מכתובות מקור.
- בשאלה הבאה כותבים את שני הרכיבים בקוד, ומקבלים את אותה טבלה.

## net-08.q23 · code · 3
**‏Hub ו-Switch בקוד.** כתוב שתי מחלקות עם אותה מתודה, `receive(in_port, src, dst)`, שמחזירה רשימה של הפורטים שאליהם תצא המסגרת. ה-`Switch` צריך ללמוד בדרך. הרץ את ששת המקרים משאלה 22, והדפס בסוף את הטבלה של ה-Switch.

### קוד התחלה
```python title=switch_sim.py
BROADCAST = "ff:ff:ff:ff:ff:ff"


class Hub:
    def __init__(self, ports):
        self.ports = ports

    def receive(self, in_port, src, dst):
        # TODO: every port except in_port
        pass


class Switch:
    def __init__(self, ports):
        self.ports = ports
        self.table = {}                      # MAC -> port

    def receive(self, in_port, src, dst):
        # TODO: learn src, then send to the known port, or flood
        pass


MAC = {"A": "aa:00:00:00:00:0a", "B": "aa:00:00:00:00:0b",
       "P": "aa:00:00:00:00:0c", "S": "aa:00:00:00:00:0d", "*": BROADCAST}
PORT = {"A": 1, "P": 2, "B": 5, "S": 6}
FRAMES = [("A", "B"), ("B", "A"), ("S", "*"), ("P", "S"), ("A", "B"), ("B", "P")]

hub, switch = Hub(range(1, 7)), Switch(range(1, 7))
for number, (src, dst) in enumerate(FRAMES, start=1):
    args = (PORT[src], MAC[src], MAC[dst])
    print(f"{number}. {src} -> {dst}:  hub {hub.receive(*args)}   switch {switch.receive(*args)}")

names = {mac: name for name, mac in MAC.items()}
print("switch table:", {names[mac]: port for mac, port in switch.table.items()})
```

### רמז
הצפה היא `[p for p in self.ports if p != in_port]`. ‏`range(1, 7)` אפשר לעבור עליו כמה פעמים, כמו על רשימה.

### רמז
מקרה קצה: מה אם היעד ידוע, והוא **באותו פורט** שממנו המסגרת הגיעה? זה קורה כששני מחשבים מחוברים לאותו פורט דרך Hub. ה-Switch לא צריך לשלוח אותה בכלל.

### פתרון
```python title=switch_sim.py
BROADCAST = "ff:ff:ff:ff:ff:ff"


class Hub:
    def __init__(self, ports):
        self.ports = ports

    def receive(self, in_port, src, dst):
        """A hub copies every frame to every port except the one it came from."""
        return [p for p in self.ports if p != in_port]


class Switch:
    def __init__(self, ports):
        self.ports = ports
        self.table = {}                      # MAC -> port

    def receive(self, in_port, src, dst):
        self.table[src] = in_port            # learn where the source is
        if dst != BROADCAST and dst in self.table:
            out = self.table[dst]
            return [] if out == in_port else [out]
        return [p for p in self.ports if p != in_port]   # flood


MAC = {"A": "aa:00:00:00:00:0a", "B": "aa:00:00:00:00:0b",
       "P": "aa:00:00:00:00:0c", "S": "aa:00:00:00:00:0d", "*": BROADCAST}
PORT = {"A": 1, "P": 2, "B": 5, "S": 6}
FRAMES = [("A", "B"), ("B", "A"), ("S", "*"), ("P", "S"), ("A", "B"), ("B", "P")]

hub, switch = Hub(range(1, 7)), Switch(range(1, 7))
for number, (src, dst) in enumerate(FRAMES, start=1):
    args = (PORT[src], MAC[src], MAC[dst])
    print(f"{number}. {src} -> {dst}:  hub {hub.receive(*args)}   switch {switch.receive(*args)}")

names = {mac: name for name, mac in MAC.items()}
print("switch table:", {names[mac]: port for mac, port in switch.table.items()})
```

### פלט צפוי
```text
1. A -> B:  hub [2, 3, 4, 5, 6]   switch [2, 3, 4, 5, 6]
2. B -> A:  hub [1, 2, 3, 4, 6]   switch [1]
3. S -> *:  hub [1, 2, 3, 4, 5]   switch [1, 2, 3, 4, 5]
4. P -> S:  hub [1, 3, 4, 5, 6]   switch [6]
5. A -> B:  hub [2, 3, 4, 5, 6]   switch [5]
6. B -> P:  hub [1, 2, 3, 4, 6]   switch [2]
switch table: {'A': 1, 'B': 5, 'S': 6, 'P': 2}
```

### הסבר
- **הלמידה קודמת לשליחה.** ‏`self.table[src] = in_port` הוא השורה הראשונה, ולכן כל מסגרת מלמדת משהו, גם Broadcast.
- **הטבלה מסודרת לפי סדר הלמידה**: ‏A, ‏B, ‏S ואז P. ‏`dict` בפייתון שומר את סדר ההכנסה.
- **מה חסר כאן לעומת Switch אמיתי:** זמן תפוגה. ‏Switch אמיתי מוחק כתובת שלא שמע ממנה כמה דקות (בדרך כלל 5), כי מחשב יכול לעבור לפורט אחר. גם בטבלה שלנו, אם A יעבור לפורט 3, השורה תתעדכן ברגע ש-A ישלח משהו.
- **‏`*args`** פורס את ה-tuple לשלושה ארגומנטים, כך שאפשר לתת את אותם ארגומנטים לשני הרכיבים.

## net-08.q24 · mcq · 2
‏Switch מקבל מסגרת לכתובת MAC שלא מופיעה בטבלה שלו. מה הוא עושה?

- [ ] זורק את המסגרת
- [x] שולח אותה לכל הפורטים חוץ מהפורט שממנו הגיעה
- [ ] שולח שאלת ARP כדי לגלות איפה היעד
- [ ] מחזיר הודעת שגיאה לשולח

### הסבר
זה נקרא **הצפה** (Flooding). ה-Switch לא יודע איפה היעד, אז הוא שולח לכולם, והתחנה הנכונה תקבל. בינתיים הוא לומד: את כתובת ה-MAC של **המקור** הוא רושם בטבלה, ליד הפורט שממנו המסגרת הגיעה. כשהיעד יענה, ה-Switch כבר יידע איפה הוא.

‏Switch לא שולח ARP. ‏ARP הוא פרוטוקול של המחשבים, וה-Switch בכלל לא מסתכל על כתובות IP. גם אין לו דרך להודיע על שגיאה, כי המחשבים לא יודעים שהוא קיים.

## net-08.q25 · code · 2
**למה לחכות זמן אקראי?** (עמ׳ 314 בספר.) שתי תחנות ב-ALOHA משדרות באותו רגע ומתנגשות. אחרי כל התנגשות, כל אחת מחכה מספר יחידות זמן ומנסה שוב. אם שתיהן מחכות אותו זמן, הן שוב מתנגשות.

כתוב `attempts_until_success(pick_wait, max_tries=30)`. ‏`pick_wait` היא פונקציה שמחזירה כמה לחכות. הפונקציה מחזירה בכמה ניסיונות זה הצליח, או `None` אם לא הצליח. הרץ אותה עם המתנה קבועה של 5, ואחר כך 10000 פעמים עם המתנה אקראית בטווחים שונים.

### קוד התחלה
```python title=aloha_sim.py
import random


def attempts_until_success(pick_wait, max_tries=30):
    # TODO: try 1 always collides; from try 2 on, both pick a wait; different waits = success
    pass


print("fixed wait of 5 slots:", attempts_until_success(lambda: 5))

random.seed(8)
for top in [2, 4, 10]:
    runs = [attempts_until_success(lambda: random.randint(1, top)) for _ in range(10000)]
    print(f"random wait 1..{top:<2}: average {sum(runs) / len(runs):.2f} tries "
          f"(theory {1 + top / (top - 1):.2f}), worst {max(runs)}")
```

### רמז
‏`for tries in range(2, max_tries + 1):`. בכל סיבוב, שתי התחנות בוחרות המתנה. אם הבחירות שונות, מחזירים את `tries`.

### רמז
‏`lambda: 5` היא פונקציה בלי פרמטרים שתמיד מחזירה 5. ‏`lambda: random.randint(1, top)` מגרילה מספר חדש בכל קריאה.

### פתרון
```python title=aloha_sim.py
import random


def attempts_until_success(pick_wait, max_tries=30):
    """Two stations send at the same moment and collide. After every collision each
    of them waits pick_wait() slots and tries again. Returns the number of tries
    until they sent at different times, or None after max_tries."""
    for tries in range(2, max_tries + 1):
        wait_a, wait_b = pick_wait(), pick_wait()
        if wait_a != wait_b:
            return tries
    return None


print("fixed wait of 5 slots:", attempts_until_success(lambda: 5))

random.seed(8)
for top in [2, 4, 10]:
    runs = [attempts_until_success(lambda: random.randint(1, top)) for _ in range(10000)]
    print(f"random wait 1..{top:<2}: average {sum(runs) / len(runs):.2f} tries "
          f"(theory {1 + top / (top - 1):.2f}), worst {max(runs)}")
```

### פלט צפוי
```text
fixed wait of 5 slots: None
random wait 1..2 : average 3.00 tries (theory 3.00), worst 14
random wait 1..4 : average 2.33 tries (theory 2.33), worst 8
random wait 1..10: average 2.11 tries (theory 2.11), worst 6
```

### הסבר
- **המתנה קבועה לא מצליחה אף פעם.** זה המקרה של נגה ואופיר בספר: שניהם מחכים בדיוק חמש דקות, ומתנגשים שוב.
- **מאיפה הנוסחה:** עם `top` אפשרויות, הסיכוי ששתי התחנות יבחרו אותו מספר הוא 1 חלקי `top`. בממוצע צריך `top / (top - 1)` סיבובים עד הצלחה, ועוד הניסיון הראשון. הסימולציה יצאה בדיוק כמו החישוב.
- **טווח גדול יותר = פחות התנגשויות, אבל יותר המתנה.** עם טווח 1 עד 10 כמעט תמיד מצליחים כבר בניסיון השני, אבל מחכים בממוצע 5.5 יחידות. ב-Ethernet הישן הפתרון היה להגדיל את הטווח רק אחרי התנגשויות: פי 2 אחרי כל התנגשות (Binary Exponential Backoff).
- **‏`random.seed(8)`** קובע את ההגרלות, ולכן הפלט זהה בכל ריצה. בלעדיו המספרים ישתנו קצת.

## שאלות נפוצות

### ‏Scapy לא מוצא תשובה ל-ARP, או מדפיס `no answer`
בדוק ש-`conf.iface` הוא הכרטיס שמחובר לרשת: ‏`print(conf.iface)`. אם המחשב מחובר ב-WiFi, ‏Scapy צריך לעבוד על כרטיס ה-WiFi. אפשר לבחור ידנית: `conf.iface = "WiFi"`, עם השם שמופיע ב-`ipconfig`. בנוסף, ARP עובד רק ברשת המקומית: שאלה על `8.8.8.8` לא תקבל תשובה אף פעם.

### ‏`arp -d` נכשל עם `requires elevation`
מחיקה מהמטמון דורשת הרשאות מנהל. פותחים את שורת הפקודה עם לחיצה ימנית, ובוחרים "הפעל כמנהל". לשאלה 17 לא צריך את זה: ‏Scapy שולח את שאלת ה-ARP בעצמו, גם כשהכתובת כבר במטמון.

### למה אני לא רואה ב-Wireshark את ה-Preamble ואת ה-FCS?
הכרטיס מוריד אותם לפני שהמסגרת מגיעה למערכת ההפעלה. את ה-FCS הוא גם בודק: מסגרת עם FCS שגוי נזרקת, ו-Wireshark לא רואה אותה בכלל. במסגרות שיוצאות מהמחשב, הכרטיס מוסיף את ה-FCS ואת הריפוד רק אחרי שהן הועתקו ל-Wireshark (שאלה 11).

### ‏Scapy מדפיס `MAC address to reach destination not found. Using broadcast`
כמעט תמיד זה אומר ששלחת עם `send` חבילה שמתחילה ב-`Ether`. ‏`send` בונה Ethernet משלו, ולא מוצא כתובת IP שאפשר לשאול עליה ב-ARP. השתמש ב-`sendp` או ב-`srp` (שאלה 21).

### הקישורים לקבצי ההסנפה בספר לא עובדים
הקישורים בספר מתחילים ב-`http://`, והשרת מעביר ל-`https://`. בדפדפן זה עובד לבד. עם `curl` צריך להוסיף `-L`, כדי שיעקוב אחרי ההפניה. בלי זה מקבלים קובץ של 167 בתים, שהוא בעצם דף HTML.

### איך מוצאים יצרן בלי האתר שהספר מציע?
‏Wireshark מראה את שם היצרן ליד כל כתובת, למשל `HonHaiPrecis_67:66:5e`. ב-Scapy: ‏`conf.manufdb._get_manuf("00:26:5e:67:66:5e")`. בקובץ `Layer2_1.pcap` של תרגיל 8.4 יש שתי כתובות: ‏`00:1f:1f` של Edimax, ו-`00:26:5e` של Hon Hai, הלא היא Foxconn.

### ‏`sniff` מחזיר גם מסגרות שאני שלחתי
נכון. ‏Npcap מראה גם את המסגרות היוצאות. בהן כתובת המקור היא שלנו, וכתובת היעד היא בדרך כלל של הנתב. לכן הפילטר בשאלה 9 בודק את **היעד**. בהסנפה של 20 שניות היו אצלנו 9356 מסגרות, ו-6536 מהן היו מיועדות אלינו.
