import dotenv from 'dotenv';
import path from 'path';
import nodemailer from 'nodemailer';

// Load .env from backend directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function testGmailConnection() {
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASSWORD;
  const smtpFrom = process.env.SMTP_FROM || `"Atelier Arch Test" <${smtpUser}>`;

  console.log('====================================================');
  console.log('📧 BẮT ĐẦU KIỂM TRA KẾT NỐI GMAIL SMTP');
  console.log('----------------------------------------------------');
  console.log(`SMTP Host : ${smtpHost}`);
  console.log(`SMTP Port : ${smtpPort}`);
  console.log(`SMTP User : ${smtpUser || '(Chưa điền SMTP_USER trong .env)'}`);
  console.log(`SMTP Pass : ${smtpPass ? '******** (Đã điền)' : '(Chưa điền SMTP_PASSWORD trong .env)'}`);
  console.log('====================================================\n');

  if (!smtpUser || !smtpPass) {
    console.error('❌ LỖI: Bạn chưa điền biến môi trường SMTP_USER và SMTP_PASSWORD trong file backend/.env!');
    console.log('\n💡 HƯỚNG DẪN ĐIỀN THÔNG TIN TRONG backend/.env:');
    console.log('SMTP_USER=email-gmail-cua-ban@gmail.com');
    console.log('SMTP_PASSWORD=mat-khau-ung-dung-16-ky-tu');
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  try {
    console.log('⏳ Đang kết nối tới máy chủ SMTP Gmail...');
    await transporter.verify();
    console.log('✅ Kết nối cổng SMTP Gmail THÀNH CÔNG!\n');

    const testOtp = Math.floor(100000 + Math.random() * 900000).toString();

    console.log(`⏳ Đang gửi mail thử nghiệm tới hòm thư: ${smtpUser}...`);
    const info = await transporter.sendMail({
      from: smtpFrom,
      to: smtpUser,
      subject: `[TEST GMAIL] Thử nghiệm gửi OTP thành công: ${testOtp}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
          <div style="background-color: #ffffff; padding: 20px; border-radius: 8px;">
            <h2 style="color: #8A6A4A;">✅ KẾT NỐI GMAIL THÀNH CÔNG!</h2>
            <p>Chúc mừng! Cấu hình Gmail SMTP của dự án <strong>Atelier Arch</strong> đã hoạt động chính xác.</p>
            <p>Mã OTP test thử nghiệm: <strong style="font-size: 24px; color: #1C1C1A;">${testOtp}</strong></p>
            <hr />
            <p style="font-size: 12px; color: #777;">Thời gian kiểm tra: ${new Date().toLocaleString('vi-VN')}</p>
          </div>
        </div>
      `,
    });

    console.log('----------------------------------------------------');
    console.log('🎉 THÀNH CÔNG RỰC RỠ!');
    console.log(`Mã Message ID: ${info.messageId}`);
    console.log(`Hãy kiểm tra hòm thư Gmail [ ${smtpUser} ] để xem mail vừa nhận.`);
    console.log('====================================================');
  } catch (error: any) {
    console.error('\n❌ KẾT NỐI THẤT BẠI!');
    console.error('Chi tiết lỗi:', error.message);
    console.log('\n💡 GỢI Ý KHẮC PHỦC LỖI GMAIL:');
    console.log('1. Đảm bảo bạn sử dụng "Mật khẩu ứng dụng" (App Password 16 ký tự của Google) chứ không dùng mật khẩu Gmail đăng nhập thông thường.');
    console.log('2. Đã bật Xác minh 2 bước (2-Step Verification) trên tài khoản Google.');
    console.log('3. Lấy mật khẩu ứng dụng tại: https://myaccount.google.com/apppasswords');
  }
}

testGmailConnection();
