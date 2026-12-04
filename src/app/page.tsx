
"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
  id: string;
  name: string;
  price: string;
  quantity: number;
};

type HistoryRecord = {
  id: string;
  date: string;
  products: Product[];
  total: number;
};

type Page = "calculator" | "prices" | "history";

const defaultProducts: Product[] = [];

const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);

const getPrice = (price: string | number) => {
  const parsed = Number(price);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

export default function Home() {
  const [page, setPage] = useState<Page>("calculator");
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [newProduct, setNewProduct] = useState("");
  const [selectedHistory, setSelectedHistory] =
    useState<HistoryRecord | null>(null);

  // Load saved data
  useEffect(() => {
    try {
      const savedProducts = localStorage.getItem("milkProducts");
      const savedHistory = localStorage.getItem("milkHistory");

      if (savedProducts) {
        const parsed = JSON.parse(savedProducts);

        if (Array.isArray(parsed)) {
          setProducts(
            parsed.map((product) => ({
              ...product,
              price: String(product.price ?? ""),
              quantity: Number(product.quantity) || 0,
            }))
          );
        }
      }

      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);

        if (Array.isArray(parsed)) {
          setHistory(
            parsed.map((record) => ({
              ...record,
              products: record.products.map((product: Product) => ({
                ...product,
                price: String(product.price ?? ""),
              })),
            }))
          );
        }
      }
    } catch {
      console.error("Could not load saved data.");
    }

    setLoaded(true);
  }, []);

  // Save data on this device
  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem("milkProducts", JSON.stringify(products));
    localStorage.setItem("milkHistory", JSON.stringify(history));
  }, [products, history, loaded]);

  // Calculate grand total
  const total = useMemo(
    () =>
      products.reduce(
        (sum, product) =>
          sum + product.quantity * getPrice(product.price),
        0
      ),
    [products]
  );

  // Update quantity
  const updateQuantity = (id: string, value: number) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id
          ? { ...product, quantity: Math.max(0, value) }
          : product
      )
    );
  };

  // Update price without converting the input to a number
  const updatePrice = (id: string, value: string) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, price: value } : product
      )
    );
  };

  // Add a new product
  const addProduct = () => {
    if (!newProduct.trim()) {
    alert("Please enter a product name.");
    return;
  }
    const name = newProduct.trim();

    if (!name) return;

    const product: Product = {
      id: crypto.randomUUID(),
      name,
      price: "",
      quantity: 0,
    };

    setProducts((prev) => [...prev, product]);
    setNewProduct("");
  };

  // Delete a product
  const deleteProduct = (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setProducts((prev) =>
      prev.filter((product) => product.id !== id)
    );
  };

  // Save calculation to history
  const saveCalculation = () => {
    if (!products.some((product) => product.quantity > 0)) {
      window.alert("Please enter at least one quantity.");
      return;
    }

    const record: HistoryRecord = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      products: products.map((product) => ({ ...product })),
      total,
    };

    setHistory((prev) => [record, ...prev]);

    setProducts((prev) =>
      prev.map((product) => ({ ...product, quantity: 0 }))
    );

    window.alert("Calculation saved successfully!");
  };

  // Delete a history record
  const deleteHistory = (id: string) => {
    if (!window.confirm("Delete this history record?")) return;

    setHistory((prev) =>
      prev.filter((record) => record.id !== id)
    );

    if (selectedHistory?.id === id) {
      setSelectedHistory(null);
    }
  };

  // Reset quantities
  const resetQuantities = () => {
    setProducts((prev) =>
      prev.map((product) => ({ ...product, quantity: 0 }))
    );
  };

  // Format date
  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading Milk Calculator...
      </div>
    );
  }

  const navItems: { id: Page; label: string }[] = [
    { id: "calculator", label: "Calculator" },
    { id: "prices", label: "Change Prices" },
    { id: "history", label: "History" },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Milk Calculator
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your daily milk expenses
            </p>
          </div>

          <nav className="flex w-full gap-1 rounded-xl bg-white p-1.5 shadow-sm sm:w-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setPage(item.id);
                  setSelectedHistory(null);
                }}
                className={`flex-1 rounded-lg px-3 py-3 text-xs font-semibold transition sm:flex-none sm:px-5 sm:text-sm ${page === item.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        {/* CALCULATOR PAGE */}
        {page === "calculator" && (
          <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-7">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Daily Milk Calculator
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter quantity in litres.
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                {new Date().toLocaleDateString("en-IN")}
              </span>
            </div>

            {/* PRODUCT TABLE */}
            <div className="space-y-3">
              <div className="hidden grid-cols-4 gap-4 rounded-lg bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:grid">
                <span>Product</span>
                <span>Price / Litre</span>
                <span>Quantity (L)</span>
                <span>Amount</span>
              </div>
              {products.length === 0 && (
                <div className="rounded-xl bg-slate-50 px-4 py-12 text-center">
                  <h3 className="font-bold text-slate-700">
                    No products added yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Add your first milk product below to start calculating.
                  </p>
                </div>
              )}
              {products.map((product) => (
                <div
                  key={product.id}
                  className="grid grid-cols-2 items-center gap-x-3 gap-y-2 border-b border-slate-100 px-1 py-4 sm:grid-cols-4 sm:gap-4 sm:px-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold sm:text-base">
                      {product.name}
                    </p>
                    <span className="text-xs text-slate-400 sm:hidden">
                      Product
                    </span>
                  </div>

                  {/* PRICE INPUT */}
                  <div>
                    <label className="mb-1 block text-xs text-slate-400 sm:hidden">
                      Price / Litre
                    </label>

                    <div className="flex h-10 items-center rounded-lg border border-slate-200 px-2.5 focus-within:border-blue-500">
                      <span className="text-sm text-slate-400">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="0"
                        value={product.price}
                        onChange={(e) =>
                          updatePrice(product.id, e.target.value)
                        }
                        className="w-full min-w-0 bg-transparent px-1 text-sm outline-none"
                        aria-label={`${product.name} price`}
                      />
                    </div>
                  </div>

                  {/* QUANTITY INPUT */}
                  <div>
                    <label className="mb-1 block text-xs text-slate-400 sm:hidden">
                      Quantity (L)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="0"
                      value={product.quantity || ""}
                      onChange={(e) =>
                        updateQuantity(product.id, Number(e.target.value))
                      }
                      className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      aria-label={`${product.name} quantity in litres`}
                    />
                  </div>

                  {/* ROW TOTAL */}
                  <div className="col-span-2 flex justify-between rounded-lg bg-slate-50 px-3 py-2 sm:col-span-1 sm:bg-transparent sm:p-0">
                    <span className="text-xs text-slate-400 sm:hidden">
                      Amount
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {money(product.quantity * getPrice(product.price))}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD PRODUCT */}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="Enter new product name"
                value={newProduct}
                onChange={(e) => setNewProduct(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addProduct();
                }}
                className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 px-4 text-sm outline-none focus:border-blue-500"
              />

              <button
                onClick={addProduct}
                className="h-11 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                + Add Row
              </button>
            </div>

            {/* GRAND TOTAL */}
            <div className="mt-7 flex flex-col justify-between gap-5 rounded-xl border border-blue-100 bg-blue-50 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Grand Total
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-blue-700">
                  {money(total)}
                </h2>
              </div>

              <button
                onClick={saveCalculation}
                className="h-12 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Save Calculation
              </button>
            </div>

            <button
              onClick={resetQuantities}
              className="mt-4 text-sm font-medium text-slate-500 transition hover:text-red-600"
            >
              Reset Quantities
            </button>
          </section>
        )}

        {/* CHANGE PRICES PAGE */}
        {page === "prices" && (
          <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-7">
            <div className="mb-7">
              <h2 className="text-xl font-bold">Change Prices</h2>
              <p className="mt-1 text-sm text-slate-500">
                Update prices for all your products.
              </p>
            </div>

            <div className="space-y-3">
              {products.length === 0 && (
                <div className="rounded-xl bg-slate-50 px-4 py-12 text-center">
                  <h3 className="font-bold text-slate-700">
                    No products available
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Add products from the Calculator page.
                  </p>
                </div>
              )}
              {products.map((product) => (
                <div
                  key={product.id}
                  className="grid grid-cols-[1fr_110px_65px] items-center gap-2 border-b border-slate-100 py-3 sm:grid-cols-[1fr_180px_85px] sm:gap-5"
                >
                  <span className="truncate text-sm font-semibold">
                    {product.name}
                  </span>

                  <div className="flex h-10 items-center rounded-lg border border-slate-200 px-2 focus-within:border-blue-500">
                    <span className="text-sm text-slate-400">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="0"
                      value={product.price}
                      onChange={(e) =>
                        updatePrice(product.id, e.target.value)
                      }
                      className="w-full min-w-0 bg-transparent px-1 text-sm outline-none"
                      aria-label={`${product.name} price`}
                    />
                  </div>

                  <button
                    onClick={() => deleteProduct(product.id)}
                    className="rounded-lg bg-red-50 px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            {/* ADD PRODUCT */}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="New product name"
                value={newProduct}
                onChange={(e) => setNewProduct(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addProduct();
                }}
                className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 px-4 text-sm outline-none focus:border-blue-500"
              />

              <button
                onClick={addProduct}
                className="h-11 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + Add Product
              </button>
            </div>

            <p className="mt-5 text-xs text-emerald-600">
              ✓ Prices are automatically saved on this device.
            </p>
          </section>
        )}

        {/* HISTORY PAGE */}
        {page === "history" && (
          <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-7">
            <div className="mb-7">
              <h2 className="text-xl font-bold">Calculation History</h2>
              <p className="mt-1 text-sm text-slate-500">
                View your previous milk calculations.
              </p>
            </div>

            {selectedHistory ? (
              <div>
                <button
                  onClick={() => setSelectedHistory(null)}
                  className="mb-5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  ← Back to History
                </button>

                <h3 className="mb-5 text-base font-bold">
                  {formatDate(selectedHistory.date)}
                </h3>

                <div className="space-y-3">
                  {selectedHistory.products
                    .filter((product) => product.quantity > 0)
                    .map((product) => (
                      <div
                        key={product.id}
                        className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-3 text-sm"
                      >
                        <span className="font-semibold">
                          {product.name}
                        </span>

                        <span className="text-slate-500">
                          {product.quantity} L ×{" "}
                          {money(getPrice(product.price))}
                        </span>

                        <strong>
                          {money(
                            product.quantity * getPrice(product.price)
                          )}
                        </strong>
                      </div>
                    ))}
                </div>

                <div className="mt-6 flex items-center justify-between rounded-xl bg-blue-50 p-4">
                  <span className="font-semibold">Total</span>
                  <strong className="text-xl text-blue-700">
                    {money(selectedHistory.total)}
                  </strong>
                </div>
              </div>
            ) : history.length === 0 ? (
              <div className="rounded-xl bg-slate-50 px-4 py-16 text-center">
                <h3 className="font-bold text-slate-700">
                  No history yet
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Your saved calculations will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((record) => (
                  <div
                    key={record.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-blue-200"
                  >
                    <button
                      onClick={() => setSelectedHistory(record)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-semibold">
                        {formatDate(record.date)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {
                          record.products.filter(
                            (product) => product.quantity > 0
                          ).length
                        }{" "}
                        products · View details →
                      </p>
                    </button>

                    <strong className="text-sm">
                      {money(record.total)}
                    </strong>

                    <button
                      onClick={() => deleteHistory(record.id)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <footer className="py-7 text-center text-xs text-slate-400">
          Milk Calculator · Your data stays on your device.
        </footer>
      </div>
    </main>
  );
}
