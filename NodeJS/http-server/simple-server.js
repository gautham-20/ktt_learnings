const http = require('http');
const fs = require('fs');
const server = http.createServer((req, res) => {
    //for JSON data
    //res.end("Hello Node JS for text");

    if (req.url == "/") {
        res.writeHead(200, { "content-type": "text/plain" });
        res.end("This is a Home Page");
    } else if (req.url == "/about") {
        res.writeHead(200, { "content-type": "text/plain" });
        res.end("This is a About Page");
    }
    else if (req.url == "/file") {
        const readStream = fs.createReadStream("./sample.mp4")
        res.writeHead(200, { "content-type": "video/mp4" });
        readStream.pipe(res);
    }
    else {
        res.writeHead(400, { "content-type": "text/plain" });
        res.end("404 Page Not Found");
    }
});

server.listen(5000, () => {
    console.log("Server listening http:localhost:5000")
});