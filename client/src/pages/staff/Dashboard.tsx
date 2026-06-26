// client/src/pages/staff/Dashboard.tsx
import { Heading } from "@/components/ui/heading";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { dashboardApi } from "@/services/api/dashboard";
import { useEffect, useState } from "react";
import {
  Users,
  Loader2,
  RefreshCw,
  Box,
  Receipt,
  ShoppingCart,
  DollarSign,
  Clock,
  TrendingUp,
  PieChart as PieChartIcon,
  Activity,
  Award
} from "lucide-react";
import { motion } from "framer-motion";
import { LineChart,  PieChart } from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const StaffDashboard = () => {
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any>(null);
  const [expenseBreakdown, setExpenseBreakdown] = useState<any[]>([]);
  const [topItems, setTopItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  // 🟢 Fetch all dashboard data
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, analyticsRes, activityRes, expenseRes, itemsRes] = await Promise.all([
        dashboardApi.getDashboardSummary(),
        dashboardApi.getMonthlyAnalytics(),
        dashboardApi.getRecentActivity(),
        dashboardApi.getExpenseBreakdown(),
        dashboardApi.getTopItems()
      ]);

      setDashboardStats(statsRes.data);
      setRecentActivity(activityRes.data);
      setExpenseBreakdown(expenseRes.data || []);
      setTopItems(itemsRes.data || []);


      // console.log("statsRes.data", statsRes.data);
      // console.log("analyticsRes.data", analyticsRes.data);
      // console.log("activityRes.data", activityRes.data);
      // console.log("expenseRes.data", expenseRes.data);
      // console.log("itemsRes.data", itemsRes.data);

      // Transform analytics data for the chart
      if (analyticsRes.data) {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const transformedAnalytics = months.map((month, index) => {
          const monthNum = index + 1;
          const salesData = analyticsRes.data.sales.find((s: any) => parseInt(s.month) === monthNum);
          const expenseData = analyticsRes.data.expenses.find((e: any) => parseInt(e.month) === monthNum);

          return {
            index: month,
            Sales: parseFloat(salesData?.total_sales || 0),
            Expenses: parseFloat(expenseData?.total_expenses || 0)
          };
        });
        setAnalytics(transformedAnalytics);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };



  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Loading Dashboard...</p>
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
      <div className="space-y-8 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">
              Staff Overview
            </Heading>
            <p className="text-slate-600">Track shop workload and metrics.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={fetchAllData}
              disabled={loading}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* KPI Cards Row */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Total Revenue
                <div className="flex items-center rounded-full p-2 bg-green-500/10">
                  <DollarSign className="h-4 w-4 text-green-500" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                PKR {dashboardStats?.totalRevenue?.toLocaleString() || '0'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Total Expenses
                <div className="flex items-center rounded-full p-2 bg-red-500/10">
                  <Receipt className="h-4 w-4 text-red-500" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                PKR {dashboardStats?.totalExpenses?.toLocaleString() || '0'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Net Profit
                <div className="flex items-center rounded-full p-2 bg-blue-500/10">
                  <DollarSign className="h-4 w-4 text-blue-500" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${Number(dashboardStats?.netProfit) < 0 ? 'text-red-500' : 'text-slate-900'}`}>
                PKR {dashboardStats?.netProfit?.toLocaleString() || '0'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-indigo-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Total Orders
                <div className="flex items-center rounded-full p-2 bg-indigo-500/10">
                  <ShoppingCart className="h-4 w-4 text-indigo-500" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {dashboardStats?.totalOrders || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Pending Orders
                <div className="flex items-center rounded-full p-2 bg-amber-500/10">
                  <Clock className="h-4 w-4 text-amber-500" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {dashboardStats?.pendingOrders || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Total Customers
                <div className="flex items-center rounded-full p-2 bg-purple-500/10">
                  <Users className="h-4 w-4 text-purple-500" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {dashboardStats?.totalCustomers || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-teal-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Total Items
                <div className="flex items-center rounded-full p-2 bg-teal-500/10">
                  <Box className="h-4 w-4 text-teal-500" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {dashboardStats?.totalProducts || 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Analytics Chart - Line chart is perfect for trends */}
          <Card className="lg:col-span-2 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Revenue vs Expenses
              </CardTitle>
              <CardDescription>Monthly trend comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <LineChart
                data={analytics}
                index="index"
                categories={["Sales", "Expenses"]}
                colors={["rgb(59, 130, 246)", "rgb(239, 68, 68)"]}
                valueFormatter={(number) => `PKR ${number.toLocaleString()}`}
                showLegend={true}
                showGrid={true}
                showTooltip={true}
                className="mt-4"
              />
            </CardContent>
          </Card>

          {/* Expense Breakdown - Donut chart shows proportion better */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <PieChartIcon className="h-5 w-5 text-primary" />
                Expense Categories
              </CardTitle>
              <CardDescription>Distribution by category</CardDescription>
            </CardHeader>
            <CardContent>
              <PieChart
                data={expenseBreakdown.map(item => ({
                  name: item.category || "Uncategorized",
                  value: parseFloat(item.total_amount)
                }))}
                innerRadius={50}  // Makes it a donut chart
                outerRadius={90}
                colors={[
                  "rgb(139, 92, 246)",   // violet
                  "rgb(59, 130, 246)",   // blue
                  "rgb(16, 185, 129)",   // green
                  "rgb(245, 158, 11)",   // amber
                  "rgb(239, 68, 68)",    // red
                  "rgb(236, 72, 153)",   // pink
                ]}
                valueFormatter={(number) => `PKR ${number.toLocaleString()}`}
                showLegend={true}
                showTooltip={true}
                className="mt-4"
              />
            </CardContent>
          </Card>
        </div>

        {/* Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Recent Orders
              </CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">View All</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentActivity?.recentOrders?.length > 0 ? (
                    recentActivity.recentOrders.map((order: any) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.order_number}</TableCell>
                        <TableCell>{order.Customer?.name || "-"}</TableCell>
                        <TableCell>PKR {parseFloat(order.total_amount).toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={
                            order.status === 'delivered' ? 'success' :
                              order.status === 'pending' ? 'secondary' : 'outline'
                          }>
                            {order.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4 text-slate-500">
                        No recent orders
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Top Items */}
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                Top Selling Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead className="text-center">Orders</TableHead>
                    <TableHead className="text-right">Total Sold</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topItems.length > 0 ? (
                    topItems.map((item: any, idx: number) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{item.Item?.name || "Unknown Item"}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline">{item.order_count}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {item.total_quantity || "-"} {item.Item?.unit || ""}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-4 text-slate-500">
                        No item data available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
};

export default StaffDashboard;
