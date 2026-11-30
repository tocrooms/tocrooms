const pathElement = document.getElementById('missingPath');

if (pathElement) {
    pathElement.textContent = 'Missing path: ' + window.location.pathname;
}
