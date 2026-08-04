"use client";
import { LayoutDashboard, ShoppingCart, Package, Users, AlertTriangle, DollarSign, Clock, Gem, TrendingUp, Settings, Star } from "lucide-react";
import Dashboard, { DashboardProps } from "@/frontend/admin/screens/dashboard/content/Dashboard";

// ─── 30-day labels ───────────────────────────────────────────────────────────
const DAYS = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (29 - i));
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
});

// ─── All dummy data — swap with real API data when ready ─────────────────────
const DASHBOARD_DATA: DashboardProps = {
  userName: "Ashwin",

  kpiCards: [
    { title: "Today's Sales",    value: "1,24,500",  prefix: "₹", change: 12.4,  changeLabel: "vs yesterday",    icon: <TrendingUp  size={16} />, color: "#7c3aed", sparklineData: [40,55,35,70,60,80,75,90,85,100,95,110,105,120,115] },
    { title: "Monthly Revenue",  value: "28,40,000", prefix: "₹", change: 8.2,   changeLabel: "vs last month",   icon: <DollarSign  size={16} />, color: "#0ea5e9", sparklineData: [200,280,240,310,290,350,320,380,360,400,390,420,410,450,440] },
    { title: "Total Orders",     value: "1,248",                  change: 5.1,   changeLabel: "vs last month",   icon: <ShoppingCart size={16}/>, color: "#16a34a", sparklineData: [40,45,42,50,48,55,53,60,58,65,63,70,68,75,73] },
    { title: "Pending Orders",   value: "84",                     change: -3.2,  changeLabel: "vs yesterday",    icon: <Clock       size={16} />, color: "#f59e0b", sparklineData: [90,88,85,92,80,86,84,88,82,80,85,83,86,84,84] },
    { title: "Low Stock Items",  value: "12",                     trend: "down",                                  icon: <AlertTriangle size={16}/>, color: "#ef4444", sparklineData: [8,9,10,11,10,12,11,13,12,11,13,12,14,12,12] },
    { title: "Gold Rate",        value: "7,240",     prefix: "₹", suffix: "/g",  change: 0.8, changeLabel: "today", icon: <Gem       size={16} />, color: "#d97706", sparklineData: [7100,7120,7150,7130,7170,7160,7190,7180,7210,7200,7220,7210,7230,7240,7240] },
    { title: "Active Customers", value: "3,842",                  change: 2.6,   changeLabel: "this month",      icon: <Users       size={16} />, color: "#7c3aed", sparklineData: [3700,3720,3740,3760,3750,3780,3800,3790,3810,3820,3830,3840,3835,3840,3842] },
    { title: "Avg Order Value",  value: "2,278",     prefix: "₹", change: 3.4,   changeLabel: "vs last month",   icon: <Star        size={16} />, color: "#0ea5e9", sparklineData: [2100,2150,2130,2200,2180,2220,2210,2250,2240,2260,2270,2280,2275,2278,2278] },
  ],

  salesTrendLabels: DAYS,
  salesTrendSeries: [
    { name: "Revenue (₹)", color: "#7c3aed", data: [42000,58000,45000,72000,61000,84000,77000,93000,88000,105000,98000,115000,108000,124000,118000,132000,125000,140000,136000,145000,138000,152000,148000,158000,154000,162000,158000,168000,164000,124500] },
  ],

  categorySegments: [
    { label: "Gold Jewellery",     value: 4820, color: "#d97706" },
    { label: "Diamond Jewellery",  value: 2140, color: "#7c3aed" },
    { label: "Silver Items",       value: 1680, color: "#9ca3af" },
    { label: "Accessories",        value:  840, color: "#0ea5e9" },
    { label: "Custom Orders",      value:  368, color: "#16a34a" },
  ],

  metalSalesItems: [
    { label: "Gold",     value: 1240000, color: "#d97706" },
    { label: "Diamond",  value:  540000, color: "#7c3aed" },
    { label: "Silver",   value:  320000, color: "#9ca3af" },
    { label: "Platinum", value:  180000, color: "#0ea5e9" },
  ],

  topProductsItems: [
    { label: "Gold Chain 22kt",    value: 142 },
    { label: "Diamond Ring 18kt",  value:  98 },
    { label: "Silver Anklet",      value:  87 },
    { label: "Gold Earrings 18kt", value:  76 },
    { label: "Bangles Set",        value:  64 },
  ],

  recentOrders: [
    { id: "#ORD-1024", customer: "Priya Sharma",   product: "Gold Necklace 22kt",   amount: "₹48,500", status: "delivered",  date: "Today, 10:24 AM" },
    { id: "#ORD-1023", customer: "Rahul Mehta",    product: "Diamond Ring 18kt",    amount: "₹82,000", status: "processing", date: "Today, 09:15 AM" },
    { id: "#ORD-1022", customer: "Anita Patel",    product: "Silver Bangles Set",   amount: "₹4,800",  status: "shipped",    date: "Today, 08:52 AM" },
    { id: "#ORD-1021", customer: "Suresh Kumar",   product: "Gold Earrings 18kt",   amount: "₹12,400", status: "pending",    date: "Yesterday"       },
    { id: "#ORD-1020", customer: "Meena Iyer",     product: "Platinum Chain",       amount: "₹28,000", status: "delivered",  date: "Yesterday"       },
    { id: "#ORD-1019", customer: "Vijay Nair",     product: "Gold Ring 22kt",       amount: "₹18,500", status: "cancelled",  date: "Yesterday"       },
    { id: "#ORD-1018", customer: "Deepa Singh",    product: "Diamond Pendant",      amount: "₹42,000", status: "shipped",    date: "2 days ago"      },
    { id: "#ORD-1017", customer: "Arjun Reddy",    product: "Silver Earrings",      amount: "₹2,400",  status: "delivered",  date: "2 days ago"      },
    { id: "#ORD-1016", customer: "Kavitha Menon",  product: "Gold Mangalsutra",     amount: "₹54,000", status: "processing", date: "3 days ago"      },
    { id: "#ORD-1015", customer: "Ravi Krishnan",  product: "Kundan Necklace",      amount: "₹8,600",  status: "pending",    date: "3 days ago"      },
  ],

  lowStockItems: [
    { name: "Gold Chain 22kt 5g",  sku: "GC22-5G",  stock: 3,  minStock: 10, category: "Gold"    },
    { name: "Diamond Ring 18kt",   sku: "DR18-M4",  stock: 1,  minStock: 5,  category: "Diamond" },
    { name: "Silver Anklet Pair",  sku: "SA-PR01",  stock: 5,  minStock: 15, category: "Silver"  },
    { name: "Gold Earrings 18kt",  sku: "GE18-STD", stock: 0,  minStock: 8,  category: "Gold"    },
    { name: "Kundan Bracelet",     sku: "KB-TRD02", stock: 2,  minStock: 6,  category: "Kundan"  },
  ],

  paymentSummary: [
    { label: "Online (UPI / Card)", value: 72, total: 100, color: "#7c3aed" },
    { label: "Cash on Delivery",    value: 18, total: 100, color: "#0ea5e9" },
    { label: "EMI / Finance",       value: 10, total: 100, color: "#f59e0b" },
  ],

  todayDeliveries: [
    { orderId: "#ORD-1024", customer: "Priya Sharma",  address: "Andheri West, Mumbai", time: "11:00 AM", status: "shipped"    },
    { orderId: "#ORD-1022", customer: "Anita Patel",   address: "Bandra East, Mumbai",  time: "2:30 PM",  status: "processing" },
    { orderId: "#ORD-1018", customer: "Deepa Singh",   address: "Juhu, Mumbai",         time: "4:00 PM",  status: "shipped"    },
    { orderId: "#ORD-1015", customer: "Ravi Krishnan", address: "Worli, Mumbai",        time: "6:00 PM",  status: "pending"    },
  ],

  commandItems: [
    { id: "dash",     label: "Dashboard",        description: "Go to main dashboard",       category: "Navigation", icon: <LayoutDashboard size={14} />, href: "/admin/dashboard"                     },
    { id: "products", label: "Products",         description: "Manage products",            category: "Navigation", icon: <Package         size={14} />, href: "/admin/dashboard/product/manage"      },
    { id: "users",    label: "User Master",      description: "Manage admin users",         category: "Navigation", icon: <Users           size={14} />, href: "/admin/dashboard/master/user"         },
    { id: "role",     label: "Role Permission",  description: "Configure permissions",      category: "Settings",   icon: <Settings        size={14} />, href: "/admin/dashboard/role/permission"     },
    { id: "banner",   label: "Manage Banners",   description: "Edit site banners",          category: "Content",    icon: <Package         size={14} />, href: "/admin/dashboard/banner/manage"       },
    { id: "gold",     label: "Gold Rate Today",  description: "₹7,240 / gram (+0.8%)",     category: "Quick Info", icon: <Gem             size={14} />                                          },
  ],
};

export default function DashboardPage() {
  return <Dashboard {...DASHBOARD_DATA} />;
}
