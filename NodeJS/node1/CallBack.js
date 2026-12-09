function foodPrepare(callback) {
    setTimeout(function () {
        callback("Food Ready");
    }, 1000);
}

foodPrepare(function (message) {
    console.log(message);
});

console.log("Taking another order");