# PowerShell Script to Create Desktop Shortcut dynamically resolving OneDrive

$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [Environment]::GetFolderPath([Environment+SpecialFolder]::Desktop)
$ShortcutPath = [System.IO.Path]::Combine($DesktopPath, "Aegis LMS.lnk")

$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "powershell.exe"
$Shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -File C:\Users\tamil\.gemini\antigravity\scratch\smart-student-lms\run_lms.ps1"
$Shortcut.WorkingDirectory = "C:\Users\tamil\.gemini\antigravity\scratch\smart-student-lms"
$Shortcut.Description = "Launch Aegis AI LMS (Docker, Backend, & Frontend)"
$Shortcut.IconLocation = "imageres.dll,142" # Graduation hat or neat book folder icon
$Shortcut.Save()

Write-Host "Desktop Shortcut Created Successfully at: $ShortcutPath" -ForegroundColor Green
