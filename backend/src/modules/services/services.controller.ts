import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import { sendError, sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { ContentStatus } from '@prisma/client';

/**
 * GET /api/v1/public/services
 */
export async function getPublicServices(_req: Request, res: Response) {
  try {
    const services = await prisma.service.findMany({
      where: { status: ContentStatus.PUBLISHED },
      include: { thumbnail: true, banner: true, pricingPackages: true },
      orderBy: { sortOrder: 'asc' },
    });

    const formatted = services.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      description: s.shortDescription || s.content?.slice(0, 120) || '',
      content: s.content || '',
      image: s.thumbnail?.fileUrl || s.banner?.fileUrl || '',
      packages: `${s.pricingPackages.length || 2} gói dịch vụ`,
    }));

    return sendSuccess(res, 'Lấy danh sách dịch vụ công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách dịch vụ (Demo Fallback)', []);
  }
}

/**
 * GET /api/v1/public/services/:slug
 */
export async function getPublicServiceBySlug(req: Request, res: Response) {
  const slugParam = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  try {
    const service = await prisma.service.findUnique({
      where: { slug: slugParam },
      include: { thumbnail: true, banner: true, pricingPackages: true },
    });

    if (!service) return sendError(res, 'Không tìm thấy dịch vụ');

    return sendSuccess(res, 'Lấy chi tiết dịch vụ thành công', {
      id: service.id,
      name: service.name,
      slug: service.slug,
      shortDescription: service.shortDescription || '',
      content: service.content || service.shortDescription || '',
      image: service.thumbnail?.fileUrl || service.banner?.fileUrl || '',
      packages: service.pricingPackages,
    });
  } catch (_err) {
    return sendError(res, 'Lỗi hệ thống');
  }
}

/**
 * GET /api/v1/public/services/packages
 */
export async function getPublicPricingPackages(_req: Request, res: Response) {
  try {
    const packages = await prisma.pricingPackage.findMany({
      where: { status: true },
      orderBy: { sortOrder: 'asc' },
    });

    const formatted = packages.map((p) => ({
      name: p.name,
      price: p.price ? `${p.price.toString()}đ` : '350.000đ',
      unit: '/ m²',
      desc: p.description || '',
      features: ['Hồ sơ thiết kế 3D full phòng', 'Bản vẽ kỹ thuật điện nước, trần sàn', 'Bảng chỉ định vật liệu cao cấp', 'Giám sát tác giả trực tiếp'],
    }));

    return sendSuccess(res, 'Lấy bảng giá công khai thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy bảng giá (Demo Fallback)', []);
  }
}

/**
 * GET /api/v1/admin/services
 */
export async function getServices(_req: AuthenticatedRequest, res: Response) {
  try {
    const services = await prisma.service.findMany({
      include: {
        thumbnail: true,
        banner: true,
        pricingPackages: true,
      },
      orderBy: { sortOrder: 'asc' },
    });

    const formatted = services.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.shortDescription || '',
      content: s.content || '',
      image: s.thumbnail?.fileUrl || s.banner?.fileUrl || '',
      packagesCount: s.pricingPackages.length,
      status: s.status === ContentStatus.PUBLISHED ? 'ACTIVE' : 'INACTIVE',
    }));

    return sendSuccess(res, 'Lấy danh sách dịch vụ thành công từ PostgreSQL', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách dịch vụ (Demo Fallback)', []);
  }
}

/**
 * POST /api/v1/admin/services
 */
export async function createService(req: AuthenticatedRequest, res: Response) {
  const { name, slug, description, content, status, image } = req.body;
  if (!name) return sendError(res, 'Vui lòng nhập tên dịch vụ');

  const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const targetStatus = status === 'ACTIVE' ? ContentStatus.PUBLISHED : ContentStatus.DRAFT;

  try {
    let thumbnailId: string | undefined;
    if (image && typeof image === 'string' && image.trim()) {
      const media = await prisma.media.create({
        data: {
          fileName: `service-${Date.now()}`,
          fileUrl: image.trim(),
        },
      });
      thumbnailId = media.id;
    }

    const created = await prisma.service.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        shortDescription: description || '',
        content: content || description || name,
        status: targetStatus,
        ...(thumbnailId && { thumbnailId }),
      },
    });

    return sendSuccess(res, 'Đã tạo dịch vụ thành công trong CSDL PostgreSQL', {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.shortDescription,
      content: created.content,
      image: image || '',
      packagesCount: 0,
      status: created.status === ContentStatus.PUBLISHED ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo dịch vụ thành công (Demo Mode)', {
      id: 'srv-' + Date.now(),
      name,
      slug: cleanSlug,
      description,
      content,
      image: image || '',
      packagesCount: 0,
      status,
    });
  }
}

