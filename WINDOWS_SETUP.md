# EventHub - Windows Setup Guide

This guide will help you set up the EventHub project on Windows 10/11.

## 📋 Prerequisites

### 1. Install Node.js
- Download Node.js 20 or higher from [https://nodejs.org](https://nodejs.org)
- Choose the LTS version (recommended)
- Run the installer and follow the setup wizard
- Verify installation:
  ```cmd
  node --version
  npm --version
  ```

### 2. Install Git (Optional but Recommended)
- Download Git from [https://git-scm.com/download/win](https://git-scm.com/download/win)
- Install with default settings
- Verify installation:
  ```cmd
  git --version
  ```

### 3. Install PostgreSQL
- Download PostgreSQL from [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/)
- Run the installer and remember your postgres password
- Default port is 5432
- Verify installation:
  ```cmd
  psql --version
  ```

### 4. Code Editor (Recommended)
- Visual Studio Code: [https://code.visualstudio.com/](https://code.visualstudio.com/)
- Install useful extensions:
  - TypeScript and JavaScript Language Features
  - Tailwind CSS IntelliSense
  - Auto Rename Tag

## 🚀 Project Setup

### Step 1: Download/Clone the Project
If using Git:
```cmd
git clone <your-repo-url>
cd eventhub
```

Or download the project files and extract to a folder.

### Step 2: Open Command Prompt or PowerShell
- Press `Win + R`, type `cmd` and press Enter
- Or press `Win + X` and select "Windows PowerShell"
- Navigate to your project folder:
  ```cmd
  cd path\to\your\eventhub\project
  ```

### Step 3: Install Dependencies
```cmd
npm install
```

This will install all required packages. It may take a few minutes.

### Step 4: Database Setup

#### Option A: Local PostgreSQL Database
1. Create a new database:
   ```cmd
   psql -U postgres
   ```
   Enter your PostgreSQL password, then:
   ```sql
   CREATE DATABASE eventhub;
   \q
   ```

2. Create a `.env` file in the project root:
   ```
   DATABASE_URL=postgresql://postgres:your-password@localhost:5432/eventhub
   JWT_SECRET=your-secret-key-here
   ```

#### Option B: Use Neon (Cloud Database)
1. Sign up at [https://neon.tech](https://neon.tech)
2. Create a new database
3. Copy the connection string
4. Create a `.env` file:
   ```
   DATABASE_URL=your-neon-connection-string
   JWT_SECRET=your-secret-key-here
   ```

### Step 5: Push Database Schema
```cmd
npm run db:push
```

### Step 6: Start the Application
```cmd
npm run dev
```

The application will start and show:
```
serving on port 5000
```

Open your browser and go to: `http://localhost:5000`

## 🔧 Troubleshooting Common Windows Issues

### Issue 1: "npm is not recognized"
**Solution**: 
- Restart your command prompt after installing Node.js
- Or add Node.js to your PATH manually:
  1. Go to System Properties → Environment Variables
  2. Add `C:\Program Files\nodejs\` to your PATH

### Issue 2: "Cannot find module" errors
**Solution**:
```cmd
# Delete node_modules and reinstall
rmdir /s node_modules
del package-lock.json
npm install
```

### Issue 3: Port 5000 already in use
**Solution**:
- Check what's using port 5000:
  ```cmd
  netstat -ano | findstr :5000
  ```
- Kill the process or use a different port by modifying `server/index.ts`

### Issue 4: PostgreSQL connection issues
**Solutions**:
- Make sure PostgreSQL service is running:
  - Press `Win + R`, type `services.msc`
  - Find "postgresql" service and start it
- Check your DATABASE_URL in `.env` file
- Verify database exists and credentials are correct

### Issue 5: Permission errors during npm install
**Solution**:
- Run Command Prompt as Administrator
- Or use PowerShell as Administrator

### Issue 6: TypeScript compilation errors
**Solution**:
```cmd
# Check TypeScript version
npx tsc --version

# Clean build
npm run check
```

## 🎯 Windows-Specific Tips

### 1. Use Windows Terminal (Recommended)
- Install from Microsoft Store
- Better than Command Prompt with tabs and themes

### 2. File Paths
- Use backslashes `\` in Windows paths
- Or use forward slashes `/` in most development tools

### 3. Antivirus Software
- Add your project folder to antivirus exclusions
- This prevents slow npm installs and file watching issues

### 4. Windows Defender Firewall
- You may get a firewall prompt when starting the server
- Click "Allow access" to enable local development

## 📁 Folder Structure After Setup
```
eventhub/
├── client/                 # Frontend files
├── server/                 # Backend files
├── shared/                 # Shared code
├── node_modules/           # Dependencies (auto-generated)
├── .env                    # Environment variables (create this)
├── package.json            # Project configuration
└── WINDOWS_SETUP.md       # This file
```

## 🔐 Default Admin Login
After setup, you can login with:
- **Email**: `admin@eventhub.com`
- **Password**: `admin123`

⚠️ **Important**: Change this password immediately!

## 🚀 Development Workflow

1. **Start development**:
   ```cmd
   npm run dev
   ```

2. **Make changes**: Edit files in `client/` or `server/`

3. **Auto-reload**: Changes are automatically reflected in the browser

4. **Build for production**:
   ```cmd
   npm run build
   npm start
   ```

## 📞 Getting Help

If you encounter issues:
1. Check the console for error messages
2. Verify all prerequisites are installed correctly
3. Make sure your `.env` file is configured properly
4. Try deleting `node_modules` and running `npm install` again

---

**Happy coding on Windows!** 🚀💻