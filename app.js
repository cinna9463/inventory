import express from "express";

import router from "./routers/item.js";

const app = express();
const PORT = 5000;

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

app.use('/', router);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});