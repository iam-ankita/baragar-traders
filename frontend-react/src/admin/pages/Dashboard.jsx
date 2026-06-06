import React, { useState, useEffect } from "react";
import apiClient from "../../api/client";
import AdminLayout from "../components/AdminLayout";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalProducts: 0, totalUsers: 0, totalOrders: 0, totalImages: 0 });
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => { loadStats(); loadOrders(); }, []);

  const loadStats = async () => {
    try {
      const [productsRes, usersRes, imagesRes, ordersRes] = await Promise.all([
        apiClient.getAllProducts(), apiClient.getAllUsers(), apiClient.getAllImages(), apiClient.getAllOrders(),
      ]);
      setStats({
        totalProducts: productsRes?.data?.length || 0,
        totalUsers: usersRes?.data?.length || 0,
        totalOrders: ordersRes?.data?.length || 0,
        totalImages: imagesRes?.data?.length || 0,
      });
    } catch (error) { console.error("Error loading stats:", error); }
  };

  const loadOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await apiClient.getAllOrders();
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (error) { console.error("Error loading orders:", error); }
    finally { setLoadingOrders(false); }
  };

  const totalRevenue = orders
    .filter((o) => o.payment_status === "paid" || o.payment_method === "cod")
    .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

  const statusColor = (status) => {
    const map = { pending: "#d4a017", processing: "#1a6fb5", shipped: "#7a4b21", delivered: "#1f7a3d", cancelled: "#a32020", paid: "#1f7a3d" };
    return map[status?.toLowerCase()] || "#666";
  };

  const cardStyle = { background: "#ffffff", border: "1px solid #ddd5ca", padding: "24px", display: "flex", alignItems: "center", gap: "18px" };
  const iconStyle = { width: "58px", height: "58px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", background: "#111", color: "#fff", flexShrink: 0 };

  const tabs = ["overview", "orders", "payments"];

  return (
    <AdminLayout title="Dashboard">
      <div style={{ background: "#f3f0ea", minHeight: "100vh", padding: "30px" }}>
        {/* Header */}
        <div style={{ background: "#fff", border: "1px solid #ddd5ca", padding: "30px", marginBottom: "24px" }}>
          <h2 style={{ fontSize: "36px", color: "#1f1f1f", margin: 0, marginBottom: "10px" }}>Admin Dashboard</h2>
          <p style={{ fontSize: "16px", color: "#5c5146", margin: 0 }}>Overview of Baragar Traders website activity and management data.</p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "24px" }}>
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ padding: "10px 22px", background: activeTab === tab ? "#111" : "#fff", color: activeTab === tab ? "#fff" : "#333", border: "1px solid #ddd5ca", cursor: "pointer", fontSize: "14px", fontWeight: "600", textTransform: "capitalize" }}>
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
            {[
              { icon: "👥", label: "Total Users", value: stats.totalUsers },
              { icon: "📦", label: "Total Products", value: stats.totalProducts },
              { icon: "🖼️", label: "Total Images", value: stats.totalImages },
              { icon: "🛒", label: "Total Orders", value: stats.totalOrders },
              { icon: "💰", label: "Total Revenue (COD+Paid)", value: `Rs ${totalRevenue.toLocaleString()}` },
            ].map(({ icon, label, value }) => (
              <div key={label} style={cardStyle}>
                <div style={iconStyle}>{icon}</div>
                <div>
                  <h3 style={{ fontSize: "16px", color: "#5c5146", margin: 0, marginBottom: "8px" }}>{label}</h3>
                  <p style={{ fontSize: "28px", fontWeight: "700", color: "#1f1f1f", margin: 0 }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div style={{ background: "#fff", border: "1px solid #ddd5ca", padding: "24px" }}>
            <h3 style={{ fontSize: "24px", color: "#1f1f1f", marginBottom: "20px" }}>All Orders</h3>
            {loadingOrders ? (
              <p style={{ textAlign: "center", padding: "30px" }}>Loading orders...</p>
            ) : orders.length === 0 ? (
              <p style={{ textAlign: "center", padding: "30px", color: "#666" }}>No orders found yet.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "900px" }}>
                  <thead>
                    <tr style={{ background: "#111" }}>
                      {["Order ID", "Customer", "Phone", "Address", "Items", "Total", "Payment", "Status", "Date"].map((h) => (
                        <th key={h} style={{ color: "#fff", textAlign: "left", padding: "14px", fontSize: "13px" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order, i) => (
                      <tr key={order.id} style={{ background: i % 2 === 0 ? "#fafafa" : "#fff", borderBottom: "1px solid #eee" }}>
                        <td style={{ padding: "14px", fontWeight: "600", fontSize: "13px" }}>#{order.id}</td>
                        <td style={{ padding: "14px" }}>
                          <div style={{ fontWeight: "600" }}>{order.customer_name}</div>
                          <div style={{ fontSize: "12px", color: "#666" }}>{order.customer_email}</div>
                        </td>
                        <td style={{ padding: "14px", fontSize: "13px" }}>{order.customer_phone || "-"}</td>
                        <td style={{ padding: "14px", fontSize: "13px", maxWidth: "150px" }}>{order.customer_address || "-"}</td>
                        <td style={{ padding: "14px", fontSize: "13px" }}>
                          {Array.isArray(order.items) ? order.items.map((item, idx) => (
                            <div key={idx}>{item.name} × {item.quantity}</div>
                          )) : "-"}
                        </td>
                        <td style={{ padding: "14px", fontWeight: "700", color: "#7a4b21" }}>Rs {parseFloat(order.total_amount || 0).toLocaleString()}</td>
                        <td style={{ padding: "14px" }}>
                          <span style={{ background: "#111", color: "#fff", padding: "4px 10px", fontSize: "12px", textTransform: "uppercase" }}>
                            {order.payment_method || "COD"}
                          </span>
                        </td>
                        <td style={{ padding: "14px" }}>
                          <span style={{ color: statusColor(order.payment_status), fontWeight: "700", fontSize: "13px", textTransform: "capitalize" }}>
                            {order.payment_status || "Pending"}
                          </span>
                        </td>
                        <td style={{ padding: "14px", fontSize: "12px", color: "#666" }}>
                          {order.created_at ? new Date(order.created_at).toLocaleDateString() : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === "payments" && (
          <div style={{ background: "#fff", border: "1px solid #ddd5ca", padding: "24px" }}>
            <h3 style={{ fontSize: "24px", color: "#1f1f1f", marginBottom: "20px" }}>Payment Summary</h3>
            {loadingOrders ? (
              <p style={{ textAlign: "center", padding: "30px" }}>Loading payments...</p>
            ) : orders.length === 0 ? (
              <p style={{ textAlign: "center", padding: "30px", color: "#666" }}>No payment records found yet.</p>
            ) : (
              <>
                {/* Summary cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "28px" }}>
                  {[
                    { label: "Total Revenue", value: `Rs ${totalRevenue.toLocaleString()}`, color: "#1f7a3d" },
                    { label: "eSewa Orders", value: orders.filter((o) => o.payment_method === "esewa").length, color: "#1a6fb5" },
                    { label: "Cash on Delivery", value: orders.filter((o) => o.payment_method === "cod").length, color: "#7a4b21" },
                    { label: "Pending Payments", value: orders.filter((o) => o.payment_status === "pending").length, color: "#d4a017" },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ background: "#faf8f4", border: "1px solid #e5ddd2", padding: "20px", textAlign: "center" }}>
                      <p style={{ fontSize: "13px", color: "#666", marginBottom: "8px" }}>{label}</p>
                      <p style={{ fontSize: "26px", fontWeight: "700", color, margin: 0 }}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Payment table */}
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
                    <thead>
                      <tr style={{ background: "#111" }}>
                        {["Order ID", "Customer", "Amount", "Method", "Payment Status", "Date"].map((h) => (
                          <th key={h} style={{ color: "#fff", textAlign: "left", padding: "14px", fontSize: "13px" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order, i) => (
                        <tr key={order.id} style={{ background: i % 2 === 0 ? "#fafafa" : "#fff", borderBottom: "1px solid #eee" }}>
                          <td style={{ padding: "14px", fontWeight: "600" }}>#{order.id}</td>
                          <td style={{ padding: "14px" }}>
                            <div style={{ fontWeight: "600" }}>{order.customer_name}</div>
                            <div style={{ fontSize: "12px", color: "#666" }}>{order.customer_email}</div>
                          </td>
                          <td style={{ padding: "14px", fontWeight: "700", color: "#7a4b21" }}>Rs {parseFloat(order.total_amount || 0).toLocaleString()}</td>
                          <td style={{ padding: "14px" }}>
                            <span style={{ background: "#111", color: "#fff", padding: "4px 10px", fontSize: "12px", textTransform: "uppercase" }}>
                              {order.payment_method || "COD"}
                            </span>
                          </td>
                          <td style={{ padding: "14px" }}>
                            <span style={{ color: statusColor(order.payment_status), fontWeight: "700", textTransform: "capitalize" }}>
                              {order.payment_status || "Pending"}
                            </span>
                          </td>
                          <td style={{ padding: "14px", fontSize: "12px", color: "#666" }}>
                            {order.created_at ? new Date(order.created_at).toLocaleDateString() : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;