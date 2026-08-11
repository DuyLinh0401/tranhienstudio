import nodemailer from 'nodemailer';

/**
 * Send 6-digit OTP Email via Nodemailer (Gmail / SMTP)
 */
export async function sendOtpEmail(toEmail: string, otpCode: string, fullName: string): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASSWORD;
  const smtpFrom = process.env.SMTP_FROM || `"Atelier Arch Interior" <${smtpUser || 'no-reply@interior.com'}>`;

  console.log('====================================================');
  console.log(`📧 [MÃ OTP XÁC THỰC GMAIL]`);
  console.log(`Gửi tới: ${toEmail} (${fullName})`);
  console.log(`MÃ OTP 6 CHỮ SỐ: >>> [ ${otpCode} ] <<<`);
  console.log(`Hạn sử dụng: 15 phút`);
  console.log('====================================================');

  if (!smtpUser || !smtpPass) {
    console.log('💡 LƯU Ý: Chưa cấu hình SMTP_USER & SMTP_PASSWORD trong backend/.env.');
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #F7F5F0; padding: 40px 20px; color: #1C1C1A;">
        <div style="max-width: 550px; margin: 0 auto; background-color: #ffffff; padding: 35px; border: 1px solid #E5E2D9; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          <div style="text-align: center; margin-bottom: 25px;">
            <div style="display: inline-block; width: 45px; height: 45px; line-height: 45px; border: 1px solid #8A6A4A; font-family: serif; font-size: 22px; font-weight: bold; color: #1C1C1A;">A</div>
            <h2 style="font-family: serif; font-size: 24px; font-weight: normal; margin-top: 15px; color: #1C1C1A; letter-spacing: 1px;">ATELIER ARCH INTERIOR</h2>
            <p style="font-size: 12px; color: #6B6963; text-transform: uppercase; letter-spacing: 2px;">Xác Thực Tài Khoản Gmail</p>
          </div>
          <hr style="border: none; border-top: 1px solid #E5E2D9; margin: 20px 0;" />
          <p style="font-size: 14px; color: #1C1C1A; line-height: 1.6;">Xin chào <strong>${fullName}</strong>,</p>
          <p style="font-size: 14px; color: #6B6963; line-height: 1.6;">
            Bạn đã gửi yêu cầu đăng ký tài khoản tại <strong>Atelier Arch Interior Design</strong>. Dưới đây là mã OTP 6 chữ số để kích hoạt tài khoản:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="display: inline-block; background-color: #1C1C1A; color: #ffffff; font-size: 32px; font-weight: bold; letter-spacing: 10px; padding: 15px 30px; border: 1px solid #8A6A4A;">
              ${otpCode}
            </div>
            <p style="font-size: 11px; color: #8A6A4A; margin-top: 10px;">(Mã có hiệu lực trong 15 phút)</p>
          </div>
          <hr style="border: none; border-top: 1px solid #E5E2D9; margin: 25px 0 15px 0;" />
          <div style="text-align: center; font-size: 11px; color: #999999;">
            © 2026 Atelier Arch Architecture & Interior Design Studio. All rights reserved.
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: `[Atelier Arch] Mã OTP xác thực tài khoản của bạn: ${otpCode}`,
      html: htmlContent,
    });

    console.log(`✅ [Nodemailer] Đã gửi OTP thành công tới: ${toEmail}`);
    return true;
  } catch (err: any) {
    console.error('❌ [Nodemailer Error] Lỗi gửi email OTP:', err.message);
    return true;
  }
}

/**
 * Send Temporary Password Email for newly granted Admin/Staff account
 */
