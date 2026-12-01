# net-12 · תכנות Sockets מתקדם: ריבוי משתמשים (הרחבה)

## net-12.q01 · mcq · 2 · sample
מה מחזירה `select.select(rlist, wlist, xlist)`?

- [ ] את מספר הלקוחות המחוברים
- [x] שלוש רשימות: ה-sockets שמוכנים לקריאה, אלה שמוכנים לכתיבה, ואלה שיש בהם תקלה
- [ ] את ההודעה הבאה שהגיעה מאחד הלקוחות
- [ ] `True` אם התחבר לקוח חדש

### הסבר
`select` לא קוראת ולא שולחת כלום. היא רק אומרת **על מי אפשר לפעול עכשיו בלי להיתקע**. ‏socket ברשימה הראשונה מבטיח ש-`recv` (או `accept`, אם זה ה-socket המאזין) יחזירו תשובה מיד. ככה שרת אחד בלי Threads משרת כמה לקוחות.

## net-12.q02 · code · 3 · sample
כתוב שרת echo שמשרת כמה לקוחות במקביל בעזרת `select`: כל לקוח מקבל בחזרה את מה ששלח, ולקוח שמתנתק נמחק מהרשימה.

### קוד התחלה
```python title=multi_echo.py
import select
import socket

server = socket.socket()
server.bind(("0.0.0.0", 8820))
server.listen()
clients = []

while True:
    # TODO: select over the server + all clients, then handle each ready socket
    pass
```

### רמז
כשה-socket **המאזין** מופיע ברשימת המוכנים לקריאה, זה אומר שמחכה חיבור חדש, ולכן קוראים ל-`accept`.

### פתרון
```python title=multi_echo.py
import select
import socket

server = socket.socket()
server.bind(("0.0.0.0", 8820))
server.listen()
clients = []

while True:
    readable, _, _ = select.select([server] + clients, [], [])
    for sock in readable:
        if sock is server:                 # a new client is knocking
            client, address = server.accept()
            clients.append(client)
            print("connected:", address)
            continue
        try:
            data = sock.recv(1024)
        except ConnectionResetError:       # the client vanished (Windows)
            data = b""
        if not data:                       # disconnected
            clients.remove(sock)
            sock.close()
        else:
            sock.send(data)                # echo
```

### הסבר
- הלולאה נתקעת רק ב-`select`, וזה בדיוק מה שרוצים: היא חוזרת ברגע שמשהו קורה אצל **אחד** מה-sockets.
- `recv` שמחזירה `b''` אומרת שהצד השני סגר את החיבור בצורה מסודרת. ב-Windows, לקוח שנסגר בכוח (למשל סגירת חלון) גורם ל-`ConnectionResetError`, ולכן מטפלים בשני המקרים יחד.
- כאן `send` נקראת ישר. בפרוטוקול הצ׳אט של הספר משתמשים גם ברשימת הכתיבה (`wlist`), כדי לא להיתקע כשלקוח איטי לא קורא.
