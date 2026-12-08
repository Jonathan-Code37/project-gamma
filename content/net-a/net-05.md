# net-05 · Scapy

פרק 5 בספר (עמ׳ 136–155): הכלי שילווה אותנו עד סוף הספר. עם Sockets כתבנו אפליקציות, ומערכת ההפעלה בנתה בשבילנו את כל השכבות שמתחת. **Scapy** נותן גישה לכל השכבות: אפשר להסניף ולנתח פקטות בקוד, כמו ב-Wireshark אבל בתוכנה, ואפשר לבנות פקטות שדה אחרי שדה ולשלוח אותן.

#### התקנה והרצה

```shell
pip install scapy
```

בדקנו עם Scapy 2.8. הוא צריך את **Npcap**, שכבר מותקן אצלך מפרק 3 (הוא בא עם Wireshark). לא צריך להריץ כמנהל: אצלנו הסנפה ושליחה עבדו מטרמינל רגיל. אם `sniff` נכשל עם שגיאת הרשאות, כנראה ש-Npcap הותקן עם האפשרות "Restrict Npcap driver's access to Administrators only", ואז פותחים את הטרמינל כמנהל.

- **מצב אינטראקטיבי:** הפקודה `scapy`, או `python -m scapy` אם הפקודה לא מזוהה. נפתח `>>>` שבו כל שמות Scapy כבר טעונים.
- **סקריפט:** בראש הקובץ `from scapy.all import ...`, עם השמות שצריך. הספר כותב `import *`, וזה עובד, אבל מכניס לקובץ מאות שמות.

#### ארבע הפעולות של הפרק

| פעולה | בקוד | מה חוזר |
|---|---|---|
| הסנפה | `sniff(count=10, filter="udp port 53", lfilter=f, prn=g)` | רשימת פקטות |
| בנייה | `IP(dst="8.8.8.8") / ICMP()` | פקטה, שכבה בתוך שכבה |
| שליחה (שכבה 3) | `send(packet)` | כלום. ‏Scapy מוסיף Ethernet לבד |
| שליחה וקבלה | `sr1(packet, timeout=2)` | התשובה הראשונה, או `None` |

#### לעבוד עם פקטה

| ביטוי | מה הוא נותן |
|---|---|
| `p.summary()` | שורה אחת, כמו שורה ברשימה של Wireshark |
| `p.show()` | כל השכבות וכל השדות, כמו חלון הניתוח של Wireshark |
| `DNS in p` | האם יש בפקטה שכבת DNS |
| `p[IP].src` | שדה בשכבה מסוימת |
| `p[Raw].load` | התוכן שאין ל-Scapy פענוח בשבילו, כ-bytes |
| `bytes(p)` | הפקטה כמו שהיא עוברת בכבל |
| `IP(data)` | הכיוון ההפוך: מבתים לפקטה |

> **הספר נכתב ל-Python 2,** וכמה דוגמאות בו לא עובדות היום כמו שהן: `print 'x'` בלי סוגריים, ו-`str(packet[Raw])` שבודק את התוכן (שאלה 4). בפרק הזה הכל נבדק ב-Python 3.12 עם Scapy 2.8.

## net-05.q01 · mcq · 1
מה עושה האופרטור `/` בביטוי `IP(dst="8.8.8.8") / ICMP()` ב-Scapy?

- [ ] מחלק חבילה אחת לשתי חבילות
- [x] מערים שכבה על שכבה: ה-ICMP נכנס כמטען (payload) של ה-IP
- [ ] שולח את החבילה לרשת
- [ ] משווה בין שתי חבילות

### הסבר
ב-Scapy בונים חבילה כמו את מודל השכבות: משמאל השכבה החיצונית, ומימין מה שבתוכה. `Ether() / IP() / TCP() / "data"` היא מסגרת Ethernet שמכילה IP, שמכיל TCP, שמכיל נתונים. Scapy גם ממלא לבד שדות כמו אורך ו-Checksum כשהחבילה נשלחת.

שום דבר לא נשלח עד שקוראים ל-`send` או ל-`sr1`. ההשוואה בין חבילות היא `==`, וחלוקה לחלקים היא דבר אחר לגמרי (Fragmentation, בפרק על שכבת הרשת).

## net-05.q02 · code · 2
כתוב סקריפט Scapy שמסניף 5 חבילות DNS, ובכל חבילה שהיא **שאילתה** (ולא תשובה) מדפיס את שם הדומיין שביקשו.

### קוד התחלה
```python title=dns_sniff.py
from scapy.all import sniff, DNS, DNSQR


def handle(packet):
    # TODO: if the packet is a DNS query, print the requested name
    pass


sniff(filter="udp port 53", prn=handle, count=5)
```

### רמז
בשכבת `DNS` יש שדה `qr`: ערך 0 הוא שאילתה וערך 1 הוא תשובה. השם עצמו נמצא בשכבה `DNSQR`, בשדה `qname`.

### פתרון
```python title=dns_sniff.py
from scapy.all import sniff, DNS, DNSQR


def handle(packet):
    if packet.haslayer(DNSQR) and packet[DNS].qr == 0:  # qr=0: a query
        name = packet[DNSQR].qname.decode()
        print("query:", name)


sniff(filter="udp port 53", prn=handle, count=5)
```

### פלט צפוי
```text
query: www.google.com.
query: www.google.com.
query: github.com.
```
(דוגמה. גלוש לכמה אתרים, או הרץ `nslookup`, בזמן שהסקריפט רץ. אותו שם יכול להופיע פעמיים: פעם בשאילתה על IPv4 ופעם על IPv6.)

### הסבר
- `filter` הוא מסנן הסנפה בתחביר BPF. הוא רץ ב-Npcap, לפני שהחבילה מגיעה לפייתון, ולכן הוא מהיר.
- `prn` היא פונקציה שנקראת על כל חבילה שעברה את המסנן. ‏`count=5` סופר את **כל** החבילות שעברו, שאילתות ותשובות יחד, ולכן יודפסו פחות מ-5 שורות.
- `qname` מגיע כ-`bytes` עם נקודה בסוף (`www.google.com.`). הנקודה מסמנת את שורש עץ ה-DNS.
- כשהרצנו את זה, השמות הראשונים בכלל לא היו מהדפדפן: הם היו של תוכנות שרצות ברקע ובודקות עדכונים. זה בדיוק מה שהסקריפט הזה טוב בו: הוא מראה מי במחשב שלך מדבר עם מי.

## net-05.q03 · mcq · 2
הספר (עמ׳ 143) מסנן שאילתות DNS עם הפונקציה הזו:

```python
def filter_dns(packet):
    return DNS in packet and packet[DNS].opcode == 0
```

הרצנו אותה בזמן `nslookup www.wikipedia.org`. מה היא העבירה?

- [ ] רק את השאילתות, כי `opcode == 0` אומר "שאילתה"
- [x] גם את השאילתות וגם את התשובות, כי גם בתשובה `opcode` הוא 0
- [ ] כלום, כי `opcode` הוא תמיד 1 ב-DNS
- [ ] רק את התשובות, כי בשאילתה אין שכבת DNS מלאה

