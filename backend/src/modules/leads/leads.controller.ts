import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import { sendError, sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { LeadStatus } from '@prisma/client';

// Guest Submit Form
export async function submitLead(req: Request, res: Response) {
  const { fullName, phone, email, propertyType, area, budgetMin, budgetMax, message, serviceInterested } = req.body;

  if (!fullName || !phone) {
    return sendError(res, 'Họ tên và Số điện thoại là thông tin bắt buộc.');
  }

  // Validate phone format (Vietnamese phone number: 10-11 digits starting with 0)
  const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
  if (!phoneRegex.test(phone.trim())) {
    return sendError(res, 'Số điện thoại không đúng định dạng Việt Nam (Ví dụ: 0912345678).', [
      { field: 'phone', message: 'Số điện thoại phải gồm 10 chữ số hợp lệ.' },
    ]);
  }

  try {
    const lead = await prisma.lead.create({
      data: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : null,
        propertyType: propertyType || null,
        area: area ? parseFloat(area) : null,
        budgetMin: budgetMin ? parseFloat(budgetMin) : null,
        budgetMax: budgetMax ? parseFloat(budgetMax) : null,
        message: message || null,
        status: LeadStatus.NEW,
      },
    });

    return sendSuccess(res, 'Gửi yêu cầu tư vấn thành công! Chúng tôi sẽ liên hệ trong thời gian sớm nhất.', lead, 201);
  } catch (error: any) {
    return sendError(res, 'Không thể gửi yêu cầu tư vấn: ' + error.message, [], 500);
  }
}

// Admin List Leads
export async function getAdminLeads(req: AuthenticatedRequest, res: Response) {
  const { status, search, page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const whereClause: any = {};

  if (status && Object.values(LeadStatus).includes(status as LeadStatus)) {
    whereClause.status = status as LeadStatus;
  }

  if (search) {
    const searchTerm = (search as string).trim();
    whereClause.OR = [
      { fullName: { contains: searchTerm, mode: 'insensitive' } },
      { phone: { contains: searchTerm } },
      { email: { contains: searchTerm, mode: 'insensitive' } },
    ];
  }

  try {
    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
        include: {
          notes: {
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { id: true, fullName: true } } },
          },
        },
      }),
      prisma.lead.count({ where: whereClause }),
    ]);

    return sendSuccess(res, 'Lấy danh sách Yêu cầu tư vấn thành công', leads, 200, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error: any) {
    return sendError(res, 'Lỗi lấy danh sách leads: ' + error.message, [], 500);
  }
}

// Admin Update Status
export async function updateLeadStatus(req: AuthenticatedRequest, res: Response) {
  const id = req.params.id as string;
  const { status } = req.body;

  if (!status || !Object.values(LeadStatus).includes(status as LeadStatus)) {
    return sendError(
      res,
      'Trạng thái không hợp lệ. Chỉ chấp nhận các trạng thái: NEW, CONTACTED, CONSULTING, QUOTED, COMPLETED, REJECTED.'
    );
  }

  try {
    const updatedLead = await prisma.lead.update({
      where: { id },
      data: { status: status as LeadStatus },
    });

    return sendSuccess(res, 'Cập nhật trạng thái Yêu cầu tư vấn thành công', updatedLead);
  } catch (error: any) {
    return sendError(res, 'Không tìm thấy Lead hoặc lỗi cập nhật', [], 404);
  }
}

// Admin Add Note
export async function addLeadNote(req: AuthenticatedRequest, res: Response) {
  const id = req.params.id as string;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return sendError(res, 'Nội dung ghi chú không được để trống.');
  }

  try {
    const note = await prisma.leadNote.create({
      data: {
        leadId: id,
        userId: req.user?.id || null,
        content: content.trim(),
      },
      include: {
        user: { select: { id: true, fullName: true } },
      },
    });

    return sendSuccess(res, 'Thêm ghi chú thành công', note, 201);
  } catch (error: any) {
    return sendError(res, 'Lỗi thêm ghi chú: ' + error.message, [], 500);
  }
}
