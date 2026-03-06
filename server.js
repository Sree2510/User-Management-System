require("dotenv").config();

const express = require("express");

const cookieParser = require("cookie-parser");

const connectDB = require("./src/config/db");

const cors = require("cors");

const app = express();

const errorHandler = require("./src/middleware/errorMiddleware");


connectDB();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

app.use(express.json());

app.use(cookieParser());   

app.use((req, res, next) => {
    console.log(`Request handled by server on port ${PORT}`);
    next();
});


const userRoutes = require("./src/routes/userRoutes");


app.use("/users",userRoutes);

app.use(errorHandler);

// app.get('/',(req,res)=>{
//     res.send("User Management API is running");
// });

PORT = process.env.PORT || 3000;


app.listen(PORT, ()=>{
    console.log(`server running on port ${PORT}`)
});
