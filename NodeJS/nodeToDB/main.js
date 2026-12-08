const {Client} = require("pg");
const con = new Client({
    host:"127.0.0.1",
    user:"postgres",
    port:5433,
    password:"root",
    database:"demo"
});

con.connect().then(()=>{
    console.log("Connected Successfully")
});

