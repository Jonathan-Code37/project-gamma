# asm-03 · התוכנית הראשונה

## asm-03.q01 · code · 1 · sample
בתוך `main`, כתוב הוראות ששמות 7 ב-EAX, ‏5 ב-EBX, ואחר כך מעתיקות את EBX ל-ECX. הרץ בדיבאגר ובדוק בחלון Registers.

### קוד התחלה
```asm title=first.asm
.386
.model flat, stdcall
.stack 4096
ExitProcess PROTO, dwExitCode:DWORD

.code
main PROC
    ; TODO: your instructions here

    INVOKE ExitProcess, 0
main ENDP
END main
```

### פתרון
```asm title=first.asm
.386
.model flat, stdcall
.stack 4096
ExitProcess PROTO, dwExitCode:DWORD

.code
main PROC
    mov eax, 7
    mov ebx, 5
    mov ecx, ebx        ; copy: EBX keeps its value

    INVOKE ExitProcess, 0
main ENDP
END main
```

### הסבר
- הכיוון של `mov` הוא **יעד, מקור**: `mov ecx, ebx` כותב **לתוך** ECX.
- למרות השם, `mov` **מעתיקה**: אחרי ההוראה ל-EBX ול-ECX יש את אותו ערך, 5.
- השורות שמעל `.code` מגדירות מעבד 32 ביט, מודל זיכרון שטוח ומוסכמת קריאה. ‏`ExitProcess PROTO` מצהירה על הפונקציה של Windows שמסיימת את התוכנית, ו-`END main` אומר ל-linker מאיפה להתחיל.

## asm-03.q02 · mcq · 2 · sample
איזו הוראה **לא חוקית** ב-x86?

- [ ] `mov eax, ebx`
- [ ] `mov eax, [var]`
- [x] `mov [var1], [var2]`
- [ ] `mov al, 5`

### הסבר
ב-x86 אין `mov` מזיכרון לזיכרון: לכל היותר אחד מהאופרנדים יכול להיות כתובת בזיכרון. כדי להעתיק משתנה למשתנה עוברים דרך אוגר: `mov eax, var2` ואחריה `mov var1, eax`. שתי מגבלות נוספות: שני האופרנדים חייבים להיות באותו גודל, ואי אפשר לכתוב לתוך מספר קבוע.
