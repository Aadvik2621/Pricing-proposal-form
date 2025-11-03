# Bid Builder Suite - Proposal Management System

[![Production Ready](https://img.shields.io/badge/production-ready-brightgreen)]() [![Vercel](https://img.shields.io/badge/deploy-vercel-black)]() [![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)]() [![React](https://img.shields.io/badge/React-18.3-blue)]()

A comprehensive proposal management system built with React, TypeScript, and Vite. This application enables users to create, manage, and review proposals with a complete admin-user workflow system.

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/Aadvik2621/Pricing-proposal-form.git
cd Pricing-proposal-form

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Visit `http://localhost:8080` to see the application.

## ✨ Key Features

- 📝 **Multi-step Proposal Creation** - Intuitive form for creating detailed proposals
- 👥 **Admin-User Workflow** - Complete review system with comments and status tracking
- 💰 **Financial Calculations** - Automatic revenue calculations with invoice-style summaries
- 📊 **Dashboard** - View and manage all proposals with filtering
- 🔔 **Real-time Notifications** - Stay updated with proposal changes
- 📄 **PDF Export** - Generate professional proposal documents
- ⚙️ **Admin Panel** - Configure costs, equipment, and user management
- 🔐 **Role-based Access** - Admin and regular user permissions

## 🎯 Proposal Types

### 1. Delhi Operation Centre
- Multi-shift configuration
- Doctor and Nurse allocation
- Equipment management
- Automatic revenue calculations

### 2. Medu Clinic
- Auto-calculating contract duration
- Staffing per shift
- Equipment selection
- Invoice-style financial breakdown
- Discount management

## 🌐 Deployment on Vercel

### Quick Deploy
1. Push code to GitHub ✅ (You're here!)
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import: `Aadvik2621/Pricing-proposal-form`
4. Click Deploy 🚀

### Settings (Auto-detected)
- **Framework**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

The project is **production-ready** with:
- ✅ No TypeScript errors
- ✅ Successful production build
- ✅ Optimized bundle size
- ✅ Vercel configuration included

## 📦 Tech Stack

- **Frontend**: React 18.3, TypeScript 5.8
- **Build Tool**: Vite 5.4
- **Styling**: Tailwind CSS, shadcn/ui
- **Routing**: React Router v6
- **State Management**: React Context
- **PDF Generation**: jsPDF + html2canvas
- **Date Handling**: date-fns
- **Icons**: Lucide React
- **Animations**: Framer Motion

## 🔐 Default Admin Access

```
Email: admin@example.com
Password: admin123
```

## 💾 Data Storage

Uses **localStorage** for data persistence:
- Proposals and submissions
- Comments and reviews
- Status history
- User notifications
- Configuration settings

> **Production Note**: Data persists per browser. For multi-user environments, consider backend integration.

## 📁 Project Structure

```
src/
├── components/       # React components
│   ├── admin/       # Admin panel components
│   ├── proposal/    # Proposal form components
│   └── ui/          # Reusable UI components
├── contexts/        # React Context providers
├── services/        # Business logic & data services
├── pages/           # Page components
├── types/           # TypeScript definitions
└── utils/           # Helper functions
```

## 🛠️ Development

```bash
# Development server with HMR
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npx playwright test

# Run linter
npm run lint
```

## 📋 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 8080) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npx playwright test` | Run end-to-end tests |

## 🎨 Admin Panel Features

- **Equipment Management** - Add/edit equipment with costs
- **User Management** - Create users and assign roles
- **Cost Configuration** - Set doctor/nurse rates
- **Google Sheets Integration** - Optional data backup
- **Proposal Review** - Comment and change status
- **Submission View** - View all proposals across users

## 📝 Recent Updates (November 2025)

- ✅ Fixed admin comment submission error (proposal sync issue)
- ✅ Auto-calculating contract duration in Medu Clinic form
- ✅ Invoice-style financial summary with detailed breakdown
- ✅ Removed duplicate financial fields
- ✅ Changed "Monthly Revenue" to "Total Contract Revenue"
- ✅ Enhanced review and notification system
- ✅ Production build optimization
- ✅ Vercel deployment configuration

## 🐛 Troubleshooting

### Build fails?
```bash
rm -rf node_modules dist
npm install
npm run build
```

### Data issues?
- Clear browser localStorage
- Check browser console for errors
- Verify JavaScript is enabled

### Vercel deployment issues?
- Ensure Node.js 18+ is selected
- Verify `dist` folder is in `.gitignore` but built on Vercel
- Check build logs for errors

## 📖 Documentation

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Detailed deployment guide
- [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Quick reference guide
- [COMMIT_SUMMARY.md](./COMMIT_SUMMARY.md) - Recent changes

## 🤝 Contributing

This is a private project. For access or questions, contact the repository owner.

## 📄 License

Private and Confidential

## 🎯 Support

For issues or questions, please open an issue in the GitHub repository.

---

**Built with ❤️ using React, TypeScript, and Vite**

**Ready for Production Deployment on Vercel** 🚀

- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/0c48b99b-7a87-433d-bf4d-d6763b470c85) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
