# net-02 · תכנות ב-Sockets

## net-02.q01 · mcq · 1 · sample
מה מזהה Socket בצד אחד של חיבור?

- [ ] כתובת IP בלבד
- [ ] מספר פורט בלבד
- [x] צמד של כתובת IP ומספר פורט
- [ ] כתובת MAC

### הסבר
כתובת IP מזהה **מחשב**, ופורט מזהה **תהליך** בתוך המחשב. על אותו מחשב רצים הרבה תהליכים, ולכן IP לבד לא מספיק. אותו פורט קיים בכל מחשב, ולכן גם פורט לבד לא מספיק. כתובת MAC שייכת לשכבת הקו ולא משתתפת בכתובת של Socket.

## net-02.q02 · code · 2 · sample
השלם שרת echo ב-TCP: הוא מקבל לקוח אחד, מחזיר לו כל הודעה שקיבל, ונסגר כשהלקוח שולח `quit` או מתנתק.

### קוד התחלה
```python title=echo_server.py
import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind(("0.0.0.0", 8820))
server.listen()
print("waiting for a client...")
# TODO: accept a client, then loop: recv -> send back, until "quit"
```

### רמז
`accept()` מחזירה **שני** דברים: socket חדש ללקוח, והכתובת שלו.

### רמז
כשהלקוח סוגר את החיבור, `recv` מחזירה `b''` (bytes ריק).

### פתרון
```python title=echo_server.py
import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind(("0.0.0.0", 8820))
server.listen()
print("waiting for a client...")

client, address = server.accept()
print("client connected:", address)
while True:
    data = client.recv(1024)
    if not data:              # the client closed the connection
        break
    if data.decode() == "quit":
        break
    client.send(data)         # echo it back

client.close()
server.close()
```

### הסבר
- `accept()` נחסמת עד שלקוח מתחבר, ומחזירה socket **חדש** שמיועד רק ללקוח הזה. ה-socket המקורי נשאר "בהאזנה".
- הנתונים ב-sockets הם `bytes`. כדי להשוות למחרוזת צריך `decode()`.
- **מלכודת:** TCP הוא זרם ולא "הודעות". ברשת מקומית ובהודעות קצרות זה עובד, אבל `recv(1024)` יכול להחזיר חצי הודעה או שתי הודעות מחוברות. בהמשך הספר בונים פרוטוקול עם שדה אורך כדי לפתור את זה.

כדי לבדוק את השרת צריך לקוח: socket שמתחבר עם `connect(("127.0.0.1", 8820))`, שולח ומדפיס את מה שחזר.

## net-02.q03 · theory · 2 · sample
למה לשרת יש שני sockets (אחד מ-`socket()` ואחד שחוזר מ-`accept()`), ולקוח מסתפק באחד?

### פתרון
ה-socket הראשון של השרת הוא **socket מאזין**: הוא לא מעביר נתונים בכלל, רק מקבל בקשות חיבור חדשות. כל קריאה ל-`accept()` יוצרת socket **מחובר** חדש, שמייצג חיבור אחד עם לקוח אחד. הלקוח לא צריך להאזין לאף אחד: הוא יוצר socket אחד ומתחבר איתו (`connect`) ישירות לשרת.

### הסבר
ההפרדה הזו היא מה שמאפשר לשרת לשרת כמה לקוחות: ה-socket המאזין ממשיך לקבל חיבורים, ולכל לקוח יש socket משלו. בפרק 12 משתמשים בדיוק בזה עם `select`.

## שאלות נפוצות

### קיבלתי OSError: Address already in use (או WinError 10048). מה זה?
התוכנית הקודמת עדיין מחזיקה את הפורט, או שהחיבור הקודם עוד בסגירה. ודא שהשרת הקודם נסגר (גם ב-VS Code, בכל הטרמינלים), חכה כמה שניות, או נסה פורט אחר.