### הסבר
הפונקציה העבירה שש פקטות: שלוש שאילתות (PTR, ‏A ו-AAAA) ושלוש תשובות, ובכולן `opcode=0`. ‏`opcode` אומר **איזה סוג** פעולה זו: 0 היא "QUERY", שאילתה רגילה, והתשובה שומרת את אותו ערך. מה שמבדיל בין שאילתה לתשובה הוא הביט **`qr`**: 0 בשאילתה, 1 בתשובה. מי שמשתמש בפילטר של הספר ומדפיס `qname`, יקבל כל שם פעמיים.

`opcode` הוא לא 1: בפועל כמעט כל תעבורת DNS היא `opcode=0`.

ובתשובה **כן** יש שכבת DNS מלאה. התשובה אפילו מעתיקה לתוכה את השאלה (`DNSQR`), ולכן גם `packet[DNSQR].qtype == 1` לא מסנן אותה.

## net-05.q04 · mcq · 2
הספר מזהה בקשות GET כך (עמ׳ 147): `str(packet[Raw]).startswith('GET')`. בדקנו ב-Python 3 עם Scapy 2.8 על בקשת GET אמיתית. מה יצא?

- [ ] `True`, כמו בספר
- [x] תמיד `False`, כי `str(packet[Raw])` מחזיר את המחרוזת `'Raw'`, לא את התוכן
- [ ] שגיאה, כי אי אפשר להפעיל `str` על שכבה
- [ ] `True`, אבל רק אם הבקשה קצרה מ-100 בתים

### הסבר
ב-Python 2, ‏`str` של שכבה החזיר את הבתים שלה, כי `str` ו-bytes היו אותו דבר. ב-Python 3 הם סוגים שונים, ו-`str(packet[Raw])` מחזיר אצלנו את השם של השכבה: `'Raw'`. הפילטר לא זורק שגיאה: הוא פשוט לא מעביר אף פקטה, וזו הטעות הכי קשה למצוא.

הדרך הנכונה: `packet[Raw].load.startswith(b"GET ")`. ‏`load` הוא ה-bytes של התוכן, ומשווים ל-bytes (עם `b`). ‏`bytes(packet[Raw])` עובד גם.

אין שום קשר לאורך הבקשה. גם בקשה ארוכה לא עוברת.

## net-05.q05 · code · 2
**בניית פקטות** (עמ׳ 148–151), בלי לשלוח כלום:

1. `http_packet(src, dst, path)`: פקטת IP עם `ttl=5`, מעליה TCP מפורט 50000 לפורט 80 עם הדגלים `PA`, ומעליה בקשת `GET` ב-HTTP/1.0 עם `Host`.
2. `layer_names(packet)`: רשימת שמות השכבות, מבחוץ פנימה. בלי `packet.layers()`: ללכת בלולאה על `payload`.

### קוד התחלה
```python title=build_packets.py
from scapy.all import IP, TCP, Raw


def http_packet(src, dst, path):
    # TODO
    pass


def layer_names(packet):
    # TODO: start from the packet, then .payload, then its .payload...
    pass


if __name__ == "__main__":
    p = http_packet("192.168.1.10", "203.0.113.5", "/index.html")
    print(repr(p))
    print(p.summary())
    print(layer_names(p))
    print(p[IP].dst, p[TCP].dport, p[Raw].load)
    print("before building:", p[IP].len, p[IP].chksum)
    data = bytes(p)
    print(len(data), "bytes:", data[:20].hex(" "))
    again = IP(data)
    print("after building:", again[IP].len, hex(again[IP].chksum), again[IP].proto)
    print(TCP in again, "UDP" in again)
```

### רמז
שדות מעבירים כפרמטרים בשם: `IP(src=..., dst=..., ttl=5)`, ‏`TCP(sport=..., dport=..., flags="PA")`. את הבקשה עצמה כותבים כ-bytes, עם `\r\n` בסוף כל שורה ושורה ריקה בסוף.

### רמז
לכל שכבה יש `.name` ו-`.payload`. אחרי השכבה האחרונה, `payload` הוא אובייקט ריק (`NoPayload`), והוא "שקר" בתנאי: `while layer:` נעצר בו.

### פתרון
```python title=build_packets.py
from scapy.all import IP, TCP, Raw


def http_packet(src, dst, path):
    request = f"GET {path} HTTP/1.0\r\nHost: {dst}\r\n\r\n".encode()
    return IP(src=src, dst=dst, ttl=5) / TCP(sport=50000, dport=80, flags="PA") / Raw(request)


def layer_names(packet):
    names = []
    layer = packet
    while layer:
        names.append(layer.name)
        layer = layer.payload
    return names


if __name__ == "__main__":
    p = http_packet("192.168.1.10", "203.0.113.5", "/index.html")
    print(repr(p))
    print(p.summary())
    print(layer_names(p))
    print(p[IP].dst, p[TCP].dport, p[Raw].load)
    print("before building:", p[IP].len, p[IP].chksum)
    data = bytes(p)
    print(len(data), "bytes:", data[:20].hex(" "))
    again = IP(data)
    print("after building:", again[IP].len, hex(again[IP].chksum), again[IP].proto)
    print(TCP in again, "UDP" in again)
```

### פלט צפוי
```text
<IP  frag=0 ttl=5 proto=tcp src=192.168.1.10 dst=203.0.113.5 |<TCP  sport=50000 dport=http flags=PA |<Raw  load=b'GET /index.html HTTP/1.0\r\nHost: 203.0.113.5\r\n\r\n' |>>>
IP / TCP 192.168.1.10:50000 > 203.0.113.5:http PA / Raw
['IP', 'TCP', 'Raw']
203.0.113.5 80 b'GET /index.html HTTP/1.0\r\nHost: 203.0.113.5\r\n\r\n'
before building: None None
87 bytes: 45 00 00 57 00 01 00 00 05 06 b7 e8 c0 a8 01 0a cb 00 71 05
after building: 87 0xb7e8 6
True False
```

### הסבר
**`None` לפני הבנייה.** ‏Scapy לא מחשב אורך ו-Checksum כשאתה יוצר את הפקטה, כי אולי עוד תשנה שדות. הוא מחשב אותם רק כש-`bytes(p)` (או `send`) הופך אותה לבתים. ‏`p.show2()` מציג את הפקטה **אחרי** בנייה, עם כל הערכים.

**לקרוא את הבתים.** ‏`45`: גרסה 4 ואורך Header של 5 מילים (20 בתים). ‏`00 57` = 87, האורך שחושב. ‏`05` הוא ה-TTL, ‏`06` הוא הפרוטוקול (TCP), ואחריו ה-Checksum ‏`b7 e8`. בסוף `c0 a8 01 0a` = ‏`192.168.1.10`. את הפירוט המלא של ה-Header נלמד בפרק על שכבת הרשת.

**`dport=http`.** ‏Scapy מציג את 80 בשם המוכר שלו, כמו Wireshark, אבל הערך שבשדה הוא המספר 80.

**87 בתים** = 20 של IP, ‏20 של TCP, ו-47 של הבקשה. בלי Ethernet: הפקטה מתחילה בשכבה 3.

## net-05.q06 · code · 2
**ניתוח הסנפה בקוד.** ‏`mini_capture.py` בונה הסנפה קטנה של 12 פקטות ושומר אותה כ-`mini.pcap`. אפשר לפתוח את הקובץ גם ב-Wireshark ולהשוות. כתוב:

