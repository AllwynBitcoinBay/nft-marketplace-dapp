import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CreateNFTPage from './pages/CreateNFTPage';
import MyNFTsPage from './pages/MyNFTsPage';
import CreatorDashboardPage from './pages/CreatorDashboardPage';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateNFTPage />} />
          <Route path="/my-nfts" element={<MyNFTsPage />} />
          <Route path="/dashboard" element={<CreatorDashboardPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
