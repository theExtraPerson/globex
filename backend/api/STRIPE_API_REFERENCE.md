# Stripe Payment API Reference

## API Endpoints

### Create Payment Intent

**Endpoint**: `POST /payments/payment-intent`  
**Auth**: Required (JWT)  
**Use Case**: Direct charge for embedded payment forms (Payment Element, Apple Pay, Google Pay)

#### Request

```json
{
  "invoiceId": "inv_669a1beb-3a14-4c1b-b9ba-5e8b5f8c6d9e",
  "amount": 150.75,
  "currency": "CAD"
}
```

#### Response (201)

```json
{
  "id": "pi_3O5FjrHO270GTzTv0V5xP6DO",
  "clientSecret": "pi_3O5FjrHO270GTzTv0V5xP6DO_secret_123abc",
  "amount": 150.75,
  "currency": "CAD",
  "status": "requires_payment_method",
  "metadata": {
    "invoiceId": "inv_669a1beb-3a14-4c1b-b9ba-5e8b5f8c6d9e",
    "userId": "user_123"
  }
}
```

#### Frontend Integration

```typescript
// Get payment intent from backend
const response = await fetch('/api/payments/payment-intent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    invoiceId: invoice.id,
    amount: invoice.amount,
    currency: invoice.currency,
  }),
});
const { clientSecret } = await response.json();

// Use in Stripe Payment Element
<Elements stripe={stripePromise} options={{ clientSecret }}>
  <PaymentElement />
</Elements>
```

---

### Create Checkout Session

**Endpoint**: `POST /payments/checkout-session`  
**Auth**: Required (JWT)  
**Use Case**: Stripe-hosted checkout page (simplest integration)

#### Request

```json
{
  "invoiceId": "inv_669a1beb-3a14-4c1b-b9ba-5e8b5f8c6d9e",
  "amount": 150.75,
  "currency": "CAD",
  "customerEmail": "john@example.com",
  "successUrl": "https://app.globex.com/invoices?paid=true",
  "cancelUrl": "https://app.globex.com/invoices"
}
```

#### Response (201)

```json
{
  "id": "cs_test_b1XXXXXXXXXXXXXXXXXXXXXX",
  "url": "https://checkout.stripe.com/pay/cs_test_b1XXXXX"
}
```

#### Frontend Integration

```typescript
// Redirect to Stripe-hosted page
const response = await fetch('/api/payments/checkout-session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    invoiceId: invoice.id,
    amount: invoice.amount,
    currency: invoice.currency,
    customerEmail: user.email,
    successUrl: window.location.origin + '/invoices?paid=true',
    cancelUrl: window.location.origin + '/invoices',
  }),
});
const { url } = await response.json();
window.location.href = url;
```

---

### Stripe Webhook Handler

**Endpoint**: `POST /payments/webhook/stripe`  
**Auth**: None (Stripe signature verification)  
**Use Case**: Receive payment events from Stripe

#### Webhook Events Handled

- `charge.succeeded` → Mark invoice as PAID
- `charge.failed` → Mark invoice as PAYMENT_FAILED
- `charge.dispute.created` → Create dispute record
- `payment_intent.succeeded` → Mark invoice as PAID
- `payment_intent.payment_failed` → Mark invoice as PAYMENT_FAILED

#### Configuration

Set webhook URL in Stripe Dashboard:
- **URL**: `https://api.globex.com/payments/webhook/stripe`
- **Events**: Select all events above

#### Testing Webhook Locally

```bash
# Terminal 1: Forward webhooks to localhost
stripe listen --forward-to localhost:3001/payments/webhook/stripe

# Terminal 2: Trigger test event
stripe trigger charge.succeeded

# Check logs in Terminal 1 for delivery confirmation
```

---

### Get Payment Status

**Endpoint**: `GET /payments/:id`  
**Auth**: Required (JWT)  
**Use Case**: Check payment status

#### Request

```
GET /payments/pay_123abc456def789
```

#### Response (200)

```json
{
  "id": "pay_123abc456def789",
  "invoiceId": "inv_669a1beb-3a14-4c1b-b9ba-5e8b5f8c6d9e",
  "userId": "user_123",
  "provider": "STRIPE",
  "transactionId": "pi_3O5FjrHO270GTzTv0V5xP6DO",
  "amount": 150.75,
  "currency": "CAD",
  "status": "SUCCEEDED",
  "createdAt": "2024-03-02T10:30:45Z",
  "updatedAt": "2024-03-02T10:35:21Z",
  "metadata": {
    "clientSecret": "pi_3O5FjrHO270GTzTv0V5xP6DO_secret_123abc",
    "intentId": "pi_3O5FjrHO270GTzTv0V5xP6DO"
  }
}
```

---

### Get Invoice Payments

**Endpoint**: `GET /payments/invoice/:invoiceId`  
**Auth**: Required (JWT)  
**Use Case**: Get all payment attempts for an invoice

#### Request

```
GET /payments/invoice/inv_669a1beb-3a14-4c1b-b9ba-5e8b5f8c6d9e
```

#### Response (200)

```json
[
  {
    "id": "pay_123abc456def789",
    "amount": 150.75,
    "currency": "CAD",
    "status": "SUCCEEDED",
    "createdAt": "2024-03-02T10:30:45Z"
  },
  {
    "id": "pay_999xyz000abc111",
    "amount": 150.75,
    "currency": "CAD",
    "status": "FAILED",
    "createdAt": "2024-03-02T10:15:30Z"
  }
]
```

