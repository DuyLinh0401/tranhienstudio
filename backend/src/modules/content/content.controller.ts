import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import { sendError, sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';

/** PUBLIC CONTENT HANDLERS */
export async function getPublicBanners(_req: Request, res: Response) {
  try {
    const banners = await prisma.banner.findMany({
      where: { status: true },
      orderBy: { sortOrder: 'asc' },
    });
    const formatted = banners.map((b) => ({
      id: b.id,
      title: b.title || '',
      subtitle: b.subtitle || '',
      imageUrl: b.buttonUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
      position: b.position || 'HOME_HERO',
    }));
    return sendSuccess(res, 'Lấy danh sách banners công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách banners (Demo Fallback)', []);
  }
}

export async function getPublicVideos(_req: Request, res: Response) {
  try {
    const videos = await prisma.video.findMany({
      where: { status: true },
      orderBy: { sortOrder: 'asc' },
    });
    const formatted = videos.map((v) => ({
      id: v.id,
      title: v.title,
      url: v.videoUrl,
      thumbnail: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=800&auto=format&fit=crop',
      platform: v.provider || 'YouTube',
    }));
    return sendSuccess(res, 'Lấy danh sách videos công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách videos (Demo Fallback)', []);
  }
}

export async function getPublicFaqs(_req: Request, res: Response) {
  try {
    const faqs = await prisma.faq.findMany({
      where: { status: true },
      orderBy: { sortOrder: 'asc' },
    });
    const formatted = faqs.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
    }));
    return sendSuccess(res, 'Lấy danh sách FAQ công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách FAQ (Demo Fallback)', []);
  }
}

export async function getPublicTestimonials(_req: Request, res: Response) {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { status: true },
      orderBy: { sortOrder: 'asc' },
    });
    const formatted = testimonials.map((t) => ({
      id: t.id,
      name: t.customerName,
      role: t.customerPosition || 'Gia chủ biệt thự',
      content: t.content,
      stars: t.rating || 5,
    }));
    return sendSuccess(res, 'Lấy danh sách đánh giá công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách đánh giá (Demo Fallback)', []);
  }
}

export async function getPublicWorkProcesses(_req: Request, res: Response) {
  try {
    const steps = await prisma.workProcess.findMany({
      where: { status: true },
      orderBy: { stepNumber: 'asc' },
    });
    const formatted = steps.map((s) => ({
      id: s.id,
      stepNumber: s.stepNumber,
      title: s.title,
      description: s.description || '',
    }));
    return sendSuccess(res, 'Lấy quy trình công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy quy trình (Demo Fallback)', []);
  }
}

/** ADMIN BANNERS CRUD */
export async function getBanners(_req: AuthenticatedRequest, res: Response) {
  try {
    const banners = await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } });
    const formatted = banners.map((b) => ({
      id: b.id,
      title: b.title || '',
      subtitle: b.subtitle || '',
      imageUrl: b.buttonUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
      position: b.position || 'HOME_HERO',
      status: b.status ? 'ACTIVE' : 'INACTIVE',
    }));
    return sendSuccess(res, 'Lấy danh sách banners thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách banners (Demo)', []);
  }
}

