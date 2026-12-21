$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot/backend"
$java = Get-ChildItem 'C:/Program Files/Eclipse Adoptium/jdk-17*' -Directory | Select-Object -First 1
if ($java) { $env:JAVA_HOME=$java.FullName }
if (!$env:JAVA_HOME) {throw "Install Java 17 and set JAVA_HOME"}
foreach ($line in Get-Content .env) {
 if ($line -match '^([A-Z_0-9]+)=(.*)$') {
  [Environment]::SetEnvironmentVariable($Matches[1],$Matches[2].Trim().Trim('"').Trim("'"),'Process')
 }
}
$uri=[uri]($env:SPRING_DATASOURCE_URL -replace '^jdbc:','')
if (!$uri.Host.EndsWith('.ap-southeast-2.rds.amazonaws.com')) {throw "Check Sydney RDS host in backend/.env"}
$env:DB_HOST=$uri.Host
$env:DB_NAME=$uri.AbsolutePath.TrimStart('/')
$env:DB_USER=$env:DB_USERNAME
$env:SERVER_PORT='10001'
$env:SERVER_ADDRESS='127.0.0.1'
$env:PUBLIC_ORIGIN='http://localhost:3000'
$env:SPRING_PROFILES_ACTIVE='aws'
$env:SPRING_FLYWAY_ENABLED='false'
$env:SPRING_JPA_HIBERNATE_DDL_AUTO='validate'
$env:SPRING_DATASOURCE_URL="jdbc:mysql://$($uri.Authority)/$($env:DB_NAME)?sslMode=VERIFY_IDENTITY&trustCertificateKeyStoreUrl=file:./rds-sydney.p12&trustCertificateKeyStoreType=PKCS12&trustCertificateKeyStorePassword=changeit&serverTimezone=UTC"
$jar=Get-ChildItem target/jobportal.jar | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (!$jar) {throw 'Build backend with mvnw.cmd package first'}
& "$env:JAVA_HOME/bin/java.exe" -jar $jar.FullName