1. `describe(p)`: שורה קריאה לכל פקטה: ARP (שאלה או תשובה), ‏DNS (שאילתה עם הסוג והשם, או תשובה עם הכתובות), ‏HTTP (השורה הראשונה של התוכן), TCP בלי תוכן (פורטים ודגלים), ‏ICMP (‏echo request או echo reply). כל השאר: `p.summary()`.
2. בסוף: כמה פקטות מכל פרוטוקול, ומי הכתובת ששלחה הכי הרבה פקטות IP.

### קוד התחלה
```python title=mini_capture.py
"""Builds mini.pcap: a small made-up capture to practise on (open it in Wireshark too)."""
from scapy.all import ARP, DNS, DNSQR, DNSRR, ICMP, IP, TCP, UDP, Ether, Raw, wrpcap

ME, ROUTER, WEB = "192.168.1.10", "192.168.1.1", "203.0.113.5"
MY_MAC, ROUTER_MAC = "aa:aa:aa:00:00:10", "aa:aa:aa:00:00:01"


def eth(src=MY_MAC, dst=ROUTER_MAC):
    return Ether(src=src, dst=dst)


PACKETS = [
    eth(dst="ff:ff:ff:ff:ff:ff") / ARP(op=1, hwsrc=MY_MAC, psrc=ME, pdst=ROUTER),
    eth(ROUTER_MAC, MY_MAC) / ARP(op=2, hwsrc=ROUTER_MAC, psrc=ROUTER, hwdst=MY_MAC, pdst=ME),
    eth() / IP(src=ME, dst=ROUTER) / UDP(sport=53001, dport=53) / DNS(id=1, rd=1, qd=DNSQR(qname="www.example.com")),
    eth(ROUTER_MAC, MY_MAC) / IP(src=ROUTER, dst=ME) / UDP(sport=53, dport=53001)
    / DNS(id=1, qr=1, rd=1, ra=1, qd=DNSQR(qname="www.example.com"),
          an=[DNSRR(rrname="www.example.com", ttl=300, rdata=WEB)]),
    eth() / IP(src=ME, dst=WEB) / TCP(sport=51000, dport=80, flags="S"),
    eth(ROUTER_MAC, MY_MAC) / IP(src=WEB, dst=ME) / TCP(sport=80, dport=51000, flags="SA"),
    eth() / IP(src=ME, dst=WEB) / TCP(sport=51000, dport=80, flags="A"),
    eth() / IP(src=ME, dst=WEB) / TCP(sport=51000, dport=80, flags="PA")
    / Raw(b"GET /index.html HTTP/1.1\r\nHost: www.example.com\r\n\r\n"),
    eth(ROUTER_MAC, MY_MAC) / IP(src=WEB, dst=ME) / TCP(sport=80, dport=51000, flags="PA")
    / Raw(b"HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nhi"),
    eth() / IP(src=ME, dst="8.8.8.8") / ICMP(type=8, id=1, seq=1),
    eth(ROUTER_MAC, MY_MAC) / IP(src="8.8.8.8", dst=ME) / ICMP(type=0, id=1, seq=1),
    eth() / IP(src=ME, dst=ROUTER) / UDP(sport=53002, dport=53) / DNS(id=2, rd=1, qd=DNSQR(qname="github.com", qtype="AAAA")),
]

if __name__ == "__main__":
    wrpcap("mini.pcap", PACKETS)
    print("wrote mini.pcap:", len(PACKETS), "packets")
```

```python title=analyze.py
from collections import Counter
from scapy.all import ARP, DNS, DNSQR, ICMP, IP, TCP, Raw, rdpcap, wrpcap
from mini_capture import PACKETS


def describe(p):
    # TODO
    pass


def protocol_of(p):
    return describe(p).split()[0]


if __name__ == "__main__":
    wrpcap("mini.pcap", PACKETS)
    packets = rdpcap("mini.pcap")
    for number, p in enumerate(packets, 1):
        print(f"{number:2} {describe(p)}")
    print(Counter(protocol_of(p) for p in packets).most_common())
    print(Counter(p[IP].src for p in packets if IP in p).most_common(1))
```

### רמז
סדר הבדיקות קובע: פקטת HTTP היא גם TCP, ופקטת DNS היא גם UDP. לכן בודקים קודם את הפרוטוקולים ה"גבוהים", ורק אחר כך את TCP הכללי.

### רמז
ב-ARP, ‏`op == 1` היא שאלה ("who has") ו-`op == 2` היא תשובה ("is at"). ב-ICMP, ‏`type == 8` הוא בקשת ping ו-`type == 0` הוא התשובה. ‏`p[TCP].flags` מודפס כמו ב-Scapy: `S`, ‏`SA`, ‏`A`, ‏`PA`.

### פתרון
```python title=analyze.py
from collections import Counter
from scapy.all import ARP, DNS, DNSQR, ICMP, IP, TCP, Raw, rdpcap, wrpcap
from mini_capture import PACKETS


def describe(p):
    if ARP in p:
        if p[ARP].op == 1:
            return f"ARP   who has {p[ARP].pdst}? tell {p[ARP].psrc}"
        return f"ARP   {p[ARP].psrc} is at {p[ARP].hwsrc}"
    if DNS in p:
        name = p[DNSQR].qname.decode()
        if p[DNS].qr == 0:
            return f"DNS   query {p[DNSQR].qtype} {name} from {p[IP].src}"
        return f"DNS   answer {name} -> {[rr.rdata for rr in p[DNS].an]}"
    if TCP in p and Raw in p:
        first_line = p[Raw].load.split(b"\r\n")[0].decode()
        return f"HTTP  {p[IP].src} > {p[IP].dst}: {first_line}"
    if TCP in p:
        return f"TCP   {p[IP].src}:{p[TCP].sport} > {p[IP].dst}:{p[TCP].dport} [{p[TCP].flags}]"
    if ICMP in p:
        kind = {8: "echo request", 0: "echo reply"}.get(p[ICMP].type, p[ICMP].type)
        return f"ICMP  {kind} {p[IP].src} > {p[IP].dst}"
    return p.summary()


def protocol_of(p):
    return describe(p).split()[0]


if __name__ == "__main__":
    wrpcap("mini.pcap", PACKETS)
    packets = rdpcap("mini.pcap")
    for number, p in enumerate(packets, 1):
        print(f"{number:2} {describe(p)}")
    print(Counter(protocol_of(p) for p in packets).most_common())
    print(Counter(p[IP].src for p in packets if IP in p).most_common(1))
```

### פלט צפוי
```text
 1 ARP   who has 192.168.1.1? tell 192.168.1.10
 2 ARP   192.168.1.1 is at aa:aa:aa:00:00:01
 3 DNS   query 1 www.example.com. from 192.168.1.10
 4 DNS   answer www.example.com. -> ['203.0.113.5']
 5 TCP   192.168.1.10:51000 > 203.0.113.5:80 [S]
 6 TCP   203.0.113.5:80 > 192.168.1.10:51000 [SA]
 7 TCP   192.168.1.10:51000 > 203.0.113.5:80 [A]
 8 HTTP  192.168.1.10 > 203.0.113.5: GET /index.html HTTP/1.1
 9 HTTP  203.0.113.5 > 192.168.1.10: HTTP/1.1 200 OK
10 ICMP  echo request 192.168.1.10 > 8.8.8.8
11 ICMP  echo reply 8.8.8.8 > 192.168.1.10
12 DNS   query 28 github.com. from 192.168.1.10
[('DNS', 3), ('TCP', 3), ('ARP', 2), ('HTTP', 2), ('ICMP', 2)]
[('192.168.1.10', 6)]
```

