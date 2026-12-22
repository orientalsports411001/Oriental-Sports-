import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Order } from '../../types/auth';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { PRODUCTS } from '../../data/products';
import { STORE_INFO } from '../../data/storeInfo';
import { generateOrderTimeline, getOrderStatusLabel, normalizeOrderStatus } from '../../utils/orderTimeline';
import { printOrderInvoice } from '../../utils/printInvoice';
import { OrderStatusStepper } from '../orders/OrderStatusStepper';
import { FALLBACK_IMAGE } from '../../data/media';
import {
  Package,
  CheckCircle2,
  Clock,
  RotateCcw,
  FileText,
  MessageCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  MapPin,
  AlertCircle,
  XCircle,
  Truck,
  X,
} from 'lucide-react';

interface OrderTrackerProps {
  order: Order;
  defaultExpanded?: boolean;
  /** Shows a "Track Order" link to the single-order view at /account/orders/:id. Off when already rendering that focused view. */
  showTrackLink?: boolean;
}

export const OrderTracker: React.FC<OrderTrackerProps> = ({ order, defaultExpanded = false, showTrackLink = true }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [isLocalSyncing, setIsLocalSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const [showConfirmCancelModal, setShowConfirmCancelModal] = useState(false);
  const [showBlockedCancelModal, setShowBlockedCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelSuccessFeedback, setCancelSuccessFeedback] = useState<string | null>(null);

  const { addToCart, openCart } = useCart();
  const { syncOrders, isSyncingOrders, cancelOrder } = useAuth();

  const safeTotal = Number(order.totalAmount ?? (order as any).total_amount ?? 0);
  const safeSubtotal = Number(order.subtotal ?? (order as any).total_amount ?? safeTotal);
  const safeDiscount = Number(order.discount ?? 0);
  // Prices are GST-inclusive, so GST is the portion already embedded in
  // (subtotal - discount), not an extra 18% on top of it.
  const safeTax = Number(order.tax ?? Math.round((safeSubtotal - safeDiscount) - (safeSubtotal - safeDiscount) / 1.18));
  const safeTaxableValue = Math.max(0, safeSubtotal - safeDiscount - safeTax);
  const safeShipping = Number(order.shipping ?? 0);
  const safeItems = Array.isArray(order.items) ? order.items : [];
  const safeAddr: any = order.shippingAddress || (order as any).shipping_address || {};
  const safeCustomerName = safeAddr.name || safeAddr.fullName || order.customerName || (order as any).customer_name || 'Customer';
  const safeLocality = safeAddr.locality || safeAddr.city || 'Camp';
  const safeStreet = safeAddr.street || safeAddr.addressLine1 || 'Camp Flagship Store';
  const safeCity = safeAddr.city || 'Pune';
  const safePincode = safeAddr.pincode || safeAddr.postalCode || '411001';
  const safePhone = safeAddr.phone || (order as any).customerPhone || (order as any).customer_phone || '';

  const handleCopyTracking = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (order.trackingNumber) {
      navigator.clipboard.writeText(order.trackingNumber);
      setCopiedTracking(true);
      setTimeout(() => setCopiedTracking(false), 2000);
    }
  };

  const handleReorder = (e: React.MouseEvent) => {
    e.stopPropagation();
    safeItems.forEach((item) => {
      const prod = PRODUCTS.find((p) => p.id === item.productId || p.slug === item.productSlug);
      if (prod) {
        addToCart(prod, item.quantity, item.selectedVariant, item.selectedSize);
      }
    });
    openCart();
  };

  const handleManualSync = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLocalSyncing(true);
    setSyncFeedback(null);
    try {
      await syncOrders(safePhone || order.orderNumber);
      setSyncFeedback('Updated Just Now');
      setTimeout(() => setSyncFeedback(null), 3500);
    } catch (err: any) {
      setSyncFeedback(err?.code === 'SYNC_IN_PROGRESS' ? 'Already Syncing…' : 'Up to Date');
      setTimeout(() => setSyncFeedback(null), 3000);
    } finally {
      setIsLocalSyncing(false);
    }
  };

  const isShippedOrDispatched = (status?: string) => {
    const norm = normalizeOrderStatus(status || order.status);
    return ['shipped', 'in_transit', 'out_for_delivery', 'delivered', 'ready_for_pickup'].includes(norm);
  };

  const handleCancelClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCancelError(null);
    if (isShippedOrDispatched(order.status)) {
      setShowBlockedCancelModal(true);
    } else {
      setShowConfirmCancelModal(true);
    }
  };

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    setCancelError(null);
    try {
      const res = await cancelOrder(order.orderNumber || order.id);
      if (res.success) {
        setShowConfirmCancelModal(false);
        setCancelSuccessFeedback('Order cancelled successfully.');
        setTimeout(() => setCancelSuccessFeedback(null), 4000);
      } else if (res.error === 'no_cancel_after_shipping') {
        setShowConfirmCancelModal(false);
        setShowBlockedCancelModal(true);
      } else {
        setCancelError(res.error || 'Failed to cancel order.');
      }
    } catch (err: any) {
      setCancelError(err?.message || 'Network error while cancelling order.');
    } finally {
      setIsCancelling(false);
    }
  };

  // deliveryMethod is authoritative; the address-text fallback (for orders
  // that predate that field) must match the store's literal pickup-counter
  // address, not loose tokens like "camp"/"mg road" — "Camp" is a real,
  // common Pune locality, so a loose match misclassified doorstep
  // customers who live there as pickup orders.
  const isPickup = Boolean(
    order.deliveryMethod === 'camp_pickup' ||
      order.deliveryMethod === 'pickup' ||
      (!order.deliveryMethod &&
        (safeStreet.toLowerCase().includes('shop 247') || safeStreet.toLowerCase().includes('camp store pickup')))
  );

  const effectiveTimeline = generateOrderTimeline(
    order.status || 'confirmed',
    order.date || new Date().toISOString(),
    order.updatedAt,
    order.trackingNumber,
    order.carrier,
    order.deliveryMethod,
    safeStreet
  );

  const activeLabel = order.statusLabel || getOrderStatusLabel(order.status || 'confirmed', isPickup);

  const statusColorMap: Record<string, { bg: string; text: string; border: string }> = {
    confirmed: { bg: 'rgba(59, 130, 246, 0.15)', text: '#60A5FA', border: 'rgba(59, 130, 246, 0.3)' },
    processing: { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24', border: 'rgba(245, 158, 11, 0.3)' },
    dispatched: { bg: 'rgba(200, 16, 46, 0.15)', text: '#FF4D6D', border: 'rgba(200, 16, 46, 0.3)' },
    shipped: { bg: 'rgba(200, 16, 46, 0.15)', text: '#FF4D6D', border: 'rgba(200, 16, 46, 0.3)' },
    in_transit: { bg: 'rgba(200, 16, 46, 0.18)', text: '#FF6B8B', border: 'rgba(200, 16, 46, 0.4)' },
    out_for_delivery: { bg: 'rgba(37, 99, 235, 0.18)', text: '#60A5FA', border: 'rgba(37, 99, 235, 0.4)' },
    ready_for_pickup: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34D399', border: 'rgba(16, 185, 129, 0.35)' },
    delivered: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34D399', border: 'rgba(16, 185, 129, 0.3)' },
    cancelled: { bg: 'rgba(107, 114, 128, 0.15)', text: '#9CA3AF', border: 'rgba(107, 114, 128, 0.3)' },
  };

  const currentStatusStyle = statusColorMap[order.status] || statusColorMap.confirmed;

  const whatsappInquiryUrl = `https://wa.me/${STORE_INFO.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hello Oriental Sports Camp Pune team! I'm inquiring about my order ${order.orderNumber} (₹${safeTotal.toLocaleString('en-IN')}). Could you assist with status updates?`
  )}`;

  const isSyncBusy = isLocalSyncing;

  return (
    <div
      style={{
        backgroundColor: '#121212',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        transition: 'border-color 0.2s ease',
      }}
    >
      {/* Order Summary Header Bar */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: '#181818',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Order Placed
            </div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#FFFFFF' }}>
              {new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
          </div>

          <div style={{ height: '24px', width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.12)' }} className="desktop-only" />

          <div>
            <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Amount
            </div>
            <div style={{ fontSize: '0.875rem', fontWeight: 800, color: '#FFFFFF' }}>
              ₹{safeTotal.toLocaleString('en-IN')}
            </div>
          </div>

          <div style={{ height: '24px', width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.12)' }} className="desktop-only" />

          <div>
            <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {isPickup ? 'Collection Method' : 'Ship To'}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#D1D5DB' }}>
              {isPickup ? 'Camp Store Pickup' : `${safeCustomerName} (${safeLocality})`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Status Badge */}
          <div
            style={{
              padding: '6px 12px',
              borderRadius: '9999px',
              backgroundColor: currentStatusStyle.bg,
              color: currentStatusStyle.text,
              border: `1px solid ${currentStatusStyle.border}`,
              fontSize: '0.75rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {order.status === 'delivered' ? (
              <CheckCircle2 size={14} />
            ) : order.status === 'cancelled' ? (
              <AlertCircle size={14} />
            ) : (
              <Clock size={14} />
            )}
            <span>{activeLabel}</span>
          </div>

          {/* Refresh Status Button */}
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncBusy}
            title="Fetch real-time updates from store admin"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '6px',
              padding: '6px 12px',
              color: '#E5E7EB',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: isSyncBusy ? 'wait' : 'pointer',
              minHeight: '36px',
              transition: 'all 0.15s ease',
            }}
          >
            <RefreshCw
              size={13}
              style={{
                animation: isSyncBusy ? 'spin 0.9s linear infinite' : 'none',
              }}
            />
            <span>{isSyncBusy ? 'Syncing...' : syncFeedback || 'Refresh Status'}</span>
          </button>

          {/* Toggle Details Button */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: 'none',
              border: 'none',
              color: '#9CA3AF',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              padding: '8px 10px',
              minHeight: '44px',
            }}
          >
            <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Main Order Content */}
      <div style={{ padding: '20px' }}>
        {/* Order Identifier & Tracking Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={18} color="#C8102E" />
            <span style={{ fontWeight: 800, fontSize: '1rem', color: '#FFFFFF', letterSpacing: '0.02em' }}>
              {order.orderNumber}
            </span>
            {showTrackLink && (
              <Link
                to={`/account/orders/${order.id}`}
                onClick={(e) => e.stopPropagation()}
                style={{ fontSize: '0.75rem', fontWeight: 700, color: '#FF4D6D', textDecoration: 'none' }}
              >
                Track Order →
              </Link>
            )}
          </div>

          {order.trackingNumber && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.8125rem',
                color: '#9CA3AF',
                flexWrap: 'wrap',
              }}
            >
              <span>
                Carrier: <strong style={{ color: '#FFFFFF' }}>{order.carrier || 'Logistics Partner'}</strong>
              </span>
              <span>•</span>
              <span>
                AWB: <strong style={{ color: '#FFFFFF' }}>{order.trackingNumber}</strong>
              </span>
              <button
                type="button"
                onClick={handleCopyTracking}
                title="Copy tracking code"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: copiedTracking ? '#10B981' : '#9CA3AF',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: '44px',
                  minWidth: '44px',
                  justifyContent: 'center',
                }}
              >
                {copiedTracking ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          )}
        </div>

        {/* Camp Store Pickup Banner if applicable */}
        {isPickup && (
          <div
            style={{
              backgroundColor: 'rgba(200, 16, 46, 0.08)',
              border: '1px solid rgba(200, 16, 46, 0.25)',
              borderRadius: '6px',
              padding: '12px 16px',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                backgroundColor: '#C8102E',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '0.6875rem',
                padding: '4px 8px',
                borderRadius: '4px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <MapPin size={12} />
              <span>CAMP STORE PICKUP</span>
            </div>
            <div style={{ fontSize: '0.8125rem', color: '#E5E7EB', flex: 1, minWidth: '220px' }}>
              Oriental Sports: <strong>Shop 247 R, MG Road, New Modikhana, Camp, Pune - 411001</strong> (Mon–Sun 10:00 AM – 9:00 PM)
            </div>
          </div>
        )}

        {/* Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
          {safeItems.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '16px',
                alignItems: 'center',
                paddingBottom: '14px',
                borderBottom: idx < safeItems.length - 1 ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
              }}
            >
              <img
                src={item.productImage}
                alt={item.productName}
                style={{
                  width: '64px',
                  height: '64px',
                  objectFit: 'cover',
                  borderRadius: '4px',
                  backgroundColor: '#1E1E1E',
                  flexShrink: 0,
                }}
                onError={(e) => {
                  const el = e.currentTarget;
                  if (!el.dataset.fallback) {
                    el.dataset.fallback = '1';
                    el.src = FALLBACK_IMAGE;
                  }
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4
                  style={{
                    margin: 0,
                    fontSize: '0.9375rem',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.productName}
                </h4>
                {item.selectedVariant && (
                  <span style={{ fontSize: '0.75rem', color: '#9CA3AF', display: 'block', marginTop: '2px' }}>
                    Specification: {item.selectedVariant}
                  </span>
                )}
                <div style={{ fontSize: '0.8125rem', color: '#D1D5DB', marginTop: '4px' }}>
                  Qty: {Number(item.quantity ?? 1)} × ₹{Number(item.price ?? 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#FFFFFF', whiteSpace: 'nowrap' }}>
                ₹{(Number(item.price ?? 0) * Number(item.quantity ?? 1)).toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>

        {/* Cancellation Success Feedback */}
        {cancelSuccessFeedback && (
          <div
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '6px',
              padding: '10px 14px',
              marginBottom: '14px',
              fontSize: '0.8125rem',
              color: '#34D399',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Check size={16} />
            <span>{cancelSuccessFeedback}</span>
          </div>
        )}

        {/* Action bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleReorder}
              className="btn btn-outline-light btn-sm"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.75rem',
                minHeight: '44px',
                padding: '8px 14px',
              }}
            >
              <RotateCcw size={14} />
              <span>BUY AGAIN</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                printOrderInvoice(order);
              }}
              className="btn btn-outline-light btn-sm"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.75rem',
                minHeight: '44px',
                padding: '8px 14px',
              }}
            >
              <FileText size={14} />
              <span>TAX INVOICE</span>
            </button>

            {/* Cancel Order Action */}
            {order.status === 'cancelled' ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  color: '#9CA3AF',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '4px',
                  padding: '8px 12px',
                  minHeight: '44px',
                }}
              >
                <XCircle size={14} color="#9CA3AF" />
                <span>CANCELLED</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleCancelClick}
                className="btn btn-outline-danger btn-sm"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  minHeight: '44px',
                  padding: '8px 14px',
                  color: '#EF4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.06)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <XCircle size={14} />
                <span>CANCEL ORDER</span>
              </button>
            )}
          </div>

          <a
            href={whatsappInquiryUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary btn-sm"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.75rem',
              minHeight: '44px',
              padding: '8px 14px',
            }}
          >
            <MessageCircle size={14} />
            <span>CAMP STORE SUPPORT</span>
          </a>
        </div>

        {/* Expanded Tracking Timeline & Delivery Details */}
        {isExpanded && (
          <div
            style={{
              marginTop: '24px',
              paddingTop: '20px',
              borderTop: '1px dashed rgba(255, 255, 255, 0.15)',
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '18px',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <h5
                style={{
                  fontSize: '0.8125rem',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#C8102E',
                  margin: 0,
                }}
              >
                Live Fulfillment & Stage Progress
              </h5>

              <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                Synced directly with Oriental Sports Camp Admin
              </span>
            </div>

            {/* Timeline Stepper */}
            <div style={{ marginBottom: '28px' }}>
              <OrderStatusStepper timeline={effectiveTimeline} />
            </div>

            {/* Delivery destination & payment breakdown card */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '16px',
                backgroundColor: '#181818',
                padding: '16px',
                borderRadius: '6px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.8125rem',
              }}
            >
              <div>
                <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '6px', fontSize: '0.875rem' }}>
                  {isPickup ? 'Collection Details' : 'Delivery Destination'}
                </strong>
                <div style={{ color: '#FFFFFF', fontWeight: 600 }}>{safeCustomerName}</div>
                <div style={{ color: '#D1D5DB', marginTop: '2px' }}>{safeStreet}</div>
                <div style={{ color: '#9CA3AF' }}>
                  {[safeLocality, safeCity].filter(Boolean).join(', ')} - {safePincode}
                </div>
                {safePhone && <div style={{ color: '#9CA3AF', marginTop: '4px' }}>Contact Phone: {safePhone}</div>}
              </div>

              <div>
                <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '6px', fontSize: '0.875rem' }}>
                  Payment & Invoice
                </strong>
                <div style={{ color: '#D1D5DB' }}>
                  Payment Mode: <strong style={{ color: '#FFFFFF' }}>{order.paymentMethod || 'Razorpay / Online'}</strong>
                </div>
                <div style={{ color: '#9CA3AF', marginTop: '2px' }}>
                  Taxable Value: ₹{safeTaxableValue.toLocaleString('en-IN')}
                </div>
                <div style={{ color: '#9CA3AF' }}>GST @ 18%: ₹{safeTax.toLocaleString('en-IN')}</div>
                {safeDiscount > 0 && (
                  <div style={{ color: '#10B981' }}>Discount: −₹{safeDiscount.toLocaleString('en-IN')}</div>
                )}
                <div style={{ color: '#9CA3AF' }}>
                  Shipping:{' '}
                  {safeShipping === 0 ? (
                    <span style={{ color: '#10B981', fontWeight: 700 }}>FREE Expedited</span>
                  ) : (
                    `₹${safeShipping}`
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          CONFIRM CANCELLATION MODAL (Before Shipping)
         ===================================================================== */}
      {showConfirmCancelModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-confirm-title"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
          onClick={() => !isCancelling && setShowConfirmCancelModal(false)}
        >
          <div
            style={{
              backgroundColor: '#181818',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              color: '#FFFFFF',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#EF4444',
                  }}
                >
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h3 id="cancel-confirm-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 800 }}>
                    Cancel Order?
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#9CA3AF', fontFamily: 'monospace' }}>
                    {order.orderNumber}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isCancelling && setShowConfirmCancelModal(false)}
                disabled={isCancelling}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#9CA3AF',
                  cursor: 'pointer',
                  padding: '4px',
                  minHeight: '44px',
                  minWidth: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.875rem', color: '#D1D5DB', lineHeight: 1.5, margin: '0 0 16px 0' }}>
              Are you sure you want to cancel this order? Equipment reservation at our Camp workshop will be released, and your payment will be refunded to your original payment method.
            </p>

            <div
              style={{
                backgroundColor: '#121212',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '6px',
                padding: '12px 14px',
                marginBottom: '20px',
                fontSize: '0.8125rem',
              }}
            >
              <div style={{ color: '#9CA3AF', marginBottom: '4px' }}>Items to be cancelled:</div>
              <div style={{ color: '#FFFFFF', fontWeight: 600 }}>
                {safeItems.map((it) => it.productName).join(', ') || 'Oriental Sports Equipment'}
              </div>
              <div style={{ color: '#FFFFFF', fontWeight: 700, marginTop: '6px' }}>
                Refund Total: ₹{safeTotal.toLocaleString('en-IN')}
              </div>
            </div>

            {cancelError && (
              <div
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '4px',
                  padding: '10px 12px',
                  color: '#EF4444',
                  fontSize: '0.8125rem',
                  marginBottom: '16px',
                }}
              >
                {cancelError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowConfirmCancelModal(false)}
                disabled={isCancelling}
                className="btn btn-outline-light btn-sm"
                style={{
                  minHeight: '44px',
                  padding: '10px 18px',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                }}
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="btn btn-primary btn-sm"
                style={{
                  minHeight: '44px',
                  padding: '10px 18px',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  backgroundColor: '#C8102E',
                  borderColor: '#C8102E',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                {isCancelling ? (
                  <>
                    <RefreshCw size={14} className="spin" />
                    <span>Cancelling...</span>
                  </>
                ) : (
                  <span>Confirm Cancellation</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          BLOCKED CANCELLATION MODAL (After Shipping)
         ===================================================================== */}
      {showBlockedCancelModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-blocked-title"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
          onClick={() => setShowBlockedCancelModal(false)}
        >
          <div
            style={{
              backgroundColor: '#181818',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              color: '#FFFFFF',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(245, 158, 11, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#F59E0B',
                  }}
                >
                  <Truck size={20} />
                </div>
                <div>
                  <h3 id="cancel-blocked-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 800 }}>
                    Cancellation Not Available
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#9CA3AF', fontFamily: 'monospace' }}>
                    {order.orderNumber}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBlockedCancelModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#9CA3AF',
                  cursor: 'pointer',
                  padding: '4px',
                  minHeight: '44px',
                  minWidth: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                borderRadius: '6px',
                padding: '12px 14px',
                marginBottom: '16px',
                fontSize: '0.875rem',
                lineHeight: 1.5,
                color: '#FEF3C7',
              }}
            >
              <strong style={{ display: 'block', marginBottom: '2px', color: '#FBBF24' }}>
                No cancellations after shipping
              </strong>
              This order has already been dispatched with <strong>{order.carrier || 'DTDC Express Pune'}</strong>{order.trackingNumber ? ` (AWB: ${order.trackingNumber})` : ''} and is currently in transit.
            </div>

            <p style={{ fontSize: '0.8125rem', color: '#9CA3AF', lineHeight: 1.5, margin: '0 0 20px 0' }}>
              Per Oriental Sports dispatch policy, shipments cannot be intercepted or cancelled once handed over to the courier. If you need a replacement, return, or stringing modification upon delivery, please contact our Camp Store team.
            </p>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowBlockedCancelModal(false)}
                className="btn btn-outline-light btn-sm"
                style={{
                  minHeight: '44px',
                  padding: '10px 18px',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                }}
              >
                Understood
              </button>
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
                style={{
                  minHeight: '44px',
                  padding: '10px 18px',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <MessageCircle size={14} />
                <span>Camp Store Support</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
