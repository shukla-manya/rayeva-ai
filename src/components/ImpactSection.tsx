"use client";

import { useState, useEffect } from "react";
import { ImpactSVG } from "@/components/svg/ImpactSVG";
import { LeafSVG } from "@/components/svg/LeafSVG";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  items: { productId: string; productName: string; quantity: number }[];
  hasImpact?: boolean;
  createdAt: string;
};

type Impact = {
  plasticSavedGrams: number;
  carbonAvoidedKg: number;
  localSourcingSummary: string;
  statement: string;
};

export function ImpactSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);
  const [newOrderNumber, setNewOrderNumber] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [lineItems, setLineItems] = useState<{ productId: string; productName: string; quantity: number }[]>([]);
  const [creating, setCreating] = useState(false);
  const [generatingImpact, setGeneratingImpact] = useState<string | null>(null);
  const [impactResult, setImpactResult] = useState<{ orderId: string; impact: Impact } | null>(null);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => d.orders && setOrders(d.orders))
      .catch(() => {});
    fetch("/api/catalog/products")
      .then((r) => r.json())
      .then((d) => d.products && setProducts(d.products.map((p: { id: string; name: string }) => ({ id: p.id, name: p.name }))))
      .catch(() => {});
  }, []);

  function addLine() {
    const product = products.find((p) => p.id === selectedProductId);
    if (!product || !quantity) return;
    const q = parseInt(quantity, 10) || 1;
    setLineItems((prev) => [...prev, { productId: product.id, productName: product.name, quantity: q }]);
    setQuantity("1");
    setSelectedProductId("");
  }

  async function createOrder() {
    if (!newOrderNumber.trim() || lineItems.length === 0) return;
    setCreating(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: newOrderNumber.trim(),
          status: "confirmed",
          items: lineItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setOrders((prev) => [data.order, ...prev]);
      setNewOrderNumber("");
      setLineItems([]);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setCreating(false);
    }
  }

  async function generateImpact(orderId: string) {
    setGeneratingImpact(orderId);
    setImpactResult(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/impact`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setImpactResult({ orderId, impact: data.impact });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, hasImpact: true } : o))
      );
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setGeneratingImpact(null);
    }
  }

  return (
    <section id="impact" className="py-20 px-6 bg-sage-50/40 border-y border-earth-200/40 scroll-mt-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start gap-4 mb-12">
          <div className="rounded-2xl bg-forest-500/10 p-3.5 text-forest-600 transition-all duration-300 hover:scale-105 hover:bg-forest-500/15 shadow-soft">
            <ImpactSVG className="w-10 h-10 svg-hover" />
          </div>
          <div>
            <p className="section-label mb-1">Module 3</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-800 tracking-tight">
              AI Impact Reporting Generator
            </h2>
            <p className="text-sage-600 text-sm mt-1.5 leading-relaxed">
              Estimated plastic saved, carbon avoided (logic-based), local sourcing summary, human-readable statement stored with order.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          <div className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 sm:p-8 shadow-card card-hover">
            <h3 className="font-display text-lg font-medium text-forest-700 mb-4">Create order & generate impact</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1.5">Order number</label>
                <input
                  type="text"
                  value={newOrderNumber}
                  onChange={(e) => setNewOrderNumber(e.target.value)}
                  placeholder="e.g. ORD-1001"
                  className="input-elegant"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1.5">Add line item (from catalog)</label>
                <div className="flex gap-2 flex-wrap">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="input-elegant flex-1 min-w-[140px]"
                  >
                    <option value="">Select product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="input-elegant w-20"
                  />
                  <button
                    type="button"
                    onClick={addLine}
                    className="btn-primary py-2 px-4 text-sm"
                  >
                    Add
                  </button>
                </div>
              </div>
              {lineItems.length > 0 && (
                <ul className="text-sm text-sage-700">
                  {lineItems.map((item, i) => (
                    <li key={i}>
                      {item.productName} × {item.quantity}
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={createOrder}
                disabled={creating || !newOrderNumber.trim() || lineItems.length === 0}
                className="btn-primary flex items-center gap-2"
              >
                {creating ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <LeafSVG className="w-5 h-5" />}
                Create order
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 shadow-card card-hover">
              <h3 className="font-display text-lg font-medium text-forest-700 mb-3">Orders</h3>
              {orders.length === 0 ? (
                <p className="text-sage-500 text-sm">Create an order (use catalog products) then generate impact.</p>
              ) : (
                <ul className="space-y-2">
                  {orders.map((o) => (
                    <li key={o.id} className="flex justify-between items-center gap-2 py-2 border-b border-earth-100 last:border-0">
                      <span className="font-medium text-forest-800">{o.orderNumber}</span>
                      <span className="text-sage-600 text-sm">{o.status}</span>
                      <button
                        onClick={() => generateImpact(o.id)}
                        disabled={!!generatingImpact}
                        className="text-sm text-forest-600 hover:text-forest-700 font-medium disabled:opacity-50"
                      >
                        {generatingImpact === o.id ? "Generating…" : o.hasImpact ? "Regenerate impact" : "Generate impact"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {impactResult && (
              <div className="rounded-2xl border-l-4 border-l-forest-500 border border-earth-200/60 bg-white/90 p-6 shadow-soft">
                <h3 className="font-display text-lg font-medium text-forest-700 mb-3">Impact report</h3>
                <dl className="space-y-2 text-sm mb-4">
                  <div><dt className="text-sage-600">Plastic saved</dt><dd className="font-medium text-forest-800">{impactResult.impact.plasticSavedGrams} g</dd></div>
                  <div><dt className="text-sage-600">Carbon avoided</dt><dd className="font-medium text-forest-800">{impactResult.impact.carbonAvoidedKg} kg CO₂e</dd></div>
                  <div><dt className="text-sage-600">Local sourcing</dt><dd className="text-forest-700">{impactResult.impact.localSourcingSummary}</dd></div>
                </dl>
                <p className="text-sage-700 leading-relaxed">{impactResult.impact.statement}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
