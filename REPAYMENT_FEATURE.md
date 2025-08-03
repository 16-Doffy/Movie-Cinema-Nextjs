# Repayment Feature Documentation

## Overview
The repayment feature allows users to retry payment for orders that are in a "pending" state. This feature provides a seamless way for users to complete their payment process when the initial payment attempt failed or was incomplete.

## Flow

### 1. User Journey
1. User navigates to Booking History page
2. User sees their orders with different statuses (Success, Pending, Failed)
3. For pending orders, user sees a "Repay" button
4. Clicking "Repay" opens the Repayment Modal
5. User selects payment method and confirms payment
6. System processes payment and redirects to payment gateway if needed
7. On successful payment, order status updates and modal closes

### 2. Business Logic
- **Eligible Orders**: Only orders with "pending" status can be repaid
- **Payment Methods**: All available payment methods are fetched from API
- **Order Recreation**: Repayment creates a new order with the same details
- **Status Handling**: Different responses for online vs cash payments

## API Endpoints

### 1. Get Payment Methods
```
GET /payment-methods
```
Returns available payment methods for the user to choose from.

### 2. Get Order Details
```
GET /order/getOrderById/{orderId}
```
Fetches detailed information about a specific order including seats, products, and pricing.

### 3. Process Repayment
```
POST /order/user/process-payment/{orderId}
```
Processes the repayment with the following request body:

```json
{
  "payment_method_id": 1,
  "total_prices": "50000",
  "promotion_id": 1,
  "schedule_id": 123,
  "seats": [
    {
      "id": "A1",
      "audience_type": "adult"
    }
  ],
  "products": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ],
  "customer_id": "user123"
}
```

**Response:**
- For online payments: `{ "payUrl": "https://payment-gateway.com/pay" }`
- For cash payments: `{ "success": true }`

## Components

### 1. RepaymentModal
**Location**: `src/components/features/booking/RepaymentModal.tsx`

**Features:**
- Displays order details (movie, date, time, total price, seats, products)
- Fetches and lists available payment methods
- Handles payment processing
- Shows loading states and error messages
- Redirects to payment gateway for online payments

**Props:**
```typescript
interface RepaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  onSuccess: () => void;
}
```

### 2. RepaymentNotAllowedModal
**Location**: `src/components/features/booking/RepaymentNotAllowedModal.tsx`

**Features:**
- Shows when user tries to repay non-pending orders
- Displays appropriate message based on order status
- Simple confirmation dialog

**Props:**
```typescript
interface RepaymentNotAllowedModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderStatus: string;
}
```

## Hooks

### 1. useOrderDetails
**Location**: `src/hooks/features/use-order-details.ts`

**Purpose**: Fetches detailed order information when modal opens

**Returns:**
```typescript
{
  orderDetails: any;
  loading: boolean;
  error: string | null;
  fetchOrderDetails: () => void;
}
```

### 2. useRepayment
**Location**: `src/hooks/features/use-repayment.ts`

**Purpose**: Handles the repayment logic and API calls

**Returns:**
```typescript
{
  loading: boolean;
  processRepayment: (orderId: number, orderData: CreateOrderDto, onSuccess?, onError?) => void;
}
```

## Integration

### Booking History Page
**Location**: `src/app/userprofile/bookinghistory/page.tsx`

**Changes Made:**
1. Added repayment modal states
2. Added "Repay" button to each ticket card
3. Added repayment handlers
4. Integrated modals at the bottom of the component

**Key Functions:**
- `handleRepayment(order)`: Checks order status and opens appropriate modal
- `handleRepaymentSuccess()`: Refreshes data after successful payment
- `closeRepaymentModal()`: Closes repayment modal
- `closeNotAllowedModal()`: Closes not allowed modal

## Security Considerations

1. **Authentication**: All API calls require valid access token
2. **Authorization**: Users can only repay their own orders
3. **Validation**: Order status is validated before allowing repayment
4. **Error Handling**: Comprehensive error handling for all API calls

## Testing

### Manual Testing Scenarios
1. **Pending Order Repayment**
   - Navigate to Booking History
   - Find a pending order
   - Click "Repay" button
   - Verify modal opens with order details
   - Select payment method and confirm
   - Verify payment processing

2. **Non-Pending Order**
   - Try to repay a success/failed order
   - Verify "Not Allowed" modal appears
   - Verify appropriate error message

3. **Payment Methods**
   - Verify all payment methods are loaded
   - Test different payment method selections
   - Verify payment gateway redirects

4. **Error Handling**
   - Test with invalid order ID
   - Test with network errors
   - Verify error messages are displayed

### Unit Tests
**Location**: `tests/repayment.test.tsx`

Tests cover:
- Modal rendering
- Payment method selection
- Order details display
- Error handling
- Success scenarios

## Deployment Notes

1. **Environment Variables**: Ensure payment gateway URLs are configured
2. **API Endpoints**: Verify all endpoints are accessible
3. **CORS**: Ensure payment gateway domains are allowed
4. **Monitoring**: Add logging for payment processing events

## Future Enhancements

1. **Payment History**: Track repayment attempts
2. **Retry Limits**: Limit number of repayment attempts
3. **Partial Payments**: Support for partial order repayments
4. **Notifications**: Email/SMS notifications for payment status
5. **Analytics**: Track repayment success rates and user behavior

## Troubleshooting

### Common Issues
1. **Modal not opening**: Check order status and modal state
2. **Payment methods not loading**: Verify API endpoint accessibility
3. **Payment processing fails**: Check order data structure and API response
4. **Redirect not working**: Verify payment gateway URL configuration

### Debug Steps
1. Check browser console for errors
2. Verify API responses in Network tab
3. Confirm order status in database
4. Test with different payment methods
5. Check server logs for payment processing errors 