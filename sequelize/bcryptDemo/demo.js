const bcrypt = require("bcrypt");

async function demo(){
    const password = "Demo@12";
    const hashedPassword = await bcrypt.hash(password, 20);
    console.log("Original Password: ", password);
    console.log("Hashed Password: ", hashedPassword);

    const res = await bcrypt.compare(password, hashedPassword);
    console.log("Password matched: ",res)
}

demo();
