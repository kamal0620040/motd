import { BrowserRouter, Route, Routes } from "react-router";
import Session from "@/pages/session";

function AppRoutes () {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/session" element={<Session />} />
      </Routes>
    </BrowserRouter>
  )
}

function App () {
	return <AppRoutes />;
};

export default App;
