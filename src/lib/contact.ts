export type ContactMessage = { name: string; email: string; message: string };

export type ContactErrors = Partial<Record<keyof ContactMessage, string>>;

const ENDPOINT = "https://api.web3forms.com/submit";
const TIMEOUT_MS = 15_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateMessage({ name, email, message }: ContactMessage) {
  const errors: ContactErrors = {};
  if (!name) errors.name = "Add your name.";
  if (!email) errors.email = "Add your email so I can reply.";
  else if (!EMAIL.test(email))
    errors.email = "That email doesn’t look complete. Check it for typos.";
  if (message.length < 10)
    errors.message = "Add a sentence or two about the role or your question.";
  return errors;
}

export function mailtoLink(to: string, { name, email, message }: ContactMessage) {
  const subject = name ? `Portfolio message from ${name}` : "Portfolio message";
  const body = [message, "", name, email].join("\n").trim();
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function sendMessage(
  accessKey: string,
  { name, email, message }: ContactMessage,
  botcheck: boolean,
) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: accessKey,
      subject: `Portfolio message from ${name}`,
      from_name: name,
      name,
      email,
      message,
      botcheck,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const result: { success?: boolean } = await response.json();
  if (!response.ok || result.success !== true) {
    throw new Error(`Web3Forms answered ${response.status}`);
  }
}
