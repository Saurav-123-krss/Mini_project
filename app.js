const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const User = require("./models/user");
const Post = require("./models/post");
const jwt = require("jsonwebtoken");

// Middleware to parse JSON requests
app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get('/profile', isLoggedIn , async (req, res) => {
  console.log(req.user);
  res.render('login')
});

app.post("/register", async (req, res) => {
  let { username, name, email, password, age } = req.body;

  let user = await User.findOne({ email });
  if (user) {
    return res.status(500).send("User already exists");
  }

  bcrypt.genSalt(10, (err, salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      let user = await User.create({
        username,
        name,
        email,
        password: hash,
        age,
      });

      let token = jwt.sign({ email: user.email, userid: user._id }, "shhhhh");
      res.cookie("token", token);
      res.send("User registered successfully");
    });
  });
});

app.post("/login", async (req, res) => {
  let { email, password } = req.body;

  let user = await User.findOne({ email });
  if (!user) return res.status(500).send("Something went wrong");

  bcrypt.compare(password, user.password, (err, result) => {
    if (result) {
      let token = jwt.sign({ email: user.email, userid: user._id }, "shhhhh");
      res.cookie("token", token);
      res.status(200).send("Login successful");
    } else res.redirect("/login");
  });
});

app.get("/logout", async (req, res) => {
  res.cookie("token", "");
  res.redirect("/login");
});

//Middleware function to check if user is logged in
function isLoggedIn(req, res, next) {
  if(req.cookies.token === "") res.send("You must logged in");
  else {
    let data = jwt.verify(req.cookies.token, "shhhhh");
    req.user = data;
    next();
  }; 
};

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
