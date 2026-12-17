import { BrowserRouter, Route, Routes } from 'react-router'
import './App.css'
import Register from './components/auth/Register'

function App() {

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Register />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App

