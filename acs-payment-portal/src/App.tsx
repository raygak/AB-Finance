import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import InvoiceDetail from './pages/InvoiceDetail';
import Payments from './pages/Payments';
import SubmitPayment from './pages/SubmitPayment';
import BankAccounts from './pages/BankAccounts';
import EPayment from './pages/EPayment';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="invoices/:id" element={<InvoiceDetail />} />
          <Route path="payments" element={<Payments />} />
          <Route path="submit-payment" element={<SubmitPayment />} />
          <Route path="bank-accounts" element={<BankAccounts />} />
          <Route path="e-payment" element={<EPayment />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
