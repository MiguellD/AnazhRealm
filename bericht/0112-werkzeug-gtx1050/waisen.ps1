param([string]$ab)
# Reste EINES Mess-Laufs: node/chrome-Prozesse, die seit dem Start des Laufs entstanden und nach seinem Ende noch leben
# (nie Claude, nie der CI-Läufer). Gibt die beendeten PIDs aus.
$t = [datetime]::ParseExact($ab, 'yyyy-MM-dd HH:mm:ss', $null)
Get-CimInstance Win32_Process -Filter "Name='node.exe' or Name='chrome.exe' or Name='chrome-headless-shell.exe' or Name='esbuild.exe'" |
    Where-Object { $_.CreationDate -ge $t -and $_.CommandLine -notmatch 'claude|actions-runner|mess-nacht' } |
    ForEach-Object { taskkill /PID $_.ProcessId /T /F 2>$null | Out-Null; $_.ProcessId }
