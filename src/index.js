const express = require("express");
const connectDB = require("./config/db");

const app = express();
app.use(express.json());

connectDB();

app.use("/applications", require("./routes/applicationRoutes"));

app.get("/", (req, res) => res.send("Job Application Workflow System running"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));