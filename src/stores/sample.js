const sample = function () {
  const cookies = document.cookie.split(";");
  for (let cookie of cookies) {
    const [key, value] = cookie.split("=").map((s) => s.trim());
    if (key === "NID" && document.domain.includes(".google.com")) {
      window.__TAURI__.event.emit("cookie-found", {
        domain: document.domain,
        key: key,
        value: value,
      });
      return true;
    }
  }
  return false;
};
