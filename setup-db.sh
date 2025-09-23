#!/bin/bash

echo "🚀 Setting up TW Client Portal Database..."

# Start PostgreSQL container
echo "📦 Starting PostgreSQL container..."
docker-compose up -d postgres

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 10

# Run Prisma migrations
echo "🔄 Running database migrations..."
npx prisma migrate deploy

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Seed database (optional)
echo "🌱 Database setup complete!"
echo ""
echo "✅ PostgreSQL is running on localhost:5433"
echo "📊 Database: tw_client_portal"
echo "👤 Username: tw_user"
echo "🔑 Password: tw_password"
echo ""
echo "🔗 Connect with pgAdmin 4:"
echo "   Host: localhost"
echo "   Port: 5433"
echo "   Database: tw_client_portal"
echo "   Username: tw_user"
echo "   Password: tw_password"
echo ""
echo "🚀 Run 'pnpm run dev' to start the application"