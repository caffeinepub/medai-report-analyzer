export function getSessionId(): string {
  let id = localStorage.getItem("medai_session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("medai_session_id", id);
  }
  return id;
}

export function getApiKeys() {
  return {
    openai: localStorage.getItem("medai_openai_key") || "",
    google: localStorage.getItem("medai_google_key") || "",
  };
}

export function saveApiKeys(openai: string, google: string) {
  localStorage.setItem("medai_openai_key", openai);
  localStorage.setItem("medai_google_key", google);
}