---

### Get User Payments

**Endpoint**: `GET /payments`  
**Auth**: Required (JWT)  
**Use Case**: Get payment history for logged-in user

#### Query Parameters

- `limit` (default: 20) - Number of results
- `offset` (default: 0) - Pagination offset

#### Request

```
GET /payments?limit=20&offset=0
```

#### Response (200)

```json
{
  "payments": [
    {
      "id": "pay_123abc456def789",
      "invoiceId": "inv_669a1beb-3a14-4c1b-b9ba-5e8b5f8c6d9e",
      "amount": 150.75,
      "currency": "CAD",
      "status": "SUCCEEDED",
      "createdAt": "2024-03-02T10:30:45Z",
      "invoice": {
        "id": "inv_669a1beb-3a14-4c1b-b9ba-5e8b5f8c6d9e",
        "invoiceNumber": "INV-2024-001",
        "amount": 150.75,
        "status": "PAID"
      }
    }
  ],
  "total": 42,
  "limit": 20,
  "offset": 0
}
```

---

### Request Refund

**Endpoint**: `POST /payments/:id/refund`  
**Auth**: Required (JWT)  
**Use Case**: Full or partial refund of a payment

#### Request (Partial Refund)

```json
{
  "amount": 50.25
}
```

#### Request (Full Refund - omit amount)

```json
{}
```

#### Response (200)

```json
{
  "id": "re_1234567890",
  "status": "succeeded",
  "amount": 150.75,
  "timestamp": "2024-03-02T10:40:15Z"
}
```

---

### Get Payment Statistics

**Endpoint**: `GET /payments/stats/overview`  
**Auth**: Required (JWT, Admin only - TODO)  
**Use Case**: Dashboard statistics

#### Query Parameters

- `userId` (optional) - Filter by user

#### Request

```
GET /payments/stats/overview
GET /payments/stats/overview?userId=user_123
```

#### Response (200)

```json
{
  "totalRevenue": 15234.50,
  "totalAttempts": 142,
  "successfulPayments": 138,
  "failedPayments": 4,
  "pendingPayments": 1
}
```

---

### Get Stripe Configuration

**Endpoint**: `GET /payments/config/stripe`  
**Auth**: None  
**Use Case**: Get publishable key for frontend

#### Request

```
GET /payments/config/stripe
```

#### Response (200)

```json
{
  "publishableKey": "pk_test_51T5nQ6HO270GTzTvVL5xP6DO"
}
```

---

## Payment Status Values

| Status | Meaning | Action |
|---|---|---|
| `PENDING` | Payment created, awaiting confirmation | User completes payment |
| `SUCCEEDED` | Payment successful | Invoice marked PAID |
| `FAILED` | Payment declined | User should retry |
| `REFUNDED` | Payment refunded | Invoice marked REFUNDED |
| `PROCESSING` | Payment being processed | Wait for webhook confirmation |
| `DISPUTED` | Customer opened dispute | Needs manual review |

---

## Error Responses

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": "Failed to create payment intent: Invalid amount",
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Invoice not found or access denied"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "InternalServerErrorException"
}
```

---

## Required Prisma Schema

Add to your `schema.prisma`:

```prisma
model Payment {
  id               String   @id @default(cuid())
  invoiceId        String
  invoice          Invoice  @relation(fields: [invoiceId], references: [id])
  
  userId           String
  user             User     @relation(fields: [userId], references: [id])
  
  provider         String   // 'STRIPE', 'FLUTTERWAVE', 'PESAPAL'
  transactionId    String   @unique // Stripe payment intent ID or charge ID
  
  amount           Float
  currency         String   // 'CAD', 'UGX', 'USD', 'AED'
  status           String   // 'PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED'
  
  metadata         Json?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  
  @@index([invoiceId])
  @@index([userId])
  @@index([status])
}

model Invoice {
  id               String   @id @default(cuid())
  invoiceNumber    String   @unique
  userId           String
  user             User     @relation(fields: [userId], references: [id])
  
  shipmentId       String?
  shipment         Shipment? @relation(fields: [shipmentId], references: [id])
  
  amount           Float
  currency         String
  description      String
  
  status           String   // 'PENDING', 'PAID', 'PAYMENT_FAILED', 'REFUNDED'
  paymentMethod    String?  // 'STRIPE', 'FLUTTERWAVE', etc.
  
  dueDate          DateTime?
  paidAt           DateTime?
  
  payments         Payment[]
  
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  
  @@index([userId])
  @@index([status])
}
```

---

## Integration Checklist

- [ ] Update `.env.local` with Stripe keys
- [ ] Run Prisma migration: `npx prisma migrate dev`
- [ ] Test payment intent creation
- [ ] Test checkout session creation
- [ ] Setup webhook in Stripe Dashboard
- [ ] Test webhook with `stripe listen`
- [ ] Test refund endpoint
- [ ] Integrate payment UI in frontend
- [ ] Test end-to-end with test cards
- [ ] Deploy to production with live keys

---

## Next Steps

1. **Frontend Payment Component**: Create React component using `@stripe/react-stripe-js`
2. **Invoice Generation**: Generate invoices when shipments are delivered
3. **Payment Notifications**: Send confirmation/failure emails via notifications service
4. **Flutterwave Integration**: Add mobile money support for UGX, KES, etc.
5. **Analytics**: Track payment metrics and revenue trends

