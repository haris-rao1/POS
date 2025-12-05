# Copilot Instructions for SuperBakery

## Project Overview

SuperBakery is a full-stack inventory, sales, and employee management system built with **Express 5 + EJS + MongoDB (Mongoose)** and styled with **Tailwind CSS 4**. It uses ES Modules (`"type": "module"`) throughout.

## Architecture

```
src/
├── app.js          # Express setup, middleware, route registration
├── index.js        # DB connection + server start
├── controllers/    # Business logic (API handlers)
├── routes/         # Route definitions (API + view routes)
├── models/         # Mongoose schemas
├── middlewares/    # Auth (JWT) and role-based access
├── views/          # EJS templates
│   ├── partials/   # Shared navbar components
│   └── script/     # Client-side JS (organized by feature)
├── utils/          # ApiError, ApiResponse, asyncHandler
└── schedulers/     # node-cron jobs (e.g., low-stock WhatsApp alerts)
```

### Key Patterns

- **Controller Pattern**: All controllers use `asyncHandler` wrapper for async error handling
- **Standardized Responses**: Use `ApiResponse(statusCode, data, message)` for success, `ApiError(statusCode, message)` for errors
- **Unit Conversion System**: Products have `primaryUnit`, `secondaryUnit`, and `conversionRate` (e.g., Box → Pieces)
- **Auto-increment Invoices**: Sales/Purchase use counter schemas (`saleInvoiceSchema.js`, `purchaseInvoiceSchema.js`)

## Authentication & Authorization

- JWT stored in `authToken` cookie (httpOnly)
- `authenticateUser` middleware decodes JWT and attaches `req.user`
- `authorizeRoles(...allowedPages)` checks `req.user.allowedPages` array
- Users have role-based page access defined in `User.allowedPages[]`

```javascript
// Example route protection
router.get('/sales', authenticateUser, authorizeRoles("/sales"), (req, res) => {...})
```

## Database Conventions

- DB name defined in `src/constants.js` as `DB_NAME`
- Models use Mongoose `timestamps: true` for `createdAt`/`updatedAt`
- Stock quantities tracked via `totalSubQuantity` (smallest unit)
- Weighted average cost pricing on purchases (see `purchase.js` controller)

## Adding New Features

### New API Endpoint
1. Create controller in `src/controllers/` using `asyncHandler`:
```javascript
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const myHandler = asyncHandler(async (req, res, next) => {
  // Business logic
  res.status(200).json(new ApiResponse(200, data, "Success message"));
});
```
2. Add route in appropriate `src/routes/*.js` file
3. Register route in `app.js` if new route file

### New View Page
1. Create `.ejs` file in `src/views/`
2. Include navbar partial: `<%- include('partials/navbar.ejs') %>`
3. Add view route in `viewroutes.js` with auth middleware
4. Client-side JS goes in `src/views/script/` (loaded via `<script src="./script/...">`)

## Commands

```bash
npm run dev      # Start with nodemon (development)
npm run start    # Start production server
npm run build    # Rebuild Tailwind CSS (input.css → output.css)
```

## Environment Variables

Required in `.env`:
- `MONGODB_URI` - MongoDB connection string
- `PORT` - Server port
- `JWTSECRET` - JWT signing secret
- `CORS_ORIGIN` - Allowed origins (comma-separated)
- Cloudinary/Twilio credentials for image uploads and WhatsApp notifications

## Client-Side Patterns

- SweetAlert2 for alerts/confirmations (`Swal.fire()`)
- Fetch API for AJAX calls to `/inventory/*`, `/expenses/*`, etc.
- Search/autocomplete lists in `src/views/script/searchList/`
- Shared validation utilities in `validation.js`

## Important Business Logic

- **Sales**: Deducts from `Stock.totalSubQuantity`, creates `SalePerItem` records, updates `Customer.balance`
- **Purchases**: Increases stock with weighted average cost calculation, updates `Vendor.balance`
- **Accounts/Banking**: All transactions create `BankStatement` records for audit trail
- **Low Stock Alerts**: Cron job at 7 PM sends WhatsApp via Twilio (see `schedulers/messageShedular.js`)
