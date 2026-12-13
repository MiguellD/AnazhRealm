# DIE HAND (platz6 9.12., Schlange A22; Schoepfer 9.12.: "Die macher die ueber die omen laufen duerfen hier kaum last erzeugen").
# Ein Griff der Werkbank aus der PowerShell des Agenten an das Geraet seines Heims - ohne Kind-Prozess an diesem Geraet: die Tuer am
# stehenden Waechter (scripts/lib/raum-halter.cjs `handTuer`, 127.0.0.1:4312) reicht ihn als /befehl an den Waechter dort, der ihn im
# Gast-Baum des Machers rechnet. Gemessen 9.12.: `akt --geraet omen` aus node an der Radeon 1 165 ms (davon ~890 ms node-Start hier),
# an der OMEN gerechnet 453 ms.
#   & scripts/hand.ps1 <griff> [argumente]      (WERKBANK_AUTOR gesetzt; der Baum ist der dieses Skripts)
# Griffe der Welt: akt lies blick bild schau tausch reise fahrt probe. Was den Stand des Agenten liest (schritt, mappe, lande, wort, fund,
# brief), rechnet im Faden des Waechters an DIESEM Geraet (A22b, `handStandFaden`) - ohne Prozess, auch `studio` (A22c). PowerShell verschluckt ein alleinstehendes `--`: vor dem inneren Akt der
# Probe (bild schirm karte) setzt die Tuer ihn wieder (raum-halter.cjs `handZeile`). Was der Griff dort ins Abnahme-Buch und in den Blatt-Ort
# schrieb, legt die Tuer hier ab (FRACHT-Zeile): `lande` und `mappe` an diesem Geraet sehen es.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$baum = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$port = if ($env:WERKBANK_HAND) { [int]$env:WERKBANK_HAND } else { 4312 }
$argv = @($args | ForEach-Object { [string]$_ })
# DAS PLUS DER POSE (platz3 A92, Fund bee3c417da): PowerShell liest ein nacktes `+1.6` als Zahl 1.6 - die Hoehe ueber dem Boden
# (werkbank-starte.cjs `boden`) kam absolut an, die Kamera stand 68 m unter dem Hang und blickte steil hinauf. Das rohe Wort steht im
# Aufruf: jede Zahl unter den Argumenten nimmt den Text ihres Elements aus dem Parser der Zeile (das verschluckte `--` zaehlt nicht mit)
$zeile = $MyInvocation.Line
if ($zeile -and @($args | Where-Object { $_ -is [ValueType] }).Count) {
    $ast = [System.Management.Automation.Language.Parser]::ParseInput($zeile, [ref]$null, [ref]$null)
    $aufruf = @($ast.FindAll({ param($a) $a -is [System.Management.Automation.Language.CommandAst] -and $a.CommandElements[0].Extent.Text -match 'hand\.ps1' }, $true))
    if ($aufruf.Count -eq 1) {
        $roh = @($aufruf[0].CommandElements | Select-Object -Skip 1 | Where-Object { $_.Extent.Text -ne '--' })
        if ($roh.Count -eq $args.Count) {
            for ($i = 0; $i -lt $args.Count; $i++) { if ($args[$i] -is [ValueType]) { $argv[$i] = $roh[$i].Extent.Text.Trim("'", '"') } }
        }
    }
}
# DER BAUM REIST MIT: jeder Griff mit Beleg oder Dateien traegt die Basis seines Baums an der Linie und den ganzen Diff gegen sie
# (die Tuer rechnet ihn, raum-halter.cjs `handEigenes`, A24a 10.12.) - hier reist nur der Griff.
# (platz3, A22b) die Griffe des Stands rechnen im Faden des Waechters: die Sitzung dieser Shell reist mit (raum-halter.cjs HAND.env)
$umgebung = @{}
foreach ($k in 'CLAUDE_CODE_SESSION_ID', 'WERKBANK_GANZ', 'WERKBANK_GESAGT', 'WERKBANK_LANDE_NEU') { $v = [Environment]::GetEnvironmentVariable($k); if ($v) { $umgebung[$k] = $v } }
# DIE KENNUNG DES GRIFFS (werkzeug1 11.12., A50; 11.12. abends rissen 8 Griffe mit ConnectionClosed an 3 Uebergaben des Waechters):
# reisst die Antwort, geht DIESELBE Kennung erneut - die Hand antwortet aus ihrem Journal oder wartet auf den alten Lauf, der Griff
# laeuft nie zweimal (raum-halter.cjs `griffWiederWahl`; Stripe 2024 Idempotent Requests: 24 h je Kennung)
$id = [guid]::NewGuid().ToString('N')
$koerper = [Text.Encoding]::UTF8.GetBytes((@{ argv = $argv; autor = $env:WERKBANK_AUTOR; baum = $baum; env = $umgebung; id = $id } | ConvertTo-Json -Compress -Depth 4))
$t0 = Get-Date
$o = $null
$risse = 0
for ($n = 0; $null -eq $o; $n++) {
    try {
        $o = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:$port/hand" -Body $koerper -ContentType 'application/json; charset=utf-8' -TimeoutSec 0
    } catch {
        $r = $_.Exception.Response
        $riss = ($r -and [int]$r.StatusCode -eq 503) -or (-not $r -and $_.Exception.Status -and "$($_.Exception.Status)" -ne 'ConnectFailure')
        if ($riss -and $risse -lt 120) {
            # der Waechter uebergab (503) oder die Antwort riss: dieselbe Kennung an die Hand, die jetzt lauscht
            if ($risse -eq 0) { [Console]::Error.WriteLine("die Hand: die Antwort riss nach $([int]((Get-Date) - $t0).TotalSeconds) s ($(if ($r) { [int]$r.StatusCode } else { $_.Exception.Status })) - dieselbe Kennung $id geht erneut, der Griff laeuft nie zweimal") }
            $risse++
            $n = 0
            Start-Sleep -Seconds 1
        } elseif ($r) {
            # die Absage der Tuer beim Namen (400 · 502); ein leerer Koerper ist ihr Status, nie ein zweiter Versuch
            $text = ''
            try { $text = (New-Object IO.StreamReader($r.GetResponseStream(), [Text.Encoding]::UTF8)).ReadToEnd() } catch { }
            $o = if ($text) { $text | ConvertFrom-Json } else { [pscustomobject]@{ fehler = "die Hand: $([int]$r.StatusCode) $($_.Exception.Message)" } }
        } elseif ($_.Exception.Status -and "$($_.Exception.Status)" -ne 'ConnectFailure') {
            # 120 Risse derselben Kennung: keine Hand haelt sie mehr - beim Namen, nie still
            [Console]::Error.WriteLine("die Hand: die Antwort der Kennung $id riss $risse-mal, zuletzt nach $([int]((Get-Date) - $t0).TotalSeconds) s ($($_.Exception.Status)) - lies den Stand (``git log -1 origin/welt``, ``schritt``) statt neu zu rufen")
            exit 2
        } elseif ($n -ge 30) {
            # (platz6, A21; Koordinator 10.12.: platz5 und platz7 standen still, bis erwachen den Waechter nach Minuten hob) der Weg beim Namen
            [Console]::Error.WriteLine("die Hand: an 127.0.0.1:$port lauscht seit 30 s kein Waechter - $($_.Exception.Message)`nDEIN WEG: ``node scripts/werkbank.cjs erwachen`` hebt ihn (das Geraet hebt ihn sonst alle 5 min selbst); bis dahin baust du weiter - Edit, Selbsttest, ``studio <name> hilfe`` - und reichst den Schritt nach")
            exit 2
        } else {
            Start-Sleep -Seconds 1
        }
    }
}
if ($o.fehler) {
    [Console]::Error.WriteLine($o.fehler)
    exit 2
}
if ($o.aus) { Write-Output $o.aus.TrimEnd() }
if ($o.err) { Write-Output $o.err.TrimEnd() }
if ($o.fracht) { Write-Output $o.fracht }
if ($o.wieder) { $wie = if ($null -ne $o.wieder.laufMs) { "($($o.wieder.laufMs) ms), die Antwort kam aus dem Journal" } else { "und starb, er ging mit derselben Kennung neu" }; Write-Output "HAND UEBERBRUECKT: die Kennung $id lief im Prozess $($o.wieder.alt) $wie durch Prozess $($o.wieder.neu) - Luecke $($o.wieder.lueckeMs) ms, $risse Riss(e)" }
if ($o.wiederGrund) { Write-Output "HAND NEU: $($o.wiederGrund)" }
$ms = [int]((Get-Date) - $t0).TotalMilliseconds
$bild = if ($o.datei) { " - 1 Bild zurueck: BILD hier $($o.datei)" } else { '' }
$gast = if ($o.gast) { " - $($o.gast)" } else { '' }
$nerv = if ($o.nerv) { " - $($o.nerv)" } else { '' }
Write-Output ("HAND $($argv[0]) an $($o.host): $ms ms, davon dort $($o.dortMs) ms - an diesem Geraet kein Prozess - $($o.texte) Datei(en) des Baums hin$gast$bild$nerv")
exit $o.code
