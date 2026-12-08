const fs = require("fs");

//asynchronous
fs.writeFile("asyncFile.txt", "Hello Node JS Async", (err) =>{
    if(err) throw err;
    console.log("File Written Completed")

    fs.readFile("asyncFile.txt",{encoding: "utf-8"},(err, data)=>{
    console.log("Read File Async", data);
})
});

console.log("File write Processing");