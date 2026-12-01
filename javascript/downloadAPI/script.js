document.getElementById("download").addEventListener("click", async function(){
	let response = await fetch("https://jsonplaceholder.typicode.com/photos");
	let reader = response.body.getReader();
	let total = Number(response.headers.get("Content-Length"));
	let received = 0;

	while(true){
		let result = await reader.read();
		if(result.done){
			break;
		}
		received += result.value.length;
		if(total){
			let percentage = (received / total) * 100;

			document.getElementById("progress").value = percentage;

			document.getElementById("status").textContent = percentage.toFixed(2)+"% downloaded";


		}
	}
	document.getElementById("status").textContent = "Download Completed!"
});