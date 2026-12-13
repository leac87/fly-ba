param([Parameter(Mandatory)][int]$Id, [int]$Samples = 3)
$ErrorActionPreference = 'Stop'
$folder = Get-ChildItem -Directory -LiteralPath (Join-Path $PSScriptRoot '../runs') |
  Where-Object { $_.Name -match '^\d{4}-\d{2}-\d{2}-(\d+)-' -and [int]$Matches[1] -eq $Id }
if (@($folder).Count -ne 1) { throw 'Choose an existing capture ID' }
$target = Join-Path $folder.FullName 'host-samples.json'
if (Test-Path -LiteralPath $target) { throw 'This session already has host observations' }
$rows = foreach ($set in Get-Counter -Counter '\GPU Engine(*)\Utilization Percentage' -SampleInterval 2 -MaxSamples $Samples -ErrorAction SilentlyContinue) {
  $time = [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTimeOffset]$set.Timestamp,'Argentina Standard Time')
  $row = [ordered]@{ time=$time.ToString('o'); ChatGPT=0.0; dwm=0.0; other=0.0 }
  foreach ($entry in $set.CounterSamples) {
    if ($entry.InstanceName -notlike '*engtype_3D' -or $entry.CookedValue -le 0.5) { continue }
    $procId = [int]$entry.InstanceName.Split('_')[1]
    $name = (Get-Process -Id $procId -ErrorAction SilentlyContinue).ProcessName
    if ($name -notin @('ChatGPT','dwm')) { $name='other' }
    $row[$name] += [Math]::Round($entry.CookedValue,1)
  }
  $row
}
if (!$rows) { throw '3D engine counter unavailable' }
$report = [ordered]@{
  counter='Windows GPU Engine Utilization Percentage'
  scope='Sums for 3D engines above 0.5 percent per process group. Includes other activity in the same process. Totals can span several engines.'
  samples=@($rows)
} | ConvertTo-Json -Depth 5
$file = [IO.File]::Open($target,[IO.FileMode]::CreateNew)
try {
  $bytes = [Text.Encoding]::UTF8.GetBytes($report)
  $file.Write($bytes,0,$bytes.Length)
} finally { $file.Dispose() }
$report
