# idle-frist.ps1 <dir> <out> <pidfile> <frist_s> <args...> — node mit Prioritaet Idle, PID in die Datei, nach frist_s Sekunden der Baum per PID (Exit 124)
param([string]$dir, [string]$out, [string]$pidfile, [int]$frist)
$p = Start-Process node -ArgumentList $args -WorkingDirectory $dir -PassThru -NoNewWindow -RedirectStandardOutput $out -RedirectStandardError "$out.err"
Set-Content -Path $pidfile -Value $p.Id -Encoding ascii
try { $p.PriorityClass = 'Idle' } catch {}
if (-not $p.WaitForExit($frist * 1000)) { & taskkill /F /T /PID $p.Id | Out-Null; exit 124 }
$p.Refresh(); exit $p.ExitCode
