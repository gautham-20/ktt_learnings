const { write } = require("fs");
const path = require("path");
// path module
const filePath = "user/gautham/projects/demo/app.js";

console.log("Base name: ",path.basename(filePath));
console.log("Directory Name: ", path.dirname(filePath));
console.log("Extension Name: ",path.extname(filePath));

console.log(__dirname);

// for linux /var/nodeJS/.... / ....

console.log("Joined path", path.join(__dirname, "text", "write1.txt"));

