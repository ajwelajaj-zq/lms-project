// In-memory serverless data store fallback for Vercel when external MongoDB is not provided
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "lms_super_secret_jwt_key_2026";

const mockUsers = [
  {
    _id: "user_student_1",
    name: "Amit Kumar",
    email: "student@example.com",
    password: "student123",
    role: "student",
    enrolledCourses: [{ course: "course_react_1", enrolledAt: new Date() }],
  },
  {
    _id: "user_instructor_1",
    name: "Rahul Sharma",
    email: "instructor@example.com",
    password: "instructor123",
    role: "instructor",
    enrolledCourses: [],
  },
  {
    _id: "user_admin_1",
    name: "Admin User",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
    enrolledCourses: [],
  },
];

const mockCourses = [
  {
    _id: "course_react_1",
    title: "React.js Complete Frontend Course",
    subtitle: "Learn React from scratch with Hooks, State Management, and REST API integration",
    description:
      "This course covers the fundamentals of React.js including components, props, state management with useState and useEffect, custom hooks, React Router for navigation, and connecting to backend REST APIs.",
    category: "Web Development",
    level: "Beginner",
    badge: "Popular",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
    price: 1999,
    rating: 4.8,
    reviewCount: 45,
    instructor: { _id: "user_instructor_1", name: "Rahul Sharma", email: "instructor@example.com" },
    whatYouWillLearn: [
      "Understand JSX and React component architecture",
      "Manage state with useState, useEffect, and useContext",
      "Handle forms, events, and API data fetching with Axios",
      "Build single page applications with React Router",
    ],
    prerequisites: ["Basic HTML, CSS and JavaScript fundamentals"],
    lessons: [
      {
        _id: "lesson_r1",
        title: "Lesson 1: Introduction to React & Setup",
        description: "Installing Node.js, creating a Vite React app, understanding project folder structure.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        duration: 596,
      },
      {
        _id: "lesson_r2",
        title: "Lesson 2: Components, Props and State",
        description: "Functional components, passing data via props, and managing local state.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        duration: 653,
      },
      {
        _id: "lesson_r3",
        title: "Lesson 3: Fetching Data from REST API",
        description: "Using useEffect and Axios to consume backend API endpoints.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        duration: 15,
      },
    ],
    quiz: [
      {
        question: "Which React hook is used for handling side effects like API data fetching?",
        options: ["useEffect", "useState", "useMemo", "useCallback"],
        correctAnswer: 0,
        explanation: "useEffect is used to execute code on component mount, update, or unmount.",
      },
    ],
    reviews: [
      {
        userName: "Amit Kumar",
        rating: 5,
        comment: "Very easy to follow and explains React hooks clearly with practical examples.",
      },
    ],
    published: true,
  },
  {
    _id: "course_node_2",
    title: "Node.js & Express.js Backend Bootcamp",
    subtitle: "Build RESTful APIs with Express, MongoDB, Mongoose and JWT Authentication",
    description:
      "Learn backend web development from scratch using Node.js and Express.js. We cover routing, middleware, connecting to MongoDB using Mongoose, user authentication with bcrypt and JWT, error handling, and API testing with Postman.",
    category: "Backend Development",
    level: "Intermediate",
    badge: "Bestseller",
    thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    price: 2499,
    rating: 4.9,
    reviewCount: 38,
    instructor: { _id: "user_instructor_1", name: "Rahul Sharma", email: "instructor@example.com" },
    lessons: [
      {
        _id: "lesson_n1",
        title: "Lesson 1: Introduction to Node & Express Server Setup",
        description: "Setting up package.json, installing express, and creating basic GET/POST routes.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
        duration: 15,
      },
    ],
    quiz: [
      {
        question: "Which middleware function in Express is used to parse incoming JSON request bodies?",
        options: ["express.json()", "express.urlencoded()", "express.static()", "express.bodyParser()"],
        correctAnswer: 0,
        explanation: "express.json() is the built-in middleware for parsing application/json payloads.",
      },
    ],
    reviews: [
      {
        userName: "Rohan Verma",
        rating: 5,
        comment: "Great backend course.",
      },
    ],
    published: true,
  },
  {
    _id: "course_python_3",
    title: "Python Programming for Beginners",
    subtitle: "Learn Python syntax, data structures, functions, OOP, and file handling",
    description: "A comprehensive introduction to Python for beginners.",
    category: "Programming",
    level: "Beginner",
    badge: "Top Rated",
    thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80",
    price: 1499,
    rating: 4.7,
    reviewCount: 52,
    instructor: { _id: "user_instructor_1", name: "Rahul Sharma", email: "instructor@example.com" },
    lessons: [
      {
        _id: "lesson_p1",
        title: "Lesson 1: Python Basics & Variables",
        description: "Installing Python and variables.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        duration: 60,
      },
    ],
    quiz: [
      {
        question: "Which keyword is used to define a function in Python?",
        options: ["def", "function", "func", "define"],
        correctAnswer: 0,
        explanation: "In Python, functions are defined using the 'def' keyword.",
      },
    ],
    reviews: [],
    published: true,
  },
  {
    _id: "course_sql_4",
    title: "Database Management & SQL Fundamentals",
    subtitle: "Master relational database design, SQL queries, joins, and indexing",
    description: "Understand how relational databases work. Learn database schema design, normalization, and SQL.",
    category: "Databases",
    level: "Beginner",
    badge: "Featured",
    thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80",
    price: 1299,
    rating: 4.8,
    reviewCount: 31,
    instructor: { _id: "user_instructor_1", name: "Rahul Sharma", email: "instructor@example.com" },
    lessons: [
      {
        _id: "lesson_s1",
        title: "Lesson 1: Introduction to Databases & SQL Queries",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
        duration: 15,
      },
    ],
    quiz: [],
    reviews: [],
    published: true,
  },
  {
    _id: "course_html_5",
    title: "HTML5, CSS3 & Responsive Web Design",
    subtitle: "Build modern, mobile-friendly websites using Flexbox, CSS Grid & Media Queries",
    description: "Step-by-step guide to building responsive web pages from scratch.",
    category: "Web Development",
    level: "Beginner",
    badge: "Essential",
    thumbnail: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&q=80",
    price: 999,
    rating: 4.9,
    reviewCount: 64,
    instructor: { _id: "user_instructor_1", name: "Rahul Sharma", email: "instructor@example.com" },
    lessons: [
      {
        _id: "lesson_h1",
        title: "Lesson 1: HTML5 Structure & Semantic Tags",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
        duration: 52,
      },
    ],
    quiz: [],
    reviews: [],
    published: true,
  },
];

const mockProgress = [
  {
    _id: "prog_1",
    user: "user_student_1",
    course: mockCourses[0],
    completionPercent: 33,
    lessonProgress: [
      { lesson: "lesson_r1", lastTimestamp: 120, completed: true },
      { lesson: "lesson_r2", lastTimestamp: 0, completed: false },
      { lesson: "lesson_r3", lastTimestamp: 0, completed: false },
    ],
    notes: [
      {
        _id: "note_1",
        lessonId: "lesson_r1",
        timestamp: 45,
        text: "Vite uses esbuild for fast builds.",
      },
    ],
  },
];

module.exports = {
  mockUsers,
  mockCourses,
  mockProgress,
  JWT_SECRET,
};
