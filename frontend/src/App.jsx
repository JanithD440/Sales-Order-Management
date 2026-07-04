import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SalesOrderForm from './pages/SalesOrderForm';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sales-order" element={<SalesOrderForm />} />
        <Route path="/sales-order/:id" element={<SalesOrderForm />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;