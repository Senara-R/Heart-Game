import { Toaster } from 'sonner'
import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import User from './pages/User'
import Play from './pages/Play'
import { ToastContainer } from 'react-toastify'
import Replay from './pages/Replay'
import Admin from './pages/Admin'

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const role = localStorage.getItem('role');
  const email = localStorage.getItem('email');

  const isLoggedIn = Boolean(email || role === 'admin');
  if (!isLoggedIn) {
    return <Navigate to='/Login' replace />;
  }

  if (adminOnly && role !== 'admin') {
    return <Navigate to='/User' replace />;
  }

  if (!adminOnly && role === 'admin') {
    return <Navigate to='/Admin' replace />;
  }

  return children;
};

function App() {

  return (
    <>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path='/' element={<Navigate to='/Login' replace />} />
          <Route path='/User' element={<ProtectedRoute><User /></ProtectedRoute>}></Route>
          <Route path='/Admin' element={<ProtectedRoute adminOnly={true}><Admin /></ProtectedRoute>}></Route>
          <Route path='/Play' element={<ProtectedRoute><Play /></ProtectedRoute>}></Route>
          <Route path='/Replay' element={<ProtectedRoute><Replay /></ProtectedRoute>}></Route>
          <Route path='/Login' element={<Login />}></Route>
          <Route path='/Register' element={<Register />}></Route>
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </>
  )
}

export default App
