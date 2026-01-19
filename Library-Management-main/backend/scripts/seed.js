const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const { UserModel } = require("../model/UserModel");
const { BookModel } = require("../model/BookModel");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/library_db";

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to DB for seeding");

  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminName = process.env.ADMIN_NAME || "Default Admin";

  let adminUser = await UserModel.findOne({ email: adminEmail });
  if (!adminUser) {
    const hash = await bcrypt.hash(adminPassword, 10);
    adminUser = await UserModel.create({
      name: adminName,
      email: adminEmail,
      password: hash,
      role: "admin",
    });
    console.log(`Seeded admin ${adminEmail}`);
  } else {
    console.log(`Admin ${adminEmail} already exists`);
  }

  const usersToEnsure = [
    {
      name: "Avid Reader",
      email: "reader1@example.com",
      password: "password123",
      role: "user",
      stream: "Computer Science",
      year: 2,
    },
    {
      name: "Book Lover",
      email: "reader2@example.com",
      password: "password123",
      role: "user",
      stream: "Literature",
      year: 3,
    },
    {
      name: "Helpful Librarian",
      email: "librarian1@example.com",
      password: "password123",
      role: "librarian",
    },
  ];

  for (const u of usersToEnsure) {
    const existing = await UserModel.findOne({ email: u.email });
    if (existing) {
      console.log(`User ${u.email} exists`);
      continue;
    }
    const hash = await bcrypt.hash(u.password, 10);
    await UserModel.create({ ...u, password: hash });
    console.log(`Seeded user ${u.email}`);
  }

  const bookCount = await BookModel.countDocuments();
  if (bookCount === 0) {
    const books = [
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
      {
        title: "Thinking, Fast and Slow",
        author: "Daniel Kahneman",
        category: "Psychology",
        isbn: "9780374533557",
        description: "Explores the two systems that drive the way we think and make choices.",
        availableCopies: 5,
        totalCopies: 5,
        coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-thinking-fast-slow",
        price: 32,
      },
      {
        title: "Zero to One",
        author: "Peter Thiel",
        category: "Business",
        isbn: "9780804139298",
        description: "Notes on startups and how to build the future.",
        availableCopies: 6,
        totalCopies: 6,
        coverImage: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-zero-to-one",
        price: 34,
      },
      {
        title: "Introduction to Algorithms",
        author: "Cormen, Leiserson, Rivest, Stein",
        category: "Computer Science",
        isbn: "9780262033848",
        description: "Comprehensive textbook on algorithms.",
        availableCopies: 3,
        totalCopies: 3,
        coverImage: "https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-clrs",
        price: 75,
      },
      {
        title: "The Design of Everyday Things",
        author: "Don Norman",
        category: "Design",
        isbn: "9780465050659",
        description: "Foundational principles of user-centered design.",
        availableCopies: 4,
        totalCopies: 4,
        coverImage: "https://images.unsplash.com/photo-1481277542470-605612bd2d61?auto=format&fit=crop&w=900&q=80",
        cloudinaryId: "seed-doet",
        price: 27,
      }
    ].map((b, idx) => ({ ...b, addedBy: adminUser._id, createdAt: new Date(Date.now() - idx * 86400000) }));

    await BookModel.insertMany(books);
    console.log(`Seeded ${books.length} books`);
  } else {
    console.log(`Books already present: ${bookCount}`);
  }

  await mongoose.disconnect();
  console.log("Seeding complete");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
