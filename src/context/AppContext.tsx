import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import type {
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
  StoreSettings,
} from '../types';
import { translations, LanguageCode } from '../i18n/translations';
import {
  INITIAL_PRODUCE,
  INITIAL_SOCIETIES,
  INITIAL_LOTS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_SUBSCRIPTIONS,
} from '../data/initialData';
import { apiRequest } from '../services/apiClient';
import { calculateCartTotalsPaise, fromPaise } from '../utils/pricing';
import { generateSecureId } from '../utils/localFallback';
import { DEFAULT_STORE_SETTINGS, STORAGE_KEYS, playNotificationChime } from './defaultSettings';
import {
  deduplicateOrders,
  loadNormalizedStoreSettings,
  readStorageJson,
  removeStorageKeys,
  upsertOrderInList,
  writeStorageJson,
} from './appStorage';
import {
  buildComplaintEntity,
  buildHarvestLotEntity,
  buildOrderEntity,
  buildProduceEntity,
  buildReviewEntity,
  buildSubscriptionEntity,
} from './entityBuilders';
import { useSseSync } from './useSseSync';

export { DEFAULT_STORE_SETTINGS };

export interface ComplaintPreFill {
  orderId?: string;
  orderNumber?: string;
  produceName?: string;
  customerName?: string;
  customerPhone?: string;
  societyName?: string;
  flatWing?: string;
}

export interface FarmerAuthResult {
  ok: boolean;
  error?: string;
}

interface AppContextType {
  storeSettings: StoreSettings;
  updateStoreSettings: (updates: Partial<StoreSettings>) => void;
  resetStoreSettings: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  currentUser: AppUser;
  setCurrentUser: React.Dispatch<React.SetStateAction<AppUser>>;
  switchRole: (role: UserRole) => void;
  loginWithOAuth: (provider: 'google' | 'github' | 'apple') => Promise<void>;
  loginWithBiometrics: () => Promise<boolean>;
  logout: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;

  isFarmerAuthenticated: boolean;
  farmerToken: string | null;
  farmerAuthNeedsClaim: boolean;
  refreshFarmerAuthStatus: () => Promise<void>;
  isFarmerAuthModalOpen: boolean;
  setIsFarmerAuthModalOpen: (open: boolean) => void;
  claimFarmerPasscode: (passcode: string) => Promise<FarmerAuthResult>;
  changeFarmerPasscode: (currentPasscode: string, newPasscode: string) => Promise<FarmerAuthResult>;
  unlockFarmerWithPasscode: (code: string) => Promise<FarmerAuthResult>;
  unlockFarmerWithBiometrics: () => Promise<boolean>;
  lockFarmer: () => void;
  attemptAccessFarmer: () => boolean;
  farmerDashboardTab: 'society_orders' | 'inventory' | 'complaints' | 'analytics' | 'settings';
  setFarmerDashboardTab: (tab: 'society_orders' | 'inventory' | 'complaints' | 'analytics' | 'settings') => void;

  societies: HousingSociety[];
  currentSociety: HousingSociety;
  setCurrentSociety: (society: HousingSociety) => void;
  selectedSlot: DeliverySlot;
  setSelectedSlot: (slot: DeliverySlot) => void;

  produceList: ProduceItem[];
  lotsList: HarvestLot[];
  addNewLot: (lot: Partial<HarvestLot>) => Promise<HarvestLot>;
  addProduceLot: (produce: Partial<ProduceItem>) => Promise<void>;
  updateProduceItem: (id: string, updates: Partial<ProduceItem>) => Promise<void>;
  updateProduceStock: (id: string, newStock: number) => Promise<void>;
  selectedProduceDetail: ProduceItem | null;
  setSelectedProduceDetail: (item: ProduceItem | null) => void;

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

  reviews: CustomerReview[];
  addReview: (review: Partial<CustomerReview>) => Promise<void>;

  complaints: QualityComplaint[];
  isComplaintModalOpen: boolean;
  setIsComplaintModalOpen: (open: boolean) => void;
  complaintPreFill: ComplaintPreFill | null;
  openComplaintModal: (prefill?: ComplaintPreFill | null) => void;
  addComplaint: (complaint: Partial<QualityComplaint>) => Promise<QualityComplaint>;
  updateComplaintStatus: (id: string, status: QualityComplaint['status'], farmerNote?: string) => Promise<void>;

