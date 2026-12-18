import { z } from 'zod';
import { DELIVERY_AREA_MAP, MENU_ITEM_MAP } from './catalog.ts';
import { ORDER_STATUSES } from './types.ts';

const pakistanPhoneRegex = /^(?:\+?92|0)?[ -]?3\d{2}[ -]?\d{7}$|^(?:\+?92|0)?21[ -]?\d{7,8}$/;

export const cartEntrySchema = z.object({
  itemId: z.string().min(1).refine((id) => MENU_ITEM_MAP.has(id), {
    message: 'Selected menu item does not exist.',
  }),
  quantity: z.number().int().min(1).max(50),
});

export const createOrderSchema = z
  .object({
    fulfillmentType: z.enum(['delivery', 'pickup']),
    customer: z.object({
      name: z.string().trim().min(2, 'Please enter your full name.').max(80),
      phone: z
        .string()
        .trim()
        .min(10, 'Please enter a valid Karachi phone number (e.g. 0300-1234567).')
        .max(20)
        .refine((val) => pakistanPhoneRegex.test(val.replace(/\s+/g, ' ')), {
          message: 'Enter a valid Pakistani phone number (e.g. 0300-1234567 or 021-35861234).',
        }),
      email: z
        .string()
        .trim()
        .email('Please enter a valid email address.')
        .max(120)
        .optional()
        .or(z.literal('')),
      area: z.string().trim().max(80),
      address: z.string().trim().max(260),
      instructions: z.string().trim().max(300).optional().or(z.literal('')),
    }),
    items: z.array(cartEntrySchema).min(1, 'Your cart is empty.').max(40),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillmentType === 'delivery') {
      if (!DELIVERY_AREA_MAP.has(data.customer.area)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customer', 'area'],
          message: 'Please select a valid Karachi delivery area.',
        });
      }
      if (data.customer.address.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customer', 'address'],
          message: 'Please enter a complete street address and house/flat number.',
        });
      }
    }
  });

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES as unknown as [string, ...string[]]),
});

export const staffLoginSchema = z.object({
  pin: z.string().trim().min(1, 'Please enter the staff access passcode.').max(64),
});
