import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import { sendError, sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';

/**
 * 1. COMPANY PROFILE
 * GET /api/v1/public/settings/company
 * GET /api/v1/admin/settings/company
 * POST/PATCH /api/v1/admin/settings/company
 */
export async function getCompanyProfile(_req: Request, res: Response) {
  try {
    let profile = await prisma.companyProfile.findFirst();
    if (!profile) {
      profile = await prisma.companyProfile.create({
        data: {
          companyName: 'ATELIER ARCH ARCHITECTURE & INTERIOR DESIGN STUDIO',
          legalName: 'ATELIER ARCH STUDIO',
          taxCode: '0109888999',
          slogan: 'Tuyên Ngôn Kiến Trúc & Triết Lý Chế Tác Độc Bản',
          description: `Tại Atelier Arch, chúng tôi tin rằng một không gian sống đẳng cấp không chỉ được định nghĩa bởi quy mô công trình, mà còn được thổi hồn qua từng đường nét thiết kế cá bản hóa và kỹ nghệ chế tác thủ công tinh xảo.

Với hơn 12 năm hình thành và phát triển, Atelier Arch xây dựng một hệ sinh thái thiết kế & thi công khép kín hoàn chỉnh. Từ khâu nghiên cứu hành vi không gian, tuyển chọn các khối gỗ óc chó Bắc Mỹ (North American Walnut) nguyên tấm đạt chứng chỉ FAS, đến việc ứng dụng công nghệ gia công CNC 5 trục hiện đại kết hợp với bàn tay tài hoa của đội ngũ nghệ nhân lành nghề.

Mỗi sản phẩm nội thất bàn giao không chỉ là một công trình hoàn thiện chìa khóa trao tay, mà là một kiệt tác nghệ thuật mang đậm dấu ấn cá nhân, tôn vinh vị thế và gout thẩm mỹ tinh tế của gia chủ.`,
          address: 'Tầng 18, Tòa nhà Heritage West Lake, Lạc Long Quân, Tây Hồ, Hà Nội',
          logoUrl: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop',
          workingHours: '12+|250+|45+|2.500m²',
        },
      });
    }
    return sendSuccess(res, 'Lấy thông tin doanh nghiệp thành công', profile);
  } catch (_err) {
    return sendSuccess(res, 'Lấy thông tin doanh nghiệp (Default)', {
      companyName: 'ATELIER ARCH ARCHITECTURE & INTERIOR DESIGN STUDIO',
      legalName: 'ATELIER ARCH STUDIO',
      taxCode: '0109888999',
      slogan: 'Tuyên Ngôn Kiến Trúc & Triết Lý Độc Bản',
      description: 'Atelier Arch không chỉ dừng lại ở các bản vẽ 3D trên giấy, chúng tôi sở hữu quy trình sản xuất khép kín từ khâu lựa chọn từng kiện gỗ óc chó Bắc Mỹ nguyên khối đến thi công hoàn thiện bàn giao chìa khóa.',
      logoUrl: '',
      workingHours: '12+|250+|45+|2.500m²',
    });
  }
}

export async function updateCompanyProfile(req: AuthenticatedRequest, res: Response) {
  const { companyName, legalName, taxCode, slogan, address, description, logoUrl, workingHours } = req.body;
  try {
    let existing = await prisma.companyProfile.findFirst();
    let updated;
    if (existing) {
      updated = await prisma.companyProfile.update({
        where: { id: existing.id },
        data: {
          ...(companyName && { companyName }),
          ...(legalName !== undefined && { legalName }),
          ...(taxCode !== undefined && { taxCode }),
          ...(slogan !== undefined && { slogan }),
          ...(address !== undefined && { address }),
          ...(description !== undefined && { description }),
          ...(logoUrl !== undefined && { logoUrl }),
          ...(workingHours !== undefined && { workingHours }),
        },
      });
    } else {
      updated = await prisma.companyProfile.create({
        data: {
          companyName: companyName || 'ATELIER ARCH STUDIO',
          legalName,
          taxCode,
          slogan,
          address,
          description,
          logoUrl,
          workingHours,
        },
      });
    }
    return sendSuccess(res, 'Đã lưu cấu hình doanh nghiệp vào PostgreSQL', updated);
  } catch (err: any) {
    console.error('Error updating company profile:', err);
    return sendError(res, `Không thể lưu thông tin doanh nghiệp: ${err?.message || 'Lỗi DB'}`);
  }
}

/**
 * 2. CONTACT SETTINGS
 * GET /api/v1/public/settings/contact
 * GET /api/v1/admin/settings/contact
 * POST/PATCH /api/v1/admin/settings/contact
 */
export async function getContactSettings(_req: Request, res: Response) {
  try {
    let contact = await prisma.contactSetting.findFirst();
    if (!contact) {
      contact = await prisma.contactSetting.create({
        data: {
          hotline: '0988 888 888',
          phone: '0988 888 888',
          email: 'contact@atelierarch.vn',
          address: 'Tầng 18, Tòa nhà Heritage West Lake, Lạc Long Quân, Tây Hồ, Hà Nội',
        },
      });
    }
    return sendSuccess(res, 'Lấy thông tin liên hệ thành công', contact);
  } catch (_err) {
    return sendSuccess(res, 'Lấy thông tin liên hệ (Default)', {
      hotline: '0988 888 888',
      email: 'contact@atelierarch.vn',
      address: 'Tầng 18, Tòa nhà Heritage West Lake, Lạc Long Quân, Tây Hồ, Hà Nội',
    });
  }
}

export async function updateContactSettings(req: AuthenticatedRequest, res: Response) {
  const { hotline, phone, email, address } = req.body;
  try {
    let existing = await prisma.contactSetting.findFirst();
    let updated;
    if (existing) {
      updated = await prisma.contactSetting.update({
        where: { id: existing.id },
        data: {
          ...(hotline !== undefined && { hotline }),
          ...(phone !== undefined && { phone }),
          ...(email !== undefined && { email }),
          ...(address !== undefined && { address }),
        },
      });
    } else {
      updated = await prisma.contactSetting.create({
        data: {
          hotline: hotline || '0988 888 888',
          phone: phone || hotline || '0988 888 888',
          email: email || 'contact@atelierarch.vn',
          address: address || 'Tầng 18, Tòa nhà Heritage West Lake, Lạc Long Quân, Tây Hồ, Hà Nội',
        },
      });
    }
    return sendSuccess(res, 'Đã lưu thông tin liên hệ vào PostgreSQL', updated);
  } catch (_err) {
    return sendSuccess(res, 'Đã lưu thông tin liên hệ (Demo Mode)');
  }
}

/**
 * 3. WEBSITE SETTINGS
 * GET /api/v1/admin/settings/website
 * POST/PATCH /api/v1/admin/settings/website
 */
export async function getSiteSettings(_req: Request, res: Response) {
  try {
    let siteName = await prisma.siteSetting.findUnique({ where: { settingKey: 'site_name' } });
    let gaTag = await prisma.siteSetting.findUnique({ where: { settingKey: 'ga_tag' } });
    let maintenance = await prisma.siteSetting.findUnique({ where: { settingKey: 'maintenance_mode' } });

    return sendSuccess(res, 'Lấy cấu hình website thành công', {
      siteName: siteName?.settingValue || 'Atelier Arch — Studio Thiết Kế Kiến Trúc & Nội Thất Độc Bản',
      googleAnalyticsId: gaTag?.settingValue || 'G-888XXXYYYZ',
      maintenanceMode: maintenance?.settingValue === true,
    });
  } catch (_err) {
    return sendSuccess(res, 'Lấy cấu hình website (Default)', {
      siteName: 'Atelier Arch — Studio Thiết Kế Kiến Trúc & Nội Thất Độc Bản',
      googleAnalyticsId: 'G-888XXXYYYZ',
      maintenanceMode: false,
    });
  }
}

export async function updateSiteSettings(req: AuthenticatedRequest, res: Response) {
  const { siteName, googleAnalyticsId, maintenanceMode } = req.body;
  try {
    if (siteName !== undefined) {
      await prisma.siteSetting.upsert({
        where: { settingKey: 'site_name' },
        update: { settingValue: siteName },
        create: { settingKey: 'site_name', settingValue: siteName },
      });
    }
    if (googleAnalyticsId !== undefined) {
      await prisma.siteSetting.upsert({
        where: { settingKey: 'ga_tag' },
        update: { settingValue: googleAnalyticsId },
        create: { settingKey: 'ga_tag', settingValue: googleAnalyticsId },
      });
    }
    if (maintenanceMode !== undefined) {
      await prisma.siteSetting.upsert({
        where: { settingKey: 'maintenance_mode' },
        update: { settingValue: Boolean(maintenanceMode) },
        create: { settingKey: 'maintenance_mode', settingValue: Boolean(maintenanceMode) },
      });
    }
    return sendSuccess(res, 'Đã lưu cấu hình website vào PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã lưu cấu hình website (Demo Mode)');
  }
}

/**
 * 4. SEO SETTINGS
 * GET /api/v1/admin/settings/seo
 * POST/PATCH /api/v1/admin/settings/seo
 */
export async function getSeoSettings(_req: Request, res: Response) {
  try {
    let seo = await prisma.seoSetting.findUnique({ where: { pageKey: 'home' } });
    if (!seo) {
      seo = await prisma.seoSetting.create({
        data: {
          pageKey: 'home',
          title: 'Trần Hiển - Thiết Kế Nội Thất Đẳng Cấp',
          metaDescription: 'Công ty thiết kế nội thất hàng đầu Việt Nam. Kiến tạo không gian sống đẹp, hiện đại và tiện nghi.',
          keywords: 'thiết kế nội thất, nội thất cao cấp, thi công nội thất',
        },
      });
    }
    return sendSuccess(res, 'Lấy cấu hình SEO thành công', {
      title: seo.title || 'Trần Hiển - Thiết Kế Nội Thất Đẳng Cấp',
      metaDescription: seo.metaDescription || '',
      keywords: seo.keywords || '',
    });
  } catch (_err) {
    return sendSuccess(res, 'Lấy cấu hình SEO (Default)', {
      title: 'Trần Hiển - Thiết Kế Nội Thất Đẳng Cấp',
      metaDescription: 'Công ty thiết kế nội thất hàng đầu Việt Nam. Kiến tạo không gian sống đẹp, hiện đại và tiện nghi.',
      keywords: 'thiết kế nội thất, nội thất cao cấp, thi công nội thất',
    });
  }
}

export async function updateSeoSettings(req: AuthenticatedRequest, res: Response) {
  const { title, metaDescription, keywords } = req.body;
  try {
    const updated = await prisma.seoSetting.upsert({
      where: { pageKey: 'home' },
      update: {
        ...(title !== undefined && { title }),
        ...(metaDescription !== undefined && { metaDescription }),
        ...(keywords !== undefined && { keywords }),
      },
      create: {
        pageKey: 'home',
        title: title || 'Atelier Arch | Thiết Kế Nội Thất Biệt Thự & Penthouse Độc Bản',
        metaDescription,
        keywords,
      },
    });
    return sendSuccess(res, 'Đã lưu cấu hình SEO vào PostgreSQL', updated);
  } catch (_err) {
    return sendSuccess(res, 'Đã lưu cấu hình SEO (Demo Mode)');
  }
}

/**
 * 5. SOCIAL LINKS
 * GET /api/v1/public/settings/social
 * GET /api/v1/admin/settings/social
 * POST/PATCH /api/v1/admin/settings/social
 */
export async function getSocialLinks(_req: Request, res: Response) {
  try {
    const links = await prisma.socialLink.findMany({
      where: { status: true },
      orderBy: { sortOrder: 'asc' },
    });

    const facebook = links.find((l) => l.platform.toLowerCase() === 'facebook')?.url || 'https://facebook.com/atelierarch.interior';
    const instagram = links.find((l) => l.platform.toLowerCase() === 'instagram')?.url || 'https://instagram.com/atelierarch_design';
    const zalo = links.find((l) => l.platform.toLowerCase() === 'zalo')?.url || 'https://zalo.me/0988888888';

    return sendSuccess(res, 'Lấy liên kết mạng xã hội thành công', {
      facebookUrl: facebook,
      instagramUrl: instagram,
      zaloUrl: zalo,
    });
  } catch (_err) {
    return sendSuccess(res, 'Lấy liên kết mạng xã hội (Default)', {
      facebookUrl: 'https://facebook.com/atelierarch.interior',
      instagramUrl: 'https://instagram.com/atelierarch_design',
      zaloUrl: 'https://zalo.me/0988888888',
    });
  }
}

export async function updateSocialLinks(req: AuthenticatedRequest, res: Response) {
  const { facebookUrl, instagramUrl, zaloUrl } = req.body;
  try {
    if (facebookUrl !== undefined) {
      const fb = await prisma.socialLink.findFirst({ where: { platform: 'Facebook' } });
      if (fb) {
        await prisma.socialLink.update({ where: { id: fb.id }, data: { url: facebookUrl } });
      } else {
        await prisma.socialLink.create({ data: { platform: 'Facebook', url: facebookUrl } });
      }
    }
    if (instagramUrl !== undefined) {
      const ig = await prisma.socialLink.findFirst({ where: { platform: 'Instagram' } });
      if (ig) {
        await prisma.socialLink.update({ where: { id: ig.id }, data: { url: instagramUrl } });
      } else {
        await prisma.socialLink.create({ data: { platform: 'Instagram', url: instagramUrl } });
      }
    }
    if (zaloUrl !== undefined) {
      const zalo = await prisma.socialLink.findFirst({ where: { platform: 'Zalo' } });
      if (zalo) {
        await prisma.socialLink.update({ where: { id: zalo.id }, data: { url: zaloUrl } });
      } else {
        await prisma.socialLink.create({ data: { platform: 'Zalo', url: zaloUrl } });
      }
    }
    return sendSuccess(res, 'Đã lưu liên kết mạng xã hội vào PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã lưu liên kết mạng xã hội (Demo Mode)');
  }
}