### הסבר
**`rdpcap` קורא גם הסנפות של Wireshark.** שמור הסנפה אמיתית מפרק 3 (`.pcap` או `.pcapng`), החלף את שם הקובץ, ותקבל סיכום של מה שהמחשב שלך עשה. זה מה ש-Wireshark לא נותן בקלות: לעבור על אלפי פקטות עם קוד ולספור.

**ARP אין לו IP.** לכן `p[IP].src` נמצא רק בתוך `if IP in p`. פקטת ARP היא בשכבה 2: היא שואלת "של מי הכתובת `192.168.1.1`?" כדי לגלות את כתובת ה-MAC של הנתב. נלמד אותה בפרק על שכבת הקו.

**`query 1` ו-`query 28`.** אלה מספרי הסוג (Type) של השאילתה: ‏1 הוא A ו-28 הוא AAAA, כמו בטבלה של פרק 4.

**הספירה של TCP.** פקטה 9 היא HTTP כי יש בה תוכן, ופקטות 5–7 הן TCP "נקי": לחיצת היד, שבה אין תוכן בכלל.

## net-05.q07 · theory · 2
**תרגיל מעשי: לשלוח פקטה בעצמך** (עמ׳ 152, תרגילים 5.4.1–2). פתחו Wireshark על ממשק הרשת עם המסנן `ip.dst == 8.8.4.4`. ב-`scapy` (או בסקריפט):

```python
p = IP(dst="8.8.4.4") / Raw(b"Hello")
p.show()
send(p)
```

1. ב-`p.show()`: מה כתוב ב-`src`, ב-`len` וב-`chksum`? מאיפה Scapy יודע מה כתובת המקור?
2. מצאו את הפקטה ב-Wireshark. מה האורך של חלק ה-IP, ולמה דווקא המספר הזה?
3. איך Wireshark מתאר את הפקטה, ולמה? (רמז: מה ערך השדה `proto`?)
4. האם 8.8.4.4 ענה? למה?

### פתרון
1. `src` כבר מלא בכתובת של המחשב שלך: ‏Scapy בודק בטבלת הניתוב (`conf.route`) דרך איזה כרטיס רשת יוצאת פקטה ל-8.8.4.4, ולוקח את הכתובת של הכרטיס הזה. ‏`len` ו-`chksum` הם `None`: הם מחושבים רק בשליחה (שאלה 5).
2. **25 בתים**: ‏20 של ה-Header של IP ועוד 5 של `Hello`. ‏Ethernet לא נספר כאן. את המסגרת שלו ‏Scapy בנה לבד, כי `send` שולח בשכבה 3.
3. אצלנו Wireshark כתב `IPv6 hop-by-hop options [Malformed Packet]`. ‏Scapy לא יודע מה יש בתוך ה-IP (זה סתם `Raw`), אז השדה `proto` נשאר 0. המספר 0 בשדה הזה שמור ל-"IPv6 Hop-by-Hop Option", ולכן Wireshark מנסה לפענח את `Hello` ככזה, ונכשל.
4. לא. ‏8.8.4.4 הוא שרת DNS: הוא עונה ל-UDP בפורט 53 ול-ping (ICMP). פקטה עם פרוטוקול 0 ותוכן שלא אומר כלום פשוט נזרקת בדרך או אצלו.

### הסבר
זה ההבדל הגדול בין Scapy ל-Sockets: Scapy שולח **בדיוק** את מה שבנית, גם אם זה שטות. מערכת ההפעלה לא מתקנת ולא בודקת. בשאלה 11 נבנה פקטה שכן מקבלת תשובה.

ב-Scapy ‏`send` שולח בשכבה 3 ו-`sendp` בשכבה 2 (שאלה 9). אם תשלח `send(p)` עם `ttl=1`, תראו ב-Wireshark תשובה מהנתב שלכם: הודעת ICMP "Time Exceeded". זה הבסיס של traceroute, ונכתוב אחד בפרק על שכבת הרשת.

## net-05.q08 · code · 2
**מי גולש לאן** (תרגילים 5.2–5.3). כתוב:

1. `is_http_get(packet)`: יש TCP, יש תוכן, והתוכן מתחיל ב-`GET `. (בלי הטעות של שאלה 4.)
2. `url_of(packet)`: הכתובת המלאה, `http://` + ה-Host + הנתיב. אם אין Header של `Host` (‏HTTP/1.0), משתמשים בכתובת ה-IP של היעד.

החלק הראשון של הקובץ בודק את הפונקציות על פקטות שבנינו, בלי רשת. אחרי שזה עובד, הריצו `python http_urls.py live` ובחלון אחר `curl.exe http://info.cern.ch/hypertext/WWW/TheProject.html`. כדי לראות את השרת שלכם מפרק 4, הריצו `python http_urls.py loopback` וגלשו אליו.

### קוד התחלה
```python title=http_urls.py
import sys
from scapy.all import IP, TCP, Raw, conf, sniff


def is_http_get(packet):
    # TODO
    pass


def url_of(packet):
    # TODO
    pass


if __name__ == "__main__":
    # offline check first: three made-up packets
    get = IP(dst="188.184.67.127") / TCP(dport=80) / Raw(
        b"GET /hypertext/WWW/TheProject.html HTTP/1.1\r\nHost: info.cern.ch\r\nAccept: */*\r\n\r\n")
    old = IP(dst="10.0.0.5") / TCP(dport=80) / Raw(b"GET /a.html HTTP/1.0\r\n\r\n")
    reply = IP(src="10.0.0.5") / TCP(sport=80) / Raw(b"HTTP/1.0 200 OK\r\n\r\n")
    for p in (get, old, reply):
        print(is_http_get(p), url_of(p) if is_http_get(p) else "-")
    print(str(get[Raw]), bytes(get[Raw])[:4])

    if len(sys.argv) > 1:  # python http_urls.py live   or   python http_urls.py loopback
        iface = conf.loopback_name if sys.argv[1] == "loopback" else conf.iface
        print("sniffing on", iface, "(Ctrl+C to stop)")
        sniff(iface=iface, filter="tcp", lfilter=is_http_get, prn=lambda p: print(url_of(p)), store=False)
```

### רמז
`packet[Raw].load.split(b"\r\n")` נותן את שורות הבקשה. השורה הראשונה היא `GET /path HTTP/1.1`, והנתיב הוא המילה השנייה. את ה-Host מחפשים בשאר השורות, בלי תלות באותיות גדולות וקטנות.

### פתרון
```python title=http_urls.py
import sys
from scapy.all import IP, TCP, Raw, conf, sniff


def is_http_get(packet):
    return TCP in packet and Raw in packet and packet[Raw].load.startswith(b"GET ")


def url_of(packet):
    lines = packet[Raw].load.split(b"\r\n")
    path = lines[0].split(b" ")[1].decode()
    host = packet[IP].dst
    for line in lines[1:]:
        if line.lower().startswith(b"host:"):
            host = line[5:].strip().decode()
    return f"http://{host}{path}"


if __name__ == "__main__":
    # offline check first: three made-up packets
    get = IP(dst="188.184.67.127") / TCP(dport=80) / Raw(
        b"GET /hypertext/WWW/TheProject.html HTTP/1.1\r\nHost: info.cern.ch\r\nAccept: */*\r\n\r\n")
    old = IP(dst="10.0.0.5") / TCP(dport=80) / Raw(b"GET /a.html HTTP/1.0\r\n\r\n")
    reply = IP(src="10.0.0.5") / TCP(sport=80) / Raw(b"HTTP/1.0 200 OK\r\n\r\n")
    for p in (get, old, reply):
        print(is_http_get(p), url_of(p) if is_http_get(p) else "-")
    print(str(get[Raw]), bytes(get[Raw])[:4])

    if len(sys.argv) > 1:  # python http_urls.py live   or   python http_urls.py loopback
        iface = conf.loopback_name if sys.argv[1] == "loopback" else conf.iface
        print("sniffing on", iface, "(Ctrl+C to stop)")
        sniff(iface=iface, filter="tcp", lfilter=is_http_get, prn=lambda p: print(url_of(p)), store=False)
```

