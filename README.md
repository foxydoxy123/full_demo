
# Pakistan Investment Portal

A comprehensive full-stack web application for managing investment projects in Pakistan, built with modern TypeScript technologies and featuring government-grade security.

## 🚀 Project Overview

The Pakistan Investment Portal is a secure, scalable platform that enables:
- **Project Management**: Create, view, and manage investment projects across various sectors
- **Investment Tracking**: Record and monitor investments with real-time analytics
- **Sector Analysis**: Detailed insights into Property, IT, Agriculture, Energy, Textile, and Tourism sectors
- **Government Integration**: Federal ID tracking and compliance features
- **Security First**: Enterprise-grade security with input sanitization, CORS protection, and rate limiting

## 🏗️ Architecture

### Frontend (Client)
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight routing)
- **UI Components**: Radix UI + Custom Components
- **Styling**: Tailwind CSS with custom Pakistan-themed colors
- **Forms**: React Hook Form with Zod validation
- **State Management**: TanStack Query for server state
- **Charts**: Recharts for data visualization

### Backend (Server)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: Neon PostgreSQL (Serverless)
- **ORM**: Drizzle ORM
- **Validation**: Zod schemas
- **Security**: Custom middleware for sanitization, CORS, rate limiting

### Infrastructure
- **Development**: Replit Cloud Environment
- **Database**: Neon Database (Serverless PostgreSQL)
- **Deployment**: Replit Deployments
- **Package Manager**: npm

## 📁 Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Route components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities and constants
├── server/                # Backend Express application
│   ├── middleware/        # Security and validation middleware
│   ├── utils/            # Database utilities
│   ├── validation/       # Zod schemas
│   └── routes.ts         # API route definitions
├── shared/               # Shared TypeScript schemas
├── migrations/           # Database migration files
└── README.md            # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm package manager
- Neon Database account

### 1. Environment Setup
Create a `.env` file in the root directory:
```env
DATABASE_URL=your_neon_database_connection_string
NODE_ENV=development
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Setup
```bash
# Push schema to database
npm run db:push
```

### 4. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## 🚀 Deployment

### Replit Deployment (Recommended)
1. **Prepare for Production**:
   - Ensure all environment variables are set in Replit Secrets
   - Verify database connection string is correct

2. **Deploy**:
   - Click the "Deploy" button in Replit
   - Configure deployment settings if needed
   - Monitor deployment logs

3. **Production Environment Variables**:
   ```
   DATABASE_URL=your_production_database_url
   NODE_ENV=production
   ```

### Alternative Deployment (Hostinger)
If you need to deploy to Hostinger:

1. **Build the Application**:
   ```bash
   npm run build
   ```

2. **Upload Files**:
   - Upload the `dist/` folder contents to your Hostinger domain
   - Upload `package.json` and `package-lock.json`

3. **Install Dependencies on Server**:
   ```bash
   npm install --production
   ```

4. **Configure Environment Variables** in Hostinger control panel

5. **Start the Application**:
   ```bash
   npm start
   ```

## 🔧 Customization Guide

### Backend Customization

#### Adding New API Endpoints
1. **Define Route in `server/routes.ts`**:
   ```typescript
   app.get("/api/your-endpoint", async (req, res) => {
     // Your logic here
   });
   ```

2. **Add Validation Schema in `server/validation/schemas.ts`**:
   ```typescript
   export const yourSchema = z.object({
     field: z.string().min(1)
   });
   ```

3. **Update Storage Layer in `server/storage.ts`**:
   ```typescript
   async yourMethod(): Promise<YourType> {
     // Database operations
   }
   ```

#### Database Schema Changes
1. **Modify `shared/schema.ts`**:
   ```typescript
   export const yourTable = pgTable("your_table", {
     id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
     // your fields
   });
   ```

2. **Create Migration**:
   ```bash
   npm run db:push
   ```

### Frontend Customization

#### Adding New Pages
1. **Create Component in `client/src/pages/`**:
   ```typescript
   export default function YourPage() {
     return <div>Your content</div>;
   }
   ```

2. **Add Route in `client/src/App.tsx`**:
   ```typescript
   <Route path="/your-path" component={YourPage} />
   ```

#### Styling Customization
- **Colors**: Modify `tailwind.config.ts` for custom colors
- **Components**: Edit files in `client/src/components/ui/`
- **Global Styles**: Update `client/src/index.css`

#### Adding New UI Components
1. **Create in `client/src/components/`**
2. **Follow existing patterns for props and styling**
3. **Export from appropriate index files**

## 🔒 Security Features

- **Input Sanitization**: All user inputs are sanitized
- **CORS Protection**: Configured for specific origins
- **Rate Limiting**: Prevents API abuse
- **SQL Injection Prevention**: Parameterized queries with Drizzle ORM
- **XSS Protection**: Input validation and sanitization
- **Government Compliance**: Federal ID tracking and audit trails

## 📊 Features Implemented

### ✅ Core Features
- [x] Project creation and management
- [x] Investment tracking and recording
- [x] Sector-based analytics and visualization
- [x] Responsive design for all devices
- [x] Real-time data updates
- [x] Government compliance tracking

### ✅ Technical Features
- [x] TypeScript throughout the stack
- [x] Database migrations and schema management
- [x] API validation and error handling
- [x] Security middleware implementation
- [x] Production-ready deployment configuration

### 🔄 In Progress
- [ ] Image upload to cloud storage (currently mock implementation)
- [ ] Advanced user authentication
- [ ] Email notifications
- [ ] Advanced analytics dashboard

### 📋 Future Enhancements
- [ ] Multi-language support (Urdu/English)
- [ ] Mobile app development
- [ ] Advanced reporting features
- [ ] Integration with government databases

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Issues**:
   - Verify `DATABASE_URL` in environment variables
   - Check Neon database status
   - Run `npm run db:push` to sync schema

2. **Build Failures**:
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check TypeScript errors: `npm run check`

3. **API Errors**:
   - Check server logs in Replit console
   - Verify request data matches validation schemas

### Development Tips
- Use `npm run dev` for hot reloading during development
- Monitor console for validation errors
- Check network tab for API request/response details

## 📞 Support

For technical support or questions:
1. Check this README for common solutions
2. Review console logs for error details
3. Verify environment variables are correctly set

## 📄 License

This project is built for educational and government use purposes.

---

**Built with ❤️ for Pakistan's Digital Future**
