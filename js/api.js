// Shared AJAX helpers. All data comes from the PHP + MySQL backend. 
const PHP_API = "../php/"; 
const NODE_API = "http://localhost:3000/api/"; 
 
// Shows a success or error message at the top of the page 
function showMessage(text, isError) { 
    $("#message").remove(); 
    $('<p id="message"></p>') 
        .text(text) 
        .toggleClass("error", Boolean(isError)) 
        .prependTo("main") 
        .hide() 
        .fadeIn(); 
} 
 
// Reads the error message our PHP endpoints send back as JSON 
function errorFrom(xhr, fallback) { 
    return (xhr.responseJSON && xhr.responseJSON.error) || fallback; 
} 