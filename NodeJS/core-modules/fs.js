const fs = require("fs");
// write file
// fs.writeFileSync("write.txt", "Hello Node JS");
// console.log("File created and content written");

//read file (synchronous)
const data = fs.readFileSync("test.txt",{encoding: "utf-8"});
console.log("Read Synchronously", data);
