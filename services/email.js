const nodemailer = require('nodemailer');
const { formatPerthDateTime } = require('./time');

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch]));
}

function baseUrl() {
    return (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

function getTransporter() {
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        const port = parseInt(process.env.SMTP_PORT, 10) || 587;
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.ethereal.email',
            port,
            secure: process.env.SMTP_SECURE === 'true' || port === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
    }
    return null;
}

function send({ to, subject, html }) {
    const from = process.env.EMAIL_FROM || 'Everest Bay <noreply@everestbay.online>';
    const transporter = getTransporter();
    if (transporter) {
        return transporter.sendMail({ from, to, subject, html }).then(result => {
            console.log('Email sent:', result.messageId);
            return result;
        }).catch(err => {
            console.error('Email send failed:', err.message);
        });
    }
    console.log('\n---[DEV EMAIL]---');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Body:', html);
    console.log('---[/DEV EMAIL]---\n');
    return Promise.resolve();
}

function shell(title, bodyHtml) {
    return `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:4px solid #111215;padding:32px;color:#111215">
        <h1 style="font-size:30px;margin:0 0 4px">Everest Bay</h1>
        <p style="font-size:14px;color:#CD1C1B;font-weight:bold;margin:0 0 24px;letter-spacing:1px">WOK &amp; GRILL &bull; JURIEN BAY</p>
        <div style="background:#f6faff;border:2px solid #111215;padding:24px;margin-bottom:24px">
        <h2 style="margin:0 0 16px;font-size:22px">${title}</h2>
        ${bodyHtml}
        </div>
        <p style="font-size:13px;color:#444">Unit 1/12 Murray St, Jurien Bay WA 6516 | +61 8 9652 2114</p>
        <p style="font-size:13px;color:#444">Everest Bay Wok &amp; Grill</p>
        </div>
    `;
}

function sendReservationConfirmation(reservation) {
    const confirmed = reservation.status === 'confirmed';
    const title = confirmed ? 'Reservation Confirmed' : 'Reservation Received';
    const body = `
        <p><strong>Reference:</strong> #${escapeHtml(reservation.id)}</p>
        <p><strong>Name:</strong> ${escapeHtml(reservation.customer_name)}</p>
        <p><strong>Date &amp; time:</strong> ${escapeHtml(formatPerthDateTime(reservation.reservation_datetime))}</p>
        <p><strong>Guests:</strong> ${escapeHtml(reservation.guest_count)}</p>
        ${reservation.special_notes ? '<p><strong>Notes:</strong> ' + escapeHtml(reservation.special_notes) + '</p>' : ''}
        <p style="margin-top:20px;font-size:13px;color:#444">Manage your booking with your email and reference number: <a href="${baseUrl()}/reservations/lookup">${baseUrl()}/reservations/lookup</a></p>
    `;
    return send({
        to: reservation.customer_email,
        subject: `${title} #${reservation.id} — Everest Bay`,
        html: shell(title, body)
    });
}

function sendOrderConfirmation(order, received = false) {
    let itemsHtml = '';
    try {
        const items = JSON.parse(order.items);
        itemsHtml = items.map(i => {
            const qty = Number(i.qty) || 1;
            const price = Number(i.price) || 0;
            return `<tr><td style="padding:8px 0;border-bottom:1px solid #ccc">${escapeHtml(i.name)} x${qty}</td><td style="padding:8px 0;border-bottom:1px solid #ccc;text-align:right">$${(price * qty).toFixed(2)}</td></tr>`;
        }).join('');
    } catch (e) {
        itemsHtml = '<tr><td>See order details</td></tr>';
    }

    const payment = order.payment_method === 'card' ? 'Card / EFTPOS on arrival' : 'Cash on arrival';
    const trackingUrl = `${baseUrl()}/order/tracking/${order.public_token}`;
    const heading = received ? 'We have received your order and will confirm it shortly.' : 'Your order is confirmed and the kitchen has been notified.';
    const body = `
        <h3 style="margin:0 0 8px">Order #${escapeHtml(order.id)}</h3>
        <p>${heading}</p>
        <p><strong>Name:</strong> ${escapeHtml(order.customer_name)}</p>
        <p><strong>Fulfilment:</strong> ${order.order_type === 'pickup' ? 'Pickup' : 'Delivery'}</p>
        <table style="width:100%;border-collapse:collapse">${itemsHtml}</table>
        <div style="margin-top:16px;padding-top:16px;border-top:2px solid #111215">
        <p style="display:flex;justify-content:space-between;margin:4px 0"><strong>Subtotal</strong> $${Number(order.subtotal).toFixed(2)}</p>
        <p style="display:flex;justify-content:space-between;margin:4px 0"><strong>${order.order_type === 'pickup' ? 'Pickup' : 'Delivery'}</strong> $${Number(order.delivery_fee || 0).toFixed(2)}</p>
        <p style="display:flex;justify-content:space-between;margin:4px 0;font-size:20px;font-weight:bold"><strong>Total due</strong> $${Number(order.total).toFixed(2)}</p>
        <p><strong>Payment:</strong> ${payment}</p>
        </div>
        ${order.delivery_street ? '<div style="margin-top:16px;padding:16px;background:#fff;border:2px solid #111215"><p><strong>Delivering to:</strong></p><p>' + escapeHtml(order.delivery_street) + '</p><p>' + escapeHtml(order.delivery_suburb) + ' ' + escapeHtml(order.delivery_postcode) + '</p></div>' : ''}
        <p style="margin-top:20px;font-size:13px;color:#444">Track your order: <a href="${trackingUrl}">${trackingUrl}</a></p>
    `;
    return send({
        to: order.customer_email,
        subject: `${received ? 'Order Received' : 'Order Confirmed'} #${order.id} — Everest Bay`,
        html: shell(received ? 'Order Received' : 'Order Confirmed', body)
    });
}

function sendOrderReceived(order) {
    return sendOrderConfirmation(order, true);
}

function sendOrderStatusUpdate(order, newStatus) {
    const label = newStatus === 'confirmed' ? 'Confirmed' : newStatus === 'cancelled' ? 'Cancelled' : newStatus;
    const trackingUrl = `${baseUrl()}/order/tracking/${order.public_token}`;
    const body = `
        <p><strong>Order #${escapeHtml(order.id)}</strong> has been <strong>${escapeHtml(label.toLowerCase())}</strong>.</p>
        <p>Total due: $${Number(order.total).toFixed(2)}</p>
        <p style="margin-top:20px;font-size:13px;color:#444">Track your order: <a href="${trackingUrl}">${trackingUrl}</a></p>
    `;
    return send({
        to: order.customer_email,
        subject: `Order ${label} #${order.id} — Everest Bay`,
        html: shell(`Order ${label}`, body)
    });
}

function sendRestaurantReservation(reservation) {
    const to = process.env.RESTAURANT_EMAIL;
    if (!to) return Promise.resolve();
    const body = `
        <p><strong>Reference:</strong> #${escapeHtml(reservation.id)}</p>
        <p><strong>Name:</strong> ${escapeHtml(reservation.customer_name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(reservation.customer_email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(reservation.customer_phone)}</p>
        <p><strong>Date &amp; time:</strong> ${escapeHtml(formatPerthDateTime(reservation.reservation_datetime))}</p>
        <p><strong>Guests:</strong> ${escapeHtml(reservation.guest_count)}</p>
        ${reservation.special_notes ? '<p><strong>Notes:</strong> ' + escapeHtml(reservation.special_notes) + '</p>' : ''}
    `;
    return send({
        to,
        subject: `New reservation #${reservation.id} — ${formatPerthDateTime(reservation.reservation_datetime)}`,
        html: shell('New Reservation', body)
    });
}

function sendRestaurantOrder(order) {
    const to = process.env.RESTAURANT_EMAIL;
    if (!to) return Promise.resolve();
    let itemsText = '';
    try {
        const items = JSON.parse(order.items);
        itemsText = items.map(i => `${escapeHtml(i.name)} x${Number(i.qty) || 1}`).join('<br/>');
    } catch (e) {
        itemsText = 'See order in admin';
    }
    const body = `
        <p><strong>Order:</strong> #${escapeHtml(order.id)}</p>
        <p><strong>Name:</strong> ${escapeHtml(order.customer_name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(order.customer_email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(order.customer_phone || '')}</p>
        <p><strong>Fulfilment:</strong> ${order.order_type === 'pickup' ? 'Pickup' : 'Delivery'}</p>
        <p><strong>Payment:</strong> ${order.payment_method === 'card' ? 'Card / EFTPOS' : 'Cash'} on arrival</p>
        ${order.delivery_street ? '<p><strong>Address:</strong> ' + escapeHtml(order.delivery_street) + ', ' + escapeHtml(order.delivery_suburb) + ' ' + escapeHtml(order.delivery_postcode) + '</p>' : ''}
        <p><strong>Items:</strong><br/>${itemsText}</p>
        <p><strong>Total due:</strong> $${Number(order.total).toFixed(2)}</p>
        ${order.special_notes ? '<p><strong>Notes:</strong> ' + escapeHtml(order.special_notes) + '</p>' : ''}
    `;
    return send({
        to,
        subject: `New order #${order.id} — $${Number(order.total).toFixed(2)}`,
        html: shell('New Order', body)
    });
}

module.exports = {
    sendReservationConfirmation,
    sendOrderConfirmation,
    sendOrderReceived,
    sendOrderStatusUpdate,
    sendRestaurantReservation,
    sendRestaurantOrder
};
