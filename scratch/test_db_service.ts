import jwt from 'jsonwebtoken';

async function testCreateService() {
  const secret = 'super-secret-interior-design-key-2026';
  const token = jwt.sign({ id: 'test-admin-id', email: 'admin@interior.com' }, secret, { expiresIn: '1h' });

  console.log('Sending request to Backend API...');
  const res = await fetch('http://localhost:5000/api/v1/admin/services', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: 'Thiết Kế Nội Thất Penthouse ' + Date.now(),
      slug: 'thiet-ke-penthouse-' + Date.now(),
      description: 'Lưu trực tiếp vào CSDL PostgreSQL',
      status: 'ACTIVE',
    }),
  });

  const data = await res.json();
  console.log('Backend API Response:', JSON.stringify(data, null, 2));
}

testCreateService();
