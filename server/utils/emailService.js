const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    return transporter;
  }
  return null;
};

const sendEmail = async ({ to, subject, html, text }) => {
  const from = process.env.EMAIL_FROM || 'IMovies Tickets <noreply@imovies.local>';
  const tx = getTransporter();
  if (!tx) {
    console.log(`\n[EMAIL SIMULATED] To: ${to} | Subject: ${subject}\n${text || '(HTML email)'}\n`);
    return { simulated: true };
  }
  try {
    const info = await tx.sendMail({ from, to, subject, html, text });
    return { simulated: false, messageId: info.messageId };
  } catch (err) {
    console.warn(`[EMAIL WARN] Could not deliver to ${to}: ${err.message}`);
    return { simulated: true, error: err.message };
  }
};

const buildBookingEmailHtml = (booking, movieTitle, theatreName) => `
  <div style="font-family:Inter,Arial,sans-serif;background:#0d0d10;color:#fff;padding:28px;border-radius:16px;max-width:560px;margin:auto;border:1px solid #262630">
    <h1 style="margin:0 0 8px;color:#ff4d3d;letter-spacing:-0.5px">IMovies</h1>
    <p style="margin:0 0 20px;color:#a0a0b0;font-size:13px">Movie Ticket Booking Made Simple</p>
    <h2 style="margin:0 0 12px;font-size:20px">Booking Confirmed: ${booking.bookingCode}</h2>
    <p style="color:#d4d4df;line-height:1.6">Your tickets for <strong>${movieTitle}</strong> at <strong>${theatreName}</strong> are confirmed.</p>
    <div style="background:#16161d;padding:16px;border-radius:12px;margin:18px 0">
      <p style="margin:4px 0"><strong>Date & Time:</strong> ${booking.showDate} • ${booking.showTime}</p>
      <p style="margin:4px 0"><strong>Format:</strong> ${booking.format} • ${booking.language}</p>
      <p style="margin:4px 0"><strong>Seats:</strong> ${booking.seats.map((s) => s.seatId).join(', ')}</p>
      <p style="margin:4px 0"><strong>Total Paid:</strong> ₹${booking.totalAmount}</p>
    </div>
    <p style="color:#8f8fa3;font-size:12px">Present your QR ticket inside My Bookings at the cinema entrance. Enjoy the show!</p>
  </div>
`;

module.exports = { sendEmail, buildBookingEmailHtml };
