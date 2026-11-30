let popup = null;
document.getElementById("openBtn").onclick = function () {
    popup = window.open(
        "about:blank",
        "mypopup",
        "width=400, height=300"
    );
    if (!popup) {
        alert("Popup was Blocked!");
    }

    popup.document.body.innerHTML = "<h2>Hello from Popup</h2> <button id=sendBtn>Send Message</button>";
    popup.document.getElementById("sendBtn").onclick = function () {
        window.document.getElementById("message").innerText = "Message received from popup!";
    };
};

document.getElementById("closeBtn").onclick = function () {
    if (popup && !popup.closed) {
        popup.close();
    }
};

document.getElementById("resizeBtn").onclick = function () {
    if (popup && !popup.closed) {
        popup.resizeTo(600, 500);
    }
};

document.getElementById("moveBtn").onclick = function () {
    if (popup && !popup.closed) {
        popup.moveBy(100, 300);
    }
};

document.getElementById("checkBtn").onclick = function () {
    if (popup && !popup.closed) {
        alert("Popup is open");
    }
    else {
        alert("Popup is closed");
    }
};

document.getElementById("scrollBtn").onclick = function () {
    document.getElementById("footer").scrollIntoView();
};

window.onfocus = function () {
    console.log("Main window is active");
}

window.onblur = function () {
    console.log("Main window lost focus");
}

