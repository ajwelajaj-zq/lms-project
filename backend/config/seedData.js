const User = require("../models/User");
const Course = require("../models/Course");
const Progress = require("../models/Progress");

const seedDatabase = async () => {
  try {
    // Clear and reseed to ensure clean realistic student-project data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Progress.deleteMany({});

    console.log("Seeding realistic student/internship project data...");

    // Create Demo Users
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "admin123",
      role: "admin",
    });

    const instructorUser = await User.create({
      name: "Rahul Sharma",
      email: "instructor@example.com",
      password: "instructor123",
      role: "instructor",
    });

    const instructor2 = await User.create({
      name: "Priya Patel",
      email: "priya@example.com",
      password: "instructor123",
      role: "instructor",
    });

    const studentUser = await User.create({
      name: "Amit Kumar",
      email: "student@example.com",
      password: "student123",
      role: "student",
    });

    // Seed Realistic Practical Courses
    const coursesData = [
      {
        title: "React.js Complete Frontend Course",
        subtitle: "Learn React from scratch with Hooks, State Management, and REST API integration",
        description:
          "This course covers the fundamentals of React.js including components, props, state management with useState and useEffect, custom hooks, React Router for navigation, and connecting to backend REST APIs. Ideal for beginners moving from basic JavaScript to modern frontend frameworks.",
        category: "Web Development",
        level: "Beginner",
        badge: "Popular",
        thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
        price: 1999,
        rating: 4.8,
        reviewCount: 45,
        instructor: instructorUser._id,
        whatYouWillLearn: [
          "Understand JSX and React component architecture",
          "Manage state with useState, useEffect, and useContext",
          "Handle forms, events, and API data fetching with Axios",
          "Build single page applications with React Router",
        ],
        prerequisites: ["Basic HTML, CSS and JavaScript fundamentals"],
        lessons: [
          {
            title: "Lesson 1: Introduction to React & Setup",
            description: "Installing Node.js, creating a Vite React app, understanding project folder structure.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            duration: 596,
            resources: [
              { name: "React Starter Notes PDF", url: "https://example.com/react-notes.pdf" },
              { name: "GitHub Source Code", url: "https://github.com/example/react-starter" },
            ],
          },
          {
            title: "Lesson 2: Components, Props and State",
            description: "Functional components, passing data via props, and managing local state.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
            duration: 653,
            resources: [{ name: "Hooks Cheat Sheet", url: "https://example.com/hooks.pdf" }],
          },
          {
            title: "Lesson 3: Fetching Data from REST API",
            description: "Using useEffect and Axios to consume backend API endpoints and handle loading states.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            duration: 15,
            resources: [{ name: "API Handling Code Snippets", url: "https://example.com/api-snippets.txt" }],
          },
        ],
        quiz: [
          {
            question: "Which React hook is used for handling side effects like API data fetching?",
            options: ["useEffect", "useState", "useMemo", "useCallback"],
            correctAnswer: 0,
            explanation: "useEffect is used to execute code on component mount, update, or unmount.",
          },
          {
            question: "How do you pass data from a parent component to a child component in React?",
            options: ["Via Props", "Via Local Storage", "Via CSS classes", "Via HTML attributes only"],
            correctAnswer: 0,
            explanation: "Props allow unidirectional data passing from parent to child components.",
          },
        ],
        reviews: [
          {
            user: studentUser._id,
            userName: "Amit Kumar",
            rating: 5,
            comment: "Very easy to follow and explains React hooks clearly with practical examples.",
          },
          {
            userName: "Sneha Roy",
            rating: 4,
            comment: "Good course for beginners. Project examples helped a lot.",
          },
        ],
        published: true,
      },
      {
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
        instructor: instructorUser._id,
        whatYouWillLearn: [
          "Understand the Node.js event loop and asynchronous programming",
          "Create REST API routes with Express.js",
          "Perform CRUD operations with MongoDB and Mongoose",
          "Implement JWT authentication and password hashing with bcrypt",
        ],
        prerequisites: ["Familiarity with JavaScript ES6 concepts"],
        lessons: [
          {
            title: "Lesson 1: Introduction to Node & Express Server Setup",
            description: "Setting up package.json, installing express, and creating basic GET/POST routes.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
            duration: 15,
            resources: [{ name: "Express Starter Boilerplate", url: "https://example.com/starter.zip" }],
          },
          {
            title: "Lesson 2: Connecting MongoDB & Creating Models",
            description: "Setting up Mongoose schemas, models, and validation rules.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
            duration: 15,
            resources: [{ name: "Mongoose Schema Reference", url: "https://example.com/mongoose.pdf" }],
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
            comment: "Great backend course. The authentication section is explained step-by-step.",
          },
        ],
        published: true,
      },
      {
        title: "Python Programming for Beginners",
        subtitle: "Learn Python syntax, data structures, functions, OOP, and file handling",
        description:
          "A comprehensive introduction to Python for beginners. Learn variables, data types (lists, tuples, dictionaries), loops, functions, object-oriented programming concepts, and practical scripting.",
        category: "Programming",
        level: "Beginner",
        badge: "Top Rated",
        thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80",
        price: 1499,
        rating: 4.7,
        reviewCount: 52,
        instructor: instructor2._id,
        whatYouWillLearn: [
          "Master Python core syntax and standard data structures",
          "Write reusable functions and modules",
          "Understand Object-Oriented Programming (Classes & Objects)",
          "Read and write data using file operations",
        ],
        prerequisites: ["No prior programming knowledge required"],
        lessons: [
          {
            title: "Lesson 1: Python Basics & Variables",
            description: "Installing Python, using IDLE/VS Code, and understanding variables.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
            duration: 60,
            resources: [{ name: "Python Exercise Sheet", url: "https://example.com/python-exercises.pdf" }],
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
        reviews: [
          {
            userName: "Kavita S.",
            rating: 5,
            comment: "Simple explanations and great practice problems for college students.",
          },
        ],
        published: true,
      },
      {
        title: "Database Management & SQL Fundamentals",
        subtitle: "Master relational database design, SQL queries, joins, and indexing",
        description:
          "Understand how relational databases work. Learn database schema design, normalization, writing SELECT queries, aggregate functions, INNER/LEFT/RIGHT JOINs, and indexing for performance.",
        category: "Databases",
        level: "Beginner",
        badge: "Featured",
        thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80",
        price: 1299,
        rating: 4.8,
        reviewCount: 31,
        instructor: instructor2._id,
        whatYouWillLearn: [
          "Understand relational database schemas and primary/foreign keys",
          "Write complex queries using GROUP BY, HAVING, and ORDER BY",
          "Perform table joins (INNER, LEFT, RIGHT JOIN)",
          "Apply database normalization (1NF, 2NF, 3NF)",
        ],
        prerequisites: ["Basic understanding of tables and spreadsheets"],
        lessons: [
          {
            title: "Lesson 1: Introduction to Databases & SQL Queries",
            description: "Creating databases, tables, and executing basic CRUD SQL statements.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
            duration: 15,
            resources: [{ name: "SQL Syntax Cheat Sheet", url: "https://example.com/sql-sheet.pdf" }],
          },
        ],
        quiz: [
          {
            question: "Which SQL clause is used to filter records in a SELECT query?",
            options: ["WHERE", "ORDER BY", "GROUP BY", "LIMIT"],
            correctAnswer: 0,
            explanation: "The WHERE clause is used to filter rows based on a specific condition.",
          },
        ],
        reviews: [
          {
            userName: "Vikas Jain",
            rating: 5,
            comment: "Helped me a lot for my college DBMS exam and project.",
          },
        ],
        published: true,
      },
      {
        title: "HTML5, CSS3 & Responsive Web Design",
        subtitle: "Build modern, mobile-friendly websites using Flexbox, CSS Grid & Media Queries",
        description:
          "Step-by-step guide to building responsive web pages from scratch. Learn semantic HTML tags, modern CSS layout techniques with Flexbox and CSS Grid, and media queries for mobile devices.",
        category: "Web Development",
        level: "Beginner",
        badge: "Essential",
        thumbnail: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&q=80",
        price: 999,
        rating: 4.9,
        reviewCount: 64,
        instructor: instructorUser._id,
        whatYouWillLearn: [
          "Write clean, semantic HTML5 markup",
          "Master CSS styling, typography, colors, and box model",
          "Build flexible layouts using CSS Flexbox and Grid",
          "Make websites responsive across mobile and desktop screens",
        ],
        prerequisites: ["No prior experience required"],
        lessons: [
          {
            title: "Lesson 1: HTML5 Structure & Semantic Tags",
            description: "Setting up index.html, understanding header, nav, main, section, and footer elements.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
            duration: 52,
            resources: [{ name: "HTML5 Tags Reference", url: "https://example.com/html5-tags.pdf" }],
          },
        ],
        quiz: [
          {
            question: "Which HTML5 tag is used to specify a navigation section containing links?",
            options: ["<nav>", "<header>", "<section>", "<aside>"],
            correctAnswer: 0,
            explanation: "<nav> represents a section of a page whose purpose is to provide navigation links.",
          },
        ],
        reviews: [
          {
            userName: "Neha Gupta",
            rating: 5,
            comment: "Clear, practical, and very beginner-friendly.",
          },
        ],
        published: true,
      },
    ];

    const createdCourses = await Course.insertMany(coursesData);
    console.log(`Created ${createdCourses.length} realistic student project courses.`);

    // Enroll Demo Student in the React course with partial progress
    const firstCourse = createdCourses[0];
    studentUser.enrolledCourses.push({ course: firstCourse._id, enrolledAt: new Date() });
    await studentUser.save();

    await Progress.create({
      user: studentUser._id,
      course: firstCourse._id,
      completionPercent: 33,
      lessonProgress: firstCourse.lessons.map((l, index) => ({
        lesson: l._id,
        lastTimestamp: index === 0 ? 120 : 0,
        completed: index === 0, // first lesson completed
      })),
      notes: [
        {
          lessonId: firstCourse.lessons[0]._id,
          timestamp: 45,
          text: "Remember: Vite is faster than create-react-app because it uses esbuild.",
        },
      ],
      quizScore: {
        passed: false,
        score: 0,
        totalQuestions: 2,
      },
    });

    console.log("Database seeded successfully with clean realistic data!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};

module.exports = seedDatabase;
