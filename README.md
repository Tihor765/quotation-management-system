# Quotation Management System

A web-based Quotation Management System built using React and Supabase.

## Live Demo

https://quotation-management-system-xi.vercel.app/

## GitHub Repository

https://github.com/Tihor765/quotation-management-system

## Features

- User authentication with Supabase
- Create new quotations
- Add customer details
- Add multiple products/services
- Set quantity and unit price
- Apply product discounts
- Calculate subtotal automatically
- Calculate GST automatically
- Calculate grand total automatically
- Save quotations to Supabase
- View saved quotations
- Refresh quotation list
- Delete saved quotations
- Responsive user interface

## Technologies Used

- React
- JavaScript
- Vite
- Supabase
- PostgreSQL
- CSS
- Git
- GitHub
- Vercel

## Project Structure

```text
quotation-management-system/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── lib/
│   │   └── supabase.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── main.jsx
│   └── QuotationList.jsx
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## Environment Variables

The project uses environment variables for the Supabase configuration.

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://mwljhkjwhglzmkzeanwa.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_FcI9Scf8FbqEGS0DvGwPOg_o9U2RNb9
```

Do not commit the `.env` file to GitHub.

## Running the Project Locally

### 1. Clone the repository

```bash
git clone https://github.com/Tihor765/quotation-management-system.git
```

### 2. Open the project

```bash
cd quotation-management-system
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root and add your Supabase project URL and anonymous key.

### 5. Start the development server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173/
```

## Database

The application uses Supabase as the backend database.

Quotation data is stored in the `quotations` table, and product details are stored in the `quotation_items` table.

## Authentication

User authentication is handled using Supabase Authentication.

Test login credentials are provided separately with the assignment submission.

## Deployment

The application is deployed using Vercel.

Live application:

https://quotation-management-system-xi.vercel.app/

## Author

Quotation Management System project.