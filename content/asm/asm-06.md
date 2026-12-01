# asm-06 · קפיצות, תנאים ולולאות

## asm-06.q01 · code · 2 · sample
כתוב לולאה שמחשבת ב-EAX את הסכום 1 + 2 + … + 10.

### קוד התחלה
```asm title=sum.asm
.386
.model flat, stdcall
.stack 4096
ExitProcess PROTO, dwExitCode:DWORD

.code
main PROC
    ; TODO: EAX = 1 + 2 + ... + 10

    INVOKE ExitProcess, 0
main ENDP
END main
```

### רמז
ההוראה `loop label` מורידה 1 מ-ECX וקופצת ל-label כל עוד ECX לא 0. מה יקרה אם תספור מ-10 למטה?

### פתרון
```asm title=sum.asm
.386
.model flat, stdcall
.stack 4096
ExitProcess PROTO, dwExitCode:DWORD

.code
main PROC
    mov eax, 0          ; the sum
    mov ecx, 10         ; counter: 10, 9, ..., 1
sum_loop:
    add eax, ecx
    loop sum_loop       ; ECX = ECX - 1, jump while ECX != 0
                        ; here EAX = 55 (37h)
    INVOKE ExitProcess, 0
main ENDP
END main
```

### הסבר
סופרים מ-10 למטה כי ככה `loop` עובדת. הסכום יוצא אותו דבר בכל סדר. בדיבאגר תראו את EAX עולה: 10, 19, 27… עד 55, שזה `37h` בהקסה. **מלכודת:** אם ECX מתחיל ב-0, ‏`loop` מורידה אותו ל-`0FFFFFFFFh` ומסתובבת 4 מיליארד פעמים. לכן לפעמים כותבים את הלולאה עם `dec ecx` ו-`jnz`, או עם `cmp` ו-`jle`.

## asm-06.q02 · mcq · 2 · sample
אחרי `cmp eax, ebx`, איזו קפיצה מתאימה לתנאי "EAX קטן מ-EBX" כשהמספרים **עם סימן**?

- [ ] `jb`
- [x] `jl`
- [ ] `ja`
- [ ] `jg`

### הסבר
יש שתי משפחות של קפיצות. ‏`jl`/`jg` (‏less / greater) הן לסימן, ובודקות את SF ואת OF. ‏`jb`/`ja` (‏below / above) הן בלי סימן, ובודקות את CF. אם EAX = ‎-1 ו-EBX = 1, ‏`jl` תקפוץ, אבל `jb` לא: בלי סימן ‎-1 הוא `0FFFFFFFFh`, המספר הכי גדול שיש. בחירה בקפיצה הלא נכונה היא באג קלאסי, ולפעמים גם פרצה.
