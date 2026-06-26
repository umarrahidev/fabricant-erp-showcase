// client/src/pages/admin/Dashboard.tsx
import { Heading } from "@/components/ui/heading";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { shopsApi } from "@/services/api/shops";
import { usersApi } from "@/services/api/users";
import { useEffect, useState } from "react";
import { Users, Loader2, RefreshCw, Store } from "lucide-react";
import { motion } from "framer-motion";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ shops: 0, staff: 0 });
  const [loading, setLoading] = useState(true);

  // 🟢 Fetch dashboard stats
  useEffect(() => {
    fetchStats();
  }, []);

  // 🟢 Fetch stats
  const fetchStats = async () => {
    setLoading(true);
    try {
      const [shops, staff] = await Promise.all([
        shopsApi.getShops(),
        usersApi.getUsers()
      ]);
      setStats({
        shops: shops?.length || 0,
        staff: staff?.length || 0
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Loading Overview...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">
              Admin Overview
            </Heading>
            <p className="text-slate-600">Track total shops and staff across the system.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={fetchStats}
              disabled={loading}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Refresh
            </Button>
          </div>
        </div>

        {/* KPI Cards Row */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
          
          <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Total Shops
                <Store className="h-4 w-4 text-blue-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {stats.shops}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Total Staff
                <Users className="h-4 w-4 text-purple-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {stats.staff}
              </p>
            </CardContent>
          </Card>

        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
