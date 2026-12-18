# 🪐 Orbit — Community Event Management Platform

**Discover. Connect. Organize.**

Orbit is a full-stack community event management platform designed to simplify event creation, discovery, registration, ticketing and community engagement through a unified digital experience.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

## 📖 Overview

Orbit bridges the gap between event organizers and participants by providing a centralized platform for managing events, building communities and tracking engagement.

From discovering local events to managing attendees and generating digital tickets, Orbit aims to streamline the entire event management lifecycle.

## ✨ Key Features

### Authentication & Security
- User registration and login
- JWT-based authentication
- Secure password hashing
- Protected routes
- Persistent user sessions

### Event Management
- Create and manage events
- Discover public events
- Dedicated event details pages
- Event registration and cancellation
- Registration capacity management
- Attendee approval system

### Calendar Management
- Create and manage community calendars
- Organize multiple events
- Centralized event workspace

### Digital Ticketing
- Unique digital ticket generation
- QR code-based tickets
- Downloadable QR codes
- Camera-based QR scanning
- Manual ticket verification
- Attendee check-in
- CSV data export

### Analytics & Insights
- Event performance dashboard
- Registration statistics
- Attendance tracking
- Community engagement insights

### Newsletter Management
- Newsletter drafts
- Subscriber management
- Campaign history
- Foundation for email communication

### Payment Management
- Payment integration foundation
- Transaction history
- Revenue dashboard
- Transaction data export
- Razorpay integration readiness

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, TypeScript |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| API Architecture | REST API |
| Version Control | Git & GitHub |
| Frontend Deployment | Vercel (Planned) |
| Backend Deployment | Render (Planned) |

## 🏗️ System Architecture

```text
             User / Event Organizer
                       |
                       v
              React + TypeScript
                 Frontend UI
                       |
                       v
                   REST API
                       |
                       v
              Node.js + Express
                Backend Server
                       |
                       v
                MongoDB Atlas
                Cloud Database
```

## 📂 Project Structure

```text
orbit-event-management/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── src/
│   ├── .env
│   └── package.json
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git
- MongoDB Atlas account

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/orbit-event-management.git
cd orbit-event-management
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory using the environment variable names required by the backend configuration.

Required configuration includes:

- MongoDB connection URI
- JWT secret
- Backend server port
- Allowed frontend origin, if required

Never commit actual credentials to the repository.

### 4. Start the backend server

```bash
npm run dev
```

### 5. Install frontend dependencies

Open a new terminal from the project root.

```bash
cd client
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the local development URL displayed in the terminal.

## 🌐 Deployment

Orbit is designed for cloud-based deployment.

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

**Live Demo:** Coming soon.

## 📸 Screenshots

Application screenshots will be added here, including:

- Landing Page
- Discover Events
- Event Details
- Event Creation
- Organizer Dashboard
- Digital Tickets
- Analytics Dashboard

## 📈 Development Roadmap

- [x] User authentication
- [x] Event discovery
- [x] Event and calendar management
- [x] Event registration
- [x] Attendee management
- [x] QR-based ticketing
- [x] Analytics and insights
- [x] Newsletter management foundation
- [x] Payment management foundation
- [ ] Complete Razorpay payment integration
- [ ] Cloudinary media integration
- [ ] SMTP email delivery
- [ ] Real-time notifications
- [ ] Advanced account management
- [ ] Advanced event management
- [ ] Administrative controls
- [ ] Production security testing
- [ ] Cloud deployment

## 🎓 Academic Information

**Project Title:** Orbit: A Full-Stack Community Event Management Platform

**Project Type:** Final Year B.Tech Project

**Department:** Computer Science & Engineering (Artificial Intelligence & Machine Learning)

**Institution:** Brainware University, Barasat, Kolkata

## 👥 Project Team

| Name | Student Code |
|---|---|
| Saurashis Baral | BWU/BTA/23/070 |
| Souvik Mondal | BWU/BTA/23/096 |
| Rounak Ghosh | BWU/BTA/23/105 |

**Project Guide:** Dr. Biswarup Mukherjee

## 🔮 Future Scope

- AI-powered personalized event recommendations
- Intelligent event discovery
- Automated event reminders
- Real-time community engagement
- Advanced revenue and audience analytics
- Mobile application development
- Enhanced payment and refund management

## 🤝 Contributing

Suggestions, feedback and improvements are welcome. Please open an issue to discuss proposed changes.

---

**Orbit — Bringing People, Events and Communities Together.**

Developed with passion, innovation and technology.
