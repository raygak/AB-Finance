# ACS Payment Portal

A modern, parent-facing web UI for school finance management. This portal provides a beautiful interface for parents to view invoices, track payments, and submit payment confirmations.

## Features

### 📋 Read-Only Invoice Mirror
- View all invoices synced from ACS (Academic/School Management System)
- Filter by status (pending, partial, paid, overdue)
- Filter by student
- Detailed invoice view with line items
- Payment history per invoice

### 💳 Payment History
- View confirmed payments from ACS
- Track payment submissions
- See payment status (confirmed, pending, rejected)

### 📤 Parent Payment Submissions
- Submit proof of payment for verification
- Upload attachments (receipts, screenshots, bank statements)
- Drag-and-drop file upload
- Multiple payment methods supported:
  - Bank Transfer
  - Card Payment
  - E-Payment

### 🏦 Bank Accounts for School Fees
- View school bank account details
- Linked to ACS via `external_account_id`
- One-click copy for account details
- Clear payment instructions
- Multiple accounts for different payment types

### 💰 E-Payment Instructions
- Step-by-step payment guides
- Multiple payment providers (PaySchool, Flywire, Zelle)
- Fee information
- Direct links to payment portals
- Support contact information

### 📊 Dashboard
- Overview of outstanding balance
- Recent payments
- Pending submissions
- Quick actions

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/       # Reusable UI components
│   └── Layout.tsx    # Main layout with sidebar navigation
├── data/
│   ├── api.ts        # Mock API functions
│   └── mockData.ts   # Sample data for development
├── pages/
│   ├── Dashboard.tsx      # Home dashboard
│   ├── Invoices.tsx       # Invoice list
│   ├── InvoiceDetail.tsx  # Single invoice view
│   ├── Payments.tsx       # Payment history
│   ├── SubmitPayment.tsx  # Payment submission form
│   ├── BankAccounts.tsx   # Bank account details
│   └── EPayment.tsx       # E-payment instructions
├── types/
│   └── index.ts      # TypeScript interfaces
├── utils/
│   └── format.ts     # Formatting utilities
├── App.tsx           # Root component with routing
├── main.tsx          # Entry point
└── index.css         # Global styles
```

## Data Models

### Key Types

- `ACSInvoice` - Invoices mirrored from ACS
- `ACSPayment` - Payments confirmed in ACS
- `PaymentSubmission` - Parent-submitted payments
- `BankForSchoolFees` - Bank accounts linked via `external_account_id`
- `EPaymentConfig` - E-payment instructions from ACS configs

## ACS Integration

This portal is designed to work with an Academic/School Management System (ACS):

1. **Invoices & Payments**: Read-only data synced from ACS
2. **Bank Accounts**: Linked via `external_account_id` field
3. **E-Payment Configs**: Payment instructions managed in ACS
4. **Sync Status**: All synced data shows last sync timestamp

## Screenshots

The portal features:
- Modern gradient backgrounds
- Card-based layouts
- Responsive design for mobile/tablet/desktop
- Intuitive navigation
- Status indicators with color coding

## License

MIT