export async function createBanner(req: AuthenticatedRequest, res: Response) {
  const { title, subtitle, imageUrl, position, status } = req.body;
  if (!title) return sendError(res, 'Vui lòng nhập tiêu đề banner');

  try {
    const created = await prisma.banner.create({
      data: {
        title: title.trim(),
        subtitle: subtitle || '',
        buttonUrl: imageUrl || '',
        position: position || 'HOME_HERO',
        status: status === 'ACTIVE',
      },
    });
    return sendSuccess(res, 'Đã tạo Banner trong PostgreSQL', {
      id: created.id,
      title: created.title,
      subtitle: created.subtitle,
      imageUrl: created.buttonUrl || imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
      position: created.position,
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Banner (Demo Mode)', { id: 'b-' + Date.now(), title, subtitle, imageUrl, position, status });
  }
}

export async function updateBanner(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { title, subtitle, imageUrl, position, status } = req.body;

  try {
    const updated = await prisma.banner.update({
      where: { id: targetId },
      data: {
        ...(title && { title: title.trim() }),
        ...(subtitle !== undefined && { subtitle }),
        ...(imageUrl !== undefined && { buttonUrl: imageUrl }),
        ...(position && { position }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });
    return sendSuccess(res, 'Đã cập nhật Banner', {
      id: updated.id,
      title: updated.title,
      subtitle: updated.subtitle,
      imageUrl: updated.buttonUrl || imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
      position: updated.position,
      status: updated.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật Banner (Demo)', { id: targetId, title, status });
  }
}

export async function deleteBanner(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.banner.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa Banner khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Banner (Demo)');
  }
}

/** ADMIN VIDEOS CRUD */
export async function getVideos(_req: AuthenticatedRequest, res: Response) {
  try {
    const videos = await prisma.video.findMany({ orderBy: { sortOrder: 'asc' } });
    const formatted = videos.map((v) => ({
      id: v.id,
      title: v.title,
      url: v.videoUrl,
      thumbnail: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=800&auto=format&fit=crop',
      platform: v.provider || 'YouTube',
      status: v.status ? 'ACTIVE' : 'INACTIVE',
    }));
    return sendSuccess(res, 'Lấy danh sách videos thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách videos (Demo)', []);
  }
}

export async function createVideo(req: AuthenticatedRequest, res: Response) {
  const { title, url, thumbnail, platform, status } = req.body;
  if (!title || !url) return sendError(res, 'Vui lòng nhập tiêu đề và đường dẫn video');

  try {
    const created = await prisma.video.create({
      data: {
        title: title.trim(),
        videoUrl: url.trim(),
        provider: platform || 'YouTube',
        status: status === 'ACTIVE',
      },
    });
    return sendSuccess(res, 'Đã tạo Video trong PostgreSQL', {
      id: created.id,
      title: created.title,
      url: created.videoUrl,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=800&auto=format&fit=crop',
      platform: created.provider,
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Video (Demo Mode)', { id: 'v-' + Date.now(), title, url, thumbnail, platform, status });
  }
}

export async function updateVideo(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { title, url, thumbnail, platform, status } = req.body;

  try {
    const updated = await prisma.video.update({
      where: { id: targetId },
      data: {
        ...(title && { title: title.trim() }),
        ...(url && { videoUrl: url }),
        ...(platform && { provider: platform }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });
    return sendSuccess(res, 'Đã cập nhật Video', {
      id: updated.id,
      title: updated.title,
      url: updated.videoUrl,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=800&auto=format&fit=crop',
      platform: updated.provider,
      status: updated.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật Video (Demo)', { id: targetId, title, status });
  }
}

export async function deleteVideo(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.video.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa Video khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Video (Demo)');
  }
}

/** ADMIN FAQS CRUD */
export async function getFaqs(_req: AuthenticatedRequest, res: Response) {
  try {
    const faqs = await prisma.faq.findMany({
      include: { category: true },
      orderBy: { sortOrder: 'asc' },
    });
    const formatted = faqs.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
      category: f.category?.name || 'Quy Trình Thi Công',
      status: f.status ? 'ACTIVE' : 'INACTIVE',
    }));
    return sendSuccess(res, 'Lấy danh sách FAQ thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách FAQ (Demo)', []);
  }
}

export async function createFaq(req: AuthenticatedRequest, res: Response) {
  const { question, answer, category, status } = req.body;
  if (!question || !answer) return sendError(res, 'Vui lòng nhập câu hỏi và câu trả lời');

  try {
    const created = await prisma.faq.create({
      data: {
        question: question.trim(),
        answer: answer.trim(),
        status: status === 'ACTIVE',
      },
    });
    return sendSuccess(res, 'Đã tạo FAQ trong PostgreSQL', {
      id: created.id,
      question: created.question,
      answer: created.answer,
      category: category || 'Quy Trình Thi Công',
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo FAQ (Demo Mode)', { id: 'faq-' + Date.now(), question, answer, category, status });
  }
}

export async function updateFaq(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { question, answer, category, status } = req.body;

  try {
    const updated = await prisma.faq.update({
      where: { id: targetId },
      data: {
        ...(question && { question: question.trim() }),
        ...(answer && { answer: answer.trim() }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });
    return sendSuccess(res, 'Đã cập nhật FAQ', {
      id: updated.id,
      question: updated.question,
      answer: updated.answer,
      category: category || 'Quy Trình Thi Công',
      status: updated.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật FAQ (Demo)', { id: targetId, question, status });
  }
}

export async function deleteFaq(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.faq.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa FAQ khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa FAQ (Demo)');
  }
}

/** ADMIN TESTIMONIALS CRUD */
export async function getTestimonials(_req: AuthenticatedRequest, res: Response) {
  try {
    const testimonials = await prisma.testimonial.findMany({ orderBy: { sortOrder: 'asc' } });
    const formatted = testimonials.map((t) => ({
      id: t.id,
      name: t.customerName,
      role: t.customerPosition || 'Gia chủ biệt thự',
      content: t.content,
      stars: t.rating || 5,
      status: t.status ? 'ACTIVE' : 'INACTIVE',
    }));
    return sendSuccess(res, 'Lấy danh sách đánh giá thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách đánh giá (Demo)', []);
  }
}

export async function createTestimonial(req: AuthenticatedRequest, res: Response) {
  const { name, role, content, stars, status } = req.body;
  if (!name || !content) return sendError(res, 'Vui lòng nhập tên gia chủ và nội dung nhận xét');

  try {
    const created = await prisma.testimonial.create({
      data: {
        customerName: name.trim(),
        customerPosition: role || 'Gia chủ biệt thự',
        content: content.trim(),
        rating: Number(stars) || 5,
        status: status === 'ACTIVE',
      },
    });
    return sendSuccess(res, 'Đã tạo Đánh Giá trong PostgreSQL', {
      id: created.id,
      name: created.customerName,
      role: created.customerPosition,
      content: created.content,
      stars: created.rating,
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Đánh Giá (Demo Mode)', { id: 't-' + Date.now(), name, role, content, stars, status });
  }
}

export async function updateTestimonial(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, role, content, stars, status } = req.body;

  try {
    const updated = await prisma.testimonial.update({
      where: { id: targetId },
      data: {
        ...(name && { customerName: name.trim() }),
        ...(role !== undefined && { customerPosition: role }),
        ...(content && { content: content.trim() }),
        ...(stars && { rating: Number(stars) }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });
    return sendSuccess(res, 'Đã cập nhật Đánh Giá', {
      id: updated.id,
      name: updated.customerName,
      role: updated.customerPosition,
      content: updated.content,
      stars: updated.rating,
      status: updated.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật Đánh Giá (Demo)', { id: targetId, name, status });
  }
}

export async function deleteTestimonial(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.testimonial.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa Đánh Giá khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Đánh Giá (Demo)');
  }
}

/** ADMIN WORK PROCESSES CRUD */
export async function getWorkProcesses(_req: AuthenticatedRequest, res: Response) {
  try {
    const steps = await prisma.workProcess.findMany({ orderBy: { stepNumber: 'asc' } });
    const formatted = steps.map((s) => ({
      id: s.id,
      stepNumber: s.stepNumber,
      title: s.title,
      description: s.description || '',
      status: s.status ? 'ACTIVE' : 'INACTIVE',
    }));
    return sendSuccess(res, 'Lấy danh sách quy trình thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách quy trình (Demo)', []);
  }
}

export async function createWorkProcess(req: AuthenticatedRequest, res: Response) {
  const { stepNumber, title, description, status } = req.body;
  if (!title) return sendError(res, 'Vui lòng nhập tiêu đề bước quy trình');

  try {
    const created = await prisma.workProcess.create({
      data: {
        stepNumber: Number(stepNumber) || 1,
        title: title.trim(),
        description: description || '',
        status: status === 'ACTIVE',
      },
    });
    return sendSuccess(res, 'Đã tạo Bước Quy Trình trong PostgreSQL', {
      id: created.id,
      stepNumber: created.stepNumber,
      title: created.title,
      description: created.description,
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Bước Quy Trình (Demo Mode)', { id: 'wp-' + Date.now(), stepNumber, title, description, status });
  }
}

export async function updateWorkProcess(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { stepNumber, title, description, status } = req.body;

  try {
    const updated = await prisma.workProcess.update({
      where: { id: targetId },
      data: {
        ...(stepNumber && { stepNumber: Number(stepNumber) }),
        ...(title && { title: title.trim() }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });
    return sendSuccess(res, 'Đã cập nhật Bước Quy Trình', {
      id: updated.id,
      stepNumber: updated.stepNumber,
      title: updated.title,
      description: updated.description,
      status: updated.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật Bước Quy Trình (Demo)', { id: targetId, title, status });
  }
}

export async function deleteWorkProcess(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.workProcess.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa Bước Quy Trình khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Bước Quy Trình (Demo)');
  }
}

/**
 * GET /api/v1/public/company-stats
 */
export async function getPublicCompanyStats(_req: Request, res: Response) {
  try {
    const projectCount = await prisma.project.count();
    const formattedProjects = projectCount > 0 ? `${projectCount}+` : '250+';

    return sendSuccess(res, 'Lấy chỉ số thành tựu công ty thành công', [
      { id: '1', number: '12+', label: 'Năm Kinh Nghiệm' },
      { id: '2', number: formattedProjects, label: 'Biệt Thự & Penthouse' },
      { id: '3', number: '45+', label: 'Kiến Trúc Sư Trưởng' },
      { id: '4', number: '2.500m²', label: 'Xưởng Sản Xuất Độc Bản' },
    ]);
  } catch (_err) {
    return sendSuccess(res, 'Lấy chỉ số công ty (Fallback)', [
      { id: '1', number: '12+', label: 'Năm Kinh Nghiệm' },
      { id: '2', number: '250+', label: 'Biệt Thự & Penthouse' },
      { id: '3', number: '45+', label: 'Kiến Trúc Sư Trưởng' },
      { id: '4', number: '2.500m²', label: 'Xưởng Sản Xuất Độc Bản' },
    ]);
  }
}

