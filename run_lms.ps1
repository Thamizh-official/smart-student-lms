# Aegis LMS - Automatic Startup Launcher Script

# Set Working Directory dynamically
$ProjectRoot = $PSScriptRoot
Set-Location $ProjectRoot

# Check if Maven is installed globally, otherwise download portable maven
$MvnPath = Get-Command mvn -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source
if (-not $MvnPath) {
    $PortableMvnDir = "$ProjectRoot\maven"
    $MvnBinPath = "$PortableMvnDir\apache-maven-3.9.6\bin"
    
    if (-not (Test-Path "$MvnBinPath\mvn.cmd")) {
        Write-Host "Maven not found globally. Downloading portable Maven 3.9.6..." -ForegroundColor Yellow
        New-Item -ItemType Directory -Force -Path $PortableMvnDir | Out-Null
        
        $ZipPath = "$PortableMvnDir\maven.zip"
        $DownloadUrl = "https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip"
        
        Write-Host "Fetching zip from: $DownloadUrl" -ForegroundColor Cyan
        Invoke-WebRequest -Uri $DownloadUrl -OutFile $ZipPath
        
        Write-Host "Extracting Maven..." -ForegroundColor Cyan
        Expand-Archive -Path $ZipPath -DestinationPath $PortableMvnDir -Force
        Remove-Item $ZipPath
    }
    
    # Prepend to execution PATH
    $env:PATH = "$MvnBinPath;" + $env:PATH
    Write-Host "Using portable Maven located at: $MvnBinPath" -ForegroundColor Green
} else {
    Write-Host "Using global Maven installation." -ForegroundColor Green
}



# Start backend in a new window, passing current path environments
Write-Host "Booting Spring Boot REST Backend (Java)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
    `$env:PATH = '$env:PATH';
    Set-Location '$ProjectRoot\backend';
    Write-Host 'Booting Spring Boot...' -ForegroundColor Cyan;
    mvn spring-boot:run
" -WindowStyle Normal

# Start frontend in a new window
Write-Host "Booting React UI Frontend (Vite)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$ProjectRoot\frontend'; Write-Host 'Booting Vite App...' -ForegroundColor Cyan; npm run dev" -WindowStyle Normal

Write-Host "Waiting for servers to warm up..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

Write-Host "Opening Aegis LMS in your browser..." -ForegroundColor Green
Start-Process "http://localhost:5180"
