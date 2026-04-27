import { defineStore } from "pinia";

export interface BuyerForm {
  name: string;
  email: string;
  whatsapp: string;
}

export type PaymentMethod = "va_bca" | "qris" | "ewallet";

export const useCheckoutStore = defineStore("checkout", {
  state: () => ({
    ticketId: "",
    ticketName: "",
    ticketPrice: 0,
    quantity: 1,
    buyer: {
      name: "",
      email: "",
      whatsapp: ""
    } as BuyerForm,
    paymentMethod: "qris" as PaymentMethod
  }),
  getters: {
    subtotal: (state) => state.ticketPrice * state.quantity
  },
  actions: {
    setTicket(payload: { id: string; name: string; price: number }) {
      this.ticketId = payload.id;
      this.ticketName = payload.name;
      this.ticketPrice = payload.price;
    },
    setQuantity(qty: number) {
      this.quantity = Math.max(1, qty);
    },
    setBuyer(payload: BuyerForm) {
      this.buyer = payload;
    },
    setPayment(method: PaymentMethod) {
      this.paymentMethod = method;
    },
    resetCheckout() {
      this.$reset();
    }
  }
});
