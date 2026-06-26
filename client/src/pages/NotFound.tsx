// client\src\pages/NotFound.tsx
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center space-y-6">
      <h1 className="text-6xl font-bold text-slate-800">404</h1>
      <p className="text-xl text-slate-600">Oops! Page not found.</p>
      <Button onClick={() => navigate("/")}>Go to Dashboard</Button>
    </div>
  );
};

export default NotFound;