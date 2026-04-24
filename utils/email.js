const nodemailer = require("nodemailer");

/**
 * Send an email using Nodemailer.
 * Supports both real SMTP (production) and Mailtrap/Ethereal (development).
 *
 * @param {Object} options
 * @param {string} options.email - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text body
 * @param {string} [options.html] - HTML body (optional)
 */
const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM || "noreply@example.com",
    to: options.email,
    subject: options.subject,
    text: options.text,
    ...(options.html && { html: options.html }),
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
