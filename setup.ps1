# DonateSG Quick Setup Script
# Run this script to set up the project quickly

Write-Host "🚀 DonateSG Setup Script" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (!(Test-Path ".env")) {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ .env file created! Please update it with your credentials." -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
    Write-Host ""
}

# Generate Prisma Client
Write-Host "🔧 Generating Prisma Client..." -ForegroundColor Yellow
npx prisma generate

# Push database schema
Write-Host ""
Write-Host "📦 Setting up database schema..." -ForegroundColor Yellow
$confirm = Read-Host "Do you want to push the schema to your database? (y/n)"
if ($confirm -eq "y") {
    npx prisma db push
    Write-Host "✅ Database schema created!" -ForegroundColor Green
} else {
    Write-Host "⏭️  Skipped database setup" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✨ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Update .env with your database URL" -ForegroundColor White
Write-Host "2. Set up Google OAuth credentials" -ForegroundColor White
Write-Host "3. Run 'pnpm dev' to start the development server" -ForegroundColor White
Write-Host ""
Write-Host "📖 See AUTH_SETUP.md for detailed instructions" -ForegroundColor Cyan
