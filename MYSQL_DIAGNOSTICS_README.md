# MySQL Diagnostics Helper

This workspace includes `collect_mysql_diagnostics.ps1` to gather XAMPP/MySQL diagnostic data useful for debugging "MySQL shutdown unexpectedly" issues.

How to use

1. Open PowerShell as Administrator.
2. Change directory to this project folder (where the script is located) or run with full path.
3. Run:

```powershell
.\collect_mysql_diagnostics.ps1
```

What the script collects
- Last ~500 lines from likely MySQL error logs (writes files into `mysql-diagnostics/`)
- A copy of `my.ini` and the `datadir`/`basedir` lines
- `netstat` output for port 3306
- Windows services matching MySQL/MariaDB
- PID -> process mapping for any listeners on 3306
- Listing of important files in the MySQL `data` folder
- Basic environment/process info

After running the script
- Compress the `mysql-diagnostics` folder and attach it here, or paste the contents of `mysql-diagnostics\mysql_error.log` (or the captured error files) and `mysql-diagnostics\netstat_3306.txt`.

If you can't run the script, follow the manual steps listed in the earlier chat message and paste outputs instead.
