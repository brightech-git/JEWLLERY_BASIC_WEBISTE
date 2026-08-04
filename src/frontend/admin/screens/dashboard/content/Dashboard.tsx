"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, Flex, Grid, HStack, VStack, Text, Heading } from "@chakra-ui/react";
import { TrendingUp, DollarSign, ShoppingCart, Clock, AlertTriangle, Gem, Users, Star, Truck, Download, Search } from "lucide-react";
import { KPICard, KPICardProps } from "@/frontend/admin/components/dashboard/KPICard";
import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { StatusBadge } from "@/frontend/admin/components/dashboard/StatusBadge";
import { ChartCard } from "@/frontend/admin/components/dashboard/ChartCard";
import { LineChart, LineChartSeries } from "@/frontend/admin/components/dashboard/LineChart";
import { DonutChart, DonutSegment } from "@/frontend/admin/components/dashboard/DonutChart";
import { BarChart, BarChartItem } from "@/frontend/admin/components/dashboard/BarChart";
import { CommandPalette, CommandItem } from "@/frontend/admin/components/dashboard/CommandPalette";
import { ProgressBar } from "@/frontend/admin/components/dashboard/ProgressBar";

// ─── Data interfaces ──────────────────────────────────────────────────────────

export interface RecentOrder { id: string; customer: string; product: string; amount: string; status: string; date: string }
export interface LowStockItem { name: string; sku: string; stock: number; minStock: number; category: string }
export interface PaymentSummaryItem { label: string; value: number; total: number; color: string }
export interface DeliveryItem { orderId: string; customer: string; address: string; time: string; status: string }

export interface DashboardProps {
  kpiCards: KPICardProps[];
  salesTrendSeries: LineChartSeries[];
  salesTrendLabels: string[];
  categorySegments: DonutSegment[];
  metalSalesItems: BarChartItem[];
  topProductsItems: BarChartItem[];
  recentOrders: RecentOrder[];
  lowStockItems: LowStockItem[];
  paymentSummary: PaymentSummaryItem[];
  todayDeliveries: DeliveryItem[];
  commandItems?: CommandItem[];
  userName?: string;
  loading?: boolean;
}

// ─── Table column definitions ─────────────────────────────────────────────────

const ORDER_COLS: TableColumn<RecentOrder>[] = [
  { key: "id",       label: "#",        width: "90px",  render: r => <Text as="span" fontFamily="mono" fontSize="11px" color="text.secondaryBrand" fontWeight="bold">{r.id}</Text> },
  { key: "customer", label: "Customer", sortable: true,  render: r => <Text as="span" fontWeight="semibold" color="text.primary">{r.customer}</Text> },
  { key: "product",  label: "Product",                  render: r => <Text as="span" color="text.secondary">{r.product}</Text> },
  { key: "amount",   label: "Amount",   align: "right", sortable: true, render: r => <Text as="span" fontFamily="mono" fontWeight="bold" color="text.primary">{r.amount}</Text> },
  { key: "status",   label: "Status",                   render: r => <StatusBadge status={r.status} /> },
  { key: "date",     label: "Date",                     render: r => <Text as="span" color="text.muted" fontSize="11px">{r.date}</Text> },
];

const STOCK_COLS: TableColumn<LowStockItem>[] = [
  { key: "name",     label: "Product",   render: r => <Text as="span" fontWeight="semibold" color="text.primary">{r.name}</Text> },
  { key: "sku",      label: "SKU",       render: r => <Text as="span" fontFamily="mono" fontSize="11px" color="text.muted">{r.sku}</Text> },
  { key: "category", label: "Category",  render: r => <StatusBadge status="processing" customMap={{ processing: { label: r.category, bg: "#f5f3ff", color: "#6d28d9", dot: "#8b5cf6" } }} /> },
  { key: "stock",    label: "Stock",     sortable: true, sortValue: r => r.stock,
    render: r => (
      <Box minW="120px">
        <Flex justify="space-between" mb={1}>
          <Text as="span" fontSize="11px" fontWeight="bold" fontFamily="mono"
            color={r.stock === 0 ? "error.600" : r.stock <= r.minStock ? "warning.500" : "success.600"}>
            {r.stock}
          </Text>
          <Text as="span" fontSize="10px" color="text.muted">min {r.minStock}</Text>
        </Flex>
        <ProgressBar value={r.stock} max={r.minStock * 3} color={r.stock === 0 ? "#ef4444" : r.stock <= r.minStock ? "#f59e0b" : "#22c55e"} height={5} />
      </Box>
    )
  },
  { key: "alert",    label: "Alert",     render: r => <StatusBadge status={r.stock === 0 ? "out_of_stock" : r.stock <= r.minStock ? "low" : "normal"} /> },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Flex alignItems="center" justifyContent="space-between" mb={3}>
      <Text
        fontSize="11px"
        fontWeight="bold"
        color="text.muted"
        fontFamily="ui"
        textTransform="uppercase"
        letterSpacing="widest"
      >
        {children}
      </Text>
      {action}
    </Flex>
  );
}

function WidgetCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <Box
      bg="bg.card"
      rounded="xl"
      borderWidth="1px"
      borderColor="border.card"
      shadow="xs"
      overflow="hidden"
    >
      <Box px={5} pt={4} pb={3} borderBottomWidth="1px" borderColor="border.default">
        <Text fontSize="sm" fontWeight="bold" color="text.primary" fontFamily="ui">{title}</Text>
        {subtitle && <Text fontSize="10px" color="text.muted" fontFamily="ui" mt="2px">{subtitle}</Text>}
      </Box>
      <Box px={5} py={4}>{children}</Box>
    </Box>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

const BRAND_GRAD = "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)";

export default function Dashboard({
  kpiCards, salesTrendSeries, salesTrendLabels, categorySegments,
  metalSalesItems, topProductsItems, recentOrders, lowStockItems,
  paymentSummary, todayDeliveries, commandItems = [], userName = "Admin", loading,
}: DashboardProps) {
  const router = useRouter();
  const [cmdOpen, setCmdOpen]   = useState(false);
  const [greeting, setGreeting] = useState("Good morning");

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); setCmdOpen(p => !p); } };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <CommandPalette items={commandItems} open={cmdOpen} onClose={() => setCmdOpen(false)} onNavigate={href => router.push(href)} />

      <Box p={"2"} minH="100vh">

        {/* ── Header ───────────────────────────────────────────────────── */}
        <Flex alignItems="flex-start" justifyContent="space-between" mb={6} flexWrap="wrap" gap={3}>
          <HStack gap={3}>
            <Box w="5px" h="38px" bg={BRAND_GRAD} rounded="full" flexShrink={0} />
            <Box>
              <Heading
                as="h1"
                fontSize="2xl"
                fontWeight="extrabold"
                color="text.primary"
                fontFamily="heading"
                letterSpacing="tight"
                lineHeight="tight"
              >
                {greeting}, {userName} 👋
              </Heading>
              <Text fontSize="xs" color="text.muted" fontFamily="ui" mt="2px">{today}</Text>
            </Box>
          </HStack>

          <HStack gap={2}>
            {/* Command palette trigger */}
            <Flex
              as="button"
              onClick={() => setCmdOpen(true)}
              alignItems="center"
              gap={2}
              px={4}
              py={2}
              bg="bg.card"
              borderWidth="1px"
              borderColor="border.default"
              rounded="lg"
              cursor="pointer"
              shadow="xs"
              _hover={{ borderColor: "border.focus" }}
              transition="border-color 0.15s"
            >
              <Search size={13} color="var(--chakra-colors-gray-400)" />
              <Text fontSize="xs" color="text.muted" fontFamily="ui">Search…</Text>
              <Box
                as="kbd"
                fontSize="10px"
                px={2}
                py="1px"
                bg="gray.100"
                rounded="sm"
                color="text.muted"
                fontFamily="mono"
                borderWidth="1px"
                borderColor="border.default"
              >
                ⌘K
              </Box>
            </Flex>

            {/* Export button */}
            <Flex
              as="button"
              alignItems="center"
              gap={2}
              px={4}
              py={2}
              bg={BRAND_GRAD}
              rounded="lg"
              cursor="pointer"
              border="none"
              color="white"
              fontSize="xs"
              fontWeight="bold"
              fontFamily="ui"
              shadow="md"
              _hover={{ opacity: 0.9 }}
              transition="opacity 0.15s"
            >
              <Download size={13} />
              Export
            </Flex>
          </HStack>
        </Flex>

        {/* ── KPI Cards ────────────────────────────────────────────────── */}
        <Box mb={6}>
          <SectionTitle>Key Metrics</SectionTitle>
          <Grid gridTemplateColumns="repeat(auto-fit, minmax(190px, 1fr))" gap={4}>
            {kpiCards.map((card, i) => <KPICard key={i} {...card} loading={loading} />)}
          </Grid>
        </Box>

        {/* ── Charts Row 1 ─────────────────────────────────────────────── */}
        <Box mb={4}>
          <SectionTitle>Sales Overview</SectionTitle>
          <Grid gridTemplateColumns="minmax(0, 2fr) minmax(0, 1fr)" gap={4}>
            <ChartCard title="Sales Trend" subtitle="Revenue over selected period" timeRanges={["7d","30d","3m","1y"]} minHeight={260}>
              <LineChart series={salesTrendSeries} labels={salesTrendLabels} height={220} yPrefix="₹" smooth />
            </ChartCard>
            <ChartCard title="Category Breakdown" subtitle="Revenue share by category" minHeight={260}>
              <DonutChart segments={categorySegments} centerLabel="Orders" size={150} />
            </ChartCard>
          </Grid>
        </Box>

        {/* ── Charts Row 2 ─────────────────────────────────────────────── */}
        <Grid gridTemplateColumns="1fr 1fr" gap={4} mb={6}>
          <ChartCard title="Metal-wise Revenue" subtitle="Gold · Silver · Diamond · Platinum" minHeight={200}>
            <BarChart items={metalSalesItems} prefix="₹" />
          </ChartCard>
          <ChartCard title="Top Selling Products" subtitle="By units sold this month" minHeight={200}>
            <BarChart items={topProductsItems} defaultColor="#0ea5e9" suffix=" units" />
          </ChartCard>
        </Grid>

        {/* ── Recent Orders ─────────────────────────────────────────────── */}
        <Box mb={6}>
          <SectionTitle
            action={
              <Text
                as="button"
                fontSize="11px"
                fontWeight="semibold"
                color="text.secondaryBrand"
                fontFamily="ui"
                bg="none"
                border="none"
                cursor="pointer"
                _hover={{ color: "text.brand" }}
              >
                View all →
              </Text>
            }
          >
            Recent Orders
          </SectionTitle>
          <DataTable columns={ORDER_COLS} data={recentOrders} rowKey={r => r.id} searchable pageSize={8} stickyHeader striped loading={loading} emptyText="No recent orders." />
        </Box>

        {/* ── Low Stock + Widgets ───────────────────────────────────────── */}
        <Grid gridTemplateColumns="minmax(0,2fr) minmax(0,1fr)" gap={4} mb={6}>
          <Box>
            <SectionTitle action={<StatusBadge status="low" />}>Low Stock Alerts</SectionTitle>
            <DataTable columns={STOCK_COLS} data={lowStockItems} rowKey={r => r.sku} searchable={false} pageSize={6} compact loading={loading} emptyText="All stock levels healthy." />
          </Box>

          <VStack gap={4} alignItems="stretch">
            {/* Payment Summary */}
            <WidgetCard title="Payment Summary" subtitle="Today's collection breakdown">
              <VStack gap={3} alignItems="stretch">
                {paymentSummary.map((item, i) => (
                  <ProgressBar key={i} value={item.value} max={item.total} color={item.color} height={7} label={item.label} showLabel />
                ))}
              </VStack>
            </WidgetCard>

            {/* Today's Deliveries */}
            <WidgetCard title="Today's Deliveries" subtitle={`${todayDeliveries.length} scheduled`}>
              <VStack gap={2} alignItems="stretch">
                {todayDeliveries.map((d, i) => (
                  <Flex key={i} alignItems="flex-start" gap={3} p={2} bg="gray.50" rounded="lg">
                    <Flex
                      w="30px"
                      h="30px"
                      rounded="lg"
                      bg="linear-gradient(135deg, #0ea5e9, #0369a1)"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                    >
                      <Truck size={13} color="#fff" />
                    </Flex>
                    <Box flex={1} minW={0}>
                      <Flex justifyContent="space-between" alignItems="center" gap={1}>
                        <Text
                          fontSize="xs"
                          fontWeight="semibold"
                          color="text.primary"
                          fontFamily="ui"
                          overflow="hidden"
                          textOverflow="ellipsis"
                          whiteSpace="nowrap"
                        >
                          {d.customer}
                        </Text>
                        <StatusBadge status={d.status} size="xs" />
                      </Flex>
                      <Text fontSize="10px" color="text.muted" fontFamily="body">
                        {d.orderId} · {d.time}
                      </Text>
                    </Box>
                  </Flex>
                ))}
              </VStack>
            </WidgetCard>
          </VStack>
        </Grid>

      </Box>
    </>
  );
}
