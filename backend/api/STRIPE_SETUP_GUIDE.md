# Stripe Payment Integration Guide

This guide covers the complete setup and usage of Stripe payments in the Globex platform.

## Table of Contents

1. [Quick Start](#quick-start)
2. [API Key Setup](#api-key-setup)
3. [Environment Configuration](#environment-configuration)
4. [Webhook Configuration](#webhook-configuration)
5. [Integration Methods](#integration-methods)
6. [Multi-Currency Support](#multi-currency-support)
7. [Scalability for Mobile Money](#scalability-for-mobile-money)
8. [Testing](#testing)
9. [Troubleshooting](#troubleshooting)
10. [Security Checklist](#security-checklist)

---

## Quick Start

### Prerequisites

- Stripe account (create at https://stripe.com)
- Node.js 16+ backend (NestJS)
- React frontend with @stripe/react-stripe-js

### Installation

```bash
# Backend
npm install stripe

# Frontend
npm install @stripe/react-stripe-js @stripe/js
```

### Minimal Setup (5 minutes)

#### 1. Get API Keys from Stripe Dashboard

Visit: https://dashboard.stripe.com/apikeys

- **Test Mode** (development): Use `sk_test_` and `pk_test_` keys
- **Live Mode** (production): Use `sk_live_` and `pk_live_` keys

#### 2. Configure Environment Variables

```bash
# backend/api/.env.local

# Stripe
STRIPE_SECRET_KEY=sk_test_XXXXXXXXXXXXXXXXXXXXX
STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXXX
STRIPE_WEBHOOK_SECRET=whsec_test_XXXXXXXXXXXXXXXXXXXXX  # Generated after webhook setup
```

#### 3. Initialize Stripe Service

Services automatically initialized in `PaymentsModule`:
- `stripe.service.ts` - Low-level Stripe operations
- `payments.service.ts` - Business logic layer

---

## API Key Setup

### Step-by-Step: Getting Test Keys

1. Go to https://dashboard.stripe.com
2. Navigate to **Developers** → **API keys**
3. Ensure **Test mode** toggle is ON (top-right)
4. Copy the keys:
   - **Secret Key**: Start with `sk_test_` (keep secret, never expose)
   - **Publishable Key**: Start with `pk_test_` (safe to expose to frontend)

### Test Credit Cards

For testing payments in test mode:

| Card Number | Expiry | CVC | Use Case |
|---|---|---|---|
| `4242 4242 4242 4242` | Any future date | Any 3 digits | Successful payment |
| `4000 0000 0000 0002` | Any future date | Any 3 digits | Card declined |
| `4000 0025 0000 3155` | Any future date | Any 3 digits | Requires authentication |
| `4000 0000 0000 0069` | Any future date | Any 3 digits | Expired card |
| `5200 0000 0000 0015` | Any future date | Any 3 digits | Mastercard test |

### Upgrading to Live Keys

**Only when ready for production:**

1. Complete Stripe onboarding (provide business info, bank details)
2. Stripe will review and activate your account
3. Navigate to **Developers** → **API keys**
4. Turn OFF **Test mode**
5. Copy live keys (start with `sk_live_` and `pk_live_`)
6. Update `.env.local` with live keys
7. Redeploy backend

**⚠️ SECURITY WARNING**: Never commit live keys to git. Always use environment variables!

---

## Environment Configuration

### Backend Configuration

#### `.env.local` Template

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_4eC39HqLyjWDarhtT657tSye
STRIPE_PUBLISHABLE_KEY=pk_test_51T5nQ6HO270GTzTvVL5xP6DO
STRIPE_WEBHOOK_SECRET=whsec_test_1234567890

# Frontend URL (for webhook success/cancel redirects)
FRONTEND_URL=http://localhost:5173
PRODUCTION_URL=https://app.globex.com

# Payment Configuration
PAYMENT_TIMEOUT_SECONDS=300
PAYMENT_WEBHOOKS_ENABLED=true
```

#### Loading in NestJS

The `ConfigModule` automatically loads these variables:

```typescript
// In any service
constructor(private configService: ConfigService) {
  const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
}
```

### Frontend Configuration

#### Create `.env.local` in frontend

```bash
# React/Vite: Frontend Stripe Setup
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51T5nQ6HO270GTzTvVL5xP6DO
VITE_API_BASE_URL=http://localhost:3001/api
```

#### Initialize Stripe.js in React

```tsx
// src/main.tsx or App.tsx
import { loadStripe } from '@stripe/js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

// Later in your component
<Elements stripe={stripePromise}>
  <CheckoutForm />
</Elements>
```

---

## Webhook Configuration

Webhooks notify your backend when Stripe events occur (payment succeeded, failed, refunded, etc.)

### Setup Steps

#### 1. Get Webhook Signing Secret

```bash
# In Stripe Dashboard
Developers → Webhooks → Add an endpoint
```

#### 2. Configure Webhook Endpoint

- **Endpoint URL**: `https://api.globex.com/payments/webhook/stripe`
- **Events to listen**: Select the following:
  - `charge.succeeded`
  - `charge.failed`
  - `charge.dispute.created`
  - `payment_intent.succeeded`
  - `payment_intent.payment_failed`

#### 3. Copy Webhook Signing Secret

When webhook is created, Stripe provides `whsec_test_XXXXX`:

```bash
# Add to .env.local
STRIPE_WEBHOOK_SECRET=whsec_test_XXXXX
```

#### 4. Test Webhook (Before Production)

```bash
# Use Stripe CLI to forward webhooks to localhost
stripe listen --forward-to localhost:3001/payments/webhook/stripe

# In another terminal, trigger test event
stripe trigger charge.succeeded
```

### Webhook Events Handled

| Event | Action | Result |
|---|---|---|
| `charge.succeeded` | Payment cleared | Invoice marked PAID, confirmation sent |
| `charge.failed` | Payment rejected | Invoice marked PAYMENT_FAILED |
| `charge.dispute.created` | Customer disputes charge | Needs manual review |
| `payment_intent.succeeded` | Intent completed | Payment recorded and confirmed |
| `payment_intent.payment_failed` | Intent failed | Retry notification sent to customer |

---

## Integration Methods

### Method 1: Hosted Checkout (Easiest)

Redirect to Stripe-hosted payment page. Best for:
- Quick integration
- Good mobile experience
- Minimal PCI compliance burden

#### Endpoint

```
POST /payments/checkout-session
```

#### Backend Usage

```typescript
// In your controller or service
const session = await paymentsService.createCheckoutSession(
  invoiceId,
  userId,
  100.50,  // amount
  'CAD',   // currency
  'user@example.com',
  'https://app.globex.com/success',
  'https://app.globex.com/cancel'
);

return { redirectUrl: session.url };
```

#### Frontend Usage

```tsx
// Redirect to Stripe checkout
window.location.href = session.url;
```

---

### Method 2: Payment Element (Recommended)

Embed Stripe's pre-built payment form in your app. Best for:
- Full control over UI
- Consistent branding
- Multiple payment methods (card, Apple Pay, Google Pay, etc.)

#### Endpoint

```
POST /payments/payment-intent
```

#### Backend Usage

```typescript
const intent = await paymentsService.createPaymentIntent(
  invoiceId,
  userId,
  100.50,
  'CAD'
);

return {
  clientSecret: intent.clientSecret,
  publishableKey: paymentsService.getStripePublishableKey(),
};
```

#### Frontend Usage

```tsx
import { loadStripe } from '@stripe/js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

function CheckoutForm({ clientSecret }) {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { error } = await stripe.confirmPayment({
      elements,
      clientSecret,
      confirmParams: {
        return_url: 'https://app.globex.com/payment-confirmation',
      },
    });

    if (error) {
      console.error('Payment failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button>Pay</button>
    </form>
  );
}
```

---

### Method 3: Custom Payment Form (Advanced)

Build your own form with `CardElement` component. Requires PCI compliance.

```tsx
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

function CustomPaymentForm({ clientSecret }) {
  const stripe = useStripe();
  const elements = useElements();

  const handlePayment = async (e) => {
    e.preventDefault();

    const { error, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: 'John Doe' },
        },
      }
    );

    if (error) {
      console.error(error);
    } else if (paymentIntent.status === 'succeeded') {
      console.log('Payment successful!');
    }
  };

  return (
    <form onSubmit={handlePayment}>
      <CardElement />
      <button>Pay</button>
    </form>
  );
}
```

---

## Multi-Currency Support

Stripe automatically handles currency conversion. Amounts are stored in the currency's smallest unit:

| Currency | Smallest Unit | Example |
|---|---|---|
| CAD, USD, EUR, AED | Cents | $100.50 = 10050 cents |
| UGX, JPY | Whole units | 100000 UGX = 100000 units |

Our `StripeService` automatically converts based on currency:

```typescript
// Automatic conversion in createPaymentIntent()
const stripeAmount = this.convertToSmallestUnit(100.50, 'CAD');
// Result: 10050 (100.50 * 100)

const stripeAmount = this.convertToSmallestUnit(100000, 'UGX');
// Result: 100000 (already whole unit)
```

### Supported Currencies

```typescript
export enum PaymentCurrency {
  CAD = 'CAD',
  UGX = 'UGX',
  USD = 'USD',
  AED = 'AED',
}
```

To add more, update:
1. `PaymentCurrency` enum in `dto/payment.dto.ts`
2. `convertToSmallestUnit()` method in `stripe.service.ts`

---

## Scalability for Mobile Money

### Architecture for Multiple Providers

The current architecture supports adding Flutterwave, PesaPal, and other providers:

```
PaymentProvider Interface (abstract)
├── StripeService (implements interface)
├── FlutterwaveService (implements interface)
├── PesaPalService (implements interface)
└── MTNMobileMoneyService (implements interface)
```

### Adding Flutterwave (Mobile Money - UGX, KES, GHS, etc.)

#### 1. Create Flutterwave Service

```bash
touch src/payments/providers/flutterwave.service.ts
```

#### 2. Implement Interface

```typescript
import { Injectable } from '@nestjs/common';
import { IPaymentProvider } from '../interfaces/payment-provider.interface';

@Injectable()
export class FlutterwaveService implements IPaymentProvider {
  async createPaymentIntent(request) {
    // Flutterwave-specific logic
    // Initialize payment reference
    // Return client token or payment link
  }

  async createCheckoutSession(request) {
    // Flutterwave hosted page
  }

  verifyWebhook(rawBody, signature) {
    // Verify Flutterwave webhook signature
  }

  parseWebhookEvent(event) {
    // Parse Flutterwave webhook format
  }

  // ... other methods
}
```

#### 3. Update Payments Service

```typescript
export class PaymentsService {
  constructor(
    private stripe: StripeService,
    private flutterwave: FlutterwaveService,
  ) {}

  async createPaymentIntent(
    invoiceId: string,
    userId: string,
    amount: number,
    currency: PaymentCurrency,
    provider: 'STRIPE' | 'FLUTTERWAVE' = 'STRIPE',
  ) {
    const service = provider === 'STRIPE' ? this.stripe : this.flutterwave;
    return service.createPaymentIntent({ ... });
  }
}
```

#### 4. Update Controller

```typescript
@Post('payment-intent')
async createPaymentIntent(
  @Body() { invoiceId, amount, currency, provider = 'STRIPE' }
) {
  // Route to correct provider service
}
```

### Payment Provider Decision Logic

Recommend provider based on currency:

```typescript
function getRecommendedProvider(currency: string): 'STRIPE' | 'FLUTTERWAVE' {
  const mobileMoneyProviders = {
    'UGX': 'FLUTTERWAVE', // Mobile Money strong in Uganda
    'KES': 'FLUTTERWAVE', // Mobile Money strong in Kenya
    'GHS': 'FLUTTERWAVE',
    'CAD': 'STRIPE',
    'USD': 'STRIPE',
    'AED': 'STRIPE',
  };

  return mobileMoneyProviders[currency] || 'STRIPE';
}
```

---

## Testing

### Using Stripe Test Mode

1. Ensure `STRIPE_SECRET_KEY` starts with `sk_test_`
2. Use test card numbers from the table above
3. No real charges occur

### Using Stripe CLI for Webhook Testing

```bash
# Install Stripe CLI
# On macOS: brew install stripe/stripe-cli/stripe
# On Linux: https://stripe.com/docs/stripe-cli

# Authenticate with Stripe
stripe login

# Forward webhooks to localhost
stripe listen --forward-to localhost:3001/payments/webhook/stripe

# In another terminal, trigger test events
stripe trigger charge.succeeded
stripe trigger charge.failed
stripe trigger payment_intent.succeeded

# Check webhook delivery
stripe logs tail
```

### Integration Tests

```bash
# Test payment intent creation
curl -X POST http://localhost:3001/payments/payment-intent \
  -H "Authorization: Bearer JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"invoiceId":"inv_123","amount":100.50,"currency":"CAD"}'

# Test webhook handling
curl -X POST http://localhost:3001/payments/webhook/stripe \
  -H "stripe-signature: SIGNATURE_HEADER" \
  -d '{"type":"charge.succeeded",...}'
```

---

## Troubleshooting

### "Invalid API Key"

```
Error: Invalid API key provided
```

**Solution**: Check that STRIPE_SECRET_KEY:
- Starts with `sk_test_` (test) or `sk_live_` (production)
- Is not truncated or mistyped
- Is in `.env.local`, not committed to git

---

### "Webhook signature verification failed"

```
Error: No signatures found matching the expected signature
```

**Causes & Solutions**:
1. **Webhook secret mismatch**:
   - Copy exact secret from Stripe Dashboard
   - Ensure it's in `STRIPE_WEBHOOK_SECRET` env var

2. **Request body modification**:
   - Use `rawBody` from Express, not parsed JSON
   - Signature verification must happen on original bytes

3. **Missing webhook configuration**:
   - Register endpoint in Stripe Dashboard
   - Add signing secret after creation

**Test Fix**:
```bash
# Temporarily disable verification for testing
console.log('Webhook received (signature verification skipped)');
// Later, re-enable when secret is configured
```

---

### "Customer not found"

```
Error: No customer exists with customer ID customer_123
```

**Solution**: Create customer before payment:

```typescript
const customer = await stripe.customers.create({
  email: 'user@example.com',
  metadata: { userId: 'user_123' },
});
```

---

### "Amount too small" or "Amount too large"

```
Error: Amount must be less than $999,999.99
```

**Solution**: Check currency conversion:
- UGX amounts are huge (1,000,000 UGX ≈ $20 CAD)
- Verify `convertToSmallestUnit` logic
- Use correct currency code

---

### "3D Secure authentication required"

This is normal for certain cards in test mode. Handle with:

```typescript
if (intentStatus === 'requires_action') {
  // Redirect to 3D Secure form
  const { error } = await stripe.confirmCardPayment(clientSecret);
}
```

---

## Security Checklist

### ✅ API Keys

- [ ] Live keys never committed to git
- [ ] Separate test and live keys in environments
- [ ] Rotate keys regularly
- [ ] Remove exposed keys immediately

### ✅ Webhook Security

- [ ] Webhook signature verification enabled
- [ ] Request body never parsed before verification
- [ ] Webhook endpoint HTTPS only (production)
- [ ] Rate limiting on webhook endpoint
- [ ] Idempotent webhook handling (duplicate event handling)

### ✅ PCI Compliance

- [ ] Never log card numbers or sensitive data
- [ ] Always use HTTPS for customer data
- [ ] Sensitive data encrypted in database
- [ ] Use Stripe for card handling, not custom forms
- [ ] Regular security audits

### ✅ Error Handling

- [ ] Never expose API errors to users
- [ ] Log errors securely (not with sensitive data)
- [ ] Implement retry logic for failed payments
- [ ] Send payment failure notifications to users
- [ ] Manual review for suspicious transactions

### ✅ Testing

- [ ] Test with valid test cards
- [ ] Test with declined test cards
- [ ] Test 3D Secure authentication
- [ ] Test webhook delivery
- [ ] Load test payment endpoints

---

## Summary

This integration provides:

✅ **Production-ready** payment processing with Stripe  
✅ **Multi-currency** support (CAD, UGX, USD, AED)  
✅ **Scalable** architecture for future providers (Flutterwave, PesaPal)  
✅ **Secure** webhook handling and verification  
✅ **Flexible** integration methods (hosted + embedded)  
✅ **Well-documented** with examples and troubleshooting  

Next steps:
1. Update `.env.local` with Stripe keys
2. Configure webhooks in Stripe Dashboard
3. Test with `stripe listen` and test cards
4. Deploy to production with live keys
5. Monitor webhook delivery in Stripe Dashboard
