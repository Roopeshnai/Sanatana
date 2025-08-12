# Sanatan App Setup Guide

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Your `.env` file is already configured with Supabase credentials.

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   App will be available at `http://localhost:5173`

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run check` - Run type checking (has warnings but app works)

## 🗄️ Database Setup

Your Drizzle schema is already configured. To set up the database:

1. Install Drizzle CLI globally:
   ```bash
   npm install -g drizzle-kit
   ```

2. Generate and run migrations:
   ```bash
   npx drizzle-kit generate:pg
   npx drizzle-kit push:pg
   ```

## 🎨 Features

- ✅ Authentication (Supabase)
- ✅ Multiple content types (Deities, Bhajans, Mantras, etc.)
- ✅ User dashboard
- ✅ File upload functionality
- ✅ Comments system
- ✅ Responsive design
- ✅ Hindi/Sanskrit text support

## ⚠️ Known Issues

- TypeScript warnings (app still functions)
- Some accessibility improvements needed
- Type definitions could be more comprehensive

## 🎯 Next Steps

1. Start the dev server and test the app
2. Create some test content
3. Test authentication flow
4. Add more type safety if needed
