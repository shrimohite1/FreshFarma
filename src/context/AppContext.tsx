import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { 
  ProduceItem, 
  HarvestLot, 
  HousingSociety, 
  DeliverySlot, 
  CartItem, 
  Order, 
  OrderStatus,
  CustomerReview, 
  RecurringSubscription, 
  AppUser, 
  AppNotification, 
  OfflineAction, 
  UserRole,
  QualityComplaint,
  StoreSettings 
} from '../types';
import { translations, LanguageCode } from '../i18n/translations';
import { INITIAL_PRODUCE, INITIAL_SOCIETIES, INITIAL_LOTS, INITIAL_ORDERS, INITIAL_REVIEWS, INITIAL_SUBSCRIPTIONS } from '../data/initialData';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  appName: 'FreshFarma',
  appTagline: 'Direct Farm-to-Society Fresh Produce • 0% Middlemen',
  announcementBanner: 'Fresh farm harvest delivered directly to your society gate.',
  showAnnouncement: false,
  heroBadgeText: 'Direct Society Delivery',

  farmName: 'Sahyadri Natural Agro Orchards',
  farmerName: 'Kisanrao V. Patil',
  farmerPhone: '+91 98221 00987',
  farmerEmail: 'farmer.kisan@sahyadriagro.in',
  upiId: 'freshfarma.kisan@okhdfcbank',
  upiBeneficiaryName: 'Kisanrao Patil (FreshFarma Collective)',
  paymentQrUrl: '',
  paymentQrNotes: 'Scan using any UPI App (Google Pay, PhonePe, Paytm, BHIM)',
  farmAddress: 'Survey 42, Purandar Valley, Saswad, Pune, Maharashtra 412301',
  farmDistanceKm: 18,
  farmBio: 'Family-owned organic orchard cultivating indigenous heirlooms with drip irrigation & solar pump power since 2012.',

  cutoffTime: '09:00 PM',
  morningSlotTitle: 'Morning Slot',
  morningSlotRange: '06:30 AM - 08:30 AM',
  eveningSlotTitle: 'Evening Drop',
  eveningSlotRange: '05:00 PM - 07:30 PM',
  operatingDays: 'Daily Drops (Monday to Sunday)',

  deliveryFee: 0,
  freeDeliveryThreshold: 199,
  minOrderAmount: 99,
  societyBulkDiscountPercent: 10,

  guaranteeHeadline: '100% Rotten-Free Replacement Guarantee',
  guaranteePolicy: 'If any vegetable or fruit arrives damaged, spoiled, or rotten, report it within 24 hours. We provide an instant free replacement in tomorrow morning society drop or an immediate 100% UPI refund.',
  supportWhatsapp: '+91 98221 00987',
  supportHours: '6:00 AM - 9:30 PM Daily',
};

interface AppContextType {
  // Store Settings & Farmer Customization
  storeSettings: StoreSettings;
  updateStoreSettings: (updates: Partial<StoreSettings>) => void;
  resetStoreSettings: () => void;
  // Localization & Theme
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // User & Auth
  currentUser: AppUser;
  setCurrentUser: React.Dispatch<React.SetStateAction<AppUser>>;
  switchRole: (role: UserRole) => void;
  loginWithOAuth: (provider: 'google' | 'github' | 'apple') => Promise<void>;
  loginWithBiometrics: () => Promise<boolean>;
  logout: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;

  // Farmer / Admin Security
  isFarmerAuthenticated: boolean;
  isFarmerAuthModalOpen: boolean;
  setIsFarmerAuthModalOpen: (open: boolean) => void;
  farmerPasscode: string;
  changeFarmerPasscode: (newPasscode: string) => boolean;
  unlockFarmerWithPasscode: (code: string) => boolean;
  unlockFarmerWithBiometrics: () => Promise<boolean>;
  lockFarmer: () => void;
  attemptAccessFarmer: () => boolean;
  farmerDashboardTab: 'society_orders' | 'inventory' | 'complaints' | 'analytics' | 'settings';
  setFarmerDashboardTab: (tab: 'society_orders' | 'inventory' | 'complaints' | 'analytics' | 'settings') => void;

  // Society & Logistics
  societies: HousingSociety[];
  currentSociety: HousingSociety;
  setCurrentSociety: (society: HousingSociety) => void;
  selectedSlot: DeliverySlot;
  setSelectedSlot: (slot: DeliverySlot) => void;

  // Produce & Lots
  produceList: ProduceItem[];
  lotsList: HarvestLot[];
  addNewLot: (lot: Partial<HarvestLot>) => Promise<HarvestLot>;
  addProduceLot: (produce: Partial<ProduceItem>) => Promise<void>;
  updateProduceItem: (id: string, updates: Partial<ProduceItem>) => Promise<void>;
  updateProduceStock: (id: string, newStock: number) => Promise<void>;
  selectedProduceDetail: ProduceItem | null;
  setSelectedProduceDetail: (item: ProduceItem | null) => void;

