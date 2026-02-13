async function searchURL(
    input,
    searchEngine = "https://www.google.com/search?q=%s",
) {
    if (typeof plausible !== 'undefined') {
        plausible("Search", {props: {"Query": input}});
    }
    
    if (input.match(/^https?:\/\//)) {
        return (window.location.origin + window.__uv$config.prefix + window.__uv$config.encodeUrl(input));
    } else if (input.includes(".") && !input.includes(" ")) {
        return (window.location.origin + window.__uv$config.prefix + window.__uv$config.encodeUrl("https://" + input));
    } else {
        return (window.location.origin + window.__uv$config.prefix + window.__uv$config.encodeUrl( searchEngine.replace("%s", encodeURIComponent(input))));
    }
}

export { searchURL };
