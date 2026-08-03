import nodemailer from "nodemailer";

interface MailAddress {
  name: string;
  address: string;
}

interface SendMailProps {
  from: string | MailAddress;
  to: string | MailAddress;
  subject: string;
  text: string;
}

export class Mail {
  private async setupMailer() {
    const testAccount = await nodemailer.createTestAccount();

    const mailer = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    return mailer;
  }

  static async sendMail({ from, to, subject, text }: SendMailProps) {
    const mailer = await new Mail().setupMailer();

    const info = await mailer.sendMail({
      from,
      to,
      subject,
      text,
    });

    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  }
}