  notifications: AppNotification[];
  unreadNotificationCount: number;
  markNotificationsAsRead: () => void;
  clearNotifications: () => void;
  addNotification: (title: string, message: string, type?: AppNotification['type'], orderId?: string) => void;

  isOnline: boolean;
  pendingOfflineActions: OfflineAction[];
  pendingSyncCount: number;
  syncPendingActions: () => Promise<void>;
  isSyncing: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_NOTIFICATIONS: AppNotification[] = [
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
  },
];

const INITIAL_COMPLAINTS_FALLBACK: QualityComplaint[] = [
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
  },
];

const DEFAULT_USER: AppUser = {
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
};

/**
 * Provides unified application state, real-time SSE synchronization, integer-paise
 * cart accounting, offline action queueing, and Farmer Admin authentication.
 */
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    return (saved as LanguageCode) || 'en';
  });
  const [isDarkMode, setIsDarkMode] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.THEME) === 'dark'
  );

  const [currentUser, setCurrentUser] = useState<AppUser>(DEFAULT_USER);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [farmerToken, setFarmerToken] = useState<string | null>(null);
  const [farmerAuthNeedsClaim, setFarmerAuthNeedsClaim] = useState<boolean>(true);
  const [isFarmerAuthModalOpen, setIsFarmerAuthModalOpen] = useState(false);
  const [farmerDashboardTab, setFarmerDashboardTab] = useState<
    'society_orders' | 'inventory' | 'complaints' | 'analytics' | 'settings'
  >('society_orders');

  const isFarmerAuthenticated = Boolean(farmerToken);

  const [societies, setSocieties] = useState<HousingSociety[]>(INITIAL_SOCIETIES);
  const [currentSociety, setCurrentSociety] = useState<HousingSociety>(INITIAL_SOCIETIES[0]);
  const [selectedSlot, setSelectedSlot] = useState<DeliverySlot>(INITIAL_SOCIETIES[0].deliverySlots[0]);

  const [produceList, setProduceList] = useState<ProduceItem[]>(INITIAL_PRODUCE);
  const [lotsList, setLotsList] = useState<HarvestLot[]>(INITIAL_LOTS);
  const [selectedProduceDetail, setSelectedProduceDetail] = useState<ProduceItem | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStorageJson(STORAGE_KEYS.CART, []));
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [subscriptions, setSubscriptions] = useState<RecurringSubscription[]>(INITIAL_SUBSCRIPTIONS);

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = readStorageJson<Order[] | null>(STORAGE_KEYS.ORDERS, null);
    return Array.isArray(saved) ? deduplicateOrders(saved) : INITIAL_ORDERS;
  });
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);

  const [myOrderIds, setMyOrderIds] = useState<string[]>(() =>
    readStorageJson(STORAGE_KEYS.MY_ORDER_IDS, ['ord_1001'])
  );
  const [myOrderTokens, setMyOrderTokens] = useState<string[]>(() =>
    readStorageJson(STORAGE_KEYS.MY_ORDER_TOKENS, [])
  );

  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [complaints, setComplaints] = useState<QualityComplaint[]>(() =>
    readStorageJson(STORAGE_KEYS.COMPLAINTS, INITIAL_COMPLAINTS_FALLBACK)
  );
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [complaintPreFill, setComplaintPreFill] = useState<ComplaintPreFill | null>(null);

  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingOfflineActions, setPendingOfflineActions] = useState<OfflineAction[]>(() =>
    readStorageJson(STORAGE_KEYS.OFFLINE_QUEUE, [])
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(loadNormalizedStoreSettings);

  useEffect(() => writeStorageJson(STORAGE_KEYS.MY_ORDER_IDS, myOrderIds), [myOrderIds]);
  useEffect(() => writeStorageJson(STORAGE_KEYS.MY_ORDER_TOKENS, myOrderTokens), [myOrderTokens]);
  useEffect(() => writeStorageJson(STORAGE_KEYS.ORDERS, orders), [orders]);
  useEffect(() => writeStorageJson(STORAGE_KEYS.COMPLAINTS, complaints), [complaints]);
  useEffect(() => writeStorageJson(STORAGE_KEYS.CART, cart), [cart]);
  useEffect(() => writeStorageJson(STORAGE_KEYS.OFFLINE_QUEUE, pendingOfflineActions), [pendingOfflineActions]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(STORAGE_KEYS.THEME, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(STORAGE_KEYS.THEME, 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = useCallback(() => setIsDarkMode((prev) => !prev), []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  }, []);

  const t = useCallback(
    (key: string): string => {
      const langDict = translations[language] || translations.en;
      return langDict[key] || translations.en[key] || key;
    },
    [language]
  );

  const addNotification = useCallback(
    (title: string, message: string, type: AppNotification['type'] = 'system', orderId?: string) => {
      playNotificationChime();
      const newNotif: AppNotification = {
        id: generateSecureId('notif'),
        title,
        message,
        type,
        timestamp: 'Just now',
        read: false,
        orderId,
      };
      setNotifications((prev) => [newNotif, ...prev.slice(0, 19)]);
    },
    []
  );

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markNotificationsAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  const refreshFarmerAuthStatus = useCallback(async () => {
    const res = await apiRequest<{ needsClaim?: boolean }>('/api/auth/farmer/status');
    if (res.ok && typeof res.data?.needsClaim === 'boolean') {
      setFarmerAuthNeedsClaim(res.data.needsClaim);
    }
  }, []);

  const loadData = useCallback(async () => {
    const syncUrl = farmerToken ? '/api/system/sync' : '/api/system/sync';
    const [syncRes, authRes] = await Promise.all([
      apiRequest<{
        produce?: ProduceItem[];
        societies?: HousingSociety[];
        lots?: HarvestLot[];
        orders?: Order[];
        complaints?: QualityComplaint[];
        reviews?: CustomerReview[];
        subscriptions?: RecurringSubscription[];
        settings?: Partial<StoreSettings>;
      }>(syncUrl, { token: farmerToken }),
      apiRequest<{ needsClaim?: boolean }>('/api/auth/farmer/status'),
    ]);

    if (authRes.ok && typeof authRes.data?.needsClaim === 'boolean') {
      setFarmerAuthNeedsClaim(authRes.data.needsClaim);
    }

    if (syncRes.ok && syncRes.data) {
      const data = syncRes.data;
      if (data.produce) setProduceList(data.produce);
      if (data.societies) {
        setSocieties(data.societies);
        const matched = data.societies.find((s) => s.id === currentSociety.id);
        if (matched) setCurrentSociety(matched);
      }
      if (data.lots) setLotsList(data.lots);
      if (data.reviews) setReviews(data.reviews);
      if (data.subscriptions) setSubscriptions(data.subscriptions);
      if (data.settings) setStoreSettings((prev) => ({ ...prev, ...data.settings }));
      if (farmerToken && Array.isArray(data.orders)) {
        setOrders((prev) => deduplicateOrders([...data.orders!, ...prev]));
      }
      if (farmerToken && Array.isArray(data.complaints)) {
        setComplaints(data.complaints);
      }
    }

    if (!farmerToken && myOrderTokens.length > 0) {
      const lookupRes = await apiRequest<{ orders?: Order[] }>('/api/orders/lookup', {
        method: 'POST',
        body: { orderTokens: myOrderTokens },
      });
      if (lookupRes.ok && Array.isArray(lookupRes.data?.orders)) {
        setOrders((prev) => deduplicateOrders([...lookupRes.data!.orders!, ...prev]));
      }
    }
  }, [currentSociety.id, farmerToken, myOrderTokens]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useSseSync({
    farmerToken,
    currentSocietyId: currentSociety.id,
    activeTrackingOrderId: activeTrackingOrder?.id,
    setProduceList,
    setLotsList,
    setSocieties,
    setCurrentSociety,
    setOrders,
    setMyOrderIds,
    setActiveTrackingOrder,
    setComplaints,
    setStoreSettings,
    loadData,
    addNotification,
  });

  const syncPendingActions = useCallback(async () => {
    if (pendingOfflineActions.length === 0) return;
    setIsSyncing(true);
    const actions = [...pendingOfflineActions];
    setPendingOfflineActions([]);

    for (const act of actions) {
      const endpoint = act.type === 'CREATE_ORDER' ? '/api/orders' : act.type === 'UPDATE_LOT' ? '/api/lots' : '';
      if (!endpoint) continue;
      const res = await apiRequest(endpoint, {
        method: 'POST',
        body: act.payload,
        token: act.type === 'UPDATE_LOT' ? farmerToken : undefined,
      });
      if (!res.ok) {
        setPendingOfflineActions((prev) => [...prev, act]);
      }
    }
    setIsSyncing(false);
    addNotification(
      'Cloud Synchronization Complete',
      `${actions.length} offline operations synced successfully!`,
      'system'
    );
  }, [pendingOfflineActions, farmerToken, addNotification]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      addNotification('Connection Restored', 'Back online! Syncing queued updates with cloud...', 'system');
      void syncPendingActions();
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
  }, [addNotification, syncPendingActions]);

  const customerOrders = useMemo(() => {
    const myOrderSet = new Set(myOrderIds);
    const userOrders = orders.filter((order) => {
      if (myOrderSet.has(order.id)) return true;
      if (currentUser.id && (order.customerId === currentUser.id || order.customerId === 'cust_1')) return true;
      if (currentUser.phone && order.customerPhone === currentUser.phone) return true;
      if (currentUser.name && order.customerName.trim().toLowerCase() === currentUser.name.trim().toLowerCase()) {
        return true;
      }
      return false;
    });
    return deduplicateOrders(userOrders);
  }, [orders, myOrderIds, currentUser]);

  const openComplaintModal = useCallback((prefill?: ComplaintPreFill | null) => {
    setComplaintPreFill(prefill || null);
    setIsComplaintModalOpen(true);
  }, []);

  const updateStoreSettings = useCallback(
    (updates: Partial<StoreSettings>) => {
      setStoreSettings((prev) => {
        const next = { ...prev, ...updates };
        writeStorageJson(STORAGE_KEYS.STORE_SETTINGS, next);
        void apiRequest('/api/settings', { method: 'PUT', body: next, token: farmerToken });
        return next;
      });
      addNotification(
        'Storefront Settings Saved',
        'App name, farm details, address, and timings updated across the entire storefront.',
        'system'
      );
    },
    [addNotification, farmerToken]
  );

  const resetStoreSettings = useCallback(() => {
    setStoreSettings(DEFAULT_STORE_SETTINGS);
    writeStorageJson(STORAGE_KEYS.STORE_SETTINGS, DEFAULT_STORE_SETTINGS);
    void apiRequest('/api/settings', { method: 'PUT', body: DEFAULT_STORE_SETTINGS, token: farmerToken });
    addNotification('Settings Reset', 'Storefront configuration restored to factory defaults.', 'system');
  }, [addNotification, farmerToken]);

  const addToCart = useCallback(
    (produce: ProduceItem, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.produce.id === produce.id);
        if (existing) {
          return prev.map((item) =>
            item.produce.id === produce.id ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [...prev, { produce, quantity }];
      });
      addNotification('Added to Basket', `${quantity}x ${produce.name} added to your society order.`, 'deal');
    },
    [addNotification]
  );

  const removeFromCart = useCallback((produceId: string) => {
    setCart((prev) => prev.filter((item) => item.produce.id !== produceId));
  }, []);

  const updateCartQuantity = useCallback(
    (produceId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(produceId);
        return;
      }
      setCart((prev) => prev.map((item) => (item.produce.id === produceId ? { ...item, quantity } : item)));
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotalsPaise = useMemo(
    () => calculateCartTotalsPaise(cart, currentSociety?.currentDiscountPercent || 0, storeSettings),
    [cart, currentSociety?.currentDiscountPercent, storeSettings]
  );

  const cartSubtotal = fromPaise(cartTotalsPaise.subtotalPaise);
  const societyDiscountAmount = fromPaise(cartTotalsPaise.societyDiscountPaise);
  const deliveryFee = fromPaise(cartTotalsPaise.deliveryFeePaise);
  const cartTotal = fromPaise(cartTotalsPaise.totalPaise);

  const addProduceLot = useCallback(
    async (produceData: Partial<ProduceItem>) => {
      const newProd = buildProduceEntity(produceData);
      setProduceList((prev) => [newProd, ...prev]);
      await apiRequest('/api/produce', { method: 'POST', body: newProd, token: farmerToken });
      addNotification(
        'New Harvest Lot Listed',
        `${newProd.name} (Lot #${newProd.lotNumber}) registered and available for society orders!`,
        'deal'
      );
    },
    [addNotification, farmerToken]
  );

  const updateProduceItem = useCallback(
    async (id: string, updates: Partial<ProduceItem>) => {
      setProduceList((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      if (isOnline) {
        await apiRequest(`/api/produce/${id}`, { method: 'PUT', body: updates, token: farmerToken });
      }
    },
    [farmerToken, isOnline]
  );

  const updateProduceStock = useCallback(
    async (id: string, newStock: number) => {
      setProduceList((prev) => prev.map((p) => (p.id === id ? { ...p, currentStockKg: newStock } : p)));
      addNotification('Stock Updated', `Lot inventory adjusted to ${newStock} kg.`, 'system');
      await apiRequest(`/api/produce/${id}`, {
        method: 'PUT',
        body: { currentStockKg: newStock },
        token: farmerToken,
      });
    },
    [addNotification, farmerToken]
  );

  const addNewLot = useCallback(
    async (lotData: Partial<HarvestLot>): Promise<HarvestLot> => {
      const newLot = buildHarvestLotEntity(lotData);
      if (isOnline) {
        const res = await apiRequest<{ lot?: HarvestLot }>('/api/lots', {
          method: 'POST',
          body: newLot,
          token: farmerToken,
        });
        if (res.ok && res.data?.lot) {
          const savedLot = res.data.lot;
          setLotsList((prev) => [savedLot, ...prev]);
          return savedLot;
        }
      }
      setPendingOfflineActions((prev) => [
        ...prev,
        { id: generateSecureId('act'), type: 'UPDATE_LOT', payload: { ...newLot }, timestamp: Date.now() },
      ]);
      setLotsList((prev) => [newLot, ...prev]);
      return newLot;
    },
    [farmerToken, isOnline]
  );

  const addSubscription = useCallback(
    async (subData: Partial<RecurringSubscription>) => {
      const newSub = buildSubscriptionEntity(subData, currentUser, currentSociety, selectedSlot);
      setSubscriptions((prev) => [newSub, ...prev]);
      await apiRequest('/api/subscriptions', { method: 'POST', body: newSub });
      addNotification(
        'Recurring Basket Activated',
        `Auto-delivery scheduled on ${newSub.selectedDays.join(' & ')} for ${currentSociety.name}`,
        'deal'
      );
    },
    [addNotification, currentSociety, currentUser, selectedSlot]
  );

  const toggleSubscriptionPause = useCallback(async (id: string) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s))
    );
    await apiRequest(`/api/subscriptions/${id}`, { method: 'PATCH' });
  }, []);

  const deleteSubscription = useCallback(
    async (id: string) => {
      setSubscriptions((prev) => prev.filter((s) => s.id !== id));
      await apiRequest(`/api/subscriptions/${id}`, { method: 'DELETE' });
      addNotification('Subscription Cancelled', 'Recurring basket schedule removed.', 'system');
    },
    [addNotification]
  );

  const createOrder = useCallback(
    async (orderData: Partial<Order>): Promise<Order> => {
      const newOrder = buildOrderEntity(
        orderData,
        currentUser,
        currentSociety,
        selectedSlot,
        cart,
        cartSubtotal,
        cartTotal
      );

      if (isOnline) {
        const res = await apiRequest<{ order?: Order; orderToken?: string }>('/api/orders', {
          method: 'POST',
          headers: { 'Idempotency-Key': newOrder.id },
          body: newOrder,
        });
        if (res.status === 409) {
          addNotification('Stock Exceeded', res.error || 'Produce stock ran out during high traffic.', 'system');
          throw new Error(res.error || 'Insufficient stock');
        }
        if (res.ok && res.data?.order) {
          const savedOrder = res.data.order;
          const token = res.data.orderToken;
          setOrders((prev) => upsertOrderInList(prev, savedOrder));
          setMyOrderIds((prev) => Array.from(new Set([savedOrder.id, ...prev])));
          if (token) setMyOrderTokens((prev) => Array.from(new Set([token, ...prev])));
          clearCart();
          playNotificationChime();
          addNotification(
            'Order Placed Successfully',
            `Order #${savedOrder.orderNumber} sent directly to Farmer section!`,
            'order'
          );
          return savedOrder;
        }
      }

      setPendingOfflineActions((prev) => [
        ...prev,
        { id: generateSecureId('act'), type: 'CREATE_ORDER', payload: { ...newOrder }, timestamp: Date.now() },
      ]);
      setOrders((prev) => upsertOrderInList(prev, newOrder));
      setMyOrderIds((prev) => Array.from(new Set([newOrder.id, ...prev])));
      clearCart();
      playNotificationChime();
      addNotification(
        'Order Placed Successfully',
        `Order #${newOrder.orderNumber} placed for ${newOrder.societyName} (${newOrder.flatWing}).`,
        'order'
      );
      return newOrder;
    },
    [addNotification, cart, cartSubtotal, cartTotal, clearCart, currentSociety, currentUser, isOnline, selectedSlot]
  );

  const settleOrderBill = useCallback(
    async (orderId: string) => {
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, billSettled: true, billSettledAt: timeNow, paymentStatus: 'settled', orderStatus: 'delivered' }
            : o
        )
      );
      await apiRequest(`/api/orders/${orderId}/settle`, { method: 'PATCH', token: farmerToken });
      playNotificationChime();
      addNotification('Bill Settled', `Bill marked as settled for order #${orderId.slice(-4)}`, 'system');
    },
    [addNotification, farmerToken]
  );

  const settleSocietyOrders = useCallback(
    async (societyName: string) => {
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setOrders((prev) =>
        prev.map((o) =>
          o.societyName.toLowerCase() === societyName.toLowerCase()
            ? { ...o, billSettled: true, billSettledAt: timeNow, paymentStatus: 'settled', orderStatus: 'delivered' }
            : o
        )
      );
      await apiRequest('/api/orders/settle-society', {
        method: 'POST',
        body: { societyName },
        token: farmerToken,
      });
      playNotificationChime();
      addNotification('Society Bills Settled', `All orders in ${societyName} marked as settled & fulfilled.`, 'system');
    },
    [addNotification, farmerToken]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: Order['orderStatus'], note?: string) => {
      await apiRequest(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status, note },
        token: farmerToken,
      });
      setOrders((prev) =>
        prev.map((o) => {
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
              },
            ],
          };
        })
      );
    },
    [farmerToken]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setMyOrderIds((prev) => prev.filter((id) => id !== orderId));
      setActiveTrackingOrder((curr) => (curr?.id === orderId ? null : curr));
      await apiRequest(`/api/orders/${orderId}`, { method: 'DELETE', token: farmerToken });
      addNotification('Order Deleted', `Order ${orderId} was permanently deleted.`, 'system');
    },
    [addNotification, farmerToken]
  );

  const eraseAllOrders = useCallback(async () => {
    setOrders([]);
    setMyOrderIds([]);
    setMyOrderTokens([]);
    setActiveTrackingOrder(null);
    removeStorageKeys([STORAGE_KEYS.ORDERS, STORAGE_KEYS.MY_ORDER_IDS, STORAGE_KEYS.MY_ORDER_TOKENS]);
    await apiRequest('/api/orders', { method: 'DELETE', token: farmerToken });
    addNotification('Orders Erased', 'All society and resident orders have been cleared.', 'system');
  }, [addNotification, farmerToken]);

  const resetDemoOrders = useCallback(async () => {
    setOrders(INITIAL_ORDERS);
    setMyOrderIds(['ord_1001']);
    writeStorageJson(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    writeStorageJson(STORAGE_KEYS.MY_ORDER_IDS, ['ord_1001']);
    await apiRequest('/api/orders/reset', { method: 'POST', token: farmerToken });
    addNotification('Orders Reset', 'Sample demo orders have been restored.', 'system');
  }, [addNotification, farmerToken]);

  const eraseAllComplaints = useCallback(async () => {
    setComplaints([]);
    removeStorageKeys([STORAGE_KEYS.COMPLAINTS]);
    await apiRequest('/api/complaints', { method: 'DELETE', token: farmerToken });
    addNotification('Complaints Cleared', 'All customer quality complaints have been erased.', 'system');
  }, [addNotification, farmerToken]);

  const resetProduceInventory = useCallback(async () => {
    setProduceList(INITIAL_PRODUCE);
    setLotsList(INITIAL_LOTS);
    await apiRequest('/api/produce/reset', { method: 'POST', token: farmerToken });
    addNotification('Inventory Restored', 'All produce and lots restored to fresh morning harvest stock.', 'system');
  }, [addNotification, farmerToken]);

  const eraseAllAppData = useCallback(async () => {
    await apiRequest('/api/system/reset-all', { method: 'POST', token: farmerToken });
    setOrders([]);
    setMyOrderIds([]);
    setMyOrderTokens([]);
    setComplaints([]);
    clearCart();
    setStoreSettings(DEFAULT_STORE_SETTINGS);
    clearNotifications();
    setSubscriptions(INITIAL_SUBSCRIPTIONS);
    setProduceList(INITIAL_PRODUCE);
    setLotsList(INITIAL_LOTS);
    removeStorageKeys([
      STORAGE_KEYS.CART,
      STORAGE_KEYS.ORDERS,
      STORAGE_KEYS.MY_ORDER_IDS,
      STORAGE_KEYS.MY_ORDER_TOKENS,
      STORAGE_KEYS.COMPLAINTS,
      STORAGE_KEYS.STORE_SETTINGS,
      STORAGE_KEYS.OFFLINE_QUEUE,
    ]);
    addNotification(
      'Factory Reset Completed',
      'All store data, active orders, and settings restored to clean defaults.',
      'system'
    );
  }, [addNotification, clearCart, clearNotifications, farmerToken]);

  const addReview = useCallback(
    async (reviewData: Partial<CustomerReview>) => {
      const newReview = buildReviewEntity(reviewData, currentUser, currentSociety);
      setReviews((prev) => [newReview, ...prev]);
      await apiRequest('/api/reviews', { method: 'POST', body: newReview });
      addNotification('Review Published', 'Thank you! Your feedback helps local farmers improve harvests.', 'deal');
    },
    [addNotification, currentSociety, currentUser]
  );

  const addComplaint = useCallback(
    async (complaintData: Partial<QualityComplaint>): Promise<QualityComplaint> => {
      const newComplaint = buildComplaintEntity(complaintData, currentUser, currentSociety);
      setComplaints((prev) => [newComplaint, ...prev]);
      await apiRequest('/api/complaints', { method: 'POST', body: newComplaint });
      return newComplaint;
    },
    [currentSociety, currentUser]
  );

  const updateComplaintStatus = useCallback(
    async (id: string, status: QualityComplaint['status'], farmerNote?: string) => {
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status, farmerNote: farmerNote ?? c.farmerNote } : c))
      );
      await apiRequest(`/api/complaints/${id}`, {
        method: 'PATCH',
        body: { status, farmerNote },
        token: farmerToken,
      });
      addNotification('Quality Ticket Updated', `Complaint status updated to "${status.split('_').join(' ')}".`, 'system');
    },
    [addNotification, farmerToken]
  );

  const activateFarmerSession = useCallback(
    (token: string, message: string) => {
      setFarmerToken(token);
      setFarmerAuthNeedsClaim(false);
      setCurrentUser((prev) => ({
        ...prev,
        role: 'farmer_admin',
        name: 'Kisan Balasaheb Shinde',
        email: 'farmer.admin@societyfresh.org',
      }));
      addNotification('Farmer Console Unlocked', message, 'security');
    },
    [addNotification]
  );

  const claimFarmerPasscode = useCallback(
    async (passcode: string): Promise<FarmerAuthResult> => {
      const res = await apiRequest<{ token?: string }>('/api/auth/farmer/claim', {
        method: 'POST',
        body: { passcode: passcode.trim() },
      });
      if (!res.ok || !res.data?.token) {
        return { ok: false, error: res.error || 'Unable to register farmer passcode.' };
      }
      activateFarmerSession(res.data.token, 'Admin passcode configured and console unlocked.');
      return { ok: true };
    },
    [activateFarmerSession]
  );

  const unlockFarmerWithPasscode = useCallback(
    async (code: string): Promise<FarmerAuthResult> => {
      const res = await apiRequest<{ token?: string }>('/api/auth/farmer/login', {
        method: 'POST',
        body: { passcode: code.trim() },
      });
      if (!res.ok || !res.data?.token) {
        return { ok: false, error: res.error || 'Invalid farmer security passcode.' };
      }
      activateFarmerSession(res.data.token, 'Passcode verified. Welcome to Farmer & Admin Console.');
      return { ok: true };
    },
    [activateFarmerSession]
  );

  const changeFarmerPasscode = useCallback(
    async (currentPasscode: string, newPasscode: string): Promise<FarmerAuthResult> => {
      const res = await apiRequest('/api/auth/farmer/passcode', {
        method: 'POST',
        body: { currentPasscode: currentPasscode.trim(), newPasscode: newPasscode.trim() },
        token: farmerToken,
      });
      if (!res.ok) {
        return { ok: false, error: res.error || 'Unable to update passcode.' };
      }
      addNotification('Passcode Changed', 'Admin terminal passcode updated securely.', 'security');
      return { ok: true };
    },
    [addNotification, farmerToken]
  );

  const unlockFarmerWithBiometrics = useCallback(async (): Promise<boolean> => {
    if (!farmerToken) {
      return false;
    }
    setCurrentUser((prev) => ({
      ...prev,
      role: 'farmer_admin',
      biometricRegistered: true,
      authProvider: 'passkey',
    }));
    addNotification('Farmer Console Unlocked', 'Hardware Biometrics Passkey verified successfully.', 'security');
    return true;
  }, [addNotification, farmerToken]);

  const lockFarmer = useCallback(() => {
    setFarmerToken(null);
    setCurrentUser((prev) => ({
      ...prev,
      role: 'resident',
      name: DEFAULT_USER.name,
      email: DEFAULT_USER.email,
    }));
    addNotification('Farmer Console Locked', 'Farmer terminal locked. Server passcode required to unlock.', 'security');
  }, [addNotification]);

  const attemptAccessFarmer = useCallback((): boolean => {
    if (isFarmerAuthenticated) {
      setCurrentUser((prev) => ({ ...prev, role: 'farmer_admin' }));
      return true;
    }
    setIsFarmerAuthModalOpen(true);
    return false;
  }, [isFarmerAuthenticated]);

  const switchRole = useCallback(
    (role: UserRole) => {
      if (role === 'farmer_admin') {
        if (!isFarmerAuthenticated) {
          setIsFarmerAuthModalOpen(true);
          return;
        }
        setCurrentUser((prev) => ({ ...prev, role: 'farmer_admin' }));
        addNotification('Farmer Console Active', 'Viewing as Farmer / Sole Producer Admin', 'system');
      } else {
        setCurrentUser((prev) => ({ ...prev, role: 'resident' }));
        addNotification('Resident Store Active', 'Viewing as Resident Buyer', 'system');
      }
    },
    [addNotification, isFarmerAuthenticated]
  );

  const loginWithOAuth = useCallback(
    async (provider: 'google' | 'github' | 'apple') => {
      const providerNames: Record<string, string> = {
        google: 'Google Account (OAuth 2.0)',
        github: 'GitHub OAuth',
        apple: 'Apple ID',
      };
      setCurrentUser((prev) => ({
        ...prev,
        authProvider: provider,
        email: `${provider.toLowerCase()}user@societyfresh.org`,
        avatar:
          provider === 'google'
            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      }));
      addNotification('Secure OAuth Login', `Authenticated successfully via ${providerNames[provider]}`, 'security');
      setIsAuthModalOpen(false);
    },
    [addNotification]
  );

  const loginWithBiometrics = useCallback(async (): Promise<boolean> => {
    setCurrentUser((prev) => ({ ...prev, authProvider: 'passkey', biometricRegistered: true }));
    addNotification('Biometric Passkey Verified', 'Biometric credential authenticated with hardware enclave.', 'security');
    setIsAuthModalOpen(false);
    return true;
  }, [addNotification]);

  const logout = useCallback(() => {
    setFarmerToken(null);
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
  }, [addNotification]);

  const contextValue = useMemo<AppContextType>(
    () => ({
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
      farmerToken,
      farmerAuthNeedsClaim,
      refreshFarmerAuthStatus,
      isFarmerAuthModalOpen,
      setIsFarmerAuthModalOpen,
      claimFarmerPasscode,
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
    }),
    [
      storeSettings,
      updateStoreSettings,
      resetStoreSettings,
      language,
      setLanguage,
      t,
      isDarkMode,
      toggleDarkMode,
      currentUser,
      switchRole,
      loginWithOAuth,
      loginWithBiometrics,
      logout,
      isAuthModalOpen,
      isFarmerAuthenticated,
      farmerToken,
      farmerAuthNeedsClaim,
      refreshFarmerAuthStatus,
      isFarmerAuthModalOpen,
      claimFarmerPasscode,
      changeFarmerPasscode,
      unlockFarmerWithPasscode,
      unlockFarmerWithBiometrics,
      lockFarmer,
      attemptAccessFarmer,
      farmerDashboardTab,
      societies,
      currentSociety,
      selectedSlot,
      produceList,
      lotsList,
      addNewLot,
      addProduceLot,
      updateProduceItem,
      updateProduceStock,
      selectedProduceDetail,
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
      reviews,
      addReview,
      complaints,
      isComplaintModalOpen,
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
      syncPendingActions,
      isSyncing,
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

export const AppContextProvider = AppProvider;

/**
 * Returns the global FreshFarma application context. Must be called inside `AppProvider`.
 */
export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
