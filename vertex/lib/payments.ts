export type PaymentCheckoutResult = {
  provider: string;
  status: "manual_verification_required" | "not_configured" | "created";
  url: string | null;
  message: string;
};

export interface PaymentProvider {
  name: string;
  createCheckout(input: { orderNumber: string; amount?: string; currency?: string; customerEmail: string }): Promise<PaymentCheckoutResult>;
  verifyWebhook(input: { headers: Record<string, string>; rawBody: string }): Promise<boolean>;
}

export class ManualVerifiedPaymentProvider implements PaymentProvider {
  name = "manual_verification";

  async createCheckout(input: { orderNumber: string; amount?: string; currency?: string; customerEmail: string }): Promise<PaymentCheckoutResult> {
    return {
      provider: this.name,
      status: "manual_verification_required",
      url: null,
      message: `No real online payment is configured. Order ${input.orderNumber}; customer ${input.customerEmail}. Verify advance externally before starting.`,
    };
  }

  async verifyWebhook(): Promise<boolean> {
    return false;
  }
}

export function getPaymentProvider(): PaymentProvider | null {
  const provider = process.env.PAYMENT_PROVIDER || "manual_verification";
  if (provider === "manual_verification") return new ManualVerifiedPaymentProvider();
  return null;
}
