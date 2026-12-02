# runner-ruht.ps1 — wartet, bis der laufende Runner.Worker endet, dann nimmt es den Runner offline (Akten vor CI, Koordinator 19:30)
$log = "C:\Users\micha\AppData\Local\Temp\fr\zahl.log"
while (Get-Process Runner.Worker -ErrorAction SilentlyContinue) { Start-Sleep 2 }
Stop-ScheduledTask "OMEN actions-runner" -ErrorAction SilentlyContinue
Get-Process Runner.Listener -ErrorAction SilentlyContinue | Stop-Process -Force
Add-Content -Path $log -Value ("{0} RUNNER OFFLINE nach dem Job (Akten vor CI)" -f (Get-Date -Format HH:mm:ss)) -Encoding utf8
