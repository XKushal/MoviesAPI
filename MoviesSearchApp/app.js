const express = require("express");
const app = express();
app.set("view engine", "ejs");

app.get("/", function(req, res) {
    res.render("search");
});

app.get("/results", async function(req, res, next) {
    if (typeof req.query.search !== "string") {
        return res.status(400).send("A search term is required.");
    }
    const url = new URL("https://omdbapi.com/");
    url.searchParams.set("apikey", process.env.OMDB_API_KEY || "thewdb");
    url.searchParams.set("s", req.query.search);
    try {
        const response = await fetch(url, {
            redirect: "error",
            signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) return res.status(502).send("Movie search is unavailable.");
        const data = await response.json();
        res.render("results", {data});
    } catch (error) {
        next(error);
    }
});

if (require.main === module) {
    app.listen(process.env.PORT || 3000, process.env.IP, function() {
        console.log("Movie App has started.");
    });
}
module.exports = app;
