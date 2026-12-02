// async function getUsers() {
//     try {
//         // Send GET request to the API
//         let response = await fetch("https://jsonplaceholder.typicode.com/users");

//         // Check HTTP response status
//         if (!response.ok) {
//             throw new Error("HTTP Error: " + response.status);
//         }

//         // Convert JSON response into JavaScript data
//         let users = await response.json();

//         // Display users
//         console.log("Users List:");

//         users.forEach(function(user) {
//             console.log("ID: " + user.id);
//             console.log("Name: " + user.name);
//             console.log("Email: " + user.email);
//             console.log("--------------------");
//         });

//     } catch (error) {
//         console.log("Error:", error.message);
//     }
// }

// // Call the function
// getUsers();

let socket = new WebSocket("ws://localhost:8080");

socket.onopen = function() {
    console.log("Connected");

    socket.send("Hello Server");
};

socket.onmessage = function(event) {
    console.log("Server:", event.data);
};

socket.onclose = function() {
    console.log("Connection closed");
};