### פלט צפוי
```text
True http://info.cern.ch/hypertext/WWW/TheProject.html
True http://10.0.0.5/a.html
False -
Raw b'GET '
```

### הסבר
**מה ראינו בהרצה עם `live`.** שתי בקשות של curl הופיעו כמו שצריך: `http://info.cern.ch/hypertext/WWW/TheProject.html` ו-`http://info.cern.ch/blabla.txt?x=1`. אבל לפניהן הופיעו בקשות שלא שלחנו, לכתובת של הנתב הביתי בפורט 49153: המחשב שואל את הנתב על הגדרות (UPnP). בגלל זה המסנן הוא `tcp` ולא `tcp port 80`: ‏HTTP יכול לרוץ על כל פורט, גם השרת שלך מפרק 4 רץ על 8080.

**loopback.** ‏`conf.loopback_name` הוא ממשק ה-loopback של Npcap, אותו אחד שבחרתם ב-Wireshark. הספר כותב (עמ׳ 154) שיש ב-Scapy באג עם loopback ב-Windows. בגרסה 2.8 **הסנפה** על loopback עבדה אצלנו בלי בעיה. בשליחה לא בדקנו.

**האתרים שלא תראו.** כמעט כל הגלישה היום היא HTTPS: התוכן מוצפן, ואין בו `GET` גלוי. ‏Scapy יראה את הפקטות, אבל לא את הכתובות. לכן בודקים עם curl ועם השרת שלך.

**`store=False`.** בלי זה, `sniff` שומר בזיכרון כל פקטה שהוא רואה, ובהסנפה של שעה הזיכרון מתמלא.

## net-05.q09 · mcq · 2
מה ההבדל בין `send`, ‏`sendp` ו-`sr1` ב-Scapy?

- [x] `send` שולח פקטה מ-IP ומעלה ו-Scapy מוסיף את ה-Ethernet. ‏`sendp` שולח מסגרת שכבר כוללת Ethernet. ‏`sr1` שולח בשכבה 3 ומחזיר את התשובה הראשונה
- [ ] `send` שולח ב-TCP, ‏`sendp` שולח ב-UDP, ו-`sr1` שולח ב-ICMP
- [ ] `send` שולח פקטה אחת, ‏`sendp` שולח כמה פקטות, ו-`sr1` שולח בדיוק פעם אחת
- [ ] אין הבדל אמיתי: שלושתם שולחים ומחכים לתשובה

### הסבר
ה-`p` ב-`sendp` הוא "packet" במובן של שכבה 2: אתה בונה בעצמך `Ether(...) / IP(...) / ...` ובוחר כתובות MAC וממשק. ‏`send` מתחיל משכבה 3: ‏Scapy בודק בטבלת הניתוב לאן הפקטה יוצאת, מוצא את ה-MAC של הנתב (ב-ARP), ומוסיף Ethernet לבד. ‏`sr1` ("send and receive 1") שולח כמו `send` ומחכה לפקטה שהיא **תשובה** לשלך, למשל ICMP echo-reply ל-echo-request. ‏`sr` מחזיר את כל התשובות, ו-`srp1` הוא הגרסה של שכבה 2.

השליחה לא קשורה ל-TCP או ל-UDP. את הפרוטוקול קובעות השכבות שבנית, לא הפונקציה.

גם מספר הפקטות לא קשור: כל שלוש הפונקציות מקבלות פקטה אחת או רשימה.

`send` ו-`sendp` לא מחכים לכלום. הם רק שולחים, ולכן `send` בשאלה 7 החזיר מיד.

## net-05.q10 · theory · 2
בפונקציה `sniff` יש שני מסננים: `filter` ו-`lfilter`.

1. מה ההבדל ביניהם? איפה כל אחד רץ?
2. מתי חייבים `lfilter`, ומתי עדיף `filter`?
3. `sniff(count=10, lfilter=f)`: כמה פקטות יחזרו, ומתי הפונקציה תחזור? מה קורה אם יש רק 3 פקטות שמתאימות?
4. מה ההבדל בין `lfilter` ל-`prn`?

### פתרון
1. **`filter`** הוא מחרוזת בתחביר BPF (‏`"udp port 53"`, ‏`"host 8.8.8.8"`, ‏`"tcp"`), אותו תחביר כמו מסנן ההסנפה של Wireshark. הוא רץ **בדרייבר** (Npcap), ופקטה שלא עוברת אותו בכלל לא מגיעה לפייתון. **`lfilter`** הוא פונקציית Python שמקבלת פקטה מפוענחת ומחזירה `True` או `False`.
2. `lfilter` חייבים כשהתנאי תלוי בתוכן ש-BPF לא מבין: ‏`DNS` עם `qr == 0`, תוכן שמתחיל ב-`GET`, שם דומיין. ‏`filter` עדיף תמיד כשאפשר, כי הוא חוסך לפייתון לפענח אלפי פקטות שממילא יזרקו. הכי טוב לשלב: `filter="udp port 53"` מצמצם, ו-`lfilter` בוחר בדיוק.
3. בדיוק 10 פקטות **שעברו את `lfilter`**. ‏`sniff` חוסמת (blocking): היא לא חוזרת עד שהגיעו 10 כאלה. אם יש רק 3, היא תחכה לנצח. לכן בסקריפטים מוסיפים `timeout=30`: אחרי 30 שניות היא חוזרת עם מה שיש.
4. `lfilter` **מחליט** אם הפקטה נכנסת. ‏`prn` **עושה** משהו עם כל פקטה שנכנסה (מדפיס, שומר לקובץ, סופר). הסדר הוא תמיד: ‏`filter`, אחר כך `lfilter`, ואז `prn`.

### הסבר
מלכודת: בשאלה 2, `count=5` עם `filter="udp port 53"` בלי `lfilter` סופר גם תשובות. לכן מודפסות פחות מחמש שאילתות. אם רוצים בדיוק חמש **שאילתות**, מעבירים את התנאי ל-`lfilter`, ואז `count` סופר רק אותן.

## net-05.q11 · code · 2
**ping משלך.** כתוב `ping(host, count=4, timeout=2)`:

1. לכל `seq` מ-1 עד `count`: בונה `IP(dst=host) / ICMP(id=..., seq=seq)` עם קצת תוכן, ושולח עם `sr1`.
2. מודד כמה זמן לקח, ומדפיס `reply from <ip> ttl=<ttl> time=<ms>ms`, או `timeout` אם לא חזרה תשובה.
3. בסוף: כמה נשלחו, כמה חזרו, ואחוז האובדן.

