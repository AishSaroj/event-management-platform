# Event Management Platform

## 1. Project Overview

The Event Management Platform is a web application that allows organizations to create, manage, publish and monitor events.

Organizations can create events, customize event landing pages, build dynamic registration forms, configure ticket categories and manage participant registrations.

Visitors can browse published events, view event details and register without creating an account.

## 2. Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Frontend development and build tool |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| Axios | Frontend API communication |

### Why These Technologies?

- **React:** Supports reusable components and interactive user interfaces.
- **Vite:** Provides a fast development environment and build process.
- **Node.js and Express:** Allow us to build REST APIs using JavaScript.
- **MongoDB:** Provides flexible document-based data storage.
- **Mongoose:** Helps define schemas, relationships and database operations.
- **Axios:** Simplifies communication between frontend and backend.

## 3. Features

### Organization Management
- Organization registration and login.
- Authentication-protected organization dashboard.
- Organization profile management.

### Event Management
- Create and manage events.
- Event details and status management.
- View event participants.

### Landing Page Builder
- Customize event heading and description.
- Configure banner image and highlights.
- Customize colors and fonts.
- Add, edit and delete landing page sections.
- Preview, publish and unpublish landing pages.

### Registration Form Builder
- Dynamic registration form fields.
- Required and optional fields.
- Support for different field types.

### Ticket Management
- Create ticket categories.
- Configure ticket prices and capacity.
- Track ticket availability.

### Public Registration
- Public event landing pages.
- Visitor registration without an account.
- Registration confirmation.
- Registration details available to the organization.

### Dashboard
- Event statistics.
- Registration statistics.
- Ticket statistics.
- Revenue statistics.

## 4. Project Structure

```text
event-platform/
├── client/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   └── ...
│
├── .gitignore
└── README.md
```

## 5. Database Schema

The application uses MongoDB with Mongoose.

Main collections:

- **Organization:** Stores organization account and profile information.
- **Event:** Stores event details, status, landing page configuration and ticket information.
- **RegistrationForm:** Stores dynamic registration form configuration.
- **Registration:** Stores visitor registration details, ticket selection and registration status.

The Event, RegistrationForm and Registration documents are associated with their respective organization or event using MongoDB ObjectIds.

## 6. Installation and Local Setup

### Prerequisites

- Node.js
- npm
- MongoDB database
- Git

### Clone the Repository

```bash
git clone https://github.com/AishSaroj/event-management-platform.git
cd event-platform
```

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using the provided `.env.example` template.

Configure the MongoDB connection and other required environment variables.

Start the backend using the development command specified in `server/package.json`.

### Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Configure the frontend environment variables using `.env.example`.

Start the frontend using the development command specified in `client/package.json`.

## 7. Environment Variables

Create separate environment files for the frontend and backend.

Refer to:

- `server/.env.example`
- `client/.env.example`

Never commit actual credentials, database passwords or secret keys.


### Completed / Implemented

- Organization authentication.
- Organization dashboard.
- Event creation and management APIs.
- Landing page builder.
- Landing page preview and publishing APIs.
- Dynamic registration form APIs.
- Ticket category management.
- Public landing page API.
- Public visitor registration API.
- Participant listing.
- Dashboard statistics.

### Pending Verification / Improvements

- Public events discovery and listing page.
- Complete end-to-end testing of all modules.
- Participant data export verification.
- Production deployment and configuration.
- Final UI/UX review.

## 8. Deployment

Live frontend URL: https://event-management-platform-theta-six.vercel.app

Live backend URL: https://event-management-platform-backend-yq0z.onrender.com
