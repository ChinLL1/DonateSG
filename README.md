# DonateSG

**Connecting Hearts, Sharing Hope** - A comprehensive platform bridging generous donors and those in need across Singapore.

## Overview

DonateSG is a full-stack donation management platform that connects donors with requesters, featuring intelligent matching algorithms, real-time notifications, and an interactive map of donation centers across Singapore.

Demo Video: [Link](https://youtu.be/AKbmc22Tp6Y?si=pZNRacEV2l4zpF29)

## Key Features

### Authentication & Authorization
- **Dual Authentication** - Sign in with Google OAuth or Email/Password
- **User Registration** - Create account with secure email and password
- **Gmail OAuth Integration** - Quick sign-in with Google accounts
- **Role-Based Access Control** - Users can be either Donors or Requesters
- **One Email, One Role** - Each email can only have one role (enforced at database level)
- **Protected Routes** - Automatic redirects based on user role with middleware
- **Secure Passwords** - Bcrypt hashing with 12 salt rounds
- **JWT Sessions** - Stateless, scalable authentication with NextAuth.js

### For Donors
- **Add Donations** - Create donation listings with photos, categories, descriptions, and pickup locations
- **Image Upload** - Upload item photos or use category placeholders
- **Automatic Matching** - AI-powered similarity matching with open requests
- **View Matches** - See potential matches with similarity scores
- **Propose Matches** - Manually select requests to fulfill
- **Track Status** - Monitor donation status (Open, Matched, Fulfilled, Cancelled)
- **Match Management** - Accept/reject matches, mark as completed
- **Donation History** - View all past and current donations
- **Direct Offers** - Make custom offers to specific requests
- **Edit & Delete** - Modify or remove donation listings

### For Requesters
- **Create Requests** - Post item requests with details and priority levels
- **Priority Levels** - Set urgency (Low, Medium, High, Urgent)
- **View Donations** - Browse all available donation listings
- **Accept/Reject Matches** - Review and respond to match proposals
- **Track Requests** - Monitor request status throughout the process
- **Request History** - View all past and current requests
- **Match Notifications** - Get notified when donors propose matches
- **Mark Complete** - Confirm receipt of donated items
- **Edit & Delete** - Modify or remove request listings

### Smart Matching System
- **Automatic Matching** - AI-powered text similarity algorithm
- **Category Filtering** - Matches within same item categories
- **Quantity Validation** - Ensures donation quantity can fulfill request
- **Similarity Scoring** - Ranks matches based on text similarity (0-1 scale)
- **Top 5 Matches** - Shows best 5 matches for each donation/request
- **Real-time Updates** - Instant match notifications

### Notification System
- **Real-time Notifications** - Bell icon with unread count
- **Multiple Notification Types**:
  - New match proposals
  - Match acceptances/rejections
  - Donation offers
  - Request fulfillments
- **Mark as Read** - Click to mark notifications as read
- **Delete Notifications** - Remove unwanted notifications
- **Auto-refresh** - Updates every 30 seconds
- **Clickable Links** - Navigate directly to related items

### Interactive Map
- **Donation Centers Map** - View all donation centers across Singapore
- **User Geolocation** - Automatically centers on user's location
- **Distance Calculation** - Shows distance to nearest centers using Haversine formula
- **Top 5 Nearest Centers** - Sorted list of closest donation centers with distances
- **Nearest Location Sidebar** - Right-side panel (desktop) showing closest centers
- **Distance Display** - Shows distance in kilometers from your current location
- **Reuse Type Badges** - Visual indicators for center types (e-waste, furniture, etc.)
- **Search & Filter** - Search by name and filter by reuse type
- **Click to Zoom** - Click on center card to zoom map to that location
- **Responsive Layout** - Stacked on mobile, side-by-side on desktop
- **Auto-fly to Location** - Map automatically flies to user's location once
- **Custom Scroll Area** - Smooth scrolling for the nearest centers list
- **GeoJSON Integration** - Uses official Singapore donation center data
- **Real-time Sorting** - Centers dynamically sorted by distance as you move

### User Interface
- **Modern Design** - Beautiful, responsive UI with Tailwind CSS
- **Dark/Light Themes** - Gradient backgrounds and modern styling
- **Mobile Responsive** - Works seamlessly on all devices
- **Tab Navigation** - Easy switching between Open/Matched/Fulfilled items
- **Card Layouts** - Clean, organized display of items
- **Image Previews** - Visual representation of donated/requested items
- **Status Badges** - Clear visual indicators for item status
- **Loading States** - Smooth loading animations
- **Toast Notifications** - User-friendly success/error messages
- **Scrollable Areas** - Custom scrollbars with shadcn components

### Technical Features
- **Type Safety** - Full TypeScript support throughout
- **Database Integration** - PostgreSQL with Prisma ORM
- **Server Actions** - Next.js 15 App Router with server components
- **API Routes** - RESTful API endpoints for all operations
- **Form Validation** - Zod schema validation with react-hook-form
- **Image Storage** - Vercel Blob storage for image uploads
- **Middleware Protection** - Route guards for authenticated pages
- **Error Handling** - Comprehensive error catching and reporting
- **Code Organization** - Modular component architecture
- **Performance Optimized** - Dynamic imports and lazy loading

## Tech Stack

### Frontend
- **Framework**: Next.js 15.5.4 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod validation
- **Maps**: React Leaflet + Leaflet
- **Notifications**: Sonner (toast notifications)

### Backend
- **Runtime**: Node.js
- **Framework**: Next.js API Routes
- **Authentication**: NextAuth.js 4.24.11
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma 6.17.0
- **Password Hashing**: bcryptjs
- **File Storage**: Vercel Blob

### Development Tools
- **Package Manager**: pnpm
- **Type Checking**: TypeScript
- **Linting**: ESLint
- **Version Control**: Git

## Database Schema

### Models
- **User** - User accounts with role-based access
- **Donation** - Donation listings with status tracking
- **Request** - Item requests with priority levels
- **Match** - Matching records between donations and requests
- **Offer** - Direct help offers from donors to requesters
- **Notification** - User notifications for all events
- **Session** - NextAuth session management

### Enums
- **UserRole**: DONOR, REQUESTER
- **ItemCategory**: CLOTHING, FOOD, ELECTRONICS, FURNITURE, BOOKS, TOYS, HOUSEHOLD, OTHER
- **RequestPriority**: LOW, MEDIUM, HIGH, URGENT
- **Status**: OPEN, MATCHED, FULFILLED, CANCELLED
- **MatchStatus**: PENDING, ACCEPTED, COMPLETED, REJECTED

## Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- PostgreSQL database
- Google OAuth credentials (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/softwarelab3/2006-SCSH-86.git
   cd donatesg
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@host:port/database"

   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-here"

   # Google OAuth (Optional)
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"

   # Vercel Blob Storage
   BLOB_READ_WRITE_TOKEN="your-vercel-blob-token"
   ```

4. **Set up the database**
   ```bash
   pnpm prisma generate
   pnpm prisma db push
   ```

5. **Run the development server**
   ```bash
   pnpm dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ Yes |
| `NEXTAUTH_URL` | Application URL | ✅ Yes |
| `NEXTAUTH_SECRET` | Secret for JWT encryption | ✅ Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | ⚠️ Optional |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | ⚠️ Optional |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage token | ✅ Yes |

## Project Structure

```
donatesg/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/         # NextAuth endpoints
│   │   ├── donations/    # Donation CRUD
│   │   ├── requests/     # Request CRUD
│   │   ├── matches/      # Match management
│   │   ├── notifications/# Notification system
│   │   └── upload/       # Image upload
│   ├── auth/             # Auth pages (signin, register)
│   ├── donor/            # Donor dashboard
│   ├── requester/        # Requester dashboard
│   ├── select-role/      # Role selection page
│   └── page.tsx          # Landing page
├── components/            # React components
│   ├── actions/          # Action button components
│   ├── cards/            # Card components
│   ├── ui/               # UI primitives (shadcn)
│   └── ...               # Feature components
├── lib/                   # Utility functions
│   ├── auth.ts           # NextAuth configuration
│   ├── prisma.ts         # Prisma client
│   ├── textSimilarity.ts # Matching algorithm
│   └── utils.ts          # Helper functions
├── prisma/
│   └── schema.prisma     # Database schema
├── public/               # Static assets
│   ├── data/            # GeoJSON data
│   ├── logo.png         # App logo
│   └── favicon.ico      # Favicon
├── types/                # TypeScript types
└── middleware.ts         # Auth middleware

```

## Usage Guide

### For Donors

1. **Sign Up/Sign In** - Create account or sign in with Google
2. **Select Role** - Choose "Donor" role
3. **Add Donation** - Click "Add Donation" and fill in details:
   - Upload item photo (optional)
   - Enter item name and description (max 100/500 chars)
   - Select category
   - Set quantity
   - Provide pickup location
4. **View Matches** - Check automatic matches for your donation
5. **Propose Match** - Select a request to fulfill
6. **Track Status** - Monitor your donation through Open → Matched → Fulfilled
7. **Complete Match** - Mark as completed once delivered

### For Requesters

1. **Sign Up/Sign In** - Create account or sign in with Google
2. **Select Role** - Choose "Requester" role
3. **Create Request** - Click "Add Request" and fill in details:
   - Upload reference photo (optional)
   - Enter item name and description (max 100/500 chars)
   - Select category
   - Set quantity needed
   - Choose priority level (Low/Medium/High/Urgent)
   - Provide pickup location
4. **Review Matches** - Check donation proposals from donors
5. **Accept/Reject** - Respond to match proposals
6. **Track Status** - Monitor your request through Open → Matched → Fulfilled
7. **Mark Complete** - Confirm receipt of donated items

### Finding Nearest Donation Centers

The interactive map helps users locate nearby donation centers:

1. **Access the Map** - Available on the donor dashboard
2. **Auto-location** - Map automatically detects and centers on your location
3. **View Nearest 5** - Right sidebar shows the 5 closest donation centers:
   - Center name and address
   - Distance in kilometers from your location
   - Reuse type badges (e-waste, furniture, clothes, etc.)
   - Operating hours and contact information
4. **Search & Filter**:
   - Use the search bar to find specific centers by name
   - Click on reuse type badges to filter centers by category
   - Clear filters to see all centers again
5. **Navigate**:
   - Click on any center card to zoom the map to that location
   - Map markers show all donation centers across Singapore
   - Click on markers for center details popup
6. **Real-time Updates**:
   - List automatically re-sorts as you search or filter
   - Distance calculations update based on your location
   - Smooth scrolling through the centers list

**Distance Calculation**: Uses the Haversine formula to calculate accurate distances between your location and each donation center's coordinates.

### Matching Algorithm

The system uses a combined text similarity algorithm that:
1. Calculates cosine similarity between item names (weighted 60%)
2. Calculates cosine similarity between descriptions (weighted 40%)
3. Filters by category match
4. Validates quantity requirements
5. Ranks matches by similarity score (0.0 - 1.0)
6. Shows top 5 matches automatically

## Security Features

- **Password Security**: Bcrypt hashing with 12 salt rounds
- **JWT Tokens**: Secure session management
- **CSRF Protection**: Built-in NextAuth protection
- **SQL Injection Prevention**: Prisma ORM parameterized queries
- **XSS Protection**: React automatic escaping
- **Environment Variables**: Sensitive data in .env files
- **HTTPS**: Secure connections in production
- **Role-Based Access**: Middleware-protected routes

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/signin` - Sign in user
- `GET /api/auth/callback/google` - Google OAuth callback

### Donations
- `GET /api/donations` - Get all donations (with filters)
- `POST /api/donations` - Create donation
- `PUT /api/donations/[id]` - Update donation
- `DELETE /api/donations/[id]` - Delete donation
- `POST /api/donations/[id]/propose-match` - Propose match

### Requests
- `GET /api/requests` - Get all requests (with filters)
- `POST /api/requests` - Create request
- `PUT /api/requests/[id]` - Update request
- `DELETE /api/requests/[id]` - Delete request

### Matches
- `GET /api/matches` - Get user's matches
- `POST /api/matches` - Create match
- `PUT /api/matches/[id]` - Update match status
- `POST /api/matches/reject` - Reject match

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications` - Mark notification as read
- `DELETE /api/notifications` - Delete notification
