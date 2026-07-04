import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchSalesOrders } from '../redux/slices/salesOrdersSlice';

function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: orders, status } = useSelector((state) => state.salesOrders);

  useEffect(() => {
    dispatch(fetchSalesOrders());
  }, [dispatch]);

  const handleRowDoubleClick = (orderId) => {
    navigate(`/sales-order/${orderId}`);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Home</h1>
          <button
            onClick={() => navigate('/sales-order')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            + Add New
          </button>
        </div>

        {status === 'loading' && <p>Loading...</p>}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-200 text-left text-sm">
                <th className="p-2 border">Order ID</th>
                <th className="p-2 border">Customer</th>
                <th className="p-2 border">Invoice No</th>
                <th className="p-2 border">Invoice Date</th>
                <th className="p-2 border">Total Excl</th>
                <th className="p-2 border">Total Tax</th>
                <th className="p-2 border">Total Incl</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-4 text-center text-gray-500">
                    No orders yet. Click "Add New" to create one.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.salesOrderId}
                    onDoubleClick={() => handleRowDoubleClick(order.salesOrderId)}
                    className="hover:bg-gray-50 cursor-pointer text-sm"
                  >
                    <td className="p-2 border">{order.salesOrderId}</td>
                    <td className="p-2 border">{order.customerName}</td>
                    <td className="p-2 border">{order.invoiceNo}</td>
                    <td className="p-2 border">
                      {order.invoiceDate ? new Date(order.invoiceDate).toLocaleDateString() : ''}
                    </td>
                    <td className="p-2 border">{order.totalExcl?.toFixed(2)}</td>
                    <td className="p-2 border">{order.totalTax?.toFixed(2)}</td>
                    <td className="p-2 border">{order.totalIncl?.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Home;