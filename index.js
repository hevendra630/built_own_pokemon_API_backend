const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authroutes");
const pokemonRoutes = require("./routes/pokemonroute");
require("dotenv").config();

const app = express();


connectDB();


app.use(express.json());


app.use("/api/auth", authRoutes);
app.use("/api/pokemon", pokemonRoutes);


app.get("/", (req, res) => {
    res.send("Pokemon Management API is working");
});

if (require.main === module) {
    const PORT = process.env.PORT || 3002;
    app.listen(PORT, () => {
        console.log(`Server started on port ${PORT}`);
    });
}

module.exports = app;