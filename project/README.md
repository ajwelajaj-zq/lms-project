# MERN Stack Learning Management System (LMS)

A full-stack Learning Management System built using **MongoDB, Express.js, React.js, and Node.js**. Designed for college/internship project submission with clean role-based authentication, student course enrollment, video playback tracking, lesson notes, and instructor/admin dashboards.

---

## 📌 Project Overview

This LMS application allows students to browse technical courses, watch video lectures, save timestamped notes, and complete quizzes. Instructors can publish courses with video lessons and track student enrollment, while Administrators can manage user roles.

---

## 🚀 Key Features

### 👨‍🎓 1. Student Features
- **Course Catalog**: Filter courses by category (Web Development, Backend, Programming, Databases) or search by title/keywords.
- **Video Classroom Player**: Watch video lectures, adjust speed (`0.75x` – `2x`), skip ±10s, and track completion progress.
- **Timestamped Notes**: Take notes linked to the current video timestamp, with 1-click seeking to jump to that moment in the video.
- **Knowledge Assessment Quiz**: In-course multiple-choice quizzes with instant grading.
- **Student Dashboard**: View all enrolled courses, progress bars, saved notes, and completion certificates.

### 👨‍🏫 2. Instructor Features
- **Course Creator**: Form to create courses with titles, descriptions, categories, pricing, video lesson streams, and quiz questions.
- **Course Analytics**: Summary of total enrollments, revenue, and average student completion percentages.

### 🛡️ 3. Admin Features
- **User Management**: View all registered users, filter by role, and update user roles (`student`, `instructor`, `admin`).
- **Platform Overview**: Platform revenue, student counts, and course counts.

---

## 🔑 Demo Login Credentials (For Evaluation)

| Role | Email | Password |
|---|---|---|
| **Student** | `student@example.com` | `student123` |
| **Instructor** | `instructor@example.com` | `instructor123` |
| **Admin** | `admin@example.com` | `admin123` |

*(You can also use the 1-click **Quick Demo Login** buttons on the login/register screen or top navigation bar)*

---

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, Lucide React icons, Axios, React Router v6
- **Backend**: Node.js, Express.js, JSON Web Tokens (JWT), Bcrypt.js
- **Database**: MongoDB & Mongoose (with automated embedded fallback and seeding)

---

## 💻 Running the Project Locally

### 1. Backend Server
```bash
cd backend
npm install
node server.js
```
*Backend runs on `http://localhost:5001`*

### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*
