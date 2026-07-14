import { BrowserRouter, Route, Routes } from "react-router";

function AppRoutes () {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/session" element={<div>Session</div>} />
      </Routes>
    </BrowserRouter>
  )
}

function App () {
	return <AppRoutes />;
};

export default App;
