// The original Yahoo Weather API has been discontinued.
// Demonstrate a bounded HTTPS request without the deprecated request package.
async function main() {
    const response = await fetch("https://www.google.com/", {
        redirect: "error",
        signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    console.log(await response.text());
}
if (require.main === module) main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
module.exports = main;
