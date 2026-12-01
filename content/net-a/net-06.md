# net-06 · שכבת התעבורה

## net-06.q01 · mcq · 1 · sample
מה מהבאים נכון לגבי UDP?

- [ ] הוא מבטיח שהחבילות יגיעו בסדר הנכון
- [ ] כל תקשורת בו מתחילה ב-Three-Way Handshake
- [x] הוא לא מבטיח הגעה, ולכן הוא פשוט ומהיר ומתאים למשל ל-DNS ולשיחות קול
- [ ] אין לו Header בכלל

### הסבר
UDP מוסיף לחבילה רק את המינימום: פורט מקור, פורט יעד, אורך ו-Checksum (8 בתים של Header). אין בו Handshake, אישורי קבלה, סדר או שליחה חוזרת. בשיחת קול עדיף לאבד מילה מאשר לחכות לה, וב-DNS שאילתה אחת קטנה פשוט נשלחת שוב אם לא הגיעה תשובה.

## net-06.q02 · theory · 2 · sample
לקוח שולח `SYN` עם Sequence Number ‏1000. השרת עונה ב-`SYN+ACK` עם Sequence Number ‏5000. מה יהיו מספרי ה-Sequence וה-Acknowledgement בחבילת ה-`ACK` השלישית של הלקוח? הסבר.

### פתרון
- **Sequence Number = 1001**
- **Acknowledgement Number = 5001**

דגל SYN "צורך" מספר רצף אחד, למרות שאין בחבילה נתונים. אחרי ה-SYN של הלקוח (1000), הבית הבא שלו יהיה 1001. השרת מאשר את ה-SYN שלו עם `ack=1001`, וה-SYN של השרת עצמו (5000) מאושר על ידי הלקוח עם `ack=5001`: "קיבלתי הכל עד 5000, אני מחכה ל-5001".

### הסבר
Acknowledgement ב-TCP הוא תמיד **מספר הבית הבא שמצפים לקבל**, ולא מספר הבית האחרון שהתקבל. ב-Wireshark המספרים מוצגים כברירת מחדל כיחסיים (מתחילים מ-0). כדי לראות את הערכים האמיתיים, כבה את "Relative sequence numbers" בהגדרות של TCP.

## net-06.q03 · code · 2 · sample
כתוב לקוח UDP ששולח לשרת ב-`127.0.0.1:8821` את ההודעה `ping`, מחכה לתשובה עד 2 שניות ומדפיס אותה. אם לא הגיעה תשובה, הוא מדפיס `timeout`.

### רמז
ב-UDP אין `connect` ואין `accept`: שולחים עם `sendto(data, address)` ומקבלים עם `recvfrom`. ל-socket יש `settimeout`.

### פתרון
```python title=udp_client.py
import socket

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.settimeout(2)
sock.sendto(b"ping", ("127.0.0.1", 8821))
try:
    data, server = sock.recvfrom(1024)
    print("reply from", server, ":", data.decode())
except socket.timeout:
    print("timeout")
except ConnectionResetError:
    print("nobody is listening on that port")
finally:
    sock.close()
```

### הסבר
- `SOCK_DGRAM` הוא UDP. כל `sendto` היא חבילה אחת עצמאית, עם כתובת יעד משלה.
- UDP לא מודיע על אובדן, ולכן חייבים timeout. בלעדיו `recvfrom` תחכה לנצח.
- **מלכודת של Windows:** אם אף אחד לא מאזין לפורט במחשב המקומי, מערכת ההפעלה מקבלת ICMP Port Unreachable, ו-`recvfrom` זורקת `ConnectionResetError` במקום להגיע ל-timeout. לכן הקוד תופס גם אותה.

## שאלות נפוצות

### למה TCP צריך Handshake ו-UDP לא?
TCP מבטיח העברה אמינה ומסודרת. בשביל זה שני הצדדים צריכים להסכים על מספרי רצף התחלתיים ולוודא ששני הכיוונים עובדים לפני ששולחים נתונים. UDP לא מבטיח כלום, אז אין על מה להסכים: פשוט שולחים.
