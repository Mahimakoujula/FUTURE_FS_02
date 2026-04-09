# Client Lead Management System (Mini CRM)

A simple Client Lead Management System built for Full Stack Web Development Task 2.
This project includes a contact form, lead storage, lead status tracking, follow-up notes, and a secure admin dashboard.

## Features

- Lead listing with name, email, source, status, and message
- Lead status updates: `new`, `contacted`, `converted`
- Follow-up notes for each lead
- Simple admin login with protected API endpoints
- File-based database persistence using `data/db.json`
- Responsive frontend dashboard and contact form

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Database: JSON file storage

## Setup Instructions

1. Open the project folder in VS Code:
   ```bash
   cd "c:/Users/Admin/OneDrive/Desktop/ClientLeadCRM"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open the application in your browser:
   ```text
   http://localhost:4000
   ```

## Admin Login

Use the default admin credentials to access the dashboard:

- Username: `admin`
- Password: `password123`

You can override these values using environment variables:

- `ADMIN_USER`
- `ADMIN_PASS`
- `ADMIN_TOKEN`

## Next Steps

- Replace JSON storage with MongoDB or MySQL for a production-ready system
- Add search, filters, and analytics charts
- Deploy the project to a cloud platform like Render, Heroku, or Vercel