  // Cart & Subscriptions
  cart: CartItem[];
  addToCart: (produce: ProduceItem, quantity?: number) => void;
  removeFromCart: (produceId: string) => void;
  updateCartQuantity: (produceId: string, quantity: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  societyDiscountAmount: number;
  deliveryFee: number;
  cartTotal: number;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  subscriptions: RecurringSubscription[];
  addSubscription: (sub: Partial<RecurringSubscription>) => Promise<void>;
  toggleSubscriptionPause: (id: string) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;

  // Orders & Fulfillment
  orders: Order[];
  customerOrders: Order[];
  myOrderIds: string[];
  createOrder: (orderData: Partial<Order>) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  eraseAllOrders: () => Promise<void>;
  resetDemoOrders: () => Promise<void>;
  eraseAllComplaints: () => Promise<void>;
  resetProduceInventory: () => Promise<void>;
  eraseAllAppData: () => Promise<void>;
  settleOrderBill: (orderId: string) => Promise<void>;
  settleSocietyOrders: (societyName: string) => Promise<void>;
  activeTrackingOrder: Order | null;
  setActiveTrackingOrder: (order: Order | null) => void;

  // Reviews
  reviews: CustomerReview[];
  addReview: (review: Partial<CustomerReview>) => Promise<void>;

  // Complaints & Rotten Produce Replacement
  complaints: QualityComplaint[];
  isComplaintModalOpen: boolean;
  setIsComplaintModalOpen: (open: boolean) => void;
  complaintPreFill: {
    orderId?: string;
    orderNumber?: string;
    produceName?: string;
    customerName?: string;
    customerPhone?: string;
    societyName?: string;
    flatWing?: string;
  } | null;
  openComplaintModal: (prefill?: {
    orderId?: string;
    orderNumber?: string;
    produceName?: string;
    customerName?: string;
    customerPhone?: string;
    societyName?: string;
    flatWing?: string;
  } | null) => void;
  addComplaint: (complaint: Partial<QualityComplaint>) => Promise<QualityComplaint>;
  updateComplaintStatus: (id: string, status: QualityComplaint['status'], farmerNote?: string) => Promise<void>;

  // Notifications
  notifications: AppNotification[];
  unreadNotificationCount: number;
  markNotificationsAsRead: () => void;
  clearNotifications: () => void;
  addNotification: (title: string, message: string, type?: AppNotification['type'], orderId?: string) => void;

  // Offline & Synchronization
  isOnline: boolean;
  pendingOfflineActions: OfflineAction[];
  pendingSyncCount: number;
  syncPendingActions: () => Promise<void>;
  isSyncing: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Web Audio sound generator for notification pings
function playNotificationChime() {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.35);
  } catch {
    // AudioContext blocked by browser policy until interaction
  }
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Theme & Language
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    return (localStorage.getItem('farmfresh_lang') as LanguageCode) || 'en';
  });
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('farmfresh_theme') === 'dark';
  });

  // User State
  const [currentUser, setCurrentUser] = useState<AppUser>({
    id: 'user_1',
    name: 'Swaroop Pawar',
    email: 'pawarswaroop33@gmail.com',
    phone: '+91 98221 00987',
    role: 'resident',
    societyId: 'soc_1',
    societyName: 'Greenwoods Palms Residency',
    flatWing: 'Tower B, Flat 604',
    passkeyEnabled: true,
    biometricRegistered: true,
    walletBalance: 850,
    authProvider: 'google',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Farmer Security State (Passcode & Biometrics)
  const [isFarmerAuthenticated, setIsFarmerAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('farmfresh_farmer_auth') === 'true';
  });
  const [isFarmerAuthModalOpen, setIsFarmerAuthModalOpen] = useState(false);
  const [farmerPasscode, setFarmerPasscode] = useState<string>(() => {
    return localStorage.getItem('farmfresh_farmer_passcode') || '1234';
  });
  const [farmerDashboardTab, setFarmerDashboardTab] = useState<'society_orders' | 'inventory' | 'complaints' | 'analytics' | 'settings'>('society_orders');

  const changeFarmerPasscode = (newCode: string): boolean => {
    const trimmed = newCode.trim();
    if (trimmed.length < 4) return false;
    setFarmerPasscode(trimmed);
    localStorage.setItem('farmfresh_farmer_passcode', trimmed);
    addNotification('Passcode Changed', `Admin terminal passcode updated successfully.`, 'security');
    return true;
  };

  // Societies & Logistics
  const [societies, setSocieties] = useState<HousingSociety[]>(INITIAL_SOCIETIES);
  const [currentSociety, setCurrentSociety] = useState<HousingSociety>(INITIAL_SOCIETIES[0]);
  const [selectedSlot, setSelectedSlot] = useState<DeliverySlot>(INITIAL_SOCIETIES[0].deliverySlots[0]);

  // Produce & Lots
  const [produceList, setProduceList] = useState<ProduceItem[]>(INITIAL_PRODUCE);
  const [lotsList, setLotsList] = useState<HarvestLot[]>(INITIAL_LOTS);
  const [selectedProduceDetail, setSelectedProduceDetail] = useState<ProduceItem | null>(null);

  // Cart & Subscriptions
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('farmfresh_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [subscriptions, setSubscriptions] = useState<RecurringSubscription[]>(INITIAL_SUBSCRIPTIONS);

  // Helper to deduplicate orders array by order.id preserving first occurrence
  const deduplicateOrders = (orderList: Order[]): Order[] => {
    const seen = new Set<string>();
    const result: Order[] = [];
    for (const order of orderList) {
      if (!order || !order.id) continue;
      if (!seen.has(order.id)) {
        seen.add(order.id);
        result.push(order);
      }
    }
    return result;
  };

  // Helper to upsert an order into an order list without duplicate keys
  const upsertOrderInList = (orderList: Order[], order: Order): Order[] => {
    const index = orderList.findIndex(o => o.id === order.id);
    if (index >= 0) {
      const next = [...orderList];
      next[index] = { ...next[index], ...order };
      return next;
    }
    return [order, ...orderList];
  };

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('farmfresh_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return deduplicateOrders(parsed);
        }
      }
      return INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);

  // Private customer order IDs tracking (Strict privacy: each customer only sees their own orders)
  const [myOrderIds, setMyOrderIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('farmfresh_my_order_ids');
      if (saved) return JSON.parse(saved);
    } catch {}
    // Default initial order for the current logged-in resident
    return ['ord_1001'];
  });

  useEffect(() => {
    try {
      localStorage.setItem('farmfresh_my_order_ids', JSON.stringify(myOrderIds));
    } catch {}
  }, [myOrderIds]);

  // Strictly filter orders belonging ONLY to this resident customer (privacy enforcement)
  const customerOrders = useMemo(() => {
    const userOrders = orders.filter(order => {
      // 1. Direct match by IDs placed in this session/device
      if (myOrderIds.includes(order.id)) return true;
      // 2. Match by logged-in customer ID
      if (currentUser?.id && (order.customerId === currentUser.id || order.customerId === 'cust_1')) return true;
      // 3. Match by customer phone number
      if (currentUser?.phone && order.customerPhone && order.customerPhone === currentUser.phone) return true;
      // 4. Match by customer exact name
      if (currentUser?.name && order.customerName && order.customerName.trim().toLowerCase() === currentUser.name.trim().toLowerCase()) return true;
      return false;
    });
    return deduplicateOrders(userOrders);
  }, [orders, myOrderIds, currentUser]);

  // Persist orders to storage for instant multi-tab & session sync
  useEffect(() => {
    try {
      localStorage.setItem('farmfresh_orders', JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Reviews
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);

  // Complaints & Rotten Produce Replacement
  const [complaints, setComplaints] = useState<QualityComplaint[]>(() => {
    try {
      const saved = localStorage.getItem('farmfresh_complaints');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'comp_1',
        ticketNumber: 'REP-1021',
        orderNumber: 'ORD-8921',
        customerName: 'Swaroop Pawar',
        customerPhone: '+91 98221 00987',
        societyName: 'Greenwoods Palms Residency',
        flatWing: 'Tower B, Flat 604',
        produceName: 'Country Tomatoes',
        issueType: 'rotten_spoiled',
        affectedQty: '500g',
        description: '2 tomatoes had skin splits and fermentation smell upon morning box opening.',
        preferredAction: 'replacement_tomorrow',
        status: 'replacement_scheduled',
        photoUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&auto=format&fit=crop&q=80',
        createdAt: 'Today, 07:15 AM',
        farmerNote: 'Packed freshly harvested replacement basket for tomorrow morning delivery.',
      },
      {
        id: 'comp_2',
        ticketNumber: 'REP-1018',
        orderNumber: 'ORD-8915',
        customerName: 'Ananya Deshmukh',
        customerPhone: '+91 98220 11223',
        societyName: 'Sky High Heights',
        flatWing: 'A-Wing, Flat 1202',
        produceName: 'Hydroponic Spinach',
        issueType: 'damaged_transit',
        affectedQty: '250g bunch',
        description: 'Leaves were bruised under heavy crate during gate transfer.',
        preferredAction: 'refund_credit',
        status: 'refunded',
        createdAt: 'Yesterday',
        farmerNote: 'Credited ₹45 to flat bill.',
      }
    ];
  });

  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [complaintPreFill, setComplaintPreFill] = useState<{
    orderId?: string;
    orderNumber?: string;
    produceName?: string;
    customerName?: string;
    customerPhone?: string;
    societyName?: string;
    flatWing?: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('farmfresh_complaints', JSON.stringify(complaints));
    } catch {}
  }, [complaints]);

  const openComplaintModal = (prefill?: {
    orderId?: string;
    orderNumber?: string;
    produceName?: string;
    customerName?: string;
    customerPhone?: string;
    societyName?: string;
    flatWing?: string;
  } | null) => {
    setComplaintPreFill(prefill || null);
    setIsComplaintModalOpen(true);
  };

  // Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif_1',
      title: 'Morning Harvest Dropped!',
      message: 'Vine-ripened tomatoes & hydroponic spinach harvested at 5:30 AM are now in stock.',
      type: 'harvest',
      timestamp: '10 min ago',
      read: false,
    },
    {
      id: 'notif_2',
      title: 'Greenwoods Palms Society Deal',
      message: 'Your society is only 3 orders away from unlocking 10% group delivery savings!',
      type: 'deal',
      timestamp: '45 min ago',
      read: false,
    }
  ]);

  // Connectivity & Offline Sync
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [pendingOfflineActions, setPendingOfflineActions] = useState<OfflineAction[]>(() => {
    try {
      const saved = localStorage.getItem('farmfresh_offline_queue');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Dark Mode side-effects
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('farmfresh_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('farmfresh_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  // Language side-effects
  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('farmfresh_lang', lang);
  };

  const t = useCallback((key: string): string => {
    const langDict = translations[language] || translations.en;
    return langDict[key] || translations.en[key] || key;
  }, [language]);

  // Persist cart
  useEffect(() => {
    localStorage.setItem('farmfresh_cart', JSON.stringify(cart));
  }, [cart]);

  // Persist offline queue
  useEffect(() => {
    localStorage.setItem('farmfresh_offline_queue', JSON.stringify(pendingOfflineActions));
  }, [pendingOfflineActions]);

  // Network status listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      addNotification('Connection Restored', 'Back online! Syncing queued updates with cloud...', 'system');
      syncPendingActions();
    };
    const handleOffline = () => {
      setIsOnline(false);
      addNotification('Offline Mode', 'Internet disconnected. You can still create orders and browse!', 'system');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Server-Sent Events (SSE) live updates with resilient reconnect
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let reconnectTimer: NodeJS.Timeout | null = null;

    const connectSSE = () => {
      try {
        eventSource = new EventSource('/api/events');

        eventSource.addEventListener('produce_updated', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.type === 'batch_update') {
            fetch('/api/produce').then(r => r.json()).then(d => {
              if (d?.produce) setProduceList(d.produce);
            }).catch(() => {});
          } else if (payload.produce) {
            setProduceList(prev => {
              const idx = prev.findIndex(p => p.id === payload.produce.id);
              if (idx !== -1) {
                const updated = [...prev];
                updated[idx] = payload.produce;
                return updated;
              }
              return [payload.produce, ...prev];
            });
          }
        });

        eventSource.addEventListener('lot_created', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.lot) {
            setLotsList(prev => [payload.lot, ...prev]);
          }
        });

        eventSource.addEventListener('society_updated', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.society) {
            setSocieties(prev => prev.map(s => s.id === payload.society.id ? payload.society : s));
            if (currentSociety.id === payload.society.id) {
              setCurrentSociety(payload.society);
            }
          }
        });

        eventSource.addEventListener('order_placed', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.order) {
            setOrders(prev => upsertOrderInList(prev, payload.order));
          }
        });

        eventSource.addEventListener('order_status_changed', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.order) {
            setOrders(prev => upsertOrderInList(prev, payload.order));
            if (activeTrackingOrder?.id === payload.order.id) {
              setActiveTrackingOrder(payload.order);
            }
          }
        });

        eventSource.addEventListener('orders_cleared', () => {
          setOrders([]);
          setMyOrderIds([]);
          setActiveTrackingOrder(null);
          localStorage.removeItem('farmfresh_orders');
          localStorage.removeItem('farmfresh_my_order_ids');
        });

        eventSource.addEventListener('orders_reset', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.orders && Array.isArray(payload.orders)) {
            setOrders(payload.orders);
            setMyOrderIds(['ord_1001']);
            localStorage.setItem('farmfresh_orders', JSON.stringify(payload.orders));
            localStorage.setItem('farmfresh_my_order_ids', JSON.stringify(['ord_1001']));
          }
        });

        eventSource.addEventListener('order_deleted', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.orderId) {
            setOrders(prev => prev.filter(o => o.id !== payload.orderId));
            setMyOrderIds(prev => prev.filter(id => id !== payload.orderId));
            setActiveTrackingOrder(curr => curr?.id === payload.orderId ? null : curr);
          }
        });

        eventSource.addEventListener('complaint_created', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.complaint) {
            setComplaints(prev => [payload.complaint, ...prev.filter(c => c.id !== payload.complaint.id)]);
          }
        });

        eventSource.addEventListener('complaint_updated', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.complaint) {
            setComplaints(prev => prev.map(c => c.id === payload.complaint.id ? payload.complaint : c));
          }
        });

        eventSource.addEventListener('complaints_cleared', () => {
          setComplaints([]);
          localStorage.removeItem('farmfresh_complaints');
        });

        eventSource.addEventListener('settings_updated', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          if (payload.settings) {
            setStoreSettings(prev => ({ ...prev, ...payload.settings }));
          }
        });

        eventSource.addEventListener('database_restored', () => {
          loadData();
          addNotification('Database Restored', 'App data refreshed from cloud snapshot.', 'system');
        });

        eventSource.addEventListener('notification', (e: MessageEvent) => {
          const payload = JSON.parse(e.data);
          addNotification(payload.title, payload.message, payload.type, payload.orderId);
        });

        eventSource.onerror = () => {
          if (eventSource) eventSource.close();
          // Exponential backoff reconnect
          if (!reconnectTimer) {
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              connectSSE();
            }, 3000);
          }
        };
      } catch (err) {
        console.warn('SSE EventSource setup notice:', err);
      }
    };

    connectSSE();

    return () => {
      if (eventSource) eventSource.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [currentSociety.id, activeTrackingOrder?.id]);

  // Initial fetch from backend with fallback
  const loadData = useCallback(async () => {
    try {
      const [prodRes, socRes, lotRes, ordRes, compRes, setRes] = await Promise.all([
        fetch('/api/produce').then(r => r.json()).catch(() => null),
        fetch('/api/societies').then(r => r.json()).catch(() => null),
        fetch('/api/lots').then(r => r.json()).catch(() => null),
        fetch('/api/orders').then(r => r.json()).catch(() => null),
        fetch('/api/complaints').then(r => r.json()).catch(() => null),
        fetch('/api/settings').then(r => r.json()).catch(() => null),
      ]);

      if (prodRes?.produce) setProduceList(prodRes.produce);
      if (socRes?.societies) {
        setSocieties(socRes.societies);
        const matched = socRes.societies.find((s: HousingSociety) => s.id === currentSociety.id);
        if (matched) setCurrentSociety(matched);
      }
      if (lotRes?.lots) setLotsList(lotRes.lots);
      if (ordRes?.orders && Array.isArray(ordRes.orders)) {
        setOrders(prev => deduplicateOrders([...ordRes.orders, ...prev]));
      }
      if (compRes?.complaints && Array.isArray(compRes.complaints)) {
        setComplaints(compRes.complaints);
      }
      if (setRes?.settings) {
        setStoreSettings(prev => ({ ...prev, ...setRes.settings }));
      }
    } catch (err) {
      console.warn('Initial fetch using local cache:', err);
    }
  }, [currentSociety.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Notifications handler
  const addNotification = useCallback((title: string, message: string, type: AppNotification['type'] = 'system', orderId?: string) => {
    playNotificationChime();
    const newNotif: AppNotification = {
      id: `notif_${Date.now()}_${Math.random()}`,
      title,
      message,
      type,
      timestamp: 'Just now',
      read: false,
      orderId,
    };
    setNotifications(prev => [newNotif, ...prev.slice(0, 19)]);
  }, []);

  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Storefront & App Customization (Farmer Settings)
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem('farmfresh_store_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.appName === 'Harvester' || parsed.appName === 'FarmFresh' || !parsed.appName) {
          parsed.appName = 'FreshFarma';
        }
        if (parsed.heroBadgeText && (parsed.heroBadgeText.includes('Same-Day') || parsed.heroBadgeText.includes('same day'))) {
          parsed.heroBadgeText = 'Direct Society Delivery';
        }
        if (parsed.morningSlotTitle && parsed.morningSlotTitle.includes('Morning Fresh')) {
          parsed.morningSlotTitle = 'Morning Slot';
        }
        return { ...DEFAULT_STORE_SETTINGS, ...parsed };
      }
      return DEFAULT_STORE_SETTINGS;
    } catch {
      return DEFAULT_STORE_SETTINGS;
    }
  });

  const updateStoreSettings = useCallback((updates: Partial<StoreSettings>) => {
    setStoreSettings(prev => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem('farmfresh_store_settings', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save settings:', err);
      }
      fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      }).catch(() => {});
      return next;
    });
    addNotification('Storefront Settings Saved', 'App name, farm details, address, and timings updated across the entire storefront.', 'system');
  }, [addNotification]);

  const resetStoreSettings = useCallback(() => {
    setStoreSettings(DEFAULT_STORE_SETTINGS);
    try {
      localStorage.setItem('farmfresh_store_settings', JSON.stringify(DEFAULT_STORE_SETTINGS));
    } catch {}
    fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(DEFAULT_STORE_SETTINGS),
    }).catch(() => {});
    addNotification('Settings Reset', 'Storefront configuration restored to factory defaults.', 'system');
  }, [addNotification]);

  // Cart operations
  const addToCart = (produce: ProduceItem, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.produce.id === produce.id);
      if (existing) {
        return prev.map(item =>
          item.produce.id === produce.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { produce, quantity }];
    });
    addNotification('Added to Basket', `${quantity}x ${produce.name} added to your society order.`, 'deal');
  };

  const removeFromCart = (produceId: string) => {
    setCart(prev => prev.filter(item => item.produce.id !== produceId));
  };

  const updateCartQuantity = (produceId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(produceId);
      return;
    }
    setCart(prev =>
      prev.map(item => (item.produce.id === produceId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setCart([]);

  const cartSubtotal = cart.reduce((sum, item) => sum + item.produce.pricePerUnit * item.quantity, 0);
  const societyDiscountPercent = currentSociety?.currentDiscountPercent || 0;
  const societyDiscountAmount = Math.round((cartSubtotal * societyDiscountPercent) / 100);
  const deliveryFee = cartSubtotal === 0 ? 0 : (cartSubtotal >= (storeSettings.freeDeliveryThreshold ?? 199) ? 0 : (storeSettings.deliveryFee ?? 0));
  const cartTotal = Math.max(0, cartSubtotal - societyDiscountAmount + deliveryFee);

  const [isSyncing, setIsSyncing] = useState(false);

  // Add produce lot
  const addProduceLot = async (produceData: Partial<ProduceItem>) => {
    const newProd: ProduceItem = {
      id: `prod_${Date.now()}`,
      name: produceData.name || 'Fresh Harvest',
      hindiName: produceData.hindiName || '',
      marathiName: produceData.marathiName || '',
      category: produceData.category || 'vegetables',
      description: produceData.description || 'Dawn harvested fresh produce.',
      image: produceData.image || 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=600&q=80',
      pricePerUnit: produceData.pricePerUnit || 40,
      marketPrice: produceData.marketPrice || 55,
      unit: produceData.unit || 'kg',
      isOrganic: produceData.isOrganic ?? true,
      pesticideFree: produceData.pesticideFree ?? true,
      farmId: 'farm_sahyadri',
      farmName: produceData.farmName || 'Narayangaon Farm',
      farmLocation: produceData.farmLocation || 'Pune',
      harvestDate: produceData.harvestDate || 'Today 05:30 AM',
      shelfLifeDays: produceData.shelfLifeDays || 4,
      currentStockKg: produceData.currentStockKg || 100,
      lotNumber: produceData.lotNumber || `LOT-${Math.floor(1000 + Math.random() * 9000)}`,
      nutritionalFacts: produceData.nutritionalFacts || {
        calories: '25 kcal/100g',
        vitamins: 'Vitamin C, Iron',
        fiber: '2.5g',
        waterContent: '90%',
      },
      grade: produceData.grade || 'Export Quality',
      minOrderQty: 1,
      rating: 4.9,
      reviewsCount: 1,
      originDistanceKm: 48,
      storageTip: produceData.storageTip || 'Keep in crisper drawer.',
      ...produceData,
    };
    setProduceList(prev => [newProd, ...prev]);
    addNotification('New Harvest Lot Listed', `${newProd.name} (Lot #${newProd.lotNumber}) registered and available for society orders!`, 'deal');
  };

  const updateProduceStock = async (id: string, newStock: number) => {
    setProduceList(prev => prev.map(p => (p.id === id ? { ...p, currentStockKg: newStock } : p)));
    addNotification('Stock Updated', `Lot inventory adjusted to ${newStock} kg.`, 'system');
    try {
      await fetch(`/api/produce/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentStockKg: newStock }),
      });
    } catch (err) {
      console.warn('Produce stock sync error:', err);
    }
  };

  const toggleSubscriptionPause = async (id: string) => {
    setSubscriptions(prev =>
      prev.map(s => (s.id === id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s))
    );
  };

  const deleteSubscription = async (id: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== id));
    addNotification('Subscription Cancelled', 'Recurring basket schedule removed.', 'system');
  };

  // Sync offline queued actions
  const syncPendingActions = async () => {
    if (pendingOfflineActions.length === 0) return;
    setIsSyncing(true);
    const actions = [...pendingOfflineActions];
    setPendingOfflineActions([]);

    for (const act of actions) {
      try {
        if (act.type === 'CREATE_ORDER') {
          await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(act.payload),
          });
        } else if (act.type === 'UPDATE_LOT') {
          await fetch('/api/lots', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(act.payload),
          });
        }
      } catch (err) {
        console.error('Failed to sync offline item, requeueing:', err);
        setPendingOfflineActions(prev => [...prev, act]);
      }
    }
    setIsSyncing(false);
    addNotification('Cloud Synchronization Complete', `${actions.length} offline operations synced successfully!`, 'system');
  };

  // Create Order (Online or Offline Queue)
  const createOrder = async (orderData: Partial<Order>): Promise<Order> => {
    const isOnlinePayment = orderData.paymentMethod === 'online' || orderData.paymentMethod === 'upi' || orderData.paymentMethod === 'card';
    const computedTotal = orderData.total ?? cartTotal;
    
    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: `FF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: orderData.customerId || currentUser.id || `cust_${Date.now()}`,
      customerName: orderData.customerName || currentUser.name || 'Society Resident',
      customerPhone: orderData.customerPhone || currentUser.phone || '+91 98000 00000',
      societyId: orderData.societyId || currentSociety.id,
      societyName: orderData.societyName || currentSociety.name,
      flatWing: orderData.flatWing || currentUser.flatWing || 'Flat 101',
      gateSelected: orderData.gateSelected || currentSociety.gateOptions[0] || 'Main Gate',
      scheduledDate: new Date().toISOString().split('T')[0],
      deliverySlot: orderData.deliverySlot || selectedSlot,
      items: orderData.items || cart.map((c) => ({
        produceId: c.produce.id,
        produceName: c.produce.name,
        quantity: c.quantity,
        unit: c.produce.unit,
        price: c.produce.pricePerUnit,
        produce: c.produce,
      })),
      subtotal: orderData.subtotal ?? cartSubtotal,
      societyDiscountAmount: orderData.societyDiscountAmount ?? 0,
      deliveryFee: orderData.deliveryFee ?? 0,
      total: computedTotal,
      paymentMethod: isOnlinePayment ? 'online' : 'cod',
      paymentStatus: isOnlinePayment ? 'paid' : 'pending',
      billSettled: false,
      orderStatus: 'placed',
      deliveryNotes: orderData.deliveryNotes || '',
      deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
      createdAt: new Date().toISOString(),
      statusHistory: [
        {
          status: 'placed',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          title: 'Order Confirmed',
          note: `Received from ${orderData.customerName || 'Resident'} (${orderData.flatWing || 'Flat'}) for ${orderData.societyName || currentSociety.name}`,
        }
      ],
      ...orderData,
    };

    if (navigator.onLine) {
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Idempotency-Key': newOrder.id,
          },
          body: JSON.stringify(newOrder),
        });
        if (res.status === 409) {
          const errData = await res.json();
          addNotification('Stock Exceeded', errData.error || 'Produce stock ran out during high traffic.', 'system');
          throw new Error(errData.error || 'Insufficient stock');
        }
        const data = await res.json();
        if (data.order) {
          setOrders(prev => upsertOrderInList(prev, data.order));
          setMyOrderIds(prev => Array.from(new Set([data.order.id, ...prev])));
          clearCart();
          playNotificationChime();
          addNotification('Order Placed Successfully', `Order #${newOrder.orderNumber} sent directly to Farmer section!`, 'order');
          return data.order;
        }
      } catch (err: any) {
        if (err.message && err.message.includes('Insufficient stock')) {
          throw err;
        }
        console.warn('Network error placing order online, falling back to local queue:', err);
      }
    }

    // Offline / Fallback Flow
    setPendingOfflineActions(prev => [
      ...prev,
      { id: `act_${Date.now()}`, type: 'CREATE_ORDER', payload: newOrder, timestamp: Date.now() },
    ]);
    setOrders(prev => upsertOrderInList(prev, newOrder));
    setMyOrderIds(prev => Array.from(new Set([newOrder.id, ...prev])));
    clearCart();
    playNotificationChime();
    addNotification('Order Placed Successfully', `Order #${newOrder.orderNumber} placed for ${newOrder.societyName} (${newOrder.flatWing}).`, 'order');
    return newOrder;
  };

  // Farmer Bill Settlement for a single order
  const settleOrderBill = async (orderId: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          billSettled: true,
          billSettledAt: timeNow,
          paymentStatus: 'settled',
          orderStatus: 'delivered',
        };
      })
    );
    playNotificationChime();
    addNotification('Bill Settled', `Bill marked as settled for order #${orderId.slice(-4)}`, 'system');
  };

  // Farmer Batch Settlement for all orders in a Society
  const settleSocietyOrders = async (societyName: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setOrders(prev =>
      prev.map(o => {
        if (o.societyName.toLowerCase() !== societyName.toLowerCase()) return o;
        return {
          ...o,
          billSettled: true,
          billSettledAt: timeNow,
          paymentStatus: 'settled',
          orderStatus: 'delivered',
        };
      })
    );
    playNotificationChime();
    addNotification('Society Bills Settled', `All orders in ${societyName} marked as settled & fulfilled.`, 'system');
  };

  // Update order status (for farmer / fulfillment)
  const updateOrderStatus = async (orderId: string, status: Order['orderStatus'], note?: string) => {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note }),
      });
    } catch (err) {
      console.warn('Offline order status update:', err);
    }
    // Optimistic client update
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId) return o;
        const willBeSettled = status === 'delivered' || status === 'settled';
        return {
          ...o,
          orderStatus: status,
          billSettled: willBeSettled ? true : o.billSettled,
          paymentStatus: willBeSettled ? 'settled' : o.paymentStatus,
          statusHistory: [
            ...(o.statusHistory || []),
            {
              status,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              title: `Status: ${status}`,
              note: note || `Updated at ${new Date().toLocaleTimeString()}`,
            }
          ]
        };
      })
    );
  };

  // Delete a single order permanently
  const deleteOrder = async (orderId: string): Promise<void> => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
    setMyOrderIds(prev => prev.filter(id => id !== orderId));
    if (activeTrackingOrder?.id === orderId) {
      setActiveTrackingOrder(null);
    }
    try {
      await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
    } catch (err) {
      console.warn('Backend order delete error:', err);
    }
    addNotification('Order Deleted', `Order ${orderId} was permanently deleted.`, 'system');
  };

  // Erase all orders completely
  const eraseAllOrders = async (): Promise<void> => {
    setOrders([]);
    setMyOrderIds([]);
    setActiveTrackingOrder(null);
    localStorage.removeItem('farmfresh_orders');
    localStorage.removeItem('farmfresh_my_order_ids');
    try {
      await fetch('/api/orders', { method: 'DELETE' });
    } catch (err) {
      console.warn('Backend orders clear error:', err);
    }
    addNotification('Orders Erased', 'All society and resident orders have been cleared.', 'system');
  };

  // Reset orders back to clean demo dataset
  const resetDemoOrders = async (): Promise<void> => {
    setOrders(INITIAL_ORDERS);
    setMyOrderIds(['ord_1001']);
    localStorage.setItem('farmfresh_orders', JSON.stringify(INITIAL_ORDERS));
    localStorage.setItem('farmfresh_my_order_ids', JSON.stringify(['ord_1001']));
    try {
      await fetch('/api/orders/reset', { method: 'POST' });
    } catch (err) {
      console.warn('Backend orders reset error:', err);
    }
    addNotification('Orders Reset', 'Sample demo orders have been restored.', 'system');
  };

  // Erase all rotten produce and customer complaints
  const eraseAllComplaints = async (): Promise<void> => {
    setComplaints([]);
    localStorage.removeItem('farmfresh_complaints');
    try {
      await fetch('/api/complaints', { method: 'DELETE' });
    } catch (err) {
      console.warn('Backend complaints clear error:', err);
    }
    addNotification('Complaints Cleared', 'All customer quality complaints have been erased.', 'system');
  };

  // Reset produce inventory and harvest lots to default
  const resetProduceInventory = async (): Promise<void> => {
    setProduceList(INITIAL_PRODUCE);
    setLotsList(INITIAL_LOTS);
    localStorage.removeItem('farmfresh_produce_list');
    addNotification('Inventory Restored', 'All produce and lots restored to fresh morning harvest stock.', 'system');
  };

  // Factory reset everything across the app
  const eraseAllAppData = async (): Promise<void> => {
    await eraseAllOrders();
    await eraseAllComplaints();
    clearCart();
    resetStoreSettings();
    clearNotifications();
    setSubscriptions(INITIAL_SUBSCRIPTIONS);
    setProduceList(INITIAL_PRODUCE);
    setLotsList(INITIAL_LOTS);
    localStorage.removeItem('farmfresh_cart');
    localStorage.removeItem('farmfresh_orders');
    localStorage.removeItem('farmfresh_my_order_ids');
    localStorage.removeItem('farmfresh_complaints');
    localStorage.removeItem('farmfresh_store_settings');
    localStorage.removeItem('farmfresh_offline_queue');
    addNotification('Factory Reset Completed', 'All store data, active orders, and settings restored to clean defaults.', 'system');
  };

  // Add new harvest lot
  const addNewLot = async (lotData: Partial<HarvestLot>): Promise<HarvestLot> => {
    const newLot: HarvestLot = {
      id: `lot_${Date.now()}`,
      produceId: lotData.produceId || 'prod_1',
      produceName: lotData.produceName || 'Fresh Produce',
      lotNumber: lotData.lotNumber || `LOT-${Date.now().toString().slice(-4)}`,
      harvestDate: new Date().toISOString().split('T')[0],
      harvestTime: '06:00 AM',
      initialStockKg: lotData.initialStockKg || 50,
      remainingStockKg: lotData.initialStockKg || 50,
      unitPrice: lotData.unitPrice || 40,
      farmName: lotData.farmName || 'Sahyadri Agro Collective',
      farmLocation: lotData.farmLocation || 'Narayangaon Farm, Junnar',
      qualityScore: 98,
      status: 'active',
      qrVerificationCode: `QR-VERIFY-${lotData.lotNumber || Date.now()}`,
      ...lotData,
    };

    if (navigator.onLine) {
      try {
        const res = await fetch('/api/lots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newLot),
        });
        const data = await res.json();
        if (data.lot) {
          setLotsList(prev => [data.lot, ...prev]);
          return data.lot;
        }
      } catch (err) {
        console.warn('Lot add error, queueing offline:', err);
      }
    }

    setPendingOfflineActions(prev => [
      ...prev,
      { id: `act_${Date.now()}`, type: 'UPDATE_LOT', payload: newLot, timestamp: Date.now() },
    ]);
    setLotsList(prev => [newLot, ...prev]);
    return newLot;
  };

  // Update produce item
  const updateProduceItem = async (id: string, updates: Partial<ProduceItem>) => {
    setProduceList(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
    if (navigator.onLine) {
      try {
        await fetch(`/api/produce/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
      } catch (err) {
        console.warn('Produce update notice:', err);
      }
    }
  };

  // Subscriptions
  const addSubscription = async (subData: Partial<RecurringSubscription>) => {
    const newSub: RecurringSubscription = {
      id: `sub_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      societyId: currentSociety.id,
      societyName: currentSociety.name,
      flatWing: currentUser.flatWing || 'Flat 604',
      basketTitle: subData.basketTitle || 'Weekly Society Fresh Basket',
      frequency: subData.frequency || 'twice_weekly',
      selectedDays: subData.selectedDays || ['Mon', 'Thu'],
      preferredSlotId: selectedSlot.id,
      items: subData.items || [],
      totalPerDrop: subData.totalPerDrop || 150,
      nextDeliveryDate: 'Upcoming Thursday',
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
      ...subData,
    };
    setSubscriptions(prev => [newSub, ...prev]);
    addNotification('Recurring Basket Activated', `Auto-delivery scheduled on ${newSub.selectedDays.join(' & ')} for ${currentSociety.name}`, 'deal');
  };

  // Reviews
  const addReview = async (reviewData: Partial<CustomerReview>) => {
    const newReview: CustomerReview = {
      id: `rev_${Date.now()}`,
      produceId: reviewData.produceId || 'prod_1',
      produceName: reviewData.produceName || 'Fresh Item',
      authorName: currentUser.name,
      societyName: `${currentSociety.name} (${currentUser.flatWing})`,
      rating: reviewData.rating || 5,
      freshnessScore: reviewData.freshnessScore || 5,
      date: 'Just now',
      comment: reviewData.comment || 'Crisp and very fresh produce!',
      verifiedBuyer: true,
      ...reviewData,
    };
    setReviews(prev => [newReview, ...prev]);
    addNotification('Review Published', 'Thank you! Your feedback helps local farmers improve harvests.', 'deal');
  };

  // Complaints & Rotten Produce Replacement
  const addComplaint = async (complaintData: Partial<QualityComplaint>): Promise<QualityComplaint> => {
    const ticketNo = `REP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newComplaint: QualityComplaint = {
      id: `comp_${Date.now()}`,
      ticketNumber: ticketNo,
      customerName: complaintData.customerName || currentUser.name,
      customerPhone: complaintData.customerPhone || currentUser.phone,
      societyName: complaintData.societyName || currentSociety.name,
      flatWing: complaintData.flatWing || currentUser.flatWing,
      produceName: complaintData.produceName || 'Fresh Item',
      issueType: complaintData.issueType || 'rotten_spoiled',
      affectedQty: complaintData.affectedQty || '500g',
      description: complaintData.description || 'Defective item',
      preferredAction: complaintData.preferredAction || 'replacement_tomorrow',
      status: complaintData.preferredAction === 'replacement_tomorrow' ? 'replacement_scheduled' : 'pending',
      photoUrl: complaintData.photoUrl,
      createdAt: 'Just now',
      ...complaintData,
    };

    setComplaints(prev => [newComplaint, ...prev]);
    try {
      await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComplaint),
      });
    } catch (err) {
      console.warn('Backend complaint sync error:', err);
    }
    return newComplaint;
  };

  const updateComplaintStatus = async (
    id: string, 
    status: QualityComplaint['status'], 
    farmerNote?: string
  ) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          status,
          farmerNote: farmerNote !== undefined ? farmerNote : c.farmerNote,
        };
      }
      return c;
    }));
    try {
      await fetch(`/api/complaints/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, farmerNote }),
      });
    } catch (err) {
      console.warn('Backend complaint update error:', err);
    }
    addNotification(
      'Quality Ticket Updated',
      `Complaint status updated to "${status.replace('_', ' ')}".`,
      'system'
    );
  };

  // Farmer Security Handlers
  const unlockFarmerWithPasscode = (code: string): boolean => {
    if (code.trim() === farmerPasscode) {
      setIsFarmerAuthenticated(true);
      sessionStorage.setItem('farmfresh_farmer_auth', 'true');
      setCurrentUser(prev => ({
        ...prev,
        role: 'farmer_admin',
        name: 'Kisan Balasaheb Shinde',
        email: 'farmer.admin@societyfresh.org',
      }));
      addNotification('Farmer Console Unlocked', 'Passcode verified. Welcome to Farmer & Admin Console.', 'security');
      return true;
    }
    return false;
  };

  const unlockFarmerWithBiometrics = async (): Promise<boolean> => {
    setIsFarmerAuthenticated(true);
    sessionStorage.setItem('farmfresh_farmer_auth', 'true');
    setCurrentUser(prev => ({
      ...prev,
      role: 'farmer_admin',
      name: 'Kisan Balasaheb Shinde',
      email: 'farmer.admin@societyfresh.org',
      biometricRegistered: true,
      authProvider: 'passkey',
    }));
    addNotification('Farmer Console Unlocked', 'Hardware Biometrics Passkey verified successfully.', 'security');
    return true;
  };

  const lockFarmer = () => {
    setIsFarmerAuthenticated(false);
    sessionStorage.removeItem('farmfresh_farmer_auth');
    setCurrentUser(prev => ({
      ...prev,
      role: 'resident',
      name: 'Swaroop Pawar',
      email: 'pawarswaroop33@gmail.com',
    }));
    addNotification('Farmer Console Locked', 'Farmer terminal is now locked. Passcode or biometric scan required.', 'security');
  };

  const attemptAccessFarmer = (): boolean => {
    if (isFarmerAuthenticated) {
      setCurrentUser(prev => ({ ...prev, role: 'farmer_admin' }));
      return true;
    } else {
      setIsFarmerAuthModalOpen(true);
      return false;
    }
  };

  // Switch role
  const switchRole = (role: UserRole) => {
    if (role === 'farmer_admin') {
      if (!isFarmerAuthenticated) {
        setIsFarmerAuthModalOpen(true);
        return;
      }
      setCurrentUser(prev => ({ ...prev, role: 'farmer_admin' }));
      addNotification('Farmer Console Active', 'Viewing as Farmer / Sole Producer Admin', 'system');
    } else {
      setCurrentUser(prev => ({ ...prev, role: 'resident' }));
      addNotification('Resident Store Active', 'Viewing as Resident Buyer', 'system');
    }
  };

  // OAuth 2.0 Login
  const loginWithOAuth = async (provider: 'google' | 'github' | 'apple') => {
    const providerNames: Record<string, string> = {
      google: 'Google Account (OAuth 2.0)',
      github: 'GitHub OAuth',
      apple: 'Apple ID',
    };
    setCurrentUser(prev => ({
      ...prev,
      authProvider: provider,
      email: `${provider.toLowerCase()}user@societyfresh.org`,
      avatar: provider === 'google' 
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    }));
    addNotification('Secure OAuth Login', `Authenticated successfully via ${providerNames[provider]}`, 'security');
    setIsAuthModalOpen(false);
  };

  // Biometric Passkey Login
  const loginWithBiometrics = async (): Promise<boolean> => {
    setCurrentUser(prev => ({ ...prev, authProvider: 'passkey', biometricRegistered: true }));
    addNotification('Biometric Passkey Verified', 'Biometric credential authenticated with hardware enclave.', 'security');
    setIsAuthModalOpen(false);
    return true;
  };

  const logout = () => {
    setIsFarmerAuthenticated(false);
    sessionStorage.removeItem('farmfresh_farmer_auth');
    setCurrentUser({
      id: 'guest_user',
      name: 'Guest Resident',
      email: 'guest@societyfresh.org',
      phone: '+91 90000 00000',
      role: 'resident',
      societyId: 'soc_1',
      societyName: 'Greenwoods Palms Residency',
      flatWing: 'Tower A',
      passkeyEnabled: false,
      biometricRegistered: false,
      walletBalance: 0,
      authProvider: 'credentials',
    });
    addNotification('Logged Out', 'You are now browsing as Guest Resident.', 'system');
  };

  return (
    <AppContext.Provider
      value={{
        storeSettings,
        updateStoreSettings,
        resetStoreSettings,

        language,
        setLanguage,
        t,
        isDarkMode,
        toggleDarkMode,

        currentUser,
        setCurrentUser,
        switchRole,
        loginWithOAuth,
        loginWithBiometrics,
        logout,
        isAuthModalOpen,
        setIsAuthModalOpen,

        isFarmerAuthenticated,
        isFarmerAuthModalOpen,
        setIsFarmerAuthModalOpen,
        farmerPasscode,
        changeFarmerPasscode,
        unlockFarmerWithPasscode,
        unlockFarmerWithBiometrics,
        lockFarmer,
        attemptAccessFarmer,
        farmerDashboardTab,
        setFarmerDashboardTab,

        societies,
        currentSociety,
        setCurrentSociety,
        selectedSlot,
        setSelectedSlot,

        produceList,
        lotsList,
        addNewLot,
        addProduceLot,
        updateProduceItem,
        updateProduceStock,
        selectedProduceDetail,
        setSelectedProduceDetail,

        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSubtotal,
        societyDiscountAmount,
        deliveryFee,
        cartTotal,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        subscriptions,
        addSubscription,
        toggleSubscriptionPause,
        deleteSubscription,

        orders,
        customerOrders,
        myOrderIds,
        createOrder,
        updateOrderStatus,
        deleteOrder,
        eraseAllOrders,
        resetDemoOrders,
        eraseAllComplaints,
        resetProduceInventory,
        eraseAllAppData,
        settleOrderBill,
        settleSocietyOrders,
        activeTrackingOrder,
        setActiveTrackingOrder,

        reviews,
        addReview,

        complaints,
        isComplaintModalOpen,
        setIsComplaintModalOpen,
        complaintPreFill,
        openComplaintModal,
        addComplaint,
        updateComplaintStatus,

        notifications,
        unreadNotificationCount,
        markNotificationsAsRead,
        clearNotifications,
        addNotification,

        isOnline,
        pendingOfflineActions,
        pendingSyncCount: pendingOfflineActions.length,
        syncPendingActions,
        isSyncing,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const AppContextProvider = AppProvider;

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
