import { useEffect } from 'react';
import type React from 'react';
import type {
  AppNotification,
  HarvestLot,
  HousingSociety,
  Order,
  ProduceItem,
  QualityComplaint,
  StoreSettings,
} from '../types';
import { STORAGE_KEYS } from './defaultSettings';
import { removeStorageKeys, upsertOrderInList, writeStorageJson } from './appStorage';
import { apiRequest } from '../services/apiClient';

/**
 * Props required by the live Server-Sent Events (SSE) synchronization hook.
 */
export interface UseSseSyncParams {
  farmerToken: string | null;
  currentSocietyId: string;
  activeTrackingOrderId: string | undefined;
  setProduceList: React.Dispatch<React.SetStateAction<ProduceItem[]>>;
  setLotsList: React.Dispatch<React.SetStateAction<HarvestLot[]>>;
  setSocieties: React.Dispatch<React.SetStateAction<HousingSociety[]>>;
  setCurrentSociety: React.Dispatch<React.SetStateAction<HousingSociety>>;
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  setMyOrderIds: React.Dispatch<React.SetStateAction<string[]>>;
  setActiveTrackingOrder: React.Dispatch<React.SetStateAction<Order | null>>;
  setComplaints: React.Dispatch<React.SetStateAction<QualityComplaint[]>>;
  setStoreSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;
  loadData: () => Promise<void>;
  addNotification: (
    title: string,
    message: string,
    type?: AppNotification['type'],
    orderId?: string
  ) => void;
}

function safeParse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Maintains a resilient Server-Sent Events (SSE) stream to synchronize live catalog,
 * society tiers, orders, complaints, and settings updates across connected tabs.
 */