### קוד התחלה
```python title=scapy_ping.py
import sys
import time
from scapy.all import ICMP, IP, sr1


def ping(host, count=4, timeout=2):
    # TODO
    pass


if __name__ == "__main__":
    ping(sys.argv[1] if len(sys.argv) > 1 else "8.8.8.8")
```

### רמז
`sr1(packet, timeout=2, verbose=0)` מחזיר `None` אם לא הגיעה תשובה בזמן. ‏`verbose=0` משתיק את ההודעות של Scapy ("Begin emission..."). את הזמן מודדים עם `time.perf_counter()` לפני ואחרי.

### רמז
תשובה תקינה היא ICMP עם `type == 0` (‏echo reply). אם חזרה תשובה מסוג אחר (למשל "Destination Unreachable" מנתב בדרך), תדפיס את `reply.summary()`.

### פתרון
```python title=scapy_ping.py
import sys
import time
from scapy.all import ICMP, IP, sr1


def ping(host, count=4, timeout=2):
    received = 0
    for seq in range(1, count + 1):
        request = IP(dst=host) / ICMP(id=0x6A6D, seq=seq) / b"gamma-ping"
        start = time.perf_counter()
        reply = sr1(request, timeout=timeout, verbose=0)
        ms = (time.perf_counter() - start) * 1000
        if reply is None:
            print(f"seq={seq}: timeout")
        elif ICMP in reply and reply[ICMP].type == 0:
            received += 1
            print(f"seq={seq}: reply from {reply[IP].src} ttl={reply[IP].ttl} time={ms:.0f}ms")
        else:
            print(f"seq={seq}: {reply.summary()}")
        time.sleep(0.5)
    lost = count - received
    print(f"{count} sent, {received} received, {lost * 100 // count}% loss")


if __name__ == "__main__":
    ping(sys.argv[1] if len(sys.argv) > 1 else "8.8.8.8")
```

### פלט צפוי
```text
seq=1: reply from 8.8.8.8 ttl=113 time=19ms
seq=2: reply from 8.8.8.8 ttl=113 time=19ms
seq=3: reply from 8.8.8.8 ttl=113 time=16ms
seq=4: reply from 8.8.8.8 ttl=113 time=13ms
4 sent, 4 received, 0% loss
```
(הריצה שלנו. הזמנים וה-TTL אצלך יהיו אחרים.)

### הסבר
**`python scapy_ping.py www.wikipedia.org`** עבד גם הוא: ‏Scapy מתרגם את השם לכתובת לבד (Resolving, שאלה 13). אצלנו חזרה תשובה מ-`185.15.59.224` עם `ttl=42` וזמן של כ-70ms: השרת רחוק יותר מ-Google. כתובת שלא קיימת ברשת, כמו `10.255.255.1`, נתנה `timeout` פעמיים ו-100% אובדן.

**למה הזמן גבוה מה-`ping` של Windows.** אותו רגע, `ping 8.8.8.8` של Windows מדד 10ms, ו-Scapy מדד 13–19ms. המדידה שלנו כוללת את הזמן ש-Python ו-Scapy לוקחים לבנות, לשלוח ולפענח. ה-`ping` האמיתי מודד בתוך מערכת ההפעלה. למדידות מדויקות זה משנה, ללמידה לא.

**ה-TTL שבתשובה** הוא כמה "קפיצות" נשארו לפקטה כשהגיעה. שרתים מתחילים בדרך כלל מ-64 או מ-128. ‏113 אומר שהתשובה של Google התחילה כנראה ב-128 ועברה 15 נתבים. נחזור לזה בפרק על שכבת הרשת.

## net-05.q12 · code · 3
**שרת DNS ב-Scapy** (התרגיל המתקדם, עמ׳ 154–155, בשלושת השלבים):

1. **עצמאי:** תשובות מתוך `dns_db.txt` (רשומות A ו-PTR, עם TTL). שם שלא קיים: ‏"no such name" (‏`rcode=3`).
2. **חברתי:** שם שלא בקובץ נשלח לשרת DNS אחר (`upstream`), והתשובה שלו מועברת ללקוח.
3. **עם מטמון:** תשובה שהגיעה מה-`upstream` נשמרת עד שה-TTL שלה נגמר. בשאלה הבאה על אותו שם עונים בלי לשאול שוב.

את ה-DNS בונים ומפרקים עם Scapy (`DNS`, ‏`DNSQR`, ‏`DNSRR`), ואת השליחה עושה Socket של UDP רגיל. ההבדל מהספר מוסבר בסוף. ‏`test_scapy_dns.py` מריץ שני שרתים במחשב אחד: אחד עם הקובץ שלך, ו-`upstream` שמכיר רק את `school.lan`.

### קוד התחלה
```text title=dns_db.txt
# name                       type  ttl  value
printer.home                 A     300  192.168.1.50
nas.home                     A     300  192.168.1.60
nas.home                     A     300  192.168.1.61
50.1.168.192.in-addr.arpa    PTR   300  printer.home
```

```python title=scapy_dns_server.py
import socket
import time
from scapy.all import DNS, DNSQR, DNSRR

TYPES = {"A": 1, "PTR": 12}


def load_db(path):
    """Lines like 'printer.home A 300 192.168.1.50' -> {('printer.home.', 1): [(300, '192.168.1.50')]}"""
    # TODO
    pass


class DNSServer:
    def __init__(self, db, upstream=None):
        self.db = db
        self.upstream = upstream  # ("8.8.8.8", 53) or None
        self.cache = {}           # (name, type) -> (expires_at, [DNSRR, ...])

    def reply(self, query, answers=(), rcode=0, authoritative=True):
        return bytes(DNS(id=query.id, qr=1, aa=int(authoritative), rd=query.rd, ra=1,
                         rcode=rcode, qd=query.qd, an=list(answers) or None))

    def answer(self, data):
        # TODO: stage 1 (db), stage 3 (cache), stage 2 (upstream), else rcode=3
        pass

    def serve(self, host="127.0.0.1", port=53):
        # TODO: like the UDP server of chapter 4, with self.answer
        pass


if __name__ == "__main__":
    DNSServer(load_db("dns_db.txt"), upstream=("8.8.8.8", 53)).serve()
```

```python title=test_scapy_dns.py
import socket
import threading
import time
from scapy.all import DNS, DNSQR
from scapy_dns_server import DNSServer, load_db

# Two servers on this computer: "home" knows our names, and asks "upstream" about the rest.
upstream = DNSServer({("school.lan.", 1): [(60, "10.0.0.7")]})
home = DNSServer(load_db("dns_db.txt"), upstream=("127.0.0.1", 5302))

asked_upstream = []
real_answer = upstream.answer
upstream.answer = lambda data: asked_upstream.append(1) or real_answer(data)

threading.Thread(target=upstream.serve, kwargs={"port": 5302}, daemon=True).start()
time.sleep(0.3)
threading.Thread(target=home.serve, kwargs={"port": 5301}, daemon=True).start()
time.sleep(0.3)

client = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
client.settimeout(3)


def ask(name, qtype="A", query_id=1):
    client.sendto(bytes(DNS(id=query_id, rd=1, qd=DNSQR(qname=name, qtype=qtype))), ("127.0.0.1", 5301))
    r = DNS(client.recvfrom(4096)[0])
    answers = [(rr.rrname.decode(), rr.ttl, rr.rdata if isinstance(rr.rdata, str) else rr.rdata.decode())
               for rr in (r.an or [])]
    return f"{name:28} id={r.id} rcode={r.rcode} aa={r.aa} {answers}"


print(ask("printer.home"))
print(ask("NAS.home", query_id=2))
print(ask("50.1.168.192.in-addr.arpa", "PTR", 3))
print(ask("school.lan", query_id=4))
print(ask("school.lan", query_id=5))
print("upstream was asked", len(asked_upstream), "time(s)")
print(ask("nothing.here", query_id=6))
client.sendto(b"\x00\x01garbage", ("127.0.0.1", 5301))
time.sleep(0.5)
print(ask("printer.home", query_id=7))
```

