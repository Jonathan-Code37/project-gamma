# net-04 · שכבת האפליקציה

## net-04.q01 · mcq · 1 · sample
מה אומר קוד התגובה `404` ב-HTTP?

- [ ] השרת קרס
- [x] המשאב שביקשת לא נמצא
- [ ] צריך להתחבר כדי לגשת למשאב
- [ ] הבקשה הופנתה לכתובת אחרת

### הסבר
קודים שמתחילים ב-4 אומרים "טעות של הלקוח": ביקשת משהו שלא קיים או שאסור לך. `404 Not Found` הוא הנפוץ שבהם. קריסה של השרת היא `500` (קודי 5xx הם שגיאות של השרת), צורך להתחבר הוא `401` או `403`, והפניה לכתובת אחרת היא `301` או `302`.

## net-04.q02 · code · 2 · sample
כתוב פונקציה `parse_request_line(line)` שמקבלת את השורה הראשונה של בקשת HTTP, ומחזירה tuple של `(method, path, params)`. ‏`params` הוא מילון של פרמטרי ה-GET.

### קוד התחלה
```python title=parse_request.py
def parse_request_line(line):
    """'GET /calc?a=3&b=4 HTTP/1.1' -> ('GET', '/calc', {'a': '3', 'b': '4'})"""
    # TODO
    pass


print(parse_request_line("GET /calc?a=3&b=4 HTTP/1.1"))
print(parse_request_line("GET /index.html HTTP/1.1"))
```

### רמז
השורה בנויה משלושה חלקים שמופרדים ברווח. הפרמטרים נמצאים אחרי `?`, ביניהם יש `&`, ובכל אחד יש `=`.

### פתרון
```python title=parse_request.py
def parse_request_line(line):
    method, target, version = line.split(" ")
    if "?" in target:
        path, query = target.split("?", 1)
    else:
        path, query = target, ""

    params = {}
    for pair in query.split("&"):
        if "=" in pair:
            key, value = pair.split("=", 1)
            params[key] = value
    return method, path, params


print(parse_request_line("GET /calc?a=3&b=4 HTTP/1.1"))
print(parse_request_line("GET /index.html HTTP/1.1"))
```

### פלט צפוי
```text
('GET', '/calc', {'a': '3', 'b': '4'})
('GET', '/index.html', {})
```

### הסבר
`split("?", 1)` עם המספר 1 מפצל רק בפעם הראשונה, אז `?` נוסף בתוך הערך לא ישבור את הקוד. שרת אמיתי צריך גם לפענח קידוד URL: רווח מגיע כ-`%20` ו-`+`. בפייתון יש לזה `urllib.parse.parse_qs`, אבל כדאי לכתוב את זה פעם אחת לבד כדי להבין מה קורה שם.

## net-04.q03 · theory · 2 · sample
מה ההבדל בין GET ל-POST? ולמה לא שולחים סיסמה בפרמטרים של GET?

### פתרון
- **GET** שולח את הפרמטרים בתוך הכתובת (`/login?user=dan&pass=1234`). הבקשה אמורה רק **לקרוא** מידע.
- **POST** שולח את הנתונים בגוף הבקשה (Body), אחרי ה-Headers. משתמשים בו כדי **לשלוח** מידע לשרת: טפסים, העלאות.

סיסמה בתוך הכתובת נחשפת בהרבה מקומות: בהיסטוריית הדפדפן, בלוגים של השרת ושל כל Proxy בדרך, בכותרת `Referer` שנשלחת לאתרים אחרים, ובצילומי מסך.

### הסבר
מלכודת נפוצה: POST **לא** מצפין כלום. בלי HTTPS גם גוף ה-POST עובר גלוי ברשת, ורואים אותו ב-Wireshark. ההבדל הוא איפה המידע נשמר ונחשף **מחוץ** לרשת. את ההגנה ברשת עצמה נותן TLS, וזה הנושא של חלק ב׳.