export function useSseSync(params: UseSseSyncParams): void {
  const {
    farmerToken,
    currentSocietyId,
    activeTrackingOrderId,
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
  } = params;

  useEffect(() => {
    let isDisposed = false;
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const handleProduceEvent = (e: MessageEvent<string>): void => {
      const payload = safeParse<{ type?: string; produce?: ProduceItem }>(e.data);
      if (!payload) return;
      if (payload.type === 'batch_update') {
        void apiRequest<{ produce?: ProduceItem[] }>('/api/produce').then((res) => {
          if (res.ok && res.data?.produce) setProduceList(res.data.produce);
        });
        return;
      }
      if (payload.produce) {
        const updatedItem = payload.produce;
        setProduceList((prev) => {
          const idx = prev.findIndex((p) => p.id === updatedItem.id);
          if (idx === -1) return [updatedItem, ...prev];
          const next = [...prev];
          next[idx] = updatedItem;
          return next;
        });
      }
    };

    const handleOrderChange = (e: MessageEvent<string>): void => {
      const payload = safeParse<{ order?: Order }>(e.data);
      if (!payload?.order) return;
      const incoming = payload.order;
      setOrders((prev) => upsertOrderInList(prev, incoming));
      if (activeTrackingOrderId === incoming.id) {
        setActiveTrackingOrder(incoming);
      }
    };

    const registerListeners = (es: EventSource): void => {
      es.addEventListener('produce_updated', handleProduceEvent);
      es.addEventListener('lot_created', (e: MessageEvent<string>) => {
        const payload = safeParse<{ lot?: HarvestLot }>(e.data);
        if (payload?.lot) {
          const newLot = payload.lot;
          setLotsList((prev) => [newLot, ...prev.filter((l) => l.id !== newLot.id)]);
        }
      });
      es.addEventListener('society_updated', (e: MessageEvent<string>) => {
        const payload = safeParse<{ society?: HousingSociety }>(e.data);
        if (!payload?.society) return;
        const soc = payload.society;
        setSocieties((prev) => prev.map((s) => (s.id === soc.id ? soc : s)));
        if (currentSocietyId === soc.id) setCurrentSociety(soc);
      });
      es.addEventListener('order_placed', handleOrderChange);
      es.addEventListener('order_status_changed', handleOrderChange);
      es.addEventListener('orders_cleared', () => {
        setOrders([]);
        setMyOrderIds([]);
        setActiveTrackingOrder(null);
        removeStorageKeys([STORAGE_KEYS.ORDERS, STORAGE_KEYS.MY_ORDER_IDS, STORAGE_KEYS.MY_ORDER_TOKENS]);
      });
      es.addEventListener('orders_reset', (e: MessageEvent<string>) => {
        const payload = safeParse<{ orders?: Order[] }>(e.data);
        if (!Array.isArray(payload?.orders)) return;
        setOrders(payload.orders);
        setMyOrderIds(['ord_1001']);
        writeStorageJson(STORAGE_KEYS.ORDERS, payload.orders);
        writeStorageJson(STORAGE_KEYS.MY_ORDER_IDS, ['ord_1001']);
      });
      es.addEventListener('order_deleted', (e: MessageEvent<string>) => {
        const payload = safeParse<{ orderId?: string }>(e.data);
        if (!payload?.orderId) return;
        const removedId = payload.orderId;
        setOrders((prev) => prev.filter((o) => o.id !== removedId));
        setMyOrderIds((prev) => prev.filter((id) => id !== removedId));
        setActiveTrackingOrder((curr) => (curr?.id === removedId ? null : curr));
      });
      es.addEventListener('complaint_created', (e: MessageEvent<string>) => {
        const payload = safeParse<{ complaint?: QualityComplaint }>(e.data);
        if (payload?.complaint) {
          const item = payload.complaint;
          setComplaints((prev) => [item, ...prev.filter((c) => c.id !== item.id)]);
        }
      });
      es.addEventListener('complaint_updated', (e: MessageEvent<string>) => {
        const payload = safeParse<{ complaint?: QualityComplaint }>(e.data);
        if (payload?.complaint) {
          const item = payload.complaint;
          setComplaints((prev) => prev.map((c) => (c.id === item.id ? item : c)));
        }
      });
      es.addEventListener('complaints_cleared', () => {
        setComplaints([]);
        removeStorageKeys([STORAGE_KEYS.COMPLAINTS]);
      });
      es.addEventListener('settings_updated', (e: MessageEvent<string>) => {
        const payload = safeParse<{ settings?: Partial<StoreSettings> }>(e.data);
        if (payload?.settings) {
          setStoreSettings((prev) => ({ ...prev, ...payload.settings }));
        }
      });
      es.addEventListener('database_restored', () => {
        void loadData();
        addNotification('Database Restored', 'App data refreshed from cloud snapshot.', 'system');
      });
      es.addEventListener('notification', (e: MessageEvent<string>) => {
        const payload = safeParse<{
          title?: string;
          message?: string;
          type?: AppNotification['type'];
          orderId?: string;
        }>(e.data);
        if (payload?.title && payload?.message) {
          addNotification(payload.title, payload.message, payload.type, payload.orderId);
        }
      });
    };

    const connectSSE = async (): Promise<void> => {
      if (isDisposed) return;
      let streamUrl = '/api/events';
      if (farmerToken) {
        const ticketRes = await apiRequest<{ ticket?: string }>('/api/auth/farmer/sse-ticket', {
          method: 'POST',
          token: farmerToken,
        });
        if (ticketRes.ok && ticketRes.data?.ticket) {
          streamUrl = `/api/events?ticket=${encodeURIComponent(ticketRes.data.ticket)}`;
        }
      }
      if (isDisposed) return;

      try {
        eventSource = new EventSource(streamUrl);
        registerListeners(eventSource);
        eventSource.onerror = () => {
          eventSource?.close();
          if (!isDisposed && !reconnectTimer) {
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              void connectSSE();
            }, 3000);
          }
        };
      } catch {
        // Ignore EventSource errors in offline test environments
      }
    };

    void connectSSE();

    return () => {
      isDisposed = true;
      eventSource?.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [
    farmerToken,
    currentSocietyId,
    activeTrackingOrderId,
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
  ]);
}
