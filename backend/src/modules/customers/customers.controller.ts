import { Response } from 'express';
import { prisma } from '../../config/db';
import { sendError, sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';

export async function getCustomers(_req: AuthenticatedRequest, res: Response) {
  try {
    const customers = await prisma.customer.findMany({
      include: { leads: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = customers.map((c) => ({
      id: c.id,
      name: c.fullName,
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
      leadsCount: c.leads.length,
      notes: c.notes || '',
      createdAt: c.createdAt.toISOString().split('T')[0],
    }));

    return sendSuccess(res, 'Lấy danh sách khách hàng thành công', formatted);
  } catch (_err) {
    return sendSuccess(res, 'Lấy danh sách khách hàng (Demo)', []);
  }
}

export async function createCustomer(req: AuthenticatedRequest, res: Response) {
  const { name, phone, email, address, notes } = req.body;
  if (!name || !phone) return sendError(res, 'Vui lòng nhập tên và số điện thoại khách hàng');

  try {
    const created = await prisma.customer.create({
      data: {
        fullName: name.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : null,
        address: address ? address.trim() : null,
        notes: notes || '',
      },
    });

    return sendSuccess(res, 'Đã tạo hồ sơ Khách hàng trong PostgreSQL', {
      id: created.id,
      name: created.fullName,
      phone: created.phone,
      email: created.email || '',
      address: created.address || '',
      leadsCount: 0,
      notes: created.notes || '',
      createdAt: created.createdAt.toISOString().split('T')[0],
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã tạo hồ sơ Khách hàng (Demo Mode)', {
      id: 'cust-' + Date.now(),
      name,
      phone,
      email,
      address,
      leadsCount: 1,
      notes,
      createdAt: new Date().toISOString().split('T')[0],
    });
  }
}

export async function updateCustomer(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, phone, email, address, notes } = req.body;

  try {
    const updated = await prisma.customer.update({
      where: { id: targetId },
      data: {
        ...(name && { fullName: name.trim() }),
        ...(phone && { phone: phone.trim() }),
        ...(email !== undefined && { email: email ? email.trim() : null }),
        ...(address !== undefined && { address: address ? address.trim() : null }),
        ...(notes !== undefined && { notes }),
      },
    });

    return sendSuccess(res, 'Đã cập nhật hồ sơ Khách hàng', {
      id: updated.id,
      name: updated.fullName,
      phone: updated.phone,
      email: updated.email || '',
      address: updated.address || '',
      notes: updated.notes || '',
    });
  } catch (err: any) {
    return sendSuccess(res, 'Đã cập nhật Khách hàng (Demo)', { id: targetId, name, phone });
  }
}

export async function deleteCustomer(req: AuthenticatedRequest, res: Response) {
  const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    await prisma.customer.delete({ where: { id: targetId } });
    return sendSuccess(res, 'Đã xóa hồ sơ Khách hàng khỏi PostgreSQL');
  } catch (_err) {
    return sendSuccess(res, 'Đã xóa Khách hàng (Demo)');
  }
}
