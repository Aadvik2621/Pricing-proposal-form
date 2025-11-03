# Bid Builder Suite - Proposal Management System

A comprehensive proposal management system built with React, TypeScript, and Vite. This application enables users to create, manage, and review proposals with an admin-user workflow system.

## 🚀 Features

### Core Functionality
- **Multi-step Proposal Form** - Create detailed proposals with customer information, site configurations, and financial breakdowns
- **Admin Panel** - Comprehensive admin controls for managing costs, users, and equipment
- **Review System** - Admin-user communication with comments, status updates, and notifications
- **Dashboard** - View all proposals with filtering and status tracking
- **PDF Generation** - Export proposals as professional PDF documents
- **Real-time Notifications** - Stay updated with proposal status changes and admin comments

### Proposal Types
1. **Delhi Operation Centre (Site Section)**
   - Shift configuration
   - Staff allocation (Doctors & Nurses)
   - Equipment management
   - Revenue calculations

2. **Medu Clinic Form**
   - Contract duration with auto-calculation
   - Multi-shift staffing
   - Equipment selection
   - Invoice-style financial summary
   - Discount management

### Admin Features
- User role management (Admin/Regular User)
- Equipment cost configuration
- Google Sheets integration
- Proposal review and status management
- Comment system for user communication

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Git

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/Aadvik2621/Pricing-proposal-form.git
cd Pricing-proposal-form
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:8080
```

## 📦 Build for Production

Build the project:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

## 🌐 Deployment on Vercel

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. Push your code to GitHub (already done)
2. Go to [Vercel Dashboard](https://vercel.com/new)
3. Click "Import Project"
4. Import your GitHub repository: `Aadvik2621/Pricing-proposal-form`
5. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
6. Click "Deploy"

### Option 2: Deploy via Vercel CLI

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

For production deployment:
```bash
vercel --prod
```

## 🗂️ Project Structure

```
bidbuilder-suite-main/
├── src/
│   ├── components/        # React components
│   │   ├── admin/        # Admin-specific components
│   │   ├── proposal/     # Proposal form components
│   │   └── ui/           # Reusable UI components (shadcn/ui)
│   ├── contexts/         # React Context providers
│   ├── hooks/            # Custom React hooks
│   ├── pages/            # Page components
│   ├── services/         # Business logic and data services
│   │   ├── dataStorageService.ts     # Persistent storage
│   │   ├── reviewService.ts          # Review workflow
│   │   ├── submissionServiceV2.ts    # Proposal submissions
│   │   └── calculationServiceV2.ts   # Financial calculations
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Utility functions
├── public/               # Static assets
├── data/                 # Data storage (localStorage simulation)
├── dist/                 # Production build output
└── tests/                # Playwright tests

```

## 💾 Data Storage

The application uses **localStorage** for data persistence with the following structure:

### Storage Keys:
- `data_proposals` - All proposal submissions
- `data_comments` - Admin comments on proposals
- `data_statuses` - Proposal status history
- `data_notifications` - User notifications
- `config_*` - Application configuration (costs, equipment, users)

### Storage Services:
1. **dataStorageService** - Manages proposals, comments, statuses, and notifications
2. **reviewService** - Handles admin-user review workflow
3. **submissionServiceV2** - Manages proposal submissions and updates
4. **storageService** - Low-level storage operations

### Data Persistence:
- All data persists in browser localStorage
- Data survives page refreshes and browser restarts
- No backend database required for basic operation
- For production with multiple users, consider integrating with a backend API

## 🔐 User Roles

### Admin Users
- Full access to all proposals
- Can add comments and change proposal status
- Access to admin panel for configuration
- Manage users and equipment costs

### Regular Users
- Create and submit proposals
- View own proposals only
- Receive notifications on status changes
- Edit and resubmit proposals based on admin feedback

### Default Admin Credentials:
- Email: `admin@example.com`
- Password: `admin123`

## 🎨 Technologies Used

- **React 18.3.1** - UI framework
- **TypeScript** - Type safety
- **Vite 5.4.19** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI component library
- **Radix UI** - Accessible component primitives
- **date-fns** - Date manipulation
- **jsPDF** - PDF generation
- **html2canvas** - HTML to canvas conversion
- **Lucide React** - Icon library
- **Framer Motion** - Animations

## 🧪 Testing

Run Playwright tests:
```bash
npx playwright test
```

Run tests with UI:
```bash
npx playwright test --ui
```

## 📝 Environment Variables

No environment variables are required for basic operation. For Google Sheets integration, configure the URL in the Admin Panel.

## 🔧 Configuration

### Admin Panel Settings:
1. **Equipment Costs** - Add/edit equipment with pricing
2. **Doctor/Nurse Rates** - Configure staffing costs
3. **User Management** - Add users and assign roles
4. **Google Sheets** - Optional integration for data backup

## 🚨 Troubleshooting

### Build Issues:
- Ensure Node.js version is 18 or higher
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

### Runtime Issues:
- Clear browser localStorage if experiencing data issues
- Check browser console for error messages
- Ensure JavaScript is enabled in browser

### Vercel Deployment Issues:
- Verify build command is set to `npm run build`
- Ensure output directory is `dist`
- Check that all dependencies are in package.json (not devDependencies)

## 📄 License

This project is private and confidential.

## 👥 Support

For support or questions, contact the development team.

## 🔄 Recent Updates

### November 2025
- ✅ Fixed admin comment submission error
- ✅ Implemented auto-calculating contract duration
- ✅ Redesigned financial summary with invoice-style layout
- ✅ Removed duplicate financial fields
- ✅ Updated MeduClinic form to show "Total Contract Revenue"
- ✅ Added comprehensive review and notification system
- ✅ Enhanced dashboard with edit/view functionality
- ✅ Production build optimized and tested
- ✅ Vercel deployment configuration added

## 🎯 Future Enhancements

- Backend API integration for multi-user support
- Email notifications
- Advanced reporting and analytics
- Mobile app version
- Real-time collaboration features
- Document version control
- Advanced search and filtering