export async function sendTempPasswordEmail(
  toEmail: string,
  tempPassword: string,
  fullName: string,
  roleName: string = 'Quản trị viên'
): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASSWORD;
  const smtpFrom = process.env.SMTP_FROM || `"Atelier Arch Admin" <${smtpUser || 'no-reply@interior.com'}>`;

  console.log('====================================================');
  console.log(`🔑 [CẤP TÀI KHOẢN MỚI - MẬT KHẨU TẠM THỜI]`);
  console.log(`Gửi tới Gmail: ${toEmail} (${fullName})`);
  console.log(`Vai trò    : ${roleName}`);
  console.log(`MẬT KHẨU TẠM: >>> [ ${tempPassword} ] <<<`);
  console.log(`Yêu cầu đổi mật khẩu khi đăng nhập lần đầu!`);
  console.log('====================================================');

  if (!smtpUser || !smtpPass) {
    console.log('💡 LƯU Ý: Chưa cấu hình SMTP credentials trong backend/.env.');
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #F7F5F0; padding: 40px 20px; color: #1C1C1A;">
        <div style="max-width: 550px; margin: 0 auto; background-color: #ffffff; padding: 35px; border: 1px solid #E5E2D9; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          <div style="text-align: center; margin-bottom: 25px;">
            <div style="display: inline-block; width: 45px; height: 45px; line-height: 45px; border: 1px solid #8A6A4A; font-family: serif; font-size: 22px; font-weight: bold; color: #1C1C1A;">A</div>
            <h2 style="font-family: serif; font-size: 24px; font-weight: normal; margin-top: 15px; color: #1C1C1A; letter-spacing: 1px;">ATELIER ARCH INTERIOR</h2>
            <p style="font-size: 12px; color: #8A6A4A; text-transform: uppercase; letter-spacing: 2px;">Cấp Tài Khoản Quản Trị Hệ Thống</p>
          </div>
          
          <hr style="border: none; border-top: 1px solid #E5E2D9; margin: 20px 0;" />

          <p style="font-size: 14px; color: #1C1C1A; line-height: 1.6;">Xin chào <strong>${fullName}</strong>,</p>
          <p style="font-size: 14px; color: #6B6963; line-height: 1.6;">
            Bạn đã được quản trị viên cấp tài khoản truy cập hệ thống <strong>Atelier Arch Portal</strong> với vai trò: <strong>${roleName}</strong>.
          </p>

          <div style="background-color: #F7F5F0; padding: 20px; border: 1px border-dashed #8A6A4A; margin: 25px 0; font-size: 13px;">
            <p style="margin: 5px 0;"><strong>Tên đăng nhập (Gmail):</strong> ${toEmail}</p>
            <p style="margin: 5px 0;"><strong>Mật khẩu tạm thời:</strong> <span style="font-size: 18px; font-weight: bold; color: #1C1C1A; font-family: monospace;">${tempPassword}</span></p>
          </div>

          <div style="background-color: #FFFBEB; border-left: 4px solid #F59E0B; padding: 12px 15px; font-size: 12px; color: #92400E; margin-bottom: 25px;">
            ⚠️ <strong>Bắt buộc:</strong> Vì lý do bảo mật, hệ thống sẽ yêu cầu bạn <strong>đổi sang mật khẩu mới ngay lần đầu đăng nhập</strong>.
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/admin/login" style="display: inline-block; background-color: #1C1C1A; color: #ffffff; text-decoration: none; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; padding: 14px 28px;">
              Đăng Nhập Admin Portal
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #E5E2D9; margin: 25px 0 15px 0;" />
          <div style="text-align: center; font-size: 11px; color: #999999;">
            © 2026 Atelier Arch Architecture & Interior Design Studio. All rights reserved.
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: `[Atelier Arch] Thông báo cấp tài khoản Quản trị & Mật khẩu tạm thời`,
      html: htmlContent,
    });

    console.log(`✅ [Nodemailer] Đã gửi Mật khẩu tạm thành công tới Gmail: ${toEmail}`);
    return true;
  } catch (err: any) {
    console.error('❌ [Nodemailer Error] Lỗi gửi email mật khẩu tạm:', err.message);
    return true;
  }
}