### רמז
`DNS(data)` מפרק את הבתים לפקטה. השם: `query[DNSQR].qname` (‏bytes, עם נקודה בסוף), הסוג: `query[DNSQR].qtype`. ‏`reply` כבר כתובה: היא מעתיקה את ה-ID ואת השאלה, ובונה תשובה מרשימת `DNSRR`.

### רמז
רשומה: `DNSRR(rrname=name, type=qtype, ttl=300, rdata="192.168.1.50")`. ל-PTR ה-`rdata` הוא שם (`"printer.home"`). אותו קוד מטפל בשני הסוגים, כי הסוג מגיע מהשאלה.

### רמז
`upstream`: שולחים את **אותם בתים** שקיבלת מהלקוח (`data`), לא פקטה חדשה. כך ה-ID והשאלה זהים. התשובה היא `DNS(...)` עם `rcode` ו-`an`. למטמון שומרים `(time.time() + ttl, answers)`, וכשקוראים בודקים שהזמן עוד לא עבר.

### פתרון
```python title=scapy_dns_server.py
import socket
import time
from scapy.all import DNS, DNSQR, DNSRR

TYPES = {"A": 1, "PTR": 12}


def load_db(path):
    """Lines like 'printer.home A 300 192.168.1.50' -> {('printer.home.', 1): [(300, '192.168.1.50')]}"""
    db = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            if not line.strip() or line.startswith("#"):
                continue
            name, rtype, ttl, value = line.split()
            key = (name.lower().rstrip(".") + ".", TYPES[rtype])
            db.setdefault(key, []).append((int(ttl), value))
    return db


class DNSServer:
    def __init__(self, db, upstream=None):
        self.db = db
        self.upstream = upstream  # ("8.8.8.8", 53) or None
        self.cache = {}           # (name, type) -> (expires_at, [DNSRR, ...])

    def reply(self, query, answers=(), rcode=0, authoritative=True):
        return bytes(DNS(id=query.id, qr=1, aa=int(authoritative), rd=query.rd, ra=1,
                         rcode=rcode, qd=query.qd, an=list(answers) or None))

    def answer(self, data):
        query = DNS(data)
        name = query[DNSQR].qname.decode().lower()
        qtype = query[DNSQR].qtype
        key = (name, qtype)

        # stage 1: our own database
        if key in self.db:
            records = [DNSRR(rrname=name, type=qtype, ttl=ttl, rdata=value)
                       for ttl, value in self.db[key]]
            return self.reply(query, records)

        # stage 3: something we learned from the upstream server and is still fresh
        if key in self.cache and self.cache[key][0] > time.time():
            return self.reply(query, self.cache[key][1], authoritative=False)

        # stage 2: ask another server
        if self.upstream:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
                sock.settimeout(2)
                try:
                    sock.sendto(data, self.upstream)
                    response = DNS(sock.recvfrom(4096)[0])
                except (socket.timeout, ConnectionResetError):
                    response = None
            if response is not None and response.rcode == 0 and response.ancount:
                answers = [rr for rr in response.an]
                ttl = min(rr.ttl for rr in answers)
                self.cache[key] = (time.time() + ttl, answers)
                return self.reply(query, answers, authoritative=False)

        return self.reply(query, rcode=3, authoritative=False)  # "no such name"

    def serve(self, host="127.0.0.1", port=53):
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.bind((host, port))
            print(f"DNS server on {host}:{port}")
            while True:
                try:
                    data, client = sock.recvfrom(4096)
                except ConnectionResetError:
                    continue
                try:
                    response = self.answer(data)
                except Exception:  # a broken packet must not stop the server
                    print("ignored a broken packet")
                    continue
                sock.sendto(response, client)


if __name__ == "__main__":
    DNSServer(load_db("dns_db.txt"), upstream=("8.8.8.8", 53)).serve()
```

### פלט צפוי
```text
DNS server on 127.0.0.1:5302
DNS server on 127.0.0.1:5301
printer.home                 id=1 rcode=0 aa=1 [('printer.home.', 300, '192.168.1.50')]
NAS.home                     id=2 rcode=0 aa=1 [('nas.home.', 300, '192.168.1.60'), ('nas.home.', 300, '192.168.1.61')]
50.1.168.192.in-addr.arpa    id=3 rcode=0 aa=1 [('50.1.168.192.in-addr.arpa.', 300, 'printer.home.')]
school.lan                   id=4 rcode=0 aa=0 [('school.lan.', 60, '10.0.0.7')]
school.lan                   id=5 rcode=0 aa=0 [('school.lan.', 60, '10.0.0.7')]
upstream was asked 1 time(s)
nothing.here                 id=6 rcode=3 aa=0 []
ignored a broken packet
printer.home                 id=7 rcode=0 aa=1 [('printer.home.', 300, '192.168.1.50')]
```

### הסבר
**`upstream was asked 1 time(s)`** הוא ההוכחה למטמון: שאלנו פעמיים על `school.lan`, וה-`upstream` קיבל רק שאלה אחת. ‏`aa=0` בתשובות האלה אומר "לא אני אחראי על השם הזה, שמעתי עליו משרת אחר". זה ה-`Non-authoritative answer` ש-`nslookup` מדפיס.

**עם `nslookup` אמיתי.** הרצנו את השרת על פורט 53, עם `upstream` של `8.8.8.8`:
- `nslookup printer.home 127.0.0.1` החזיר `192.168.1.50`.
- `nslookup 192.168.1.50 127.0.0.1` החזיר `printer.home`, דרך רשומת ה-PTR.
- `nslookup www.wikipedia.org 127.0.0.1` הגיע מ-8.8.8.8 דרך השרת שלנו, כולל הכינוי (CNAME) `dyna.wikimedia.org` וכתובת IPv6.
- `nslookup nothing.invalid 127.0.0.1` החזיר `Non-existent domain`.

**מה שונה מהספר, ולמה.** הספר מסניף ושולח את ה-DNS עם Scapy בשכבות נמוכות, ובגלל באג של Scapy ב-loopback של Windows הוא דורש **שני מחשבים**. אנחנו משתמשים ב-Scapy במה שהוא הכי טוב בו, לבנות ולפרק את פרוטוקול ה-DNS (השווה ל-`struct` הידני של `net-04.q20`), ונותנים ל-Socket את השליחה. כך זה עובד על מחשב אחד. ובהערה 28 הספר מתאר באג של Scapy עם רשומות PTR, שצריך לתקן בקוד של Scapy עצמו. ב-Scapy 2.8 הוא כבר תוקן: ה-PTR למעלה עבד בלי לגעת בכלום.

**מה עוד חסר לשרת אמיתי.** ה-TTL בתשובה מהמטמון לא יורד עם הזמן (שרת אמיתי מחסיר את הזמן שעבר), ותשובות "לא קיים" לא נשמרות במטמון. מותר להוסיף.

