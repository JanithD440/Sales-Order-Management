import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchClients } from '../redux/slices/clientsSlice';
import { fetchItems } from '../redux/slices/itemsSlice';
import {
  fetchSalesOrderById,
  createSalesOrder,
  updateSalesOrder,
  clearCurrentOrder,
} from '../redux/slices/salesOrdersSlice';

function SalesOrderForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams(); // present only in edit mode

  const { list: clients } = useSelector((state) => state.clients);
  const { list: items } = useSelector((state) => state.items);
  const { currentOrder } = useSelector((state) => state.salesOrders);

  const [clientId, setClientId] = useState('');
  const [address, setAddress] = useState({
    address1: '', address2: '', address3: '', city: '', state: '', postCode: ''
  });
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [lines, setLines] = useState([
    { itemId: '', note: '', quantity: 0, price: 0, taxRate: 0, exclAmount: 0, taxAmount: 0, inclAmount: 0 }
  ]);

  // Load dropdown data
  useEffect(() => {
    dispatch(fetchClients());
    dispatch(fetchItems());
  }, [dispatch]);

  // Load existing order if editing
  useEffect(() => {
    if (id) {
      dispatch(fetchSalesOrderById(id));
    } else {
      dispatch(clearCurrentOrder());
    }
  }, [id, dispatch]);

  // Populate form when editing
  useEffect(() => {
    if (id && currentOrder) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setClientId(currentOrder.clientId);
      setAddress({
        address1: currentOrder.address1 || '',
        address2: currentOrder.address2 || '',
        address3: currentOrder.address3 || '',
        city: currentOrder.city || '',
        state: currentOrder.state || '',
        postCode: currentOrder.postCode || '',
      });
      setInvoiceNo(currentOrder.invoiceNo || '');
      setInvoiceDate(currentOrder.invoiceDate ? currentOrder.invoiceDate.split('T')[0] : '');
      setReferenceNo(currentOrder.referenceNo || '');
      setLines(
        currentOrder.lines?.length > 0
          ? currentOrder.lines.map(l => ({
              itemId: l.itemId,
              note: l.note || '',
              quantity: l.quantity,
              price: l.price,
              taxRate: l.taxRate,
              exclAmount: l.exclAmount,
              taxAmount: l.taxAmount,
              inclAmount: l.inclAmount,
            }))
          : [{ itemId: '', note: '', quantity: 0, price: 0, taxRate: 0, exclAmount: 0, taxAmount: 0, inclAmount: 0 }]
      );
    }
  }, [id, currentOrder]);

  // When customer selected, auto-fill address
  const handleClientChange = (e) => {
    const selectedId = e.target.value;
    setClientId(selectedId);
    const client = clients.find((c) => c.clientId === parseInt(selectedId));
    if (client) {
      setAddress({
        address1: client.address1 || '',
        address2: client.address2 || '',
        address3: client.address3 || '',
        city: client.city || '',
        state: client.state || '',
        postCode: client.postCode || '',
      });
    }
  };

  // Recalculate a line's amounts
  const recalcLine = (line) => {
    const qty = parseFloat(line.quantity) || 0;
    const price = parseFloat(line.price) || 0;
    const taxRate = parseFloat(line.taxRate) || 0;
    const exclAmount = qty * price;
    const taxAmount = (exclAmount * taxRate) / 100;
    const inclAmount = exclAmount + taxAmount;
    return { ...line, exclAmount, taxAmount, inclAmount };
  };

  const handleLineChange = (index, field, value) => {
    const newLines = [...lines];
    let line = { ...newLines[index], [field]: value };

    // If item selected, auto-fill price
    if (field === 'itemId') {
      const selectedItem = items.find((i) => i.itemId === parseInt(value));
      if (selectedItem) {
        line.price = selectedItem.price;
      }
    }

    line = recalcLine(line);
    newLines[index] = line;
    setLines(newLines);
  };

  const addLine = () => {
    setLines([...lines, { itemId: '', note: '', quantity: 0, price: 0, taxRate: 0, exclAmount: 0, taxAmount: 0, inclAmount: 0 }]);
  };

  const removeLine = (index) => {
    if (lines.length === 1) return; // keep at least one row
    setLines(lines.filter((_, i) => i !== index));
  };

  // Grand totals
  const totalExcl = lines.reduce((sum, l) => sum + (l.exclAmount || 0), 0);
  const totalTax = lines.reduce((sum, l) => sum + (l.taxAmount || 0), 0);
  const totalIncl = lines.reduce((sum, l) => sum + (l.inclAmount || 0), 0);

  const handleSave = async () => {
    if (!clientId) {
      alert('කරුණාකර Customer කෙනෙක් තෝරන්න');
      return;
    }

    const orderData = {
      clientId: parseInt(clientId),
      invoiceNo,
      invoiceDate: invoiceDate || null,
      referenceNo,
      totalExcl,
      totalTax,
      totalIncl,
      lines: lines
        .filter((l) => l.itemId) // ignore empty rows
        .map((l) => ({
          itemId: parseInt(l.itemId),
          note: l.note,
          quantity: parseFloat(l.quantity) || 0,
          price: parseFloat(l.price) || 0,
          taxRate: parseFloat(l.taxRate) || 0,
          exclAmount: l.exclAmount,
          taxAmount: l.taxAmount,
          inclAmount: l.inclAmount,
        })),
    };

    try {
      if (id) {
        await dispatch(updateSalesOrder({ id, orderData })).unwrap();
      } else {
        await dispatch(createSalesOrder(orderData)).unwrap();
      }
      navigate('/');
    } catch (err) {
      alert('Save කරන්න බැරි උනා: ' + err.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Helper to get item code/description for print view (dropdowns don't print well)
  const getItemCode = (itemId) => items.find((i) => i.itemId === parseInt(itemId))?.itemCode || '';
  const getItemDescription = (itemId) => items.find((i) => i.itemId === parseInt(itemId))?.description || '';
  const getCustomerName = () => clients.find((c) => c.clientId === parseInt(clientId))?.customerName || '';

  return (
    <div className="min-h-screen bg-gray-100 p-6 print:bg-white print:p-0">
      {/* Print-only styles */}
      <style>{`
        @media print {
          @page { margin: 1.5cm; }
          body * { visibility: hidden; }
          #printable-area, #printable-area * { visibility: visible; }
          #printable-area { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>

      <div id="printable-area" className="max-w-6xl mx-auto bg-white rounded-lg shadow p-6 print:shadow-none print:rounded-none">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Sales Order</h1>
          <div className="flex gap-2 print:hidden">
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Save Order
            </button>
            <button
              onClick={handlePrint}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            >
              Print
            </button>
            <button
              onClick={() => navigate('/')}
              className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
            >
              Back
            </button>
          </div>
        </div>

        {/* Customer + Invoice Info */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium">Customer Name</label>
            <select
              value={clientId}
              onChange={handleClientChange}
              className="w-full border border-gray-300 rounded px-3 py-2 print:hidden"
            >
              <option value="">-- Select Customer --</option>
              {clients.map((c) => (
                <option key={c.clientId} value={c.clientId}>{c.customerName}</option>
              ))}
            </select>
            {/* Print-only plain text version of customer name */}
            <p className="hidden print:block font-semibold">{getCustomerName()}</p>

            <label className="block text-sm font-medium">Address 1</label>
            <input type="text" value={address.address1} readOnly
              className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 print:border-none print:bg-white print:px-0" />

            <label className="block text-sm font-medium">Address 2</label>
            <input type="text" value={address.address2} readOnly
              className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 print:border-none print:bg-white print:px-0" />

            <label className="block text-sm font-medium">Address 3</label>
            <input type="text" value={address.address3} readOnly
              className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 print:border-none print:bg-white print:px-0" />

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-sm font-medium">City</label>
                <input type="text" value={address.city} readOnly
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 print:border-none print:bg-white print:px-0" />
              </div>
              <div>
                <label className="block text-sm font-medium">State</label>
                <input type="text" value={address.state} readOnly
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 print:border-none print:bg-white print:px-0" />
              </div>
              <div>
                <label className="block text-sm font-medium">Post Code</label>
                <input type="text" value={address.postCode} readOnly
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 print:border-none print:bg-white print:px-0" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Invoice No.</label>
            <input type="text" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 print:border-none print:px-0" />

            <label className="block text-sm font-medium">Invoice Date</label>
            <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 print:border-none print:px-0" />

            <label className="block text-sm font-medium">Reference No.</label>
            <input type="text" value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 print:border-none print:px-0" />
          </div>
        </div>

        {/* Item Lines Table - editable version (hidden when printing) */}
        <div className="overflow-x-auto mb-4 print:hidden">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="p-2 border">Item Code</th>
                <th className="p-2 border">Description</th>
                <th className="p-2 border">Note</th>
                <th className="p-2 border">Quantity</th>
                <th className="p-2 border">Price</th>
                <th className="p-2 border">Tax %</th>
                <th className="p-2 border">Excl Amount</th>
                <th className="p-2 border">Tax Amount</th>
                <th className="p-2 border">Incl Amount</th>
                <th className="p-2 border"></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={index}>
                  <td className="p-1 border">
                    <select
                      value={line.itemId}
                      onChange={(e) => handleLineChange(index, 'itemId', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="">--</option>
                      {items.map((i) => (
                        <option key={i.itemId} value={i.itemId}>{i.itemCode}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-1 border">
                    <select
                      value={line.itemId}
                      onChange={(e) => handleLineChange(index, 'itemId', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="">--</option>
                      {items.map((i) => (
                        <option key={i.itemId} value={i.itemId}>{i.description}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-1 border">
                    <input type="text" value={line.note}
                      onChange={(e) => handleLineChange(index, 'note', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1" />
                  </td>
                  <td className="p-1 border">
                    <input type="number" value={line.quantity}
                      onChange={(e) => handleLineChange(index, 'quantity', e.target.value)}
                      className="w-20 border border-gray-300 rounded px-2 py-1" />
                  </td>
                  <td className="p-1 border">
                    <input type="number" value={line.price}
                      onChange={(e) => handleLineChange(index, 'price', e.target.value)}
                      className="w-24 border border-gray-300 rounded px-2 py-1" />
                  </td>
                  <td className="p-1 border">
                    <input type="number" value={line.taxRate}
                      onChange={(e) => handleLineChange(index, 'taxRate', e.target.value)}
                      className="w-16 border border-gray-300 rounded px-2 py-1" />
                  </td>
                  <td className="p-1 border text-right">{line.exclAmount.toFixed(2)}</td>
                  <td className="p-1 border text-right">{line.taxAmount.toFixed(2)}</td>
                  <td className="p-1 border text-right">{line.inclAmount.toFixed(2)}</td>
                  <td className="p-1 border text-center">
                    <button onClick={() => removeLine(index)} className="text-red-600 hover:text-red-800">✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Item Lines Table - print-only clean version (no dropdowns/buttons) */}
        <table className="hidden print:table w-full border-collapse text-sm mb-4">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th className="p-2 border">Item Code</th>
              <th className="p-2 border">Description</th>
              <th className="p-2 border">Note</th>
              <th className="p-2 border">Quantity</th>
              <th className="p-2 border">Price</th>
              <th className="p-2 border">Tax %</th>
              <th className="p-2 border">Excl Amount</th>
              <th className="p-2 border">Tax Amount</th>
              <th className="p-2 border">Incl Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.filter((l) => l.itemId).map((line, index) => (
              <tr key={index}>
                <td className="p-2 border">{getItemCode(line.itemId)}</td>
                <td className="p-2 border">{getItemDescription(line.itemId)}</td>
                <td className="p-2 border">{line.note}</td>
                <td className="p-2 border">{line.quantity}</td>
                <td className="p-2 border">{line.price}</td>
                <td className="p-2 border">{line.taxRate}</td>
                <td className="p-2 border text-right">{line.exclAmount.toFixed(2)}</td>
                <td className="p-2 border text-right">{line.taxAmount.toFixed(2)}</td>
                <td className="p-2 border text-right">{line.inclAmount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <button onClick={addLine} className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 mb-6 print:hidden">
          + Add Item
        </button>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Total Excl:</span>
              <span>{totalExcl.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Total Tax:</span>
              <span>{totalTax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-1">
              <span>Total Incl:</span>
              <span>{totalIncl.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SalesOrderForm;