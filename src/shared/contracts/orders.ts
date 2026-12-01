import { z } from "zod";
import {
  ethStringSchema,
  idSchema,
  isoDateSchema,
  quantitySchema,
} from "./common";
import { orderStatusSchema } from "./events";

export const orderItemSnapshotSchema = z.object({
  nftId: idSchema,
  editionId: idSchema,
  name: z.string(),
  imageUrl: z.string().or(z.string().startsWith("/")),
  quantity: quantitySchema,
  unitPriceEth: ethStringSchema,
  lineTotalEth: ethStringSchema,
});

export type OrderItemSnapshot = z.infer<typeof orderItemSnapshotSchema>;

export const checkoutWalletSchema = z.object({
  address: z.string().min(1),
  network: z.string().min(1),
});

export type CheckoutWallet = z.infer<typeof checkoutWalletSchema>;

export const createOrderRequestSchema = z.object({
  quoteVersion: z.number().int().nonnegative(),
  cartId: idSchema,
  couponCode: z.string().optional(),
  wallet: checkoutWalletSchema,
});

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;

export const orderSchema = z.object({
  id: idSchema,
  userId: idSchema,
  status: orderStatusSchema,
  items: z.array(orderItemSnapshotSchema),
  subtotalEth: ethStringSchema,
  discountEth: ethStringSchema,
  networkFeeEth: ethStringSchema,
  totalEth: ethStringSchema,
  wallet: checkoutWalletSchema,
  txRef: z.string().optional(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
  idempotencyKey: z.string().min(1),
});

export type Order = z.infer<typeof orderSchema>;
