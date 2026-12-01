document.cookie = "user=John; path=/";
console.log("Cookie Created");

console.log(document.cookie);

document.cookie = "user=Ram; path=/";
console.log("Cookie user Updated from john to ram");

console.log(document.cookie);