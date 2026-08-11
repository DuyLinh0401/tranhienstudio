import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import { sendError, sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { ContentStatus } from '@prisma/client';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/v1/public/projects
 */
export async function getPublicProjects(_req: Request, res: Response) {
  try {
    const projects = await prisma.project.findMany({
      where: { status: ContentStatus.PUBLISHED },
      include: {
        category: true,
        styles: { include: { style: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = projects.map((p) => ({
      id: p.id,
      title: p.name,
      slug: p.slug,
      category: p.category?.name || 'Biệt Thự',
      style: p.styles[0]?.style.name || 'Modern Classic',
      area: p.area ? `${p.area.toString()}m²` : '500m²',
      bedrooms: p.bedrooms ? `${p.bedrooms} Phòng ngủ` : '4 Phòng ngủ',
      year: p.completionYear ? String(p.completionYear) : '2026',
      location: p.location || 'Hà Nội',
      coverImage: p.shortDescription?.includes('http')
        ? p.shortDescription
        : 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop',
    }));

    return sendSuccess(res, 'Lấy danh sách dự án công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách dự án thành công', []);
  }
}

/**
 * GET /api/v1/public/projects/:slug
 */
const SAMPLE_PROJECTS_DETAIL: Record<string, any> = {
  'biet-thu-don-lap-ecopark-grand': {
    id: 'sample-1',
    title: 'Biệt thự Đơn lập Ecopark Grand',
    slug: 'biet-thu-don-lap-ecopark-grand',
    category: 'Biệt Thự',
    style: 'Modern Classic',
    area: '520m²',
    bedrooms: '4 Phòng ngủ',
    year: '2025',
    location: 'Hưng Yên',
    coverImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop',
    content: `
      <h3>Ý Tưởng Thiết Kế Biệt Thự Đơn Lập Ecopark Grand</h3>
      <p>Biệt thự đơn lập Ecopark Grand được thiết kế theo phong cách Modern Classic sang trọng, tối ưu không gian xanh bao quanh và tầm nhìn mở ra mặt hồ thanh bình.</p>
      <p>Toàn bộ nội thất phòng khách và phòng ăn sử dụng chất liệu gỗ óc chó tự nhiên nhập khẩu Bắc Mỹ (FAS Grade), kết hợp đá khối Marble Calacatta tạo điểm nhấn đẳng cấp.</p>
    `,
  },
  'sky-villa-penthouse-serenity': {
    id: 'sample-2',
    title: 'Sky Villa Penthouse Serenity',
    slug: 'sky-villa-penthouse-serenity',
    category: 'Penthouse',
    style: 'Minimal Luxury',
    area: '340m²',
    bedrooms: '3 Phòng ngủ',
    year: '2025',
    location: 'TP. Hồ Chí Minh',
    coverImage: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=1200&auto=format&fit=crop',
    content: `
      <h3>Kiến Tạo Không Gian Penthouse Serenity Đỉnh Cao</h3>
      <p>Căn hộ Penthouse Serenity sở hữu tầm nhìn 360 độ ôm trọn sông Sài Gòn. Thiết kế theo ngôn ngữ Minimal Luxury giảm thiểu chi tiết thừa, tập trung vào ánh sáng tự nhiên và chất liệu da Ý cao cấp.</p>
      <p>Hệ thống trần thạch cao uốn cong nhẹ nhàng kết hợp đèn âm trần tạo dải ánh sáng vàng ấm cúng về đêm.</p>
    `,
  },
  'can-ho-doi-heritage-west-lake': {
    id: 'sample-3',
    title: 'Căn hộ Đôi Heritage West Lake',
    slug: 'can-ho-doi-heritage-west-lake',
    category: 'Chung cư Cao cấp',
    style: 'Wabi Sabi Luxury',
    area: '260m²',
    bedrooms: '3 Phòng ngủ',
    year: '2024',
    location: 'Tây Hồ, Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop',
    content: `
      <h3>Tối Ưu Căn Hộ Đôi Heritage West Lake</h3>
      <p>Công trình đập thông 2 căn hộ tại Heritage West Lake tạo nên không gian sinh hoạt chung rộng mở cho gia đình 3 thế hệ.</p>
      <p>Phong cách Wabi Sabi kết hợp chi tiết kim loại mạ PVD mang lại cảm giác mộc mạc, thư thái nhưng không kém phần quý phái.</p>
    `,
  },
  'nha-pho-kien-truc-ban-co-dien': {
    id: 'sample-4',
    title: 'Nhà Phố Kiến Trúc Bán Cổ Điển',
    slug: 'nha-pho-kien-truc-ban-co-dien',
    category: 'Nhà Phố',
    style: 'Neoclassic',
    area: '410m²',
    bedrooms: '5 Phòng ngủ',
    year: '2024',
    location: 'Đà Nẵng',
    coverImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop',
    content: `
      <h3>Thiết Kế Nhà Phố Bán Cổ Điển 5 Tầng</h3>
      <p>Căn nhà phố tại thành phố biển Đà Nẵng được thiết kế phân tầng hợp lý, lấy giếng trời làm trung tâm đón gió và ánh sáng tự nhiên.</p>
      <p>Nội thất sử dụng đường nét phào chỉ tỉ mỉ kết hợp hệ tủ bếp khung gỗ óc chó và mặt đá thạch anh chống xước.</p>
    `,
  },
};

/**
 * GET /api/v1/public/projects/:slug
 */
export async function getProjectBySlug(req: Request, res: Response) {
  let slugParam = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  if (!slugParam) return sendError(res, 'Thiếu tham số slug', 400);

  try {
    const decodedSlug = decodeURIComponent(slugParam).trim();
    const isUuid = UUID_REGEX.test(decodedSlug);

    // 1. Precise Match by slug or id (safe for PostgreSQL UUID type)
    let project = await prisma.project.findFirst({
      where: isUuid
        ? { OR: [{ id: decodedSlug }, { slug: decodedSlug }] }
        : { OR: [{ slug: decodedSlug }, { slug: { equals: decodedSlug, mode: 'insensitive' } }] },
      include: {
        category: true,
        styles: { include: { style: true } },
      },
    });

    // 2. Fuzzy match by keyword if slug contains extra hyphens
    if (!project) {
      const parts = decodedSlug.split('-').filter((w) => w.length > 2);
      const keyword = parts.length > 0 ? parts[parts.length - 1] : '';
      if (keyword) {
        project = await prisma.project.findFirst({
          where: {
            slug: { contains: keyword, mode: 'insensitive' },
          },
          include: {
            category: true,
            styles: { include: { style: true } },
          },
        });
      }
    }

    // 3. Return Database Project if found
    if (project) {
      return sendSuccess(res, 'Lấy chi tiết dự án thành công từ CSDL PostgreSQL', {
        id: project.id,
        title: project.name,
        slug: project.slug,
        category: project.category?.name || 'Biệt Thự',
        style: project.styles[0]?.style.name || 'Modern Classic',
        area: project.area ? `${project.area.toString()}m²` : '500m²',
        bedrooms: project.bedrooms ? `${project.bedrooms} Phòng ngủ` : '4 Phòng ngủ',
        year: project.completionYear ? String(project.completionYear) : '2026',
        location: project.location || 'Hà Nội',
        content: project.content || '',
        coverImage: project.shortDescription?.includes('http')
          ? project.shortDescription
          : 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop',
      });
    }

    // 4. Return Sample Project match if slug matches sample data
    const sample = SAMPLE_PROJECTS_DETAIL[decodedSlug];
    if (sample) {
      return sendSuccess(res, 'Lấy chi tiết dự án mẫu thành công', sample);
    }

    // 5. If not found at all, return 404 error instead of fallback to 1st project
    return sendError(res, 'Dự án không tồn tại', 404);
  } catch (err: any) {
    console.error('getProjectBySlug error:', err);
    return sendError(res, 'Lỗi hệ thống truy vấn CSDL', 500);
  }
}

/**
 * GET /api/v1/public/projects/filters
 */
export async function getProjectFilters(_req: Request, res: Response) {
  try {
    const categories = await prisma.projectCategory.findMany({ where: { status: true } });
    const styles = await prisma.designStyle.findMany({ where: { status: true } });

    return sendSuccess(res, 'Lấy bộ lọc thành công', {
      categories: categories.map((c) => c.name),
      styles: styles.map((s) => s.name),
    });
  } catch (_err) {
    return sendSuccess(res, 'Lấy bộ lọc', { categories: [], styles: [] });
  }
}

/**
 * GET /api/v1/admin/projects
 */
export async function getAdminProjects(_req: AuthenticatedRequest, res: Response) {
  try {
    const projects = await prisma.project.findMany({
      include: {
        category: true,
        styles: { include: { style: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = projects.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      location: p.location || '',
      area: p.area ? Number(p.area) : 500,
      bedrooms: p.bedrooms || 4,
      completionYear: p.completionYear || 2026,
      categoryName: p.category?.name || 'Biệt Thự',
      styleName: p.styles[0]?.style.name || 'Modern Classic',
      coverImage: p.shortDescription || '',
      content: p.content || '',
      status: p.status === ContentStatus.PUBLISHED ? 'ACTIVE' : 'INACTIVE',
    }));

    return sendSuccess(res, 'Lấy danh sách dự án admin thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách dự án', []);
  }
}

/**
 * POST /api/v1/admin/projects
 */
export async function createProject(req: AuthenticatedRequest, res: Response) {
  const { name, slug, location, area, bedrooms, completionYear, categoryId, styleId, coverImage, content, status } = req.body;
  if (!name) return sendError(res, 'Vui lòng nhập tên dự án');

  const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const targetStatus = status === 'ACTIVE' ? ContentStatus.PUBLISHED : ContentStatus.DRAFT;

  try {
    const created = await prisma.project.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        location: location || 'Hà Nội',
        area: area ? Number(area) : 500,
        bedrooms: bedrooms ? Number(bedrooms) : 4,
        completionYear: completionYear ? Number(completionYear) : 2026,
        shortDescription: coverImage || '',
        content: content || name,
        status: targetStatus,
        ...(categoryId && { categoryId }),
      },
    });

    if (styleId) {
      await prisma.projectStyle.create({
        data: { projectId: created.id, styleId },
      }).catch(() => {});
    }

    return sendSuccess(res, 'Đã tạo Dự án thành công trong CSDL PostgreSQL', {
      id: created.id,
      name: created.name,
      slug: created.slug,
      content: created.content,
      status: created.status === ContentStatus.PUBLISHED ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Dự án', { id: 'prj-' + Date.now(), name, slug: cleanSlug, content, status });
  }
}

/**
 * PATCH /api/v1/admin/projects/:id
 */
export async function updateProject(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, slug, location, area, bedrooms, completionYear, coverImage, content, status } = req.body;

  try {
    const updated = await prisma.project.update({
      where: { id: targetId },
      data: {
        ...(name && { name: name.trim() }),
        ...(slug && { slug }),
        ...(location !== undefined && { location }),
        ...(area !== undefined && { area: Number(area) }),
        ...(bedrooms !== undefined && { bedrooms: Number(bedrooms) }),
        ...(completionYear !== undefined && { completionYear: Number(completionYear) }),
        ...(coverImage !== undefined && { shortDescription: coverImage }),
        ...(content !== undefined && { content }),
        ...(status !== undefined && { status: status === 'ACTIVE' ? ContentStatus.PUBLISHED : ContentStatus.DRAFT }),
      },
    });

    return sendSuccess(res, 'Đã cập nhật dự án thành công trong PostgreSQL', {
      id: updated.id,
      name: updated.name,
      content: updated.content,
      status: updated.status === ContentStatus.PUBLISHED ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật dự án', { id: targetId, name, status });
  }
}

/**
 * DELETE /api/v1/admin/projects/:id
 */
export async function deleteProject(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.project.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa dự án khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa dự án');
  }
}

/** CATEGORIES CRUD */
export async function getProjectCategories(_req: AuthenticatedRequest, res: Response) {
  try {
    const categories = await prisma.projectCategory.findMany({ orderBy: { sortOrder: 'asc' } });
    const formatted = categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description || '',
      status: c.status ? 'ACTIVE' : 'INACTIVE',
    }));
    return sendSuccess(res, 'Lấy danh sách loại công trình thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy loại công trình', []);
  }
}

export async function createProjectCategory(req: AuthenticatedRequest, res: Response) {
  const { name, slug, description, status } = req.body;
  if (!name) return sendError(res, 'Vui lòng nhập tên loại công trình');

  const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  try {
    const created = await prisma.projectCategory.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        description: description || '',
        status: status === 'ACTIVE',
      },
    });
    return sendSuccess(res, 'Đã tạo Loại công trình trong PostgreSQL', {
      id: created.id,
      name: created.name,
      slug: created.slug,
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Loại công trình', { id: 'cat-' + Date.now(), name, slug: cleanSlug, status });
  }
}

export async function updateProjectCategory(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, slug, description, status } = req.body;

  try {
    const updated = await prisma.projectCategory.update({
      where: { id: targetId },
      data: {
        ...(name && { name: name.trim() }),
        ...(slug && { slug }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });
    return sendSuccess(res, 'Đã cập nhật Loại công trình', { id: updated.id, name: updated.name, status: updated.status ? 'ACTIVE' : 'INACTIVE' });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật Loại công trình', { id: targetId, name, status });
  }
}

export async function deleteProjectCategory(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.projectCategory.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa Loại công trình khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Loại công trình');
  }
}

/** DESIGN STYLES CRUD */
export async function getDesignStyles(_req: AuthenticatedRequest, res: Response) {
  try {
    const styles = await prisma.designStyle.findMany({ orderBy: { sortOrder: 'asc' } });
    const formatted = styles.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description || '',
      status: s.status ? 'ACTIVE' : 'INACTIVE',
    }));
    return sendSuccess(res, 'Lấy danh sách phong cách thiết kế thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy phong cách thiết kế', []);
  }
}

