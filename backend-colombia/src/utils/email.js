import nodemailer from "nodemailer";

export const enviarCorreo = async (destino, link) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: destino,
      subject: "Recuperar contraseña",
      html: `
        <h2>Recuperación de contraseña</h2>
        <p>Haz clic en el siguiente enlace:</p>
        <a href="${link}">${link}</a>
        <p>Este enlace expira en 15 minutos</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    console.log("✅ Correo enviado a:", destino);

  } catch (error) {
    console.log("❌ Error enviando correo:", error);
  }
};