function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function isString(value) {
  return typeof value === "string" && value.length > 0;
}

function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function validateTicketItem(item) {
  assert(isString(item.id), "TicketItem.id harus string");
  assert(isString(item.name), "TicketItem.name harus string");
  assert(isString(item.category), "TicketItem.category harus string");
  assert(isNumber(item.price), "TicketItem.price harus number");
  assert(isNumber(item.stock), "TicketItem.stock harus number");
  assert(isString(item.image), "TicketItem.image harus string");
}

function validateOrderItem(item) {
  assert(isString(item.id), "OrderItem.id harus string");
  assert(isString(item.buyer), "OrderItem.buyer harus string");
  assert(isNumber(item.total), "OrderItem.total harus number");
  assert(["paid", "pending", "expired"].includes(item.status), "OrderItem.status tidak valid");
}

function validateAnalyticsOverview(data) {
  assert(isNumber(data.totalSalesToday), "Analytics.totalSalesToday harus number");
  assert(isString(data.topTicketName), "Analytics.topTicketName harus string");
  assert(isNumber(data.remainingStock), "Analytics.remainingStock harus number");
}

function run() {
  const mockTicket = {
    id: "TCK-1",
    name: "Festival Musik 2026",
    category: "music",
    price: 350000,
    stock: 20,
    image: "https://cdn.example.com/poster.jpg"
  };

  const mockOrder = {
    id: "INV-001",
    buyer: "Rina Putri",
    total: 700000,
    status: "paid"
  };

  const mockAnalytics = {
    totalSalesToday: 12500000,
    topTicketName: "Festival Musik 2026",
    remainingStock: 77
  };

  validateTicketItem(mockTicket);
  validateOrderItem(mockOrder);
  validateAnalyticsOverview(mockAnalytics);

  console.log("Semua contract stub valid.");
}

run();
