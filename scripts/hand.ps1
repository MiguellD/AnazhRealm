# DIE HAND (platz6 9.12., Schlange A22; Schoepfer 9.12.: "Die macher die ueber die omen laufen duerfen hier kaum last erzeugen").
# Ein Griff der Werkbank aus der PowerShell des Agenten an das Geraet seines Heims - ohne Kind-Prozess an diesem Geraet: die Tuer am
# stehenden Waechter (scripts/lib/raum-halter.cjs `handTuer`, 127.0.0.1:4312) reicht ihn als /befehl an den Waechter dort, der ihn im
# Gast-Baum des Machers rechnet. Gemessen 9.12.: `akt --geraet omen` aus node an der Radeon 1 165 ms (davon ~890 ms node-Start hier),
# an der OMEN gerechnet 453 ms.
#   & scripts/hand.ps1 <griff> [argumente]      (WERKBANK_AUTOR gesetzt; der Baum ist der dieses Skripts)
# Griffe der Welt: akt lies blick bild schau tausch reise fahrt probe. Was den Stand des Agenten liest (schritt, mappe, lande, wort, fund,
# brief), rechnet im Faden des Waechters an DIESEM Geraet (A22b, `handStandFaden`) - ohne Prozess; nur `studio` bleibt node. PowerShell verschluckt ein alleinstehendes `--`: vor dem inneren Akt der
# Probe (bild schirm karte) setzt die Tuer ihn wieder (raum-halter.cjs `handZeile`). Was der Griff dort ins Abnahme-Buch und in den Blatt-Ort
# schrieb, legt die Tuer hier ab (FRACHT-Zeile): `lande` und `mappe` an diesem Geraet sehen es.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$baum = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$port = if ($env:WERKBANK_HAND) { [int]$env:WERKBANK_HAND } else { 4312 }
$argv = @($args | ForEach-Object { [string]$_ })
# DER BAUM REIST MIT (platz7 9.12., Schlange A23 Lauf 3): der Gast-Baum trug nur die Dateien des Zugs - ein Kern, den der Baum aendert und
# der Zug nicht traegt, fehlte dort, und kein Urteil vor der Tuer sah ihn (OMEN 17:10: stamm/siedlung-verkehr.js ohne vehicle-core.js,
# 1036 Wuerfe). Jedes Buch, jeder Kern und das Manifest, die der Baum gegen die Linie aendert, reisen als `--baum-mit <datei>` in den
# Gast-Baum (nie in den Zug: der Wert einer Flagge ist kein Griff) - dort nennen MISCHSTAND und GLIED FEHLT sie vor der Tuer.
if ($argv.Count -gt 1 -and $argv[0] -eq 'tausch' -and ($argv -contains '--aus') -and -not ($argv -contains '--zurueck')) {
    $anders = @(& git -C $baum diff --name-only 'origin/welt...HEAD') + @(& git -C $baum diff --name-only HEAD)
    foreach ($d in ($anders | Where-Object { $_ -match '^(stamm/[\w-]+\.js|[\w.-]+\.js|cores\.manifest\.json)$' } | Sort-Object -Unique)) {
        if (($argv -notcontains $d) -and (Test-Path -LiteralPath (Join-Path $baum $d) -PathType Leaf)) { $argv += @('--baum-mit', $d) }
    }
}
# (platz3, A22b) die Griffe des Stands rechnen im Faden des Waechters: die Sitzung dieser Shell reist mit (raum-halter.cjs HAND.env)
$umgebung = @{}
foreach ($k in 'CLAUDE_CODE_SESSION_ID', 'WERKBANK_GANZ', 'WERKBANK_GESAGT', 'WERKBANK_LANDE_NEU') { $v = [Environment]::GetEnvironmentVariable($k); if ($v) { $umgebung[$k] = $v } }
$koerper = [Text.Encoding]::UTF8.GetBytes((@{ argv = $argv; autor = $env:WERKBANK_AUTOR; baum = $baum; env = $umgebung } | ConvertTo-Json -Compress -Depth 4))
$t0 = Get-Date
$o = $null
for ($n = 0; $null -eq $o; $n++) {
    try {
        $o = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:$port/hand" -Body $koerper -ContentType 'application/json; charset=utf-8' -TimeoutSec 0
    } catch {
        $r = $_.Exception.Response
        if ($r) {
            # die Absage der Tuer beim Namen (400 · 502); ein leerer Koerper ist ihr Status, nie ein zweiter Versuch
            $text = ''
            try { $text = (New-Object IO.StreamReader($r.GetResponseStream(), [Text.Encoding]::UTF8)).ReadToEnd() } catch { }
            $o = if ($text) { $text | ConvertFrom-Json } else { [pscustomobject]@{ fehler = "die Hand: $([int]$r.StatusCode) $($_.Exception.Message)" } }
        } elseif ($n -ge 30) {
            [Console]::Error.WriteLine("die Hand: an 127.0.0.1:$port lauscht seit 30 s kein Waechter - $($_.Exception.Message)")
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
$ms = [int]((Get-Date) - $t0).TotalMilliseconds
$bild = if ($o.datei) { " - BILD hier $($o.datei)" } else { '' }
$gast = if ($o.gast) { " - $($o.gast)" } else { '' }
$nerv = if ($o.nerv) { " - $($o.nerv)" } else { '' }
Write-Output ("HAND $($argv[0]) an $($o.host): $ms ms, davon dort $($o.dortMs) ms - an diesem Geraet kein Prozess - $($o.texte) Datei(en) gereist$gast$bild$nerv")
exit $o.code
