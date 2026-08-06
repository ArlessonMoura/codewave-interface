import { Route, Routes } from "react-router";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import RootLayout from "./pages/RootLayout";

function App() {
  return (    
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<></>} />
        <Route path="/home" element={<Home />} />
        <Route path="*" element={<NotFound />} />        
      </Route>
    </Routes>         
  );
}

export default App;