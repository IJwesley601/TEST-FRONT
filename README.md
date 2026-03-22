# SAA - Système d'Archivage Agrégé (Hospital Management System)

A comprehensive hospital management system built with Next.js, featuring role-based dashboards for nurses and hospital administrators.

## Quick Start

### Credentials for Testing

**Nurse Account:**
- Email: `nurse@example.com`
- Password: `password123`

**Major/Administrator Account:**
- Email: `major@example.com`
- Password: `password123`

Or create a new account during registration.

## Features

### 1. Authentication System
- **Register Page** (`/register`) - Create new nurse or major accounts
- **Login Page** (`/login`) - Secure login with email and password
- Context-based auth state management with localStorage

### 2. Nurse Dashboard (`/dashboard`)
- Quick action cards for report submission
- Instructions and system overview
- Links to report submission form
- Logout functionality

### 3. Report Submission Form (`/soumettre-rapport`)
Multi-section form with:
- **Section 1:** Demographic data (age group, marital status, education)
- **Section 2:** Consultation reasons (fever, cough, diarrhea, malaria, other)
- **Section 3:** Care management (outpatient, inpatient, emergency)
- **Section 4:** Performance indicators (PAPF, HGIE, referral rates)
- **Section 5:** Validation details

**Smart Alert Badges:**
- Adolescent detection (>40% in age group 10-19)
- High HGIE values (>20%)
- High referral rates (>30%)
- Low PAPF values (<10%)

### 4. Major Dashboard (`/major`)
- **KPI Cards:** Key metrics overview
- **Province Performance Chart:** PAPF and HGIE comparison
- **Trend Analysis:** Report submission and validation trends
- **AI Analysis:** Typewriter animation with insights
- **Pending Validations:** Queue of reports awaiting approval
- **Current Date Display:** Using DM Mono font in "Mardi 17 Mars 2026" format

## Project Structure

```
app/
├── api/
│   └── auth/
│       ├── login/route.ts
│       └── register/route.ts
│   └── reports/
│       ├── route.ts
│       └── [id]/validate/route.ts
├── login/page.tsx
├── register/page.tsx
├── dashboard/page.tsx
├── soumettre-rapport/page.tsx
├── major/page.tsx
├── layout.tsx
├── globals.css
└── page.tsx (home/redirect)

lib/
└── auth-context.tsx (React Context for auth state)

public/
└── (images and assets)
```

## Design System

### Color Palette (Madagascar-Inspired)
- **Background:** `#0D1117` (Dark blue-gray)
- **Primary:** `#2D6A4F` (Forest green)
- **Accent:** `#C8873A` (Ochre/Madagascar gold)
- **Foreground:** `#e5e5e5` (Light gray)

### Typography
- **Headings:** Playfair Display (serif)
- **Body:** DM Sans
- **Monospace:** DM Mono (for dates and technical text)

### Border Radius
- Default: 8px
- Customizable via CSS variables

## Form Validation

Uses React Hook Form + Zod for:
- Required field validation
- Type checking
- Custom error messages
- Real-time badge updates

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - New user registration

### Reports
- `POST /api/reports` - Submit new report
- `GET /api/reports` - Retrieve reports (with filtering)
- `POST /api/reports/[id]/validate` - Validate/approve report

## State Management

- **Client Auth:** React Context + localStorage
- **Form State:** React Hook Form
- **Real-time Updates:** Form watch/onChange handlers for badge alerts

## Browser Support

- Modern browsers with ES6+ support
- Requires JavaScript enabled
- Responsive design (mobile, tablet, desktop)

## Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

Visit `http://localhost:3000` to see the application.

## Environment Variables

Currently using mock authentication. For production:
- Add `.env.local` with API endpoints
- Implement real JWT tokens
- Use bcrypt for password hashing
- Connect to actual database

## Next Steps for Production

1. **Database Integration**
   - Replace mock data with real database (PostgreSQL, MongoDB)
   - Implement proper data persistence

2. **Authentication**
   - Use bcrypt for password hashing
   - Implement JWT tokens
   - Add session management

3. **Validation**
   - Add server-side validation
   - Implement data integrity checks
   - Add audit logging

4. **Deployment**
   - Deploy to Vercel
   - Set up CI/CD pipeline
   - Add monitoring and error tracking

## Notes

- Mock users and data are stored in memory (reset on server restart)
- Authentication tokens are simple base64 encoded (not production-ready)
- Reports API stores data in memory for demo purposes
- All French translations follow Canadian French conventions

---

Built with Next.js 16, React 19, TypeScript, and Tailwind CSS.
