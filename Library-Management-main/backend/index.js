const express = require('express'); 
const app = express(); 
const cors = require('cors'); 
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require('dotenv').config();
const { UserModel } = require("./model/UserModel");
const { BookModel } = require("./model/BookModel");
const users = require("./routes/user.js") 
const books = require("./routes/books.js")
const admin = require("./routes/admin.js")
const librarian = require("./routes/librarian.js")
const home = require("./routes/home.js")

const allowedOrigins = [
  "http://localhost:5173",
  "https://library-management-app-karan.vercel.app",
];

app.use(express.json()); // Parse JSON
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use("/users",users);
app.use("/books",books);
app.use("/admin",admin);
app.use("/librarian",librarian);
app.use("/home",home);

app.get("/", (req, res) => {
    res.send("API is running...");
  });
  
  const PORT = process.env.PORT || 5000;
const uri = process.env.MONGO_URI;

  const ensureDefaultAdmin = async () => {
    const email = process.env.ADMIN_EMAIL || "admin@example.com";
    const password = process.env.ADMIN_PASSWORD || "admin123";
    const name = process.env.ADMIN_NAME || "Default Admin";

    const existing = await UserModel.findOne({ email });
    if (existing) return existing;

    const hashedPassword = await bcrypt.hash(password, 10);
    const adminUser = await UserModel.create({ name, email, password: hashedPassword, role: "admin" });
    console.log(`Default admin created with email ${email}`);
    return adminUser;
  };

  const seedUsersAndBooks = async (adminUser) => {
    const adminId = adminUser?._id;
    if (!adminId) {
      console.warn("Skipping seed books because admin user is missing");
      return;
    }

    // seed users
    const userEmail = "reader1@example.com";
    const librarianEmail = "librarian1@example.com";

    if (!(await UserModel.findOne({ email: userEmail }))) {
      const password = await bcrypt.hash("password123", 10);
      await UserModel.create({
        name: "Avid Reader",
        email: userEmail,
        password,
        role: "user",
        stream: "Computer Science",
        year: 2,
      });
      console.log(`Seeded user ${userEmail}`);
    }

    if (!(await UserModel.findOne({ email: librarianEmail }))) {
      const password = await bcrypt.hash("password123", 10);
      await UserModel.create({
        name: "Helpful Librarian",
        email: librarianEmail,
        password,
        role: "librarian",
      });
      console.log(`Seeded librarian ${librarianEmail}`);
    }

    // seed books only if none exist
    const bookCount = await BookModel.countDocuments();
    if (bookCount > 0) return;

    const sampleBooks = [
      {
        title: "The Pragmatic Programmer",
        author: "Andrew Hunt & David Thomas",
        category: "Software Engineering",
        isbn: "9780201616224",
        description: "Timeless tips on pragmatic software development and craftsmanship.",
        availableCopies: 5,
        totalCopies: 5,
        coverImage: "https://images.unsplash.com/photo-1517430816045-df4b7de11d1a?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-pragmatic-programmer",
        price: 45,
      },
      {
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Software Engineering",
        isbn: "9780132350884",
        description: "A handbook of agile software craftsmanship with real-world examples.",
        availableCopies: 7,
        totalCopies: 7,
        coverImage: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-clean-code",
        price: 50,
      },
      {
        title: "Designing Data-Intensive Applications",
        author: "Martin Kleppmann",
        category: "Databases",
        isbn: "9781449373320",
        description: "Deep dive into data systems, scalability, and reliability patterns.",
        availableCopies: 6,
        totalCopies: 6,
        coverImage: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-ddia",
        price: 60,
      },
      {
        title: "Atomic Habits",
        author: "James Clear",
        category: "Self Improvement",
        isbn: "9780735211292",
        description: "Practical strategies to build good habits and break bad ones.",
        availableCopies: 8,
        totalCopies: 8,
        coverImage: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-atomic-habits",
        price: 30,
      },
      {
        title: "Sapiens: A Brief History of Humankind",
        author: "Yuval Noah Harari",
        category: "History",
        isbn: "9780062316097",
        description: "A sweeping narrative of human history and evolution.",
        availableCopies: 5,
        totalCopies: 5,
        coverImage: "https://images.unsplash.com/photo-1455884981818-54cb785db6fc?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-sapiens",
        price: 35,
      },
      {
        title: "Deep Work",
        author: "Cal Newport",
        category: "Productivity",
        isbn: "9781455586691",
        description: "Rules for focused success in a distracted world.",
        availableCopies: 4,
        totalCopies: 4,
        coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-deep-work",
        price: 28,
      },
    ].map((book, idx) => ({ ...book, addedBy: adminId, createdAt: new Date(Date.now() - idx * 86400000) }));

    await BookModel.insertMany(sampleBooks);
    console.log(`Seeded ${sampleBooks.length} books.`);
  };

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
     mongoose.connect(uri).then(async () => {
      console.log("DB Connected")
      const adminUser = await ensureDefaultAdmin().catch((err) => console.error("Admin seed failed", err.message));
      await seedUsersAndBooks(adminUser).catch((err) => console.error("Seed data failed", err.message));
     }).catch((err)=>{
      console.error("DB connection failed", err.message);
     })
  });