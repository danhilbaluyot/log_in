<#
Collect MySQL/XAMPP diagnostic data for troubleshooting.

Run as Administrator in PowerShell on the Windows machine with XAMPP installed.

Usage:
1. Open PowerShell as Administrator.
2. Change directory to the project folder (where this script is located) or run with full path.
3. .\collect_mysql_diagnostics.ps1

Outputs will be written to the `mysql-diagnostics` folder in the current directory.
#>

$outDir = Join-Path -Path (Get-Location) -ChildPath 'mysql-diagnostics'
if (-Not (Test-Path $outDir)) { New-Item -Path $outDir -ItemType Directory | Out-Null }

# Paths (adjust if XAMPP installed to different folder)
$xamppRootCandidates = @('C:\xampp', "$env:ProgramFiles\xampp", "$env:ProgramFiles(x86)\xampp")
$xamppRoot = $xamppRootCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $xamppRoot) { Write-Host 'Warning: XAMPP root not found in common locations. You may need to edit the script to set $xamppRoot manually.' }

$mysqlData = Join-Path $xamppRoot 'mysql\data'
$myIni = Join-Path $xamppRoot 'mysql\bin\my.ini'

# Collect last 500 lines of MySQL error log (try common file names)
$errorLogFiles = @()
if (Test-Path $mysqlData) {
    $errorLogFiles += Get-ChildItem -Path $mysqlData -Filter '*.err' -File -ErrorAction SilentlyContinue | Select-Object -ExpandProperty FullName
    $errorLogFiles += Join-Path $mysqlData 'mysql_error.log'
}

if ($errorLogFiles -and $errorLogFiles.Count -gt 0) {
    $found = $false
    foreach ($f in $errorLogFiles | Get-Unique) {
        if (Test-Path $f) {
            $found = $true
            $dest = Join-Path $outDir (Split-Path $f -Leaf)
            Write-Host "Saving tail of $f -> $dest"
            Get-Content -Path $f -Tail 500 | Out-File -FilePath $dest -Encoding UTF8
        }
    }
    if (-not $found) { Write-Host 'No MySQL error log found in data folder.' }
} else {
    Write-Host 'No mysql data directory or error logs found with guessed XAMPP root.' }

# Copy my.ini and show datadir/basedir lines
if (Test-Path $myIni) {
    Copy-Item -Path $myIni -Destination $outDir -Force
    Select-String -Path $myIni -Pattern 'datadir|basedir' -SimpleMatch -Context 0,1 | Out-File -FilePath (Join-Path $outDir 'my.ini_snippet.txt') -Encoding UTF8
} else {
    Write-Host 'my.ini not found at' $myIni }

# Netstat for port 3306
netstat -ano | findstr ":3306" > (Join-Path $outDir 'netstat_3306.txt')

# Running services matching MySQL/MariaDB
Get-Service | Where-Object { $_.Name -match 'MySQL|MariaDB' -or $_.DisplayName -match 'MySQL|MariaDB' } | Select-Object Name,DisplayName,Status | Out-File -FilePath (Join-Path $outDir 'mysql_services.txt') -Encoding UTF8

# If a PID was found, attempt to map it to process name (collect top PIDs)
$pids = (Get-Content (Join-Path $outDir 'netstat_3306.txt') -ErrorAction SilentlyContinue) -replace '\s+', ' ' | ForEach-Object { $_.Trim() } | ForEach-Object {
    if ($_ -match '\b(\d+)$') { $matches[1] }
} | Where-Object { $_ } | Get-Unique
if ($pids) {
    foreach ($pid in $pids) {
        $proc = tasklist /FI "PID eq $pid" /FO LIST 2>$null
        if ($proc) { $proc | Out-File -FilePath (Join-Path $outDir "process_$pid.txt") -Encoding UTF8 }
    }
}

# List important files in data directory
if (Test-Path $mysqlData) {
    Get-ChildItem -Path $mysqlData -Force | Where-Object { $_.Name -match 'ibdata|ib_logfile|mysql|performance_schema' } | Format-Table Name,Length,LastWriteTime | Out-File -FilePath (Join-Path $outDir 'data_dir_listing.txt') -Encoding UTF8
}

# Basic environment info
"Date: $(Get-Date -Format 'u')" | Out-File -FilePath (Join-Path $outDir 'env_info.txt') -Encoding UTF8
hostname | Out-File -FilePath (Join-Path $outDir 'env_info.txt') -Append -Encoding UTF8
Get-Process -Name mysqld,mysqld.exe -ErrorAction SilentlyContinue | Select-Object Id,ProcessName,Path | Out-File -FilePath (Join-Path $outDir 'mysqld_processes.txt') -Encoding UTF8

Write-Host "Diagnostics captured to: $outDir"
