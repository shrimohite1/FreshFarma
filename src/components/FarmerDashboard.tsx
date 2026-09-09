import React, { useState, useMemo, useEffect } from 'react';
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
  AlertCircle,
  SlidersHorizontal,
  Trash2,
  RotateCcw,
  Settings,
  KeyRound,
  ShieldCheck,
  Pencil,
  Upload,
  Image as ImageIcon,
  RefreshCw,
  Camera,
  Table as TableIcon,
  LayoutGrid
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
import { ProduceCategory, OrderStatus, Order, ProduceItem } from '../types';
import { FarmerStoreSettings } from './FarmerStoreSettings';
import { ConfirmModal } from './ConfirmModal';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

// High quality Indian farm produce preset images for instant 1-tap selection
const PRODUCE_PRESETS = [
  { label: 'Tomatoes', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80' },
  { label: 'Palak / Spinach', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80' },
  { label: 'Potatoes / Batata', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80' },
  { label: 'Red Onions / Kanda', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80' },
  { label: 'Fresh Coriander', image: 'https://images.unsplash.com/photo-1588879461614-22b62be8fd49?auto=format&fit=crop&w=600&q=80' },
  { label: 'Methi Leaves', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80' },
  { label: 'Green Capsicum', image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=600&q=80' },
  { label: 'Crisp Cucumber', image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=600&q=80' },
  { label: 'Fresh Carrots', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80' },
  { label: 'Alphonso Mangoes', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80' },
  { label: 'Kinnaur Apples', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80' },
  { label: 'Green Chillies', image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80' },
];

export const FarmerDashboard: React.FC = () => {
  const {
    produceList,
    orders,
    addProduceLot,
    updateProduceStock,
    updateProduceItem,
    updateOrderStatus,
    deleteOrder,
    eraseAllOrders,
    resetDemoOrders,
    settleOrderBill,
    settleSocietyOrders,
    societies,
    lockFarmer,
    complaints,
    updateComplaintStatus,
    farmerDashboardTab: activeTab,
    setFarmerDashboardTab: setActiveTab,
    storeSettings,
    t,
  } = useApp();

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    confirmVariant?: 'danger' | 'warning' | 'primary';
    onConfirm: () => void | Promise<void>;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const [showAddLotModal, setShowAddLotModal] = useState(false);
  const [batchViewMode, setBatchViewMode] = useState<'table' | 'cards'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [societyFilter, setSocietyFilter] = useState('all');

  // Prevent background page scrolling when modal is open (handles iOS rubber-banding and desktop wheel chaining)
  useBodyScrollLock(showAddLotModal || confirmModal.isOpen);

  // Add / Edit Lot Form state
  const [harvestMode, setHarvestMode] = useState<'update_existing' | 'create_new'>('update_existing');
  const [selectedProduceId, setSelectedProduceId] = useState<string>('');
  const [quantityMode, setQuantityMode] = useState<'manual_total' | 'add_harvest'>('manual_total');
  const [imageTab, setImageTab] = useState<'presets' | 'upload' | 'url'>('presets');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProduceCategory>('vegetables');
  const [newFarmName, setNewFarmName] = useState('Sahyadri Farmer Collective');
  const [newFarmLocation, setNewFarmLocation] = useState('Narayangaon, Junnar');
  const [newStockKg, setNewStockKg] = useState('150');
  const [newPrice, setNewPrice] = useState('45');
  const [newMarketPrice, setNewMarketPrice] = useState('60');
  const [newUnit, setNewUnit] = useState('kg');
  const [newShelfLife, setNewShelfLife] = useState('4');
  const [newIsOrganic, setNewIsOrganic] = useState(true);
  const [newPesticideFree, setNewPesticideFree] = useState(true);
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80');

  // Select an existing produce item to pre-fill and edit image, name, and stock
  const handleSelectExistingProduce = (prodId: string) => {
    setSelectedProduceId(prodId);
    const prod = produceList.find(p => p.id === prodId);
    if (prod) {
      setNewName(prod.name);
      setNewCategory(prod.category);
      setNewFarmName(prod.farmName || 'Sahyadri Farmer Collective');
      setNewFarmLocation(prod.farmLocation || 'Narayangaon, Junnar');
      setNewStockKg(String(prod.currentStockKg));
      setNewPrice(String(prod.pricePerUnit));
      setNewMarketPrice(String(prod.marketPrice));
      setNewUnit(prod.unit || 'kg');
      setNewShelfLife(String(prod.shelfLifeDays || 4));
      setNewIsOrganic(prod.isOrganic);
      setNewPesticideFree(prod.pesticideFree);
      setNewImage(prod.image);
    }
  };

  // Open modal in Harvest / Update mode
  const handleOpenAddLotModal = () => {
    if (produceList.length > 0) {
      setHarvestMode('update_existing');
      const targetId = selectedProduceId && produceList.some(p => p.id === selectedProduceId)
        ? selectedProduceId
        : produceList[0].id;
      handleSelectExistingProduce(targetId);
    } else {
      setHarvestMode('create_new');
      setNewName('');
      setNewStockKg('100');
      setNewPrice('40');
      setNewMarketPrice('55');
      setNewImage('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80');
    }
    setQuantityMode('manual_total');
    setShowAddLotModal(true);
  };

  // Directly edit any existing produce item
  const handleOpenEditProduce = (item: ProduceItem) => {
    setHarvestMode('update_existing');
    handleSelectExistingProduce(item.id);
    setQuantityMode('manual_total');
    setShowAddLotModal(true);
  };

  // Handle image upload from device
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter orders by search & society filter with unique ID deduplication guard
  const filteredOrders = useMemo(() => {
    const seen = new Set<string>();
    return orders.filter((order) => {
      if (!order || !order.id) return false;
      if (seen.has(order.id)) return false;
      seen.add(order.id);

      const matchesSociety = societyFilter === 'all' || order.societyName.toLowerCase() === societyFilter.toLowerCase();
      const matchesSearch = 
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.flatWing.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.societyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.items.some(i => (i.produceName || '').toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesSociety && matchesSearch;
    });
  }, [orders, societyFilter, searchQuery]);

  // Group orders automatically by society name
  const societyGroups = useMemo(() => {
    return filteredOrders.reduce((acc, order) => {
      const soc = order.societyName || 'General Delivery';
      if (!acc[soc]) {
        acc[soc] = [];
      }
      if (!acc[soc].some(existing => existing.id === order.id)) {
        acc[soc].push(order);
      }
      return acc;
    }, {} as Record<string, Order[]>);
  }, [filteredOrders]);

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

  const handleAddLotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    // Mode 1: Update Existing Product (Name, Image, Quantity manually, Price, Category)
    if (harvestMode === 'update_existing' && selectedProduceId) {
      const existing = produceList.find(p => p.id === selectedProduceId);
      const stockVal = Number(newStockKg) || 0;
      const finalStock = quantityMode === 'add_harvest'
        ? Math.max(0, (existing ? existing.currentStockKg : 0) + stockVal)
        : Math.max(0, stockVal);

      const lotNumber = `LOT-${Math.floor(1000 + Math.random() * 9000)}`;

      await updateProduceItem(selectedProduceId, {
        name: newName.trim(),
        hindiName: newName.trim(),
        marathiName: newName.trim(),
        image: newImage.trim(),
        currentStockKg: finalStock,
        pricePerUnit: Number(newPrice) || 40,
        marketPrice: Number(newMarketPrice) || 55,
        unit: newUnit as any,
        category: newCategory,
        shelfLifeDays: Number(newShelfLife) || 3,
        isOrganic: newIsOrganic,
        pesticideFree: newPesticideFree,
        lotNumber,
        harvestDate: 'Today, 05:30 AM (Sunrise Harvest)',
        farmName: newFarmName,
        farmLocation: newFarmLocation,
      });

      setShowAddLotModal(false);
      return;
    }

    // Mode 2: Create Brand New Produce Lot
    const lotNumber = `LOT-${Math.floor(1000 + Math.random() * 9000)}`;
    addProduceLot({
      name: newName.trim(),
      hindiName: newName.trim(),
      marathiName: newName.trim(),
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
      currentStockKg: Math.max(0, Number(newStockKg) || 100),
      shelfLifeDays: Number(newShelfLife) || 3,
      isOrganic: newIsOrganic,
      pesticideFree: newPesticideFree,
      rating: 4.9,
      reviewsCount: 1,
      image: newImage.trim() || 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=600&q=80',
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
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      
      {/* Top Banner & Farmer Controls */}
      <div className="bg-[#5A5A40] text-white p-4 sm:p-6 rounded-2xl shadow-md border border-[#484833] flex flex-col md:flex-row md:items-center justify-between gap-4 max-w-full">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-serif text-2xl font-bold border border-white/20 shadow-inner shrink-0">
            <Tractor className="w-7 h-7 text-[#EAEAE0]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-serif font-bold text-lg sm:text-xl truncate">
                Farmer & Direct Producer Console
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                Live Console
              </span>
            </div>
            <p className="text-xs text-white/80 mt-0.5 flex items-center gap-1.5 flex-wrap truncate">
              <span className="font-semibold text-white">{storeSettings?.farmerName || 'Kisan Balasaheb Shinde'}</span>
              <span className="opacity-70">•</span>
              <span className="opacity-90">{storeSettings?.farmName || 'Narayangaon Collective'}</span>
              <span className="opacity-70">•</span>
              <span className="font-mono opacity-90">📞 {storeSettings?.farmerPhone || '+91 98221 00987'}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs shadow-xs transition flex items-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-amber-400 text-[#2D2D2A]'
                : 'bg-[#8C4E34] hover:bg-[#783e27] text-white'
            }`}
            title="Open Admin Settings, UPI QR Code, Passcode & Data Hub"
          >
            <Settings className="w-4 h-4" />
            <span>Admin Settings & QR</span>
          </button>

          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setConfirmModal({
                  isOpen: true,
                  title: 'Erase All Orders?',
                  message: `Permanently erase all ${orders.length} orders from the system? This will clear all customer order records immediately.`,
                  confirmLabel: 'Yes, Erase All Orders',
                  confirmVariant: 'danger',
                  onConfirm: async () => {
                    await eraseAllOrders();
                  },
                });
              }}
              className="px-3 py-2 bg-red-600/90 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-red-400/40"
              title="Quickly erase all customer orders"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Erase All ({orders.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowAddLotModal(true)}
            className="px-3.5 py-2 bg-white text-[#5A5A40] hover:bg-[#EAEAE0] rounded-xl font-bold text-xs shadow-xs transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Fresh Harvest Lot</span>
          </button>

          <button
            type="button"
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
      <div className="flex items-center gap-2 border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-1 text-xs overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('society_orders')}
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 whitespace-nowrap ${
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
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'inventory'
              ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#C5C5B5]'
              : 'border-transparent text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Harvest Lots & Stock ({produceList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'complaints'
              ? 'border-[#8C4E34] text-[#8C4E34] dark:text-[#E8A58D]'
              : 'border-transparent text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-[#8C4E34]" />
          <span>Rotten Reports & Quality ({complaints.length})</span>
          {complaints.filter(c => c.status === 'reported').length > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-[#8C4E34] text-white font-bold">
              {complaints.filter(c => c.status === 'reported').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#C5C5B5]'
              : 'border-transparent text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Revenue & Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-2.5 px-3 border-b-2 transition font-bold flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'settings'
              ? 'border-[#8C4E34] text-[#8C4E34] dark:text-[#E8A58D]'
              : 'border-transparent text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>⚙️ Admin Settings & QR</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-red-500/20 text-red-800 dark:text-red-300 font-bold uppercase tracking-wider">
            Erase & Reset
          </span>
        </button>
      </div>

      {/* TAB 1: SOCIETY-WISE ORDER CLUSTERS & BILL SETTLEMENT */}
      {activeTab === 'society_orders' && (
        <div className="space-y-6">
          {/* Controls Bar: Search & Filter */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-[#242422] p-3.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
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

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#2D2D2A]/60 dark:text-zinc-400 shrink-0" />
                <select
                  value={societyFilter}
                  onChange={(e) => setSocietyFilter(e.target.value)}
                  className="bg-[#F5F5F0] dark:bg-[#1E1E1C] px-3 py-2 rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="all">All Housing Societies ({orders.length} orders)</option>
                  {societies.map((s, sIdx) => (
                    <option key={`filter-soc-${s.id || sIdx}-${sIdx}`} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {orders.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmModal({
                      isOpen: true,
                      title: 'Erase All Orders?',
                      message: `Permanently erase all ${orders.length} orders from the system? This action will immediately clear customer order histories and active deliveries.`,
                      confirmLabel: 'Yes, Erase All Orders',
                      confirmVariant: 'danger',
                      onConfirm: async () => {
                        await eraseAllOrders();
                      },
                    });
                  }}
                  className="px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                  title="Erase all orders from database and storage"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  <span>Erase All Orders ({orders.length})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await resetDemoOrders();
                  }}
                  className="px-3 py-2 rounded-lg bg-[#5A5A40]/10 hover:bg-[#5A5A40]/20 text-[#5A5A40] dark:text-[#C5C5B5] border border-[#5A5A40]/30 text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                  title="Restore sample demo orders"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Load Demo Orders</span>
                </button>
              )}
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
              {uniqueSocieties.map((societyName, sIdx) => {
                const societyOrders = societyGroups[societyName] || [];
                const societyTotal = societyOrders.reduce((sum, o) => sum + o.total, 0);
                const pendingOrders = societyOrders.filter(o => !o.billSettled);
                const allSettled = societyOrders.every(o => o.billSettled);

                return (
                  <div 
                    key={`society-cluster-${societyName || sIdx}-${sIdx}`}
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
                      {societyOrders.map((order, oIdx) => {
                        const isOnline = order.paymentMethod === 'online' || order.paymentMethod === 'upi';
                        const isSettled = order.billSettled || order.paymentStatus === 'settled';

                        return (
                          <div 
                            key={`soc-order-${order.id || oIdx}-${oIdx}`}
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

                              {/* Payment Status Badges & Delete */}
                              <div className="text-right flex flex-col items-end gap-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-[10px] font-bold text-[#8C4E34]">
                                    #{order.orderNumber}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setConfirmModal({
                                        isOpen: true,
                                        title: `Delete Order #${order.orderNumber}?`,
                                        message: `Permanently delete order #${order.orderNumber} for ${order.customerName}? This will remove it from the system records.`,
                                        confirmLabel: 'Delete Order',
                                        confirmVariant: 'danger',
                                        onConfirm: () => {
                                          deleteOrder(order.id);
                                        },
                                      });
                                    }}
                                    title="Delete this order"
                                    className="p-1 rounded-md text-[#2D2D2A]/30 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                                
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
                                  <div key={`${item.produceId || 'item'}-${idx}`} className="flex justify-between items-center py-1 text-xs">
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
        <div className="space-y-4 max-w-full overflow-x-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white">
                Live Farm Stock & Harvest Batches
              </h3>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400">
                Adjust pricing, replenish harvested weights, or mark items depleted in real time.
              </p>
            </div>
            
            <div className="flex items-center gap-2 flex-wrap self-start sm:self-center">
              {/* Table / Cards View Switcher */}
              <div className="flex items-center p-1 bg-[#EAEAE0] dark:bg-[#2D2D2A] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38]">
                <button
                  type="button"
                  onClick={() => setBatchViewMode('table')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    batchViewMode === 'table'
                      ? 'bg-white dark:bg-[#1E1E1C] text-[#2D2D2A] dark:text-white shadow-2xs'
                      : 'text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A]'
                  }`}
                  title="Batch Management Table"
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Table View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBatchViewMode('cards')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    batchViewMode === 'cards'
                      ? 'bg-white dark:bg-[#1E1E1C] text-[#2D2D2A] dark:text-white shadow-2xs'
                      : 'text-[#2D2D2A]/60 dark:text-zinc-400 hover:text-[#2D2D2A]'
                  }`}
                  title="Card Grid View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards View</span>
                </button>
              </div>

              <button
                onClick={handleOpenAddLotModal}
                className="px-3.5 py-2 bg-[#5A5A40] hover:bg-[#484833] text-white rounded-xl font-bold text-xs transition flex items-center gap-1.5 shrink-0 shadow-2xs active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add Harvest Batch</span>
              </button>
            </div>
          </div>

          {/* Batch Management Table View (with overflow-x-auto & explicit width constraints) */}
          {batchViewMode === 'table' && (
            <div className="w-full max-w-full min-w-0 bg-white dark:bg-[#242422] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] overflow-hidden shadow-2xs">
              {/* Mobile swipe hint banner */}
              <div className="md:hidden px-3.5 py-2 bg-[#F5F5F0] dark:bg-[#20201E] border-b border-[#DCDCD2]/70 dark:border-[#3D3D38] flex items-center justify-between text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="text-base leading-none">⇄</span>
                  <span>Swipe horizontally to view all batch columns</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 bg-[#5A5A40]/10 dark:bg-[#5A5A40]/25 rounded-md font-mono font-bold">
                  6 columns
                </span>
              </div>

              {/* Horizontal Scroll Wrapper */}
              <div className="w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain touch-pan-x">
                <table className="w-full min-w-[720px] max-w-full text-left text-xs table-auto divide-y divide-[#DCDCD2]/60 dark:divide-[#3D3D38]">
                  <thead className="bg-[#EAEAE0] dark:bg-[#2D2D2A] border-b border-[#DCDCD2] dark:border-[#3D3D38] font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider">
                    <tr>
                      <th scope="col" className="w-[230px] min-w-[210px] max-w-[250px] p-3.5 whitespace-nowrap">Produce & Batch</th>
                      <th scope="col" className="w-[160px] min-w-[140px] max-w-[180px] p-3.5 whitespace-nowrap">Farm Location</th>
                      <th scope="col" className="w-[140px] min-w-[120px] max-w-[150px] p-3.5 whitespace-nowrap">Stock Left</th>
                      <th scope="col" className="w-[120px] min-w-[100px] max-w-[130px] p-3.5 whitespace-nowrap">Price / Unit</th>
                      <th scope="col" className="w-[180px] min-w-[160px] max-w-[200px] p-3.5 whitespace-nowrap">Stock Quick Adjust</th>
                      <th scope="col" className="w-[100px] min-w-[90px] max-w-[110px] p-3.5 whitespace-nowrap text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCDCD2]/60 dark:divide-[#3D3D38]">
                    {produceList.map((item, pIdx) => (
                      <tr key={`produce-row-${item.id || pIdx}-${pIdx}`} className="hover:bg-[#EAEAE0]/40 dark:hover:bg-[#2D2D2A]/40 transition">
                        <td className="w-[230px] min-w-[210px] max-w-[250px] p-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover bg-[#EAEAE0] dark:bg-[#1E1E1C] shrink-0 border border-[#DCDCD2]/60 dark:border-[#3D3D38]"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="font-serif font-bold text-[#2D2D2A] dark:text-white text-sm truncate">
                                {item.name}
                              </div>
                              <div className="text-[11px] font-mono text-[#8C4E34] font-semibold">
                                #{item.lotNumber}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="w-[160px] min-w-[140px] max-w-[180px] p-3.5">
                          <div className="text-[#2D2D2A] dark:text-zinc-200 font-medium truncate">
                            {item.farmName}
                          </div>
                          <div className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 truncate">
                            {item.farmLocation || 'Direct Farm Harvest • Sole Producer'}
                          </div>
                        </td>

                        <td className="w-[140px] min-w-[120px] max-w-[150px] p-3.5 whitespace-nowrap">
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

                        <td className="w-[120px] min-w-[100px] max-w-[130px] p-3.5 whitespace-nowrap">
                          <div className="font-serif font-bold text-[#2D2D2A] dark:text-white">
                            ₹{item.pricePerUnit} <span className="text-[10px] font-normal text-[#2D2D2A]/60 dark:text-zinc-400">/{item.unit}</span>
                          </div>
                          <div className="text-[10px] text-[#2D2D2A]/40 dark:text-zinc-400 line-through">
                            Market: ₹{item.marketPrice}
                          </div>
                        </td>

                        <td className="w-[180px] min-w-[160px] max-w-[200px] p-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateProduceStock(item.id, Math.max(0, item.currentStockKg - 10))}
                              className="px-2.5 py-1 bg-[#EAEAE0] dark:bg-[#2D2D2A] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-300 rounded-lg font-bold text-xs active:scale-95 transition"
                              title="Reduce 10"
                            >
                              -10
                            </button>
                            <button
                              type="button"
                              onClick={() => updateProduceStock(item.id, item.currentStockKg + 25)}
                              className="px-2.5 py-1 bg-[#5A5A40] text-white hover:bg-[#484833] rounded-lg font-bold text-xs active:scale-95 transition"
                              title="Add 25"
                            >
                              +25
                            </button>
                            <button
                              type="button"
                              onClick={() => updateProduceStock(item.id, 0)}
                              className="px-2.5 py-1 bg-[#8C4E34]/15 text-[#8C4E34] dark:text-[#E8A58D] hover:bg-[#8C4E34]/25 rounded-lg font-bold text-[11px] active:scale-95 transition"
                              title="Deplete"
                            >
                              0 kg
                            </button>
                          </div>
                        </td>

                        <td className="w-[100px] min-w-[90px] max-w-[110px] p-3.5 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenEditProduce(item)}
                            className="px-3 py-1.5 bg-[#5A5A40]/10 hover:bg-[#5A5A40]/20 text-[#5A5A40] dark:text-[#C5C5B5] rounded-lg font-bold text-xs inline-flex items-center gap-1.5 transition active:scale-95 border border-[#5A5A40]/20"
                            title="Edit product name, image, price and stock"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Alternative Cards Grid View */}
          {batchViewMode === 'cards' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {produceList.map((item, pIdx) => (
                <div 
                  key={`produce-card-${item.id || pIdx}-${pIdx}`} 
                  className="bg-white dark:bg-[#242422] p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-[#EAEAE0] dark:bg-[#1E1E1C] shrink-0 border border-[#DCDCD2] dark:border-[#3D3D38]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif font-bold text-sm text-[#2D2D2A] dark:text-white truncate">
                          {item.name}
                        </h4>
                        <span className="text-[10px] font-mono text-[#8C4E34] bg-[#8C4E34]/10 px-2 py-0.5 rounded-full font-bold shrink-0">
                          #{item.lotNumber}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B0] truncate mt-0.5">
                        {item.farmName} • Sole Producer
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs border-t border-[#DCDCD2]/60 dark:border-[#3D3D38]">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#2D2D2A]/60 dark:text-zinc-400 block">
                        Price / Unit
                      </span>
                      <span className="font-serif font-bold text-sm text-[#2D2D2A] dark:text-white">
                        ₹{item.pricePerUnit} <span className="text-[10px] font-normal text-zinc-400">/{item.unit}</span>
                      </span>
                      <span className="text-[10px] text-zinc-400 line-through block">
                        Mkt: ₹{item.marketPrice}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#2D2D2A]/60 dark:text-zinc-400 block">
                        Stock Left
                      </span>
                      <span className="font-serif font-bold text-sm text-[#5A5A40] dark:text-[#C5C5B5]">
                        {item.currentStockKg} {item.unit}
                      </span>
                      <div className="w-full h-1.5 bg-[#EAEAE0] dark:bg-[#1E1E1C] rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-[#5A5A40] rounded-full"
                          style={{ width: `${Math.min(100, (item.currentStockKg / 200) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Edit Product & Image Button */}
                  <div className="pt-2 border-t border-[#DCDCD2]/60 dark:border-[#3D3D38]">
                    <button
                      type="button"
                      onClick={() => handleOpenEditProduce(item)}
                      className="w-full py-2 px-3 bg-[#5A5A40]/10 hover:bg-[#5A5A40]/20 text-[#5A5A40] dark:text-[#C5C5B5] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-98 border border-[#5A5A40]/20"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit Product, Image & Stock</span>
                    </button>
                  </div>

                  {/* Quick Stock Adjust Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#DCDCD2]/60 dark:border-[#3D3D38]">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Quick Stock:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateProduceStock(item.id, Math.max(0, item.currentStockKg - 10))}
                        className="px-3 py-1.5 bg-[#EAEAE0] dark:bg-[#2D2D2A] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-300 rounded-lg font-bold text-xs active:scale-95 transition"
                        title="Reduce 10"
                      >
                        -10
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProduceStock(item.id, item.currentStockKg + 25)}
                        className="px-3 py-1.5 bg-[#5A5A40] text-white hover:bg-[#484833] rounded-lg font-bold text-xs active:scale-95 transition"
                        title="Add 25"
                      >
                        +25
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProduceStock(item.id, 0)}
                        className="px-3 py-1.5 bg-[#8C4E34]/15 text-[#8C4E34] dark:text-[#E8A58D] hover:bg-[#8C4E34]/25 rounded-lg font-bold text-xs active:scale-95 transition"
                        title="Deplete"
                      >
                        0 kg
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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

      {/* TAB: ROTTEN REPORTS & QUALITY COMPLAINTS */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#242422] p-4 sm:p-5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2D2A] dark:text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-[#8C4E34]" />
                  <span>Resident Rotten Produce Reports & Replacement Requests</span>
                </h3>
                <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                  Direct resident feedback for spoiled, rotten, or damaged harvest. Settle replacements or refunds with zero friction.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#8C4E34] bg-[#8C4E34]/10 px-3 py-1 rounded-full border border-[#8C4E34]/20">
                  {complaints.filter(c => c.status === 'reported').length} Pending Action
                </span>
              </div>
            </div>
          </div>

          {complaints.length === 0 ? (
            <div className="bg-white dark:bg-[#242422] rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] p-12 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h4 className="font-serif font-bold text-lg text-[#2D2D2A] dark:text-white">
                Zero Quality Complaints
              </h4>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 max-w-md mx-auto">
                All delivered produce lots across societies are reported fresh and top-grade. If any resident reports a rotten item, it will appear here instantly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {complaints.map((comp, cIdx) => {
                const isPending = comp.status === 'reported';
                const isReplaced = comp.status === 'replacement_scheduled';
                const isRefunded = comp.status === 'refund_issued';
                const isResolved = comp.status === 'resolved';

                return (
                  <div 
                    key={`farmer-comp-${comp.id || cIdx}-${cIdx}`}
                    className={`bg-white dark:bg-[#242422] rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition shadow-2xs ${
                      isPending 
                        ? 'border-[#8C4E34]/40 dark:border-[#8C4E34]/50 ring-1 ring-[#8C4E34]/20' 
                        : 'border-[#DCDCD2] dark:border-[#3D3D38]'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Top Row: Produce & Status */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#2D2D2A] dark:text-white">
                              {comp.produceName}
                            </span>
                            {comp.quantity && (
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#EAEAE0] dark:bg-[#33332E] text-[#2D2D2A] dark:text-zinc-300">
                                {comp.quantity}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400">
                            Reported {comp.createdAt}
                          </span>
                        </div>

                        {/* Status badge */}
                        <div>
                          {isPending && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/40 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              <span>Needs Action</span>
                            </span>
                          )}
                          {isReplaced && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/40 flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              <span>Replacement In Drop</span>
                            </span>
                          )}
                          {isRefunded && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300/40 flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              <span>Refund Issued</span>
                            </span>
                          )}
                          {isResolved && (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                              <CheckCheck className="w-3 h-3" />
                              <span>Resolved</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Society & Resident Details */}
                      <div className="p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2]/60 dark:border-[#3D3D38] space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold text-[#2D2D2A] dark:text-white">
                            <MapPin className="w-3.5 h-3.5 text-[#8C4E34] shrink-0" />
                            <span>{comp.societyName}</span>
                          </div>
                          <div className="flex items-center gap-1 font-semibold text-[#5A5A40] dark:text-[#C5C5B5]">
                            <Home className="w-3.5 h-3.5 shrink-0" />
                            <span>Flat {comp.flatWing}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#2D2D2A]/80 dark:text-zinc-300 pt-1 border-t border-[#DCDCD2]/40 dark:border-[#33332E]">
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3 text-zinc-400 shrink-0" />
                            <span>{comp.customerName}</span>
                          </div>
                          {comp.customerPhone && (
                            <div className="flex items-center gap-1 text-zinc-500">
                              <Phone className="w-3 h-3 shrink-0" />
                              <span>{comp.customerPhone}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Issue Description & Reason */}
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase text-[#8C4E34] tracking-wider">
                            Issue:
                          </span>
                          <span className="font-semibold text-[#2D2D2A] dark:text-zinc-200 capitalize">
                            {comp.issueType.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-[#2D2D2A]/80 dark:text-zinc-300 text-xs italic bg-[#FBFBFA] dark:bg-[#20201E] p-2 rounded-lg border border-[#DCDCD2]/50 dark:border-[#33332E]">
                          "{comp.description}"
                        </p>
                      </div>

                      {/* Preferred Resolution Request */}
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[10px] font-bold text-[#2D2D2A]/60 dark:text-zinc-400">
                          Resident Request:
                        </span>
                        <span className="font-bold text-[#5A5A40] dark:text-[#C5C5B5] capitalize">
                          {comp.preferredAction === 'replacement_tomorrow' 
                            ? 'Fresh Replacement in Next Delivery' 
                            : comp.preferredAction === 'refund_upi'
                            ? 'Direct UPI Refund'
                            : 'Order Credit'}
                        </span>
                      </div>

                      {/* Resolution Notes if already taken */}
                      {comp.resolutionNotes && (
                        <div className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800/40">
                          <span className="font-bold">Farmer Settlement: </span>
                          {comp.resolutionNotes}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons for Farmer */}
                    <div className="pt-3 border-t border-[#DCDCD2] dark:border-[#3D3D38] flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateComplaintStatus(
                          comp.id, 
                          'replacement_scheduled', 
                          'Approved by farmer: fresh replacement will be delivered in tomorrow morning society drop.'
                        )}
                        className="flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Send Free Replacement</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateComplaintStatus(
                          comp.id, 
                          'refund_issued', 
                          'Farmer settled: 100% refund issued to resident UPI.'
                        )}
                        className="py-1.5 px-2.5 rounded-xl bg-[#8C4E34] hover:bg-[#733F2B] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap"
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>Issue Refund</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateComplaintStatus(
                          comp.id, 
                          'resolved', 
                          'Issue settled directly with resident.'
                        )}
                        className="py-1.5 px-2 rounded-xl bg-[#EAEAE0] dark:bg-[#33332E] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-200 font-semibold text-xs transition whitespace-nowrap"
                      >
                        <span>Mark Resolved</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: APP & STORE SETTINGS (FARMER CUSTOMIZATION) */}
      {activeTab === 'settings' && (
        <FarmerStoreSettings />
      )}

      {/* Modal: Add or Edit Produce Lot */}
      {showAddLotModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto overflow-x-hidden overscroll-contain"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddLotModal(false);
          }}
        >
          <div 
            className="bg-white dark:bg-[#242422] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-[#DCDCD2] dark:border-[#3D3D38] max-h-[90vh] flex flex-col my-auto min-w-0 max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex justify-between items-center bg-[#FBFBFA] dark:bg-[#20201E] shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center shrink-0">
                  {harvestMode === 'update_existing' ? (
                    <Pencil className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-[#2D2D2A] dark:text-white truncate">
                    {harvestMode === 'update_existing' ? 'Harvest & Edit Product Details' : 'Add New Produce Lot'}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-[#2D2D2A]/60 dark:text-zinc-400 truncate">
                    {harvestMode === 'update_existing' 
                      ? 'Update name, image, stock quantity, or replenish morning harvest' 
                      : 'Add a new farm item to the society catalog'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddLotModal(false)}
                className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] flex items-center justify-center text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#DCDCD2] transition shrink-0 ml-2"
              >
                ✕
              </button>
            </div>

            {/* Mode Switcher Tabs (Edit Existing vs New) */}
            <div className="px-3 sm:px-5 pt-3 pb-1 border-b border-[#DCDCD2]/60 dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1E1E1C]/50 flex gap-2 shrink-0 min-w-0 max-w-full">
              <button
                type="button"
                onClick={() => {
                  setHarvestMode('update_existing');
                  if (produceList.length > 0) {
                    const targetId = selectedProduceId || produceList[0].id;
                    handleSelectExistingProduce(targetId);
                  }
                }}
                className={`flex-1 min-w-0 py-2 px-2 text-center text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
                  harvestMode === 'update_existing'
                    ? 'bg-[#5A5A40] text-white shadow-2xs'
                    : 'bg-white dark:bg-[#2A2A27] text-[#2D2D2A] dark:text-zinc-300 border border-[#DCDCD2] dark:border-[#3D3D38] hover:bg-[#EAEAE0]'
                }`}
              >
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Edit Existing ({produceList.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHarvestMode('create_new');
                  setSelectedProduceId('');
                  setNewName('');
                  setNewStockKg('100');
                  setNewPrice('40');
                  setNewMarketPrice('55');
                  setNewImage('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80');
                }}
                className={`flex-1 min-w-0 py-2 px-2 text-center text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
                  harvestMode === 'create_new'
                    ? 'bg-[#5A5A40] text-white shadow-2xs'
                    : 'bg-white dark:bg-[#2A2A27] text-[#2D2D2A] dark:text-zinc-300 border border-[#DCDCD2] dark:border-[#3D3D38] hover:bg-[#EAEAE0]'
                }`}
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">+ Create New</span>
              </button>
            </div>

            <form onSubmit={handleAddLotSubmit} className="p-3.5 sm:p-5 overflow-y-auto overflow-x-hidden overscroll-contain space-y-4 text-xs w-full max-w-full min-w-0">
              {/* If editing existing, select which product */}
              {harvestMode === 'update_existing' && (
                <div className="w-full min-w-0 bg-[#F5F5F0] dark:bg-[#1E1E1C] p-3 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-1.5">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-200 block">
                    Select Produce to Edit / Harvest *
                  </label>
                  <select
                    value={selectedProduceId}
                    onChange={(e) => handleSelectExistingProduce(e.target.value)}
                    className="w-full min-w-0 p-2.5 rounded-xl bg-white dark:bg-[#282825] border border-[#DCDCD2] dark:border-[#3D3D38] font-bold text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  >
                    {produceList.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.name} — Current Stock: {prod.currentStockKg} {prod.unit} (₹{prod.pricePerUnit}/{prod.unit})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Produce Name */}
              <div className="w-full min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300">
                    Produce Name (Shown to Customers) *
                  </label>
                  {harvestMode === 'update_existing' && (
                    <span className="text-[10px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold">
                      Editable anytime
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Sweet Country Tomatoes / गावरान टोमॅटो"
                  className="w-full min-w-0 p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              {/* Produce Image Selector & Uploader */}
              <div className="w-full min-w-0 bg-[#FBFBFA] dark:bg-[#20201E] p-3 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Product Image & Photo</span>
                  </label>
                  <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400">
                    Tap a preset, upload file, or paste URL
                  </span>
                </div>

                {/* Current Image Preview */}
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={newImage || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80'}
                      alt="Selected produce"
                      className="w-16 h-16 rounded-xl object-cover border-2 border-[#5A5A40] bg-[#EAEAE0] dark:bg-[#1E1E1C]"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute -bottom-1.5 -right-1 bg-[#5A5A40] text-white text-[9px] font-bold px-1.5 py-0.2 rounded-md shadow-2xs">
                      Active
                    </span>
                  </div>

                  {/* Image Tab Buttons */}
                  <div className="flex-1 space-y-1.5">
                    <div className="flex gap-1 bg-[#EAEAE0] dark:bg-[#2A2A27] p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setImageTab('presets')}
                        className={`flex-1 py-1 px-1.5 rounded-md text-[11px] font-bold transition text-center ${
                          imageTab === 'presets'
                            ? 'bg-white dark:bg-[#1E1E1C] text-[#2D2D2A] dark:text-white shadow-2xs'
                            : 'text-[#2D2D2A]/70 dark:text-zinc-400 hover:text-[#2D2D2A]'
                        }`}
                      >
                        Presets
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab('upload')}
                        className={`flex-1 py-1 px-1.5 rounded-md text-[11px] font-bold transition text-center ${
                          imageTab === 'upload'
                            ? 'bg-white dark:bg-[#1E1E1C] text-[#2D2D2A] dark:text-white shadow-2xs'
                            : 'text-[#2D2D2A]/70 dark:text-zinc-400 hover:text-[#2D2D2A]'
                        }`}
                      >
                        Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab('url')}
                        className={`flex-1 py-1 px-1.5 rounded-md text-[11px] font-bold transition text-center ${
                          imageTab === 'url'
                            ? 'bg-white dark:bg-[#1E1E1C] text-[#2D2D2A] dark:text-white shadow-2xs'
                            : 'text-[#2D2D2A]/70 dark:text-zinc-400 hover:text-[#2D2D2A]'
                        }`}
                      >
                        URL
                      </button>
                    </div>

                    {imageTab === 'upload' && (
                      <label className="flex items-center justify-center gap-1.5 py-2 px-3 border border-dashed border-[#5A5A40] rounded-xl cursor-pointer hover:bg-[#5A5A40]/5 transition text-center">
                        <Camera className="w-3.5 h-3.5 text-[#5A5A40]" />
                        <span className="text-[11px] font-bold text-[#5A5A40] dark:text-[#C5C5B5]">
                          Choose Photo from Device
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageFileUpload}
                        />
                      </label>
                    )}

                    {imageTab === 'url' && (
                      <input
                        type="url"
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full p-2 rounded-lg bg-white dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-[11px] text-[#2D2D2A] dark:text-white font-mono"
                      />
                    )}
                  </div>
                </div>

                {/* Preset Chips Grid */}
                {imageTab === 'presets' && (
                  <div className="pt-1 min-w-0 max-w-full">
                    <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 font-semibold block mb-1.5">
                      Quick Pick Popular Farm Items:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto overflow-x-hidden pr-1 min-w-0 max-w-full">
                      {PRODUCE_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setNewImage(preset.image)}
                          className={`flex items-center gap-1.5 p-1 rounded-lg border text-left transition min-w-0 max-w-full ${
                            newImage === preset.image
                              ? 'border-[#5A5A40] bg-[#5A5A40]/10 font-bold text-[#5A5A40] dark:text-white'
                              : 'border-[#DCDCD2]/60 dark:border-[#33332E] hover:bg-[#EAEAE0] dark:hover:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300'
                          }`}
                        >
                          <img
                            src={preset.image}
                            alt={preset.label}
                            className="w-6 h-6 rounded-md object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[10px] truncate leading-tight flex-1 min-w-0">
                            {preset.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Quantity / Stock Management (Manually Set Total or Add Harvest) */}
              <div className="w-full min-w-0 bg-[#F5F5F0] dark:bg-[#1E1E1C] p-3 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-200">
                    Stock Quantity ({newUnit || 'kg'}) *
                  </label>
                  {harvestMode === 'update_existing' && (
                    <div className="flex gap-1 flex-wrap shrink-0">
                      <button
                        type="button"
                        onClick={() => setQuantityMode('manual_total')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition whitespace-nowrap ${
                          quantityMode === 'manual_total'
                            ? 'bg-[#5A5A40] text-white'
                            : 'bg-white dark:bg-[#2A2A27] text-[#2D2D2A] dark:text-zinc-300'
                        }`}
                      >
                        Set Exact Total
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuantityMode('add_harvest')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition whitespace-nowrap ${
                          quantityMode === 'add_harvest'
                            ? 'bg-[#5A5A40] text-white'
                            : 'bg-white dark:bg-[#2A2A27] text-[#2D2D2A] dark:text-zinc-300'
                        }`}
                      >
                        + Add To Stock
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    required
                    min="0"
                    value={newStockKg}
                    onChange={(e) => setNewStockKg(e.target.value)}
                    placeholder="Enter quantity"
                    className="flex-1 p-2.5 rounded-xl bg-white dark:bg-[#282825] border border-[#DCDCD2] dark:border-[#3D3D38] font-bold text-sm text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                  <span className="font-bold text-xs text-[#5A5A40] dark:text-[#C5C5B5] px-2 py-1 bg-white dark:bg-[#282825] rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38]">
                    {newUnit || 'kg'}
                  </span>
                </div>

                {harvestMode === 'update_existing' && quantityMode === 'add_harvest' && selectedProduceId && (
                  <p className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold">
                    Current stock: {produceList.find(p => p.id === selectedProduceId)?.currentStockKg || 0} {newUnit}. Adding {newStockKg || 0} will make new total: {(produceList.find(p => p.id === selectedProduceId)?.currentStockKg || 0) + (Number(newStockKg) || 0)} {newUnit}.
                  </p>
                )}

                {/* Quick adjustments */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 min-w-0 max-w-full">
                  <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 font-bold mr-1 shrink-0">Quick:</span>
                  {[10, 25, 50, 100].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => {
                        const current = Number(newStockKg) || 0;
                        setNewStockKg(String(current + step));
                      }}
                      className="px-2 py-1 bg-white dark:bg-[#2A2A27] hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] rounded-md font-bold text-[11px] text-[#2D2D2A] dark:text-zinc-200 border border-[#DCDCD2]/60 dark:border-[#3D3D38] transition active:scale-95 shrink-0"
                    >
                      +{step}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setNewStockKg('0')}
                    className="px-2 py-1 bg-[#8C4E34]/15 hover:bg-[#8C4E34]/25 text-[#8C4E34] dark:text-[#E8A58D] rounded-md font-bold text-[11px] transition active:scale-95 sm:ml-auto shrink-0"
                  >
                    Clear (0)
                  </button>
                </div>
              </div>

              {/* Pricing & Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full min-w-0">
                <div className="min-w-0">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">
                    Farmer Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full min-w-0 p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                <div className="min-w-0">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">
                    Market Price (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newMarketPrice}
                    onChange={(e) => setNewMarketPrice(e.target.value)}
                    className="w-full min-w-0 p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                <div className="min-w-0">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">
                    Unit
                  </label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full min-w-0 p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  >
                    <option value="kg">kg</option>
                    <option value="500g">500g</option>
                    <option value="250g">250g</option>
                    <option value="bunch">bunch</option>
                    <option value="box">box</option>
                    <option value="pack">pack</option>
                    <option value="dozen">dozen</option>
                    <option value="pc">pc</option>
                  </select>
                </div>
              </div>

              {/* Category & Shelf life */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
                <div className="min-w-0">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full min-w-0 p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  >
                    <option value="vegetables">Fresh Vegetables</option>
                    <option value="fruits">Crisp Fruits</option>
                    <option value="leafy">Leafy Greens</option>
                    <option value="roots">Roots & Tubers</option>
                    <option value="staples">Daily Staples</option>
                    <option value="bundles">Farm Bundles</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 block mb-1">
                    Shelf Life (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newShelfLife}
                    onChange={(e) => setNewShelfLife(e.target.value)}
                    className="w-full min-w-0 p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>
              </div>

              {/* Organic and Pesticide Free badges */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 min-w-0 max-w-full">
                <label className="flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={newIsOrganic}
                    onChange={(e) => setNewIsOrganic(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A5A40] accent-[#5A5A40]"
                  />
                  <span className="font-semibold text-xs text-[#2D2D2A] dark:text-zinc-300 whitespace-nowrap">
                    100% Organic Certified
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={newPesticideFree}
                    onChange={(e) => setNewPesticideFree(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A5A40] accent-[#5A5A40]"
                  />
                  <span className="font-semibold text-xs text-[#2D2D2A] dark:text-zinc-300 whitespace-nowrap">
                    Pesticide Free
                  </span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-[#DCDCD2]/60 dark:border-[#3D3D38] flex flex-wrap sm:flex-nowrap justify-end gap-2 min-w-0 max-w-full">
                <button
                  type="button"
                  onClick={() => setShowAddLotModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 font-bold active:scale-95 transition text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#5A5A40] text-white hover:bg-[#484833] font-bold shadow-xs active:scale-95 transition flex items-center justify-center gap-1.5 min-w-0"
                >
                  {harvestMode === 'update_existing' ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span className="truncate">Save Changes & Update Stock</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 shrink-0" />
                      <span className="truncate">Publish New Produce Lot</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        confirmVariant={confirmModal.confirmVariant}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
};
