export const fetchOrders = async (accessToken: string) => {
  const response = await fetch('https://benestjs-production.up.railway.app/order/all', {
    method: 'GET',
    headers: {
      'accept': '*/*',
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to fetch orders');
  }

  const data = await response.json();
  return data;
};
