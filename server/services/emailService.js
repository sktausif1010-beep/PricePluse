import nodemailer from "nodemailer";

let transporter;
let transporterKey;

const readSMTPConfig = () => {
  const missing = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"]
    .filter((name) => !process.env[name]?.trim());
  if (missing.length) return { missing };

  const rawPort = process.env.SMTP_PORT?.trim() || "587";
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { invalid: "SMTP_PORT must be a valid port number" };
  }

  const rawSecure = process.env.SMTP_SECURE?.trim().toLowerCase();
  if (rawSecure && !["true", "false"].includes(rawSecure)) {
    return { invalid: "SMTP_SECURE must be true or false" };
  }

  const host = process.env.SMTP_HOST.trim();
  const rawPassword = process.env.SMTP_PASS.trim();

  return {
    host,
    port,
    secure: rawSecure ? rawSecure === "true" : port === 465,
    user: process.env.SMTP_USER.trim(),
    pass: host.toLowerCase() === "smtp.gmail.com"
      ? rawPassword.replace(/\s+/g, "")
      : rawPassword,
    from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER.trim()
  };
};

const getTransporter = (config) => {
  const key = `${config.host}:${config.port}:${config.secure}:${config.user}:${config.pass}`;
  if (transporter && key === transporterKey) return transporter;

  transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
  transporterKey = key;
  return transporter;
};

const logSMTPFailure = (action, error) => {
  const response = String(error?.response || "");
  const details = [
    error?.code && `code=${error.code}`,
    error?.responseCode && `responseCode=${error.responseCode}`,
    error?.command && `command=${error.command}`
  ].filter(Boolean).join(" ");
  let hint = " Check SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS and SMTP_FROM.";
  if (/5\.7\.90|application-specific password required/i.test(response)) {
    hint = " Gmail requires an app-specific password for this account; use that in SMTP_PASS.";
  } else if (/5\.7\.14|log in through your web browser/i.test(response)) {
    hint = " Gmail requires a browser sign-in before this account can authenticate over SMTP.";
  } else if (error?.code === "EAUTH") {
    hint = " The SMTP provider rejected authentication; verify the account and use its required app password or OAuth settings.";
  }
  console.error(`SMTP ${action} failed${details ? ` (${details})` : ""}.${hint}`);
};

export const verifyEmailConfiguration = async () => {
  const config = readSMTPConfig();
  if (config.missing) {
    console.warn(`Email alerts are disabled. Configure: ${config.missing.join(", ")}.`);
    return "not_configured";
  }
  if (config.invalid) {
    console.error(`Email alerts are disabled. ${config.invalid}.`);
    return "invalid_config";
  }

  try {
    await getTransporter(config).verify();
    console.info("SMTP connection verified; price alert emails are enabled.");
    return "verified";
  } catch (error) {
    logSMTPFailure("connection verification", error);
    return "failed";
  }
};

export const sendEmailIfConfigured = async ({ to, subject, text, html }) => {
  const config = readSMTPConfig();
  if (config.missing) {
    console.warn(`Price alert email skipped. Configure: ${config.missing.join(", ")}.`);
    return "not_configured";
  }
  if (config.invalid) {
    console.error(`Price alert email skipped. ${config.invalid}.`);
    return "failed";
  }
  if (!to?.trim()) {
    console.error("Price alert email skipped because the recipient address is missing.");
    return "failed";
  }

  try {
    await getTransporter(config).sendMail({
      from: config.from,
      to: to.trim(),
      subject,
      text,
      html
    });
    return "sent";
  } catch (error) {
    logSMTPFailure("email delivery", error);
    return "failed";
  }
};