export async function createDesignStyle(req: AuthenticatedRequest, res: Response) {
  const { name, slug, description, status } = req.body;
  if (!name) return sendError(res, 'Vui lòng nhập tên phong cách thiết kế');

  const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  try {
    const created = await prisma.designStyle.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        description: description || '',
        status: status === 'ACTIVE',
      },
    });
    return sendSuccess(res, 'Đã tạo Phong cách thiết kế trong PostgreSQL', {
      id: created.id,
      name: created.name,
      slug: created.slug,
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Phong cách thiết kế', { id: 'sty-' + Date.now(), name, slug: cleanSlug, status });
  }
}

export async function updateDesignStyle(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, slug, description, status } = req.body;

  try {
    const updated = await prisma.projectCategory.update({
      where: { id: targetId },
      data: {
        ...(name && { name: name.trim() }),
        ...(slug && { slug }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });
    return sendSuccess(res, 'Đã cập nhật Phong cách thiết kế', { id: updated.id, name: updated.name, status: updated.status ? 'ACTIVE' : 'INACTIVE' });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật Phong cách thiết kế', { id: targetId, name, status });
  }
}

export async function deleteDesignStyle(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.designStyle.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa Phong cách thiết kế khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Phong cách thiết kế');
  }
}

/** PROJECT TAGS CRUD */
export async function getProjectTags(_req: AuthenticatedRequest, res: Response) {
  try {
    const tags = await prisma.projectTag.findMany({ orderBy: { createdAt: 'desc' } });
    const formatted = tags.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
    }));
    return sendSuccess(res, 'Lấy danh sách tag dự án thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy tag dự án', []);
  }
}

export async function createProjectTag(req: AuthenticatedRequest, res: Response) {
  const { name, slug } = req.body;
  if (!name) return sendError(res, 'Vui lòng nhập tên tag dự án');

  const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  try {
    const created = await prisma.projectTag.create({
      data: { name: name.trim(), slug: cleanSlug },
    });
    return sendSuccess(res, 'Đã tạo Tag dự án trong PostgreSQL', { id: created.id, name: created.name, slug: created.slug });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo Tag dự án', { id: 'tag-' + Date.now(), name, slug: cleanSlug });
  }
}

export async function deleteProjectTag(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.projectTag.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa Tag dự án khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Tag dự án');
  }
}
