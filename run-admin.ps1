# Run Admin Portal Backend (Port 8081)
# Optional MySQL env vars:
#   $env:DB_USER = "root"
#   $env:DB_PASS = "your_mysql_password"

Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force -Path "backend\out" | Out-Null
javac -d "backend\out" "backend\src\com\portfolio\Db.java" "backend\src\com\portfolio\JsonUtil.java" "backend\src\com\portfolio\AdminServer.java"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

java -cp "backend\out;backend\lib\mysql-connector-j-8.4.0.jar" com.portfolio.AdminServer
