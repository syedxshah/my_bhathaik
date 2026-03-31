import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';

const app = express();
app.use(express.json());

const JWT_SECRET = "bhaithak_private_key_2026";
const DATA_FILE = './users.json';

// Helper function to read users from JSON file
const readUsers = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
};

// Helper function to save users to JSON file
const saveUsers = (users) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
  } catch (err) {
    console.error("Error saving file:", err);
  }
};

// Root route
app.get('/', (req, res) => {
  res.send("<h1>My Bhaithak Backend is Online (JSON Storage)</h1>");
});

app.post('/register', async (req, res) => {
  const { email, password, name, phone } = req.body;
  const users = readUsers();

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), email, password: hashedPassword, name, phone };
  
  users.push(newUser);
  saveUsers(users);

  console.log(`User Registered and Saved: ${name}`);
  res.status(201).json({ message: "User created" });
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const users = readUsers();
  
  const user = users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, phone: user.phone, email: user.email }, 
    JWT_SECRET
  );

  // Return email as well so Flutter can display it in Settings
  res.json({ 
    token, 
    name: user.name, 
    phone: user.phone, 
    email: user.email 
  });
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://192.168.100.90:${PORT}`);
});