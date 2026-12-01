# net-05 · Scapy

הסנפה ב-Scapy על Windows צריכה Npcap (מותקן עם Wireshark) וטרמינל שרץ כמנהל (Run as administrator). בלי זה `sniff` לא תראה כלום או תיכשל.

## net-05.q01 · mcq · 1 · sample
מה עושה האופרטור `/` בביטוי `IP(dst="8.8.8.8") / ICMP()` ב-Scapy?

- [ ] מחלק חבילה אחת לשתי חבילות
- [x] מערים שכבה על שכבה: ה-ICMP נכנס כמטען (payload) של ה-IP
- [ ] שולח את החבילה לרשת
- [ ] משווה בין שתי חבילות

### הסבר
ב-Scapy בונים חבילה כמו את מודל השכבות: משמאל השכבה החיצונית, ומימין מה שבתוכה. `Ether() / IP() / TCP() / "data"` היא מסגרת Ethernet שמכילה IP, שמכיל TCP, שמכיל נתונים. Scapy גם ממלא לבד שדות כמו אורך ו-Checksum כשהחבילה נשלחת.

## net-05.q02 · code · 2 · sample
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
(גלוש לכמה אתרים בזמן שהסקריפט רץ. אותו שם יכול להופיע פעמיים: פעם בשאילתה על IPv4 ופעם על IPv6.)

### הסבר
- `filter` הוא מסנן הסנפה בתחביר BPF. הוא רץ ב-Npcap, לפני שהחבילה מגיעה לפייתון, ולכן הוא מהיר.
- `prn` היא פונקציה שנקראת על כל חבילה שעברה את המסנן. ‏`count=5` סופר את **כל** החבילות שעברו, שאילתות ותשובות יחד, ולכן יודפסו פחות מ-5 שורות.
- `qname` מגיע כ-`bytes` עם נקודה בסוף (`www.google.com.`). הנקודה מסמנת את שורש עץ ה-DNS.