## net-05.q13 · theory · 2
**Resolving** (עמ׳ 151–152). כתבנו ב-Scapy:

```python
p = IP(dst="www.google.com") / ICMP()
```

1. מה מציג `p.show()` בשדה `dst`, ומה מחזיר `p.dst`?
2. מתי Scapy מתרגם את השם לכתובת IP, ואיזה פרוטוקול הוא משתמש בשביל זה?
3. בנינו `p` פעם אחת ושלחנו אותו 100 פעמים בלולאה. למה כדאי לתרגם את השם פעם אחת, לפני הלולאה?

### פתרון
1. `p.show()` מציג `dst = Net("www.google.com/32")`: ‏Scapy שומר את **השם**, לא כתובת. ‏`p.dst` מחזיר כתובת IP אמיתית (אצלנו `142.251.156.119`): הגישה לשדה גרמה לתרגום.
2. כשצריך ערך אמיתי: כשקוראים את השדה, או כשבונים בתים לשליחה. התרגום נעשה ב-**DNS** (פרק 4), דרך מערכת ההפעלה, בדיוק כמו ש-`nslookup` או הדפדפן עושים.
3. כי `Net` הוא שם, וכל בנייה של הפקטה עלולה לגרום לתרגום מחדש: עוד שאילתת DNS (או לפחות פנייה ל-Cache של מערכת ההפעלה), וזמן מיותר. לשם כמו `www.google.com` יש הרבה כתובות (שאלה 18 בפרק 4), ולכן פקטות שונות יכולות להגיע לשרתים שונים. ‏`ip = socket.gethostbyname("www.google.com")` פעם אחת, ואז `IP(dst=ip)`: מהיר ועקבי.

### הסבר
זה גם ההבדל בין Scapy ל-Wireshark: ב-Wireshark השם שמופיע ליד כתובת הוא רק **תצוגה** (אם הפעלתם Name Resolution). בפקטה עצמה יש תמיד רק כתובת IP: אין בכותרת של IP מקום לשם. גם ב-Scapy, מה שיוצא לכבל הוא ארבעה בתים של כתובת.

## net-05.q14 · code · 1
**מה עובר ביני לבין שרת** (תרגיל 5.4.3). כתוב סקריפט שמקבל שם של שרת, מוצא את כתובת ה-IP שלו, ומסניף 15 פקטות **רק** בינך לבינו, ומדפיס `summary()` של כל אחת. בדקו: הריצו אותו, ובחלון אחר `curl.exe http://info.cern.ch/hypertext/WWW/TheProject.html`.

### קוד התחלה
```python title=talk_summary.py
import socket
import sys
from scapy.all import sniff

host = sys.argv[1] if len(sys.argv) > 1 else "info.cern.ch"
# TODO: find the server's IP, sniff only its packets, print a summary of each
```

### רמז
`socket.gethostbyname(host)` נותן את הכתובת. מסנן BPF ‏`f"host {server_ip}"` מעביר רק פקטות שהכתובת הזו היא המקור **או** היעד שלהן.

### פתרון
```python title=talk_summary.py
import socket
import sys
from scapy.all import sniff

host = sys.argv[1] if len(sys.argv) > 1 else "info.cern.ch"
server_ip = socket.gethostbyname(host)
print(f"sniffing traffic with {host} ({server_ip}), 15 packets...")
packets = sniff(filter=f"host {server_ip}", count=15, timeout=60,
                prn=lambda p: print(p.summary()))
print(packets)
```

### פלט צפוי
```text
sniffing traffic with info.cern.ch (188.184.67.127), 15 packets...
Ether / IP / TCP 192.168.1.5:57237 > 188.184.67.127:http S
Ether / IP / TCP 188.184.67.127:http > 192.168.1.5:57237 SA
Ether / IP / TCP 192.168.1.5:57237 > 188.184.67.127:http A
Ether / IP / TCP 192.168.1.5:57237 > 188.184.67.127:http PA / Raw
Ether / IP / TCP 188.184.67.127:http > 192.168.1.5:57237 A / Padding
Ether / IP / TCP 188.184.67.127:http > 192.168.1.5:57237 A / Raw
Ether / IP / TCP 188.184.67.127:http > 192.168.1.5:57237 PA / Raw
Ether / IP / TCP 188.184.67.127:http > 192.168.1.5:57237 FA / Padding
Ether / IP / TCP 192.168.1.5:57237 > 188.184.67.127:http A
Ether / IP / TCP 192.168.1.5:57237 > 188.184.67.127:http FA
Ether / IP / TCP 188.184.67.127:http > 192.168.1.5:57237 A / Padding
```
(הריצה שלנו, עם curl אחד. הכתובת שלך והפורטים יהיו אחרים.)

### הסבר
**11 פקטות לבקשה אחת**, ואפשר לזהות כל אחת: לחיצת היד (`S`, ‏`SA`, ‏`A`), הבקשה (`PA / Raw`), אישור של השרת, התשובה בשתי פקטות (`A / Raw` ו-`PA / Raw`, כי 2217 בתים לא נכנסים בפקטה אחת), והסגירה (`FA` מכל צד, ו-`A` על כל אחד מהם). כי ביקשנו 15 וקיבלנו 11, הסקריפט חיכה עד ה-`timeout`. בלי `timeout` הוא היה מחכה לנצח (שאלה 10).

**`Padding`.** למסגרת Ethernet יש אורך מינימלי של 60 בתים (בלי ה-CRC). פקטת אישור ריקה קצרה מזה, אז השולח ממלא אותה באפסים. ‏Scapy מראה את המילוי בתור שכבה. בפקטות **שלך** לא תראו את זה: הן נתפסות לפני שכרטיס הרשת ממלא אותן.

**`http` במקום 80.** כמו בשאלה 5: ‏`summary` מציג שמות של פורטים מוכרים.

## שאלות נפוצות

### `scapy` לא מזוהה כפקודה
התיקייה שבה pip שם פקודות לא נמצאת ב-PATH (כמו ב-`py` בפרק 0). הרץ `python -m scapy`: זה אותו דבר.

### `sniff` לא מחזירה כלום ונתקעת
אין עדיין פקטות שמתאימות למסנן, ו-`sniff` מחכה (שאלה 10). צרו תעבורה (`nslookup`, ‏curl), או הוסיפו `timeout=`. בדקו גם שאתם מסניפים בממשק הנכון: `conf.iface` מראה את הממשק שנבחר, ואפשר לבחור בעצמכם עם `sniff(iface=...)`.

### `WARNING: No libpcap provider available` או `Sniffing and sending packets is not available`
Npcap לא מותקן או לא נטען. התקינו אותו מחדש (עם Wireshark או מ-npcap.com), ופתחו טרמינל חדש.

### `PermissionError` או `Operation not permitted`
Npcap הותקן עם האפשרות "רק למנהלים". פתחו את הטרמינל (או את VS Code) ב-Run as administrator, או התקינו Npcap מחדש בלי האפשרות הזו.

### קראתי לקובץ `scapy.py` ועכשיו כלום לא עובד
הקובץ שלך מסתיר את הספרייה, כמו `socket.py` בפרק 2. שנה את השם, ומחק את `__pycache__` אם נוצר.

### Scapy מדפיס הרבה אזהרות כשהוא עולה
רובן על רכיבים שלא צריך בספר הזה (גרפים, IPv6 בממשקים מסוימים). כל עוד ה-`>>>` מופיע, אפשר להתעלם.
