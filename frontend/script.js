
const API_URL = "http://127.0.0.1:8000";

const messageInput = document.getElementById("message");
const submitButton = document.getElementById("submit");
const statusText = document.getElementById("status");
const result = document.getElementById("result");
const copyButton = document.getElementById("copy");

let latestResponse = null;


// Example message buttons
document.querySelectorAll(".example").forEach((button) => {
    button.addEventListener("click", () => {
        messageInput.value = button.dataset.message;
        messageInput.focus();
    });
});


// Analyze message
submitButton.addEventListener("click", async () => {

    const message = messageInput.value.trim();

    if (!message) {
        statusText.textContent = "Please enter a message first.";
        messageInput.focus();
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Analyzing...";

    statusText.textContent = "Sending message to AI...";
    result.textContent = "Processing your request...";
    copyButton.disabled = true;

    latestResponse = null;

    try {

        const response = await fetch(`${API_URL}/analyze`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Request failed");
        }

        latestResponse = data;

        result.textContent = JSON.stringify(data, null, 4);

        statusText.textContent =
            "Success - Response passed the Pydantic schema.";

        copyButton.disabled = false;

    } catch (error) {

        result.textContent = "Unable to process the request.";

        statusText.textContent = `Error: ${error.message}`;

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Analyze message";

    }

});


// Copy JSON response
copyButton.addEventListener("click", async () => {

    if (!latestResponse) return;

    try {
        await navigator.clipboard.writeText(
            JSON.stringify(latestResponse, null, 4)
        );

        statusText.textContent = "JSON copied successfully.";

    } catch (error) {
        statusText.textContent = "Unable to copy JSON.";
    }

});
