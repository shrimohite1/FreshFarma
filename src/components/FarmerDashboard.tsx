import React, { useState } from 'react';
import { 
  Tractor, 
  Plus, 
  Package, 
  TrendingUp, 
  Truck, 
  DollarSign, 
  Filter,
  Check,
  CheckCircle2,
  Lock,
  Boxes,
  MapPin,
  Calendar,
  User,
  Phone,
  Home,
  Clock,
  Search,
  CheckCheck,
  CreditCard,
  QrCode,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { useApp } from '../context/AppContext';
import { ProduceCategory, OrderStatus, Order } from '../types';

export const FarmerDashboard: React.FC = () => {
  const {
    produceList,
    orders,
    addProduceLot,
    updateProduceStock,
    updateOrderStatus,
    settleOrderBill,
    settleSocietyOrders,
    societies,
    lockFarmer,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'society_orders' | 'inventory' | 'analytics'>('society_orders');
  const [showAddLotModal, setShowAddLotModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [societyFilter, setSocietyFilter] = useState('all');

  // Add Lot Form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProduceCategory>('vegetables');
  const [newFarmName, setNewFarmName] = useState('Sahyadri Farmer Collective');
  const [newFarmLocation, setNewFarmLocation] = useState('Narayangaon, Junnar (62 km)');
  const [newStockKg, setNewStockKg] = useState('150');
  const [newPrice, setNewPrice] = useState('45');
  const [newMarketPrice, setNewMarketPrice] = useState('60');
  const [newUnit, setNewUnit] = useState('kg');
  const [newShelfLife, setNewShelfLife] = useState('4');
  const [newIsOrganic, setNewIsOrganic] = useState(true);
  const [newPesticideFree, setNewPesticideFree] = useState(true);
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=600&q=80');

  // Filter orders by search & society filter
  const filteredOrders = orders.filter((order) => {
    const matchesSociety = societyFilter === 'all' || order.societyName.toLowerCase() === societyFilter.toLowerCase();
    const matchesSearch = 
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.flatWing.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.societyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some(i => (i.produceName || '').toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSociety && matchesSearch;
  });

  // Group orders automatically by society name
  const societyGroups = filteredOrders.reduce((acc, order) => {
    const soc = order.societyName || 'General Delivery';
    if (!acc[soc]) {
      acc[soc] = [];
    }
    acc[soc].push(order);
    return acc;
  }, {} as Record<string, Order[]>);

  const uniqueSocieties = Object.keys(societyGroups);

  // Overall KPI statistics
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingSettlementOrders = orders.filter(o => !o.billSettled);
  const pendingCodTotal = orders
    .filter(o => o.paymentMethod === 'cod' && !o.billSettled)
    .reduce((sum, o) => sum + o.total, 0);
  const totalActiveStockKg = produceList.reduce((sum, p) => sum + p.currentStockKg, 0);

  // Chart data
  const revenueChartData = [
    { day: 'Mon', revenue: 4200, orders: 18 },
    { day: 'Tue', revenue: 5800, orders: 24 },
    { day: 'Wed', revenue: 5100, orders: 21 },
    { day: 'Thu', revenue: 6900, orders: 29 },
    { day: 'Fri', revenue: 7800, orders: 34 },
    { day: 'Sat', revenue: 9400, orders: 42 },
    { day: 'Sun (Today)', revenue: totalRevenue > 0 ? totalRevenue : 8600, orders: orders.length > 0 ? orders.length : 38 },
  ];

  const handleAddLotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const lotNumber = `LOT-${Math.floor(1000 + Math.random() * 9000)}`;
    addProduceLot({
      name: newName,
      hindiName: newName,
      marathiName: newName,
      category: newCategory,
      farmName: newFarmName,
      farmerName: 'Kisan Balasaheb Shinde',
      farmerContact: '+91 98221 54321',
      farmLocation: newFarmLocation,
      originDistanceKm: 48,
      harvestDate: 'Today, 05:30 AM (Sunrise Harvest)',
      lotNumber,
      pricePerUnit: Number(newPrice) || 40,
      marketPrice: Number(newMarketPrice) || 55,
      unit: newUnit as any,
      currentStockKg: Number(newStockKg) || 100,
      shelfLifeDays: Number(newShelfLife) || 3,
      isOrganic: newIsOrganic,
      pesticideFree: newPesticideFree,
      rating: 4.9,
      reviewsCount: 1,
      image: newImage,
      description: `Freshly harvested ${newName} directly from Kisan Balasaheb Shinde. Zero middlemen, 100% farm fresh.`,
      nutritionalFacts: {
        calories: '28 kcal/100g',
        vitamins: 'Vitamin A, Vitamin C, Iron',
        fiber: '2.4g',
        waterContent: '92%',
      },
      storageTip: 'Keep in breathable vegetable bag.',
      grade: 'Grade A+ Farm Fresh',
      minOrderQty: 1,
    });

    setNewName('');
    setShowAddLotModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Farmer Controls */}
      <div className="bg-[#5A5A40] text-white p-5 sm:p-6 rounded-2xl shadow-md border border-[#484833] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-serif text-2xl font-bold border border-white/20 shadow-inner">
            <Tractor className="w-7 h-7 text-[#EAEAE0]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-bold text-lg sm:text-xl">
                Farmer & Direct Producer Console
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Live Console
              </span>
            </div>
            <p className="text-xs text-white/80 mt-0.5">
              Kisan Balasaheb Shinde • Narayangaon Collective (Zero Middlemen)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAddLotModal(true)}
            className="px-3.5 py-2 bg-white text-[#5A5A40] hover:bg-[#EAEAE0] rounded-xl font-bold text-xs shadow-xs transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Fresh Harvest Lot</span>
          </button>

          <button
            onClick={lockFarmer}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-white/20"
            title="Lock Console"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#242422] p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
          <div className="flex items-center justify-between text-[#2D2D2A]/60 dark:text-zinc-400 mb-1">
            <span className="text-xs font-bold uppercase">Total Orders</span>
            <Truck className="w-4 h-4 text-[#5A5A40]" />
          </div>
          <div className="font-serif font-bold text-2xl text-[#2D2D2A] dark:text-white">
            {orders.length}
          </div>
          <span className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold">
            {uniqueSocieties.length} Societies Serviced
          </span>
        </div>

        <div className="bg-white dark:bg-[#242422] p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
          <div className="flex items-center justify-between text-[#2D2D2A]/60 dark:text-zinc-400 mb-1">
            <span className="text-xs font-bold uppercase">Total Revenue</span>
            <DollarSign className="w-4 h-4 text-[#8C4E34]" />
          </div>
          <div className="font-serif font-bold text-2xl text-[#8C4E34] dark:text-[#E8A58D]">
            ₹{totalRevenue}
          </div>
          <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400">
            100% direct to farmer
          </span>
        </div>

        <div className="bg-white dark:bg-[#242422] p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
          <div className="flex items-center justify-between text-[#2D2D2A]/60 dark:text-zinc-400 mb-1">
            <span className="text-xs font-bold uppercase">Pending Bills</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-serif font-bold text-2xl text-amber-600 dark:text-amber-400">
            {pendingSettlementOrders.length}
          </div>
          <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400">
            Orders to be settled
          </span>
        </div>

        <div className="bg-white dark:bg-[#242422] p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
          <div className="flex items-center justify-between text-[#2D2D2A]/60 dark:text-zinc-400 mb-1">
            <span className="text-xs font-bold uppercase">Active Stock</span>
            <Boxes className="w-4 h-4 text-[#5A5A40]" />
          </div>
          <div className="font-serif font-bold text-2xl text-[#2D2D2A] dark:text-white">
            {totalActiveStockKg} kg
          </div>
          <span className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold">
            {produceList.length} Farm Items Available
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-1 text-xs">
        <button
          onClick={() => setActiveTab('society_orders')}
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 ${
            activeTab === 'society_orders'
              ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#C5C5B5]'
              : 'border-transparent text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Society Orders & Bill Settlement ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 ${
            activeTab === 'inventory'
              ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#C5C5B5]'
              : 'border-transparent text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Harvest Lots & Stock ({produceList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 ${
            activeTab === 'analytics'
              ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#C5C5B5]'
              : 'border-transparent text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Revenue & Analytics</span>
        </button>
      </div>

      {/* TAB 1: SOCIETY-WISE ORDER CLUSTERS & BILL SETTLEMENT */}
      {activeTab === 'society_orders' && (
        <div className="space-y-6">
          {/* Controls Bar: Search & Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#242422] p-3.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#2D2D2A]/50 dark:text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by customer name, flat no, produce, or society..."
                className="w-full pl-9 pr-3 py-2 bg-[#F5F5F0] dark:bg-[#1E1E1C] rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white placeholder-[#2D2D2A]/40 dark:placeholder-zinc-500 focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#2D2D2A]/60 dark:text-zinc-400 shrink-0" />
              <select
                value={societyFilter}
                onChange={(e) => setSocietyFilter(e.target.value)}
                className="bg-[#F5F5F0] dark:bg-[#1E1E1C] px-3 py-2 rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="all">All Housing Societies ({orders.length} orders)</option>
                {societies.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* If No Orders Found */}
          {uniqueSocieties.length === 0 ? (
            <div className="bg-white dark:bg-[#242422] p-10 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] mx-auto flex items-center justify-center text-[#5A5A40]">
                <Package className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white">
                No orders match your filter criteria
              </h4>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 max-w-sm mx-auto">
                Residents can add items from the Morning Harvest Catalog and checkout to send orders directly here.
              </p>
            </div>
          ) : (
            /* SOCIETY CLUSTERS */
            <div className="space-y-6">
              {uniqueSocieties.map((societyName) => {
                const societyOrders = societyGroups[societyName] || [];
                const societyTotal = societyOrders.reduce((sum, o) => sum + o.total, 0);
                const pendingOrders = societyOrders.filter(o => !o.billSettled);
                const allSettled = societyOrders.every(o => o.billSettled);

                return (
                  <div 
                    key={societyName}
                    className="bg-white dark:bg-[#242422] rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] overflow-hidden shadow-sm"
                  >
                    {/* Society Group Header Banner */}
                    <div className="bg-[#EAEAE0] dark:bg-[#2D2D2A] p-4 sm:p-5 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2D2A] dark:text-white">
                              {societyName}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#5A5A40]/15 text-[#5A5A40] dark:text-[#C5C5B5]">
                              {societyOrders.length} {societyOrders.length === 1 ? 'Resident Order' : 'Resident Orders'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400">
                            Combined Batch Delivery Area • Total Society Volume: <span className="font-bold text-[#8C4E34]">₹{societyTotal}</span>
                          </p>
                        </div>
                      </div>

                      {/* Society Batch Action: Settle All Society Bills */}
                      <div className="flex items-center gap-2">
                        {!allSettled ? (
                          <button
                            type="button"
                            onClick={() => settleSocietyOrders(societyName)}
                            className="px-3.5 py-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
                          >
                            <CheckCheck className="w-4 h-4" />
                            <span>Settle All {pendingOrders.length} Society Bills (₹{societyTotal})</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-xl font-bold text-xs border border-emerald-300 dark:border-emerald-800/40">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>All Society Bills Settled</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Orders List inside this Society */}
                    <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {societyOrders.map((order) => {
                        const isOnline = order.paymentMethod === 'online' || order.paymentMethod === 'upi';
                        const isSettled = order.billSettled || order.paymentStatus === 'settled';

                        return (
                          <div 
                            key={order.id}
                            className={`p-4 rounded-xl border transition flex flex-col justify-between gap-3 text-xs ${
                              isSettled
                                ? 'bg-[#FBFBFA] dark:bg-[#20201E] border-[#DCDCD2] dark:border-[#3D3D38] opacity-90'
                                : 'bg-white dark:bg-[#242422] border-[#5A5A40]/40 dark:border-[#5A5A40]/50 shadow-2xs'
                            }`}
                          >
                            {/* Resident & Flat Identification */}
                            <div className="flex items-start justify-between gap-2 border-b border-[#DCDCD2]/60 dark:border-[#3D3D38] pb-3">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <User className="w-3.5 h-3.5 text-[#5A5A40]" />
                                  <span className="font-bold text-sm text-[#2D2D2A] dark:text-white">
                                    {order.customerName}
                                  </span>
                                </div>
                                
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C4E34] mt-0.5">
                                  <Home className="w-3.5 h-3.5" />
                                  <span>{order.flatWing}</span>
                                </div>

                                {order.customerPhone && (
                                  <a 
                                    href={`tel:${order.customerPhone}`}
                                    className="flex items-center gap-1 text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#5A5A40] mt-0.5"
                                  >
                                    <Phone className="w-3 h-3" />
                                    <span>{order.customerPhone}</span>
                                  </a>
                                )}
                              </div>

                              {/* Payment Status Badges */}
                              <div className="text-right flex flex-col items-end gap-1">
                                <span className="font-mono text-[10px] font-bold text-[#8C4E34]">
                                  #{order.orderNumber}
                                </span>
                                
                                {isSettled ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                                    <Check className="w-3 h-3" />
                                    <span>Settled {order.billSettledAt ? `(${order.billSettledAt})` : ''}</span>
                                  </span>
                                ) : isOnline ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                                    Online Paid
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    <span>COD • Collect ₹{order.total}</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Delivery Notes if any */}
                            {order.deliveryNotes && (
                              <div className="p-2 bg-[#EAEAE0]/60 dark:bg-[#2D2D2A]/60 rounded-lg text-[11px] text-[#2D2D2A]/80 dark:text-zinc-300">
                                <span className="font-bold text-[#5A5A40] dark:text-[#C5C5B5]">Note: </span>
                                {order.deliveryNotes}
                              </div>
                            )}

                            {/* Ordered Items Breakdown */}
                            <div className="space-y-1.5 py-1">
                              <span className="text-[10px] uppercase font-bold text-[#2D2D2A]/60 dark:text-zinc-400 block">
                                Items Ordered:
                              </span>
                              <div className="divide-y divide-[#DCDCD2]/40 dark:divide-[#3D3D38]">
                                {(order.items || []).map((item, idx) => (
                                  <div key={item.produceId || idx} className="flex justify-between items-center py-1 text-xs">
                                    <div className="flex items-center gap-2">
                                      <span className="w-2 h-2 rounded-full bg-[#5A5A40] shrink-0" />
                                      <span className="font-semibold text-[#2D2D2A] dark:text-zinc-200">
                                        {item.produceName || item.produce?.name || 'Produce Item'}
                                      </span>
                                      <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400">
                                        ({item.quantity} {item.unit || item.produce?.unit || 'unit'})
                                      </span>
                                    </div>
                                    <span className="font-mono font-bold text-[#2D2D2A] dark:text-white">
                                      ₹{(item.price || item.produce?.pricePerUnit || 0) * item.quantity}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Order Total & Bill Settlement Controls */}
                            <div className="pt-2.5 border-t border-[#DCDCD2]/60 dark:border-[#3D3D38] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <div>
                                <span className="text-[10px] uppercase text-[#2D2D2A]/60 dark:text-zinc-400 font-bold block">
                                  Order Total
                                </span>
                                <span className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white">
                                  ₹{order.total}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                {/* Bill Settle Button */}
                                {!isSettled ? (
                                  <button
                                    type="button"
                                    onClick={() => settleOrderBill(order.id)}
                                    className={`px-3 py-2 rounded-xl font-bold text-xs shadow-2xs transition flex items-center gap-1.5 ${
                                      order.paymentMethod === 'cod'
                                        ? 'bg-[#8C4E34] hover:bg-[#723F2A] text-white'
                                        : 'bg-[#5A5A40] hover:bg-[#484833] text-white'
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>
                                      {order.paymentMethod === 'cod' ? `Collect Cash & Settle (₹${order.total})` : `Settle Bill (₹${order.total})`}
                                    </span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => updateOrderStatus(order.id, 'placed')}
                                    className="px-2.5 py-1.5 bg-[#EAEAE0] dark:bg-[#2D2D2A] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-300 rounded-lg text-[11px] font-semibold transition"
                                  >
                                    Mark Unsettled
                                  </button>
                                )}
                              </div>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INVENTORY & HARVEST LOTS */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white">
                Live Farm Stock & Harvest Batches
              </h3>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400">
                Adjust pricing, replenish harvested weights, or mark items depleted in real time.
              </p>
            </div>
            
            <button
              onClick={() => setShowAddLotModal(true)}
              className="px-3 py-2 bg-[#5A5A40] hover:bg-[#484833] text-white rounded-xl font-bold text-xs transition flex items-center gap-1 self-start"
            >
              <Plus className="w-4 h-4" />
              <span>Add Harvest Batch</span>
            </button>
          </div>

          <div className="bg-white dark:bg-[#242422] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EAEAE0] dark:bg-[#2D2D2A] border-b border-[#DCDCD2] dark:border-[#3D3D38] font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5 whitespace-nowrap">Produce & Batch</th>
                    <th className="p-3.5 whitespace-nowrap">Farm Location</th>
                    <th className="p-3.5 whitespace-nowrap">Stock Left</th>
                    <th className="p-3.5 whitespace-nowrap">Price / Unit</th>
                    <th className="p-3.5 whitespace-nowrap">Stock Quick Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCDCD2]/60 dark:divide-[#3D3D38]">
                  {produceList.map((item) => (
                    <tr key={item.id} className="hover:bg-[#EAEAE0]/40 dark:hover:bg-[#2D2D2A]/40 transition">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover bg-[#EAEAE0] dark:bg-[#1E1E1C] shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="font-serif font-bold text-[#2D2D2A] dark:text-white text-sm">
                              {item.name}
                            </div>
                            <div className="text-[11px] font-mono text-[#8C4E34]">
                              #{item.lotNumber}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="text-[#2D2D2A] dark:text-zinc-200 font-medium">
                          {item.farmName}
                        </div>
                        <div className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400">
                          {item.originDistanceKm} km away • Sole Producer
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="font-serif font-bold text-sm text-[#2D2D2A] dark:text-white">
                          {item.currentStockKg} {item.unit}
                        </div>
                        <div className="w-24 h-1.5 bg-[#EAEAE0] dark:bg-[#1E1E1C] rounded-full overflow-hidden mt-1">
                          <div
                            className="h-full bg-[#5A5A40] rounded-full"
                            style={{ width: `${Math.min(100, (item.currentStockKg / 200) * 100)}%` }}
                          />
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <div className="font-serif font-bold text-[#2D2D2A] dark:text-white">
                          ₹{item.pricePerUnit} <span className="text-[10px] font-normal text-[#2D2D2A]/60 dark:text-zinc-400">/{item.unit}</span>
                        </div>
                        <div className="text-[10px] text-[#2D2D2A]/40 dark:text-zinc-400 line-through">
                          Market: ₹{item.marketPrice}
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateProduceStock(item.id, Math.max(0, item.currentStockKg - 10))}
                            className="px-2.5 py-1 bg-[#EAEAE0] dark:bg-[#2D2D2A] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-300 rounded-lg font-bold text-xs"
                            title="Reduce 10"
                          >
                            -10
                          </button>
                          <button
                            onClick={() => updateProduceStock(item.id, item.currentStockKg + 25)}
                            className="px-2.5 py-1 bg-[#5A5A40] text-white hover:bg-[#484833] rounded-lg font-bold text-xs"
                            title="Add 25"
                          >
                            +25
                          </button>
                          <button
                            onClick={() => updateProduceStock(item.id, 0)}
                            className="px-2.5 py-1 bg-[#8C4E34]/15 text-[#8C4E34] dark:text-[#E8A58D] hover:bg-[#8C4E34]/25 rounded-lg font-bold text-[11px]"
                            title="Deplete"
                          >
                            0 kg
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REVENUE & ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#242422] p-5 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
            <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white mb-1">
              Direct Farmer Daily Revenue (7 Days)
            </h3>
            <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mb-4">
              Real-time settlement history from housing society drops.
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChartData}>
                  <defs>
                    <linearGradient id="farmerRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5A5A40" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#5A5A40" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#888888" fontSize={11} />
                  <YAxis stroke="#888888" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip 
                    formatter={(val: any) => [`₹${val}`, 'Daily Revenue']}
                    contentStyle={{ backgroundColor: '#2D2D2A', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#5A5A40" strokeWidth={2} fillOpacity={1} fill="url(#farmerRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Produce Lot */}
      {showAddLotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#242422] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-[#DCDCD2] dark:border-[#3D3D38] max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex justify-between items-center bg-[#FBFBFA] dark:bg-[#20201E]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white">
                  Add Fresh Morning Harvest Batch
                </h3>
              </div>
              <button
                onClick={() => setShowAddLotModal(false)}
                className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] flex items-center justify-center text-[#2D2D2A] dark:text-zinc-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddLotSubmit} className="p-5 overflow-y-auto space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">Produce Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Hydroponic Butterhead Lettuce"
                  className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white"
                  >
                    <option value="vegetables">Fresh Vegetables</option>
                    <option value="fruits">Crisp Fruits</option>
                    <option value="leafy">Leafy Greens</option>
                    <option value="roots">Roots & Tubers</option>
                    <option value="staples">Daily Staples</option>
                    <option value="bundles">Farm Bundles</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">Stock Available</label>
                  <input
                    type="number"
                    required
                    value={newStockKg}
                    onChange={(e) => setNewStockKg(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">Farmer Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">Market Reference Price (₹)</label>
                  <input
                    type="number"
                    value={newMarketPrice}
                    onChange={(e) => setNewMarketPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddLotModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#5A5A40] text-white hover:bg-[#484833] font-bold shadow-xs"
                >
                  Save & Publish Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
