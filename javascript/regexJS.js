const string = 'all base your base belong to us';
const regex = /base/;
const isExisting = regex.test(string);
console.log(isExisting);
const didMatch = string.match(regex);
console.log(didMatch);

let text1 = "My age is 22";
console.log(text1.match(/\d/g)); // d - digit and g - for all matches

let unicode1 = "Hello தமிழ்";
console.log(unicode1.match(/\p{L}+/gu)); //g- all matches and u - Unicode characters

let text2 = "Hello hello HeLlO HELlo";
console.log(text2.match(/hello/ig)); // g - find all matches and i - ignore cases

let text3 = "123456";
console.log(/^\d+$/.test(text3)); // ^ starting, $ ending and \d - digits

let text4 = "Hello\nWorld";
console.log(text4.match(/^World/m));

let text5 = "cat category cat";
console.log(text5.match(/\bcat\b/g)); // boundary
console.log(text5.match(/cat/g));     // without boundary

let text6 = "The PS6 Costs around $1000";
console.log(/\$1000/.test(text6));    // \$ is actual dollar symbol

console.log(/a\.b/.test("a.b"));

let text7 = "cat bat rat";
console.log(text7.match(/[cbr]at/g));

console.log("abc123".match(/[^0-9]/g));

let text8 = "9876543210";
console.log(text8+" has 10 digits?: "+(/^\d{10}$/.test(text8)));

let text9 = "<h1>Greedy</h1><h1>Lazy</h1>";
console.log("Greedy: "+(text9.match(/<h1>.*<\/h1>/)));
console.log("Lazy: "+(text9.match(/<h1>.*?<\/h1>/g)));

let text10 = "2026-12-02";
let result = text10.match(/(\d{4})-(\d{2})-(\d{2})/);
console.log("Today is "+result[0]);
console.log("Year: "+result[1]);
console.log("Month: "+result[2]);
console.log("Date: "+result[3]);

let text11 = "I like Linux";
console.log(/Windows|Linux/.test(text11));

let pattern = /cat|dog|bird/g;
console.log("cat and dog".match(pattern));

let pattern1 =/^(a+)+$/;
let text12 = "aaa+!"
console.log(pattern1.test(text12));

let text13 = "Hello World";
let pattern2 = /World/y;
pattern2.lastIndex = 6;
console.log(pattern2.test(text13)); // match exactly at the current index

let pattern3 = /\d+/;
console.log(pattern3.test("Age 22")); //test checks whether a match exist or not
console.log(pattern3.exec("2Age123")); //exec return detailed match info

console.log("abc123".match(/\d+/)); //return matching results

let text14 = "cat dog cat";
let res = [...text14.matchAll(/cat/g)];
console.log(res.length); // tells how many times repeated 

let text15 = "hello123";
console.log(text15.search(/\d/)); //search the exact same word

console.log("Hello There!".replace(/There/, "World")); //replace

console.log("cat cat cat".replaceAll(/cat/g, "dog"));  //replaceAll

console.log("apple, mango, papaya, banana".split(/,/));