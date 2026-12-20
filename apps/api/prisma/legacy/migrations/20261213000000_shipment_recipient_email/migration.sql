-- P0: capture the recipient's e-mail so booking conversions no longer reject
-- the payload sent by ShipmentBookingFlow (recipientEmail) and so the
-- recipient can receive notifications.

ALTER TABLE "Shipment" ADD COLUMN "recipientEmail" TEXT;