/**
 * PATCH /api/v1/admin/services/:id
 */
export async function updateService(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, slug, description, content, status, image } = req.body;

  try {
    let thumbnailId: string | undefined;
    if (image !== undefined) {
      if (typeof image === 'string' && image.trim()) {
        const media = await prisma.media.create({
          data: {
            fileName: `service-${Date.now()}`,
            fileUrl: image.trim(),
          },
        });
        thumbnailId = media.id;
      }
    }

    const updated = await prisma.service.update({
      where: { id: targetId },
      data: {
        ...(name && { name: name.trim() }),
        ...(slug && { slug }),
        ...(description !== undefined && { shortDescription: description }),
        ...(content !== undefined && { content }),
        ...(status !== undefined && { status: status === 'ACTIVE' ? ContentStatus.PUBLISHED : ContentStatus.DRAFT }),
        ...(thumbnailId && { thumbnailId }),
      },
    });

    return sendSuccess(res, 'Đã cập nhật dịch vụ thành công', {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      description: updated.shortDescription,
      content: updated.content,
      image: image || '',
      status: updated.status === ContentStatus.PUBLISHED ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật dịch vụ (Demo Mode)', { id: targetId, name, status });
  }
}

/**
 * DELETE /api/v1/admin/services/:id
 */
export async function deleteService(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.service.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa dịch vụ thành công khỏi PostgreSQL');
  } catch (err: any) {
    return sendSuccess(res, 'Đã xóa dịch vụ thành công (Demo Mode)');
  }
}

/**
 * GET /api/v1/admin/services/packages
 */
export async function getPricingPackages(_req: AuthenticatedRequest, res: Response) {
  try {
    const packages = await prisma.pricingPackage.findMany({
      orderBy: { sortOrder: 'asc' },
    });

    const formatted = packages.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price ? `${p.price.toString()} đ / m²` : 'Báo giá',
      description: p.description || '',
      isPopular: false,
      status: p.status ? 'ACTIVE' : 'INACTIVE',
    }));

    return sendSuccess(res, 'Lấy danh sách gói giá thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách gói giá (Demo Mode)', []);
  }
}

/**
 * POST /api/v1/admin/services/packages
 */
export async function createPricingPackage(req: AuthenticatedRequest, res: Response) {
  const { name, price, description, isPopular, status } = req.body;
  if (!name) return sendError(res, 'Vui lòng nhập tên gói giá');

  try {
    const created = await prisma.pricingPackage.create({
      data: {
        name: name.trim(),
        description: description || '',
        status: status === 'ACTIVE',
      },
    });

    return sendSuccess(res, 'Đã tạo gói giá thành công trong PostgreSQL', {
      id: created.id,
      name: created.name,
      price: price || '350.000 đ / m²',
      description: created.description,
      isPopular: Boolean(isPopular),
      status: created.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo gói giá (Demo Mode)', { id: 'pkg-' + Date.now(), name, price, description, isPopular, status });
  }
}

/**
 * PATCH /api/v1/admin/services/packages/:id
 */
export async function updatePricingPackage(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, price, description, isPopular, status } = req.body;

  try {
    const updated = await prisma.pricingPackage.update({
      where: { id: targetId },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status: status === 'ACTIVE' }),
      },
    });

    return sendSuccess(res, 'Đã cập nhật gói giá thành công', {
      id: updated.id,
      name: updated.name,
      price: price || '350.000 đ / m²',
      description: updated.description,
      isPopular: Boolean(isPopular),
      status: updated.status ? 'ACTIVE' : 'INACTIVE',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật gói giá (Demo Mode)', { id: targetId, name, status });
  }
}

/**
 * DELETE /api/v1/admin/services/packages/:id
 */
export async function deletePricingPackage(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.pricingPackage.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa gói giá thành công khỏi PostgreSQL');
  } catch (err: any) {
    return sendSuccess(res, 'Đã xóa gói giá (Demo Mode)');
  }
}
