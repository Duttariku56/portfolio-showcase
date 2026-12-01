import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Status = "idle" | "sending" | "success" | "error";

/** The "I am..." options. The chosen label is saved in the `purpose` column of `contact_messages`. */
const PURPOSES = ["Hiring a Product Designer", "Starting a project"] as const;

/** Contact form for the portfolio design. Messages are stored in the Supabase `contact_messages` table. */
export function PfContactForm({ email: fallbackEmail }: { email: string }) {
  const [purpose, setPurpose] = useState<string>(PURPOSES[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: real people never fill this
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (website) return;
    if (!name.trim() || !email.trim() || message.trim().length < 10) return;
    setStatus("sending");
    const { error } = await supabase.from("contact_messages").insert({
      name: name.trim(),
      email: email.trim(),
      purpose,
      message: message.trim(),
    });
    setStatus(error ? "error" : "success");
  }

  if (status === "success") {
    return (
      <p className="cform-success" role="status">
        Thanks. I'll write back soon.
      </p>
    );
  }

  return (
    <form className="cform" onSubmit={onSubmit}>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      <label>
        I am
        <select value={purpose} onChange={(e) => setPurpose(e.target.value)}>
          {PURPOSES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <label>
        Your name
        <input
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Your email
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        {" "}
        What would you like to discuss?
        <textarea
          rows={6}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <button className="pill" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send a message"}
      </button>
      {status === "error" && (
        <p className="hint" role="alert">
          That didn't send.{" "}
          {fallbackEmail && (
            <>
              Please email me at <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>.
            </>
          )}
        </p>
      )}
    </form>
  );
}
