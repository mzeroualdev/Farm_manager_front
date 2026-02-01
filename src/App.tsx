import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Cows } from './pages/Cows';
import { Milking } from './pages/Milking';
import { Nutrition } from './pages/Nutrition';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="cows" element={<Cows />} />
          <Route path="milking" element={<Milking />} />
          <Route path="nutrition" element={<Nutrition />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
