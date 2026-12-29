import { formatPrice } from './config.js';

export function downloadA4ReportPDF(db, { reportType = 'all', mode = 'all', startDate = '', endDate = '' } = {}) {
  if (!window.jspdf) {
    alert('PDF library still loading. Please try again in a second.');
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const settings = db.settings || {};
  const orders = db.orders || [];
  const products = db.products || [];
  const customers = db.customers || [];
  const traffic = db.traffic_logs || [];
  const reviews = db.reviews || [];
  const subscribers = settings.subscribers || [];

  const now = new Date();
  let periodLabel = 'All Time';
  const filterByDate = (arr, key = 'created_at') => {
    if (mode === 'month') {
      return arr.filter(x => {
        const d = new Date(x[key] || now);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
    }
    if (mode === 'year') {
      return arr.filter(x => new Date(x[key] || now).getFullYear() === now.getFullYear());
    }
    if (mode === 'custom' && startDate && endDate) {
      const s = new Date(startDate);
      const e = new Date(endDate);
      e.setHours(23, 59, 59, 999);
      return arr.filter(x => {
        const d = new Date(x[key] || now);
        return d >= s && d <= e;
      });
    }
    return arr;
  };

  if (mode === 'month') periodLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  else if (mode === 'year') periodLabel = `Year ${now.getFullYear()}`;
  else if (mode === 'custom' && startDate && endDate) periodLabel = `${startDate} to ${endDate}`;

  const titles = {
    all: 'Complete Store Master Report',
    orders: 'Orders & Delivered Sales Report',
    traffic: 'Live Geo Traffic & Visitors Report',
    products: 'Products & Inventory Stock Report',
    customers: 'Customers & Subscribers Report',
    reviews: 'Customer Reviews & Ratings Report'
  };

  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text(`${settings.store_name || 'MultiStoreByKads'} - ${titles[reportType] || titles.all}`, 14, 13);
  doc.setFontSize(9.5);
  doc.text(`Period: ${periodLabel}  |  Generated: ${now.toLocaleString()}`, 14, 21);

  let y = 38;
  doc.setTextColor(15, 23, 42);

  const ensureSpace = (needed = 14) => {
    if (y + needed > 280) {
      doc.addPage();
      y = 18;
    }
  };

  const sectionHeader = (label) => {
    ensureSpace(18);
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y - 5, 182, 8, 'F');
    doc.setFontSize(11);
    doc.setTextColor(15, 118, 110);
    doc.text(label, 16, y);
    doc.setTextColor(15, 23, 42);
    y += 8;
  };

  if (reportType === 'all' || reportType === 'orders') {
    const fOrders = filterByDate(orders, 'created_at');
    const deliveredRev = fOrders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const counts = { Pending: 0, Confirmed: 0, 'On The Way': 0, Delivered: 0, Returned: 0 };
    fOrders.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1; });

    sectionHeader(`Orders & Revenue Summary (${fOrders.length} Orders)`);
    doc.setFontSize(9.5);
    doc.text(`Delivered Revenue: ${formatPrice(deliveredRev, settings)}  |  Delivered: ${counts.Delivered}  |  Pending: ${counts.Pending}  |  On The Way: ${counts['On The Way']}  |  Returned: ${counts.Returned}`, 14, y);
    y += 8;

    doc.setFontSize(8.5);
    doc.setFont(undefined, 'bold');
    doc.text('Order ID', 14, y);
    doc.text('Customer', 42, y);
    doc.text('Phone', 84, y);
    doc.text('Via', 114, y);
    doc.text('Status', 134, y);
    doc.text('Total', 166, y);
    doc.setFont(undefined, 'normal');
    y += 5;

    fOrders.forEach(o => {
      ensureSpace(7);
      doc.text(String(o.id || '').slice(0, 13), 14, y);
      doc.text(String(o.customer_name || 'Guest').slice(0, 20), 42, y);
      doc.text(String(o.phone1 || '-').slice(0, 15), 84, y);
      doc.text(String(o.order_via || 'web').toUpperCase(), 114, y);
      doc.text(String(o.status || 'Pending'), 134, y);
      doc.text(formatPrice(o.total_amount, settings), 166, y);
      y += 5.5;
    });
    y += 4;
  }

  if (reportType === 'all' || reportType === 'products') {
    const outCount = products.filter(p => Number(p.quantity) <= 0).length;
    sectionHeader(`Products & Inventory Stock (${products.length} Products • ${outCount} Out of Stock)`);
    doc.setFontSize(8.5);
    doc.setFont(undefined, 'bold');
    doc.text('Product Name', 14, y);
    doc.text('Actual', 98, y);
    doc.text('Sale', 124, y);
    doc.text('Stock', 150, y);
    doc.text('Sold', 172, y);
    doc.setFont(undefined, 'normal');
    y += 5;

    products.forEach(p => {
      ensureSpace(7);
      doc.text(String(p.name || '').slice(0, 42), 14, y);
      doc.text(formatPrice(p.actual_price, settings), 98, y);
      doc.text(formatPrice(p.sale_price, settings), 124, y);
      doc.text(String(p.quantity ?? 0), 150, y);
      doc.text(String(p.sold_count ?? 0), 172, y);
      y += 5.5;
    });
    y += 4;
  }

  if (reportType === 'all' || reportType === 'traffic') {
    const fTraffic = filterByDate(traffic, 'visited_at');
    sectionHeader(`Geo Traffic & Visitors (${fTraffic.length} Visits)`);
    doc.setFontSize(8.5);
    doc.setFont(undefined, 'bold');
    doc.text('Visitor', 14, y);
    doc.text('Location (City, Country)', 44, y);
    doc.text('Device / OS', 102, y);
    doc.text('Source', 142, y);
    doc.text('Date', 170, y);
    doc.setFont(undefined, 'normal');
    y += 5;

    fTraffic.slice(0, 120).forEach(t => {
      ensureSpace(7);
      doc.text(String(t.visitor_tag || '').slice(0, 14), 14, y);
      doc.text(`${t.city || 'Unknown'}, ${t.country || 'Unknown'}`.slice(0, 28), 44, y);
      doc.text(`${t.device_type || ''} / ${t.os || ''}`.slice(0, 18), 102, y);
      doc.text(String(t.referrer_source || 'Direct').slice(0, 14), 142, y);
      doc.text(new Date(t.visited_at).toLocaleDateString(), 170, y);
      y += 5.5;
    });
    y += 4;
  }

  if (reportType === 'all' || reportType === 'customers') {
    sectionHeader(`Registered Customers (${customers.length}) & VIP Subscribers (${subscribers.length})`);
    doc.setFontSize(8.5);
    doc.setFont(undefined, 'bold');
    doc.text('Customer Name', 14, y);
    doc.text('Email', 64, y);
    doc.text('Phone', 124, y);
    doc.text('Delivered Spend', 162, y);
    doc.setFont(undefined, 'normal');
    y += 5;

    customers.forEach(c => {
      ensureSpace(7);
      doc.text(String(c.name || '').slice(0, 24), 14, y);
      doc.text(String(c.email || '').slice(0, 28), 64, y);
      doc.text(String(c.phone || '-').slice(0, 16), 124, y);
      doc.text(formatPrice(c.total_spend || 0, settings), 162, y);
      y += 5.5;
    });
    if (subscribers.length) {
      ensureSpace(10);
      y += 2;
      doc.setFont(undefined, 'bold');
      doc.text(`Newsletter Subscribers (${subscribers.length}):`, 14, y);
      doc.setFont(undefined, 'normal');
      y += 5;
      doc.text(subscribers.map(x => x.email || x).join(', ').slice(0, 110), 14, y);
      y += 6;
    }
    y += 4;
  }

  if (reportType === 'all' || reportType === 'reviews') {
    sectionHeader(`Customer Reviews (${reviews.length})`);
    doc.setFontSize(8.5);
    reviews.forEach(r => {
      ensureSpace(8);
      doc.text(`${r.reviewer_name || 'Buyer'} (${r.rating || 5}/5): ${String(r.message || '').slice(0, 72)}`, 14, y);
      y += 5.5;
    });
  }

  const slugName = (settings.store_name || 'multistorebykads').toLowerCase().replace(/\s+/g, '-');
  doc.save(`${slugName}-${reportType}-report-${mode}.pdf`);
}
