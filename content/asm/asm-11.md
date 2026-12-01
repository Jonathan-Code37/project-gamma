# asm-11 · מחרוזות

## asm-11.q01 · mcq · 2 · sample
מה עושה `rep movsb` כשדגל הכיוון (DF) כבוי?

- [x] מעתיקה ECX בתים מהכתובת שב-ESI לכתובת שב-EDI, ומקדמת את שני המצביעים
- [ ] משווה בין שתי מחרוזות
- [ ] ממלאת זיכרון באפסים
- [ ] מחפשת תו בתוך מחרוזת

### הסבר
`movsb` מעתיקה בית אחד מ-`[ESI]` ל-`[EDI]` ומקדמת את שני האוגרים ב-1 (או מורידה ב-1 אם DF דולק). הקידומת `rep` חוזרת על ההוראה ECX פעמים. השוואה היא `cmpsb`, מילוי הוא `stosb` וחיפוש הוא `scasb`.

## asm-11.q02 · code · 2 · sample
השתמש ב-`rep stosb` כדי למלא את 16 הבתים של המערך `buf` בתו `'*'`.

### קוד התחלה
```asm title=fill.asm
.386
.model flat, stdcall
.stack 4096
ExitProcess PROTO, dwExitCode:DWORD

.data
buf BYTE 16 DUP(?)

.code
main PROC
    ; TODO: fill buf with '*'

    INVOKE ExitProcess, 0
main ENDP
END main
```

### רמז
`stosb` כותבת את AL ל-`[EDI]`. מה צריך להיות ב-EDI, ב-AL וב-ECX לפני ה-`rep`?

### פתרון
```asm title=fill.asm
.386
.model flat, stdcall
.stack 4096
ExitProcess PROTO, dwExitCode:DWORD

.data
buf BYTE 16 DUP(?)

.code
main PROC
    cld                         ; DF = 0: move forward
    mov edi, OFFSET buf         ; destination
    mov al, '*'                 ; the byte to store
    mov ecx, LENGTHOF buf       ; 16 repetitions
    rep stosb

    INVOKE ExitProcess, 0
main ENDP
END main
```

### הסבר
- `cld` מוודאת שהמצביע **עולה**. אסור להניח מה מצב DF כשמתחילים.
- `LENGTHOF buf` מחושב בזמן האסמבלי (16). אם תשנה את גודל המערך, הקוד יתעדכן לבד.
- בחלון Memory בדיבאגר, על הכתובת של `buf`, תראו 16 פעמים `2A`: זה קוד ה-ASCII של `*`.
