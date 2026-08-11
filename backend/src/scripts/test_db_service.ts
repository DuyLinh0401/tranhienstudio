import jwt from 'jsonwebtoken';

async function testWithNewCryptoKey() {
  const secret = process.env.JWT_SECRET || '7b02b5e398b4ebc31251c155df2c1a8eb06aad9ff2e4fb7f2e555d330bc2ce31f589b868295e17125493ad3e15bac6275f61ab7c86ceb6cb7883d16a7e08ab73';
  const token = jwt.sign({ id: 'test-admin-id', email: 'admin@interior.com' }, secret, { expiresIn: '1h' });

  console.log('Testing API with 64-byte Crypto Random JWT Secret...');
  const res = await fetch('http://localhost:5000/api/v1/admin/services', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();
  console.log('API Response Status:', res.status);
  console.log('API Response Data:', JSON.stringify(data, null, 2));
}

testWithNewCryptoKey();
